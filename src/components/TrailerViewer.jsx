import '@google/model-viewer'
import { Suspense, useEffect, useMemo, useRef, useState, forwardRef, useImperativeHandle } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { CameraControls, Stage, useEnvironment, ContactShadows, useGLTF, useTexture } from '@react-three/drei'
import * as THREE from 'three'
import { useConfigurator } from '../context/ConfiguratorContext'
import ModularTrailerModel from './ModularTrailerModel'
import { patchTriplanarMaterial } from '../utils/TriplanarMaterial'
import ModelDimensions from './ModelDimensions'
import QRModal from './QRModal'
import ModelReportPanel from './ModelReportPanel'
import { isAndroidDevice } from '../utils/arPlatform'
import { generateModelReport } from '../utils/modelReport'
import { exportForAR } from '../utils/arExport'
import { EffectComposer, Bloom, ToneMapping } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
// Helper to compute stable bounding box that ignores exterior accessories (like awnings)
// and exceptionally low meshes (like gooseneck jacks) from ground-level calculations.
let _cachedTrailerBounds = new THREE.Box3();
let _lastTrailerBoundsUpdate = 0;

function ResizeWakeup() {
  const { invalidate } = useThree()
  useEffect(() => {
    const handleResize = () => invalidate()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [invalidate])
  return null
}

function computeTrailerBounds(modelGroup) {
  const now = performance.now();
  if (now - _lastTrailerBoundsUpdate < 200 && !_cachedTrailerBounds.isEmpty()) {
    return _cachedTrailerBounds;
  }

  const box = new THREE.Box3();
  const groundBox = new THREE.Box3();
  
  modelGroup.traverse((node) => {
    if (node.isMesh && (node.visible || node.name.toLowerCase().includes('proxy'))) {
      let isIgnoredForBounds = false;
      let isIgnoredForGround = false;
      
      let curr = node;
      while (curr) {
        const n = (curr.name || '').toLowerCase();
        if (n.includes('awning') || n.includes('gullwing') || n.includes('escape') || n.includes('concession')) {
          isIgnoredForBounds = true;
          isIgnoredForGround = true;
        }
        if (n.includes('gooseneck')) {
          isIgnoredForGround = true;
        }
        curr = curr.parent;
      }

      if (!node.geometry.boundingBox) node.geometry.computeBoundingBox();
      const nodeBox = node.geometry.boundingBox.clone();
      nodeBox.applyMatrix4(node.matrixWorld);

      if (!isIgnoredForBounds) {
        if (box.isEmpty()) box.copy(nodeBox);
        else box.union(nodeBox);
      }

      if (!isIgnoredForGround) {
        if (groundBox.isEmpty()) groundBox.copy(nodeBox);
        else groundBox.union(nodeBox);
      }
    }
  });

  if (box.isEmpty()) box.setFromObject(modelGroup);
  if (!groundBox.isEmpty()) box.min.y = groundBox.min.y;

  _cachedTrailerBounds.copy(box);
  _lastTrailerBoundsUpdate = now;

  return box;
}

// ── raw feet helpers (match Blender node Factor input) ────────────────────────

const WIDTH_FT = { '7ft': 7, '8.5ft': 8.5 }

function getLengthFt(id) {
  return parseInt(id, 10) // '36' → 36
}

const HEIGHT_FEET_MAP = {
  '7ft0': 7, '7ft6': 7.5, '8ft0': 8, '8ft6': 8.5,
  '9ft0': 9, '9ft6': 9.5, '10ft0': 10,
}
function getHeightFt(id) {
  // Add 15 inches (1.25 ft) offset to interior height to account for trailer structure
  return (HEIGHT_FEET_MAP[id] ?? 7) + 1.25
}

// ── camera fit — model always stays in canvas on resize ───────────────────────

function CameraFit({ modelGroupRef, cameraControlsRef, configKey, viewMode, groundYRef }) {
  const { camera, size } = useThree()
  const { focusedCamera } = useConfigurator()
  const cameraInitRef = useRef(false)
  const lastBboxRef = useRef(null)
  const lastCenterRef = useRef(new THREE.Vector3())
  const viewModeRef = useRef(viewMode)
  viewModeRef.current = viewMode
  const focusedCameraRef = useRef(focusedCamera)
  focusedCameraRef.current = focusedCamera
  const wasAnimatingRef = useRef(false)

  useEffect(() => { viewModeRef.current = viewMode }, [viewMode])

  useFrame(() => {
    if (viewModeRef.current === 'INTERIOR') return
    if (!modelGroupRef.current || !cameraControlsRef.current) return
    
    // Check if initial fit is needed
    if (!cameraInitRef.current) {
      let hasMeshes = false
      modelGroupRef.current.traverse((o) => { if (o.isMesh) hasMeshes = true })
      if (!hasMeshes) return

      const bbox = computeTrailerBounds(modelGroupRef.current)
      const bboxSize = new THREE.Vector3()
      bbox.getSize(bboxSize)
      const maxDim = Math.max(bboxSize.x, bboxSize.y, bboxSize.z)
      const isMobile = size.width < 768;
      cameraControlsRef.current.minDistance = maxDim * 0.1
      cameraControlsRef.current.maxDistance = maxDim * (isMobile ? 3.0 : 1.5)
      
      // Default polar limits (same as former declarative props)
      cameraControlsRef.current.minPolarAngle = 0.2
      cameraControlsRef.current.maxPolarAngle = Math.PI / 2

      if (groundYRef) groundYRef.current = bbox.min.y

      const padding = isMobile ? 2.0 : 1;
      cameraControlsRef.current.smoothTime = 0.5; // Ensure smooth transition
      cameraControlsRef.current.fitToBox(modelGroupRef.current, true, { paddingLeft: padding, paddingRight: padding, paddingBottom: padding, paddingTop: padding })
      cameraInitRef.current = true

      const initCenter = new THREE.Vector3()
      bbox.getCenter(initCenter)
      lastCenterRef.current.copy(initCenter)
      lastBboxRef.current = bbox.clone()
      return
    }

    // React EXACTLY to the end of the size animation, no matter how long it takes.
    const isAnimating = !!modelGroupRef.current.userData.isAnimatingSize

    if (wasAnimatingRef.current && !isAnimating) {
      // Animation JUST finished. The geometries have their new bounding boxes calculated.
      // Force cache clear to ensure we get the absolute latest bounds
      _lastTrailerBoundsUpdate = 0;
      const bbox = computeTrailerBounds(modelGroupRef.current)

      const newCenter = new THREE.Vector3()
      bbox.getCenter(newCenter)

      const dx = newCenter.x - lastCenterRef.current.x
      const dy = newCenter.y - lastCenterRef.current.y
      const dz = newCenter.z - lastCenterRef.current.z
      const moved = Math.abs(dx) + Math.abs(dy) + Math.abs(dz)

      if (moved > 0.0001) {
        const currentTarget = new THREE.Vector3()
        cameraControlsRef.current.getTarget(currentTarget)

        // Smoothly pan the camera over 0.5 seconds to perfectly center the new bounds, without zooming.
        cameraControlsRef.current.smoothTime = 0.5
        cameraControlsRef.current.moveTo(
          currentTarget.x + dx, currentTarget.y + dy, currentTarget.z + dz,
          true
        )

        const bboxSize = new THREE.Vector3()
        bbox.getSize(bboxSize)
        const maxDim = Math.max(bboxSize.x, bboxSize.y, bboxSize.z)
        const isMobile = size.width < 768;
        cameraControlsRef.current.minDistance = maxDim * 0.1
        cameraControlsRef.current.maxDistance = maxDim * (isMobile ? 3.0 : 1.5)
        if (groundYRef) groundYRef.current = bbox.min.y

        lastCenterRef.current.copy(newCenter)
        lastBboxRef.current = bbox.clone()
      }
    }

    wasAnimatingRef.current = isAnimating
  })

  useEffect(() => {
    if (viewMode === 'INTERIOR' || viewModeRef.current === 'INTERIOR' || focusedCameraRef.current) return
    if (!lastBboxRef.current || !camera.isPerspectiveCamera || !cameraControlsRef.current) return
    const isMobile = size.width < 768;
    const padding = isMobile ? 2.0 : 1;
    cameraControlsRef.current.maxDistance = 100 * (isMobile ? 3.0 : 1.5); // Temporarily lift maxDistance so fitToBox can work, just in case
    cameraControlsRef.current.fitToBox(modelGroupRef.current, true, { paddingLeft: padding, paddingRight: padding, paddingBottom: padding, paddingTop: padding })
    
    const bboxSize = new THREE.Vector3()
    lastBboxRef.current.getSize(bboxSize)
    const maxDim = Math.max(bboxSize.x, bboxSize.y, bboxSize.z)
    cameraControlsRef.current.maxDistance = maxDim * (isMobile ? 3.0 : 1.5)
  }, [size.width, size.height]) // eslint-disable-line react-hooks/exhaustive-deps

  return null
}


// ── ground clamp — prevents panning camera or target below model floor ─────────
// camera-controls' minY only clamps camera position; the pan target can still
// move below ground. This runs after every frame and smoothly corrects both.
//
// WHY LERP instead of hard setLookAt:
// A hard snap every frame creates a fighting loop — user pans down, clamp
// teleports up, controls re-apply the pan delta, repeat → visible jitter.
// Lerping toward the corrected position absorbs pan momentum gracefully.

function GroundClamp({ cameraControlsRef, viewMode, groundYRef }) {
  const pos = useRef(new THREE.Vector3())
  const target = useRef(new THREE.Vector3())
  const boundary = useRef(new THREE.Box3())
  const frameCount = useRef(0)

  useFrame(() => {
    if (viewMode === 'INTERIOR' || !cameraControlsRef.current) return

    const cc = cameraControlsRef.current
    const floor = groundYRef.current
    const minCamY = floor + 0.05

    // ── Layer 1: native target boundary (handled inside camera-controls) ────────
    // setBoundary clamps _targetEnd inside cc's own update loop before the frame
    // renders. Zero fighting, zero oscillation — the target simply can't go below
    // floor+0.3, so panning stops cleanly at that height.
    boundary.current.min.set(-Infinity, floor + 0.3, -Infinity)
    boundary.current.max.set(Infinity, Infinity, Infinity)
    cc.setBoundary(boundary.current)
    cc.minY = minCamY

    // ── Layer 2: safety-net for camera position (idle only) ──────────────────
    // setBoundary constrains the orbit target, not the camera position itself.
    // If a steep polar angle places the camera below floor, catch it here —
    // but only during idle (no active panning) to avoid fighting.
    cc.getPosition(pos.current)
    cc.getTarget(target.current)

    const EPSILON = 0.005
    const camViolation = pos.current.y < minCamY - EPSILON

    frameCount.current++
    // if (frameCount.current % 30 === 0) {
    //   console.log(
    //     '[GroundClamp]',
    //     `floor=${floor.toFixed(3)}  boundary.minY=${(floor + 0.3).toFixed(3)}`,
    //     `| camY=${pos.current.y.toFixed(4)}  targY=${target.current.y.toFixed(4)}`,
    //     `| camV=${camViolation}  cc.active=${cc.active}`
    //   )
    // }

    // Only apply position safety-net when not actively panning
    if (!camViolation || cc.active) return

    const correctedCamY = THREE.MathUtils.lerp(pos.current.y, minCamY, 0.1)


    cc.setLookAt(
      pos.current.x, correctedCamY, pos.current.z,
      target.current.x, target.current.y, target.current.z,
      false
    )
  })

  return null
}

// ── interior / exterior camera controller ─────────────────────────────────────

function CameraController({ viewMode, cameraResetTrigger, modelGroupRef, cameraControlsRef, setIsTransitioning }) {
  const { camera, size: canvasSize } = useThree()
  const { focusedCamera } = useConfigurator()
  const hasInitializedRef = useRef(false)
  const savedExteriorRef = useRef(null)

  useEffect(() => {
    if (!hasInitializedRef.current) {
      hasInitializedRef.current = true
      return
    }
    if (!cameraControlsRef.current || !modelGroupRef.current) return

    let hasMeshes = false
    modelGroupRef.current.traverse(o => { if (o.isMesh) hasMeshes = true })
    if (!hasMeshes) return

    if (!focusedCamera && cameraControlsRef.current) {
      cameraControlsRef.current.skipDefaultMove = false
    }

    let targetPosition, targetLookAt, targetFov
    const skipMove = cameraControlsRef.current.skipDefaultMove;


    if (viewMode === 'INTERIOR') {
      const currentPos = new THREE.Vector3()
      const currentTarget = new THREE.Vector3()
      cameraControlsRef.current.getPosition(currentPos)
      cameraControlsRef.current.getTarget(currentTarget)

      if (!savedExteriorRef.current) {
        savedExteriorRef.current = {
          position: currentPos,
          target: currentTarget,
          fov: camera.fov,
          // Save existing angle/distance constraints so we can restore them on exit
          minPolarAngle: cameraControlsRef.current.minPolarAngle,
          maxPolarAngle: cameraControlsRef.current.maxPolarAngle,
          minAzimuthAngle: cameraControlsRef.current.minAzimuthAngle,
          maxAzimuthAngle: cameraControlsRef.current.maxAzimuthAngle,
          minDistance: cameraControlsRef.current.minDistance,
          maxDistance: cameraControlsRef.current.maxDistance,
          minY: cameraControlsRef.current.minY,
          // Save input defaults
          mouseButtonsMiddle: cameraControlsRef.current.mouseButtons.middle,
          mouseButtonsRight: cameraControlsRef.current.mouseButtons.right,
          mouseButtonsWheel: cameraControlsRef.current.mouseButtons.wheel,
          touchesTwo: cameraControlsRef.current.touches.two,
          touchesThree: cameraControlsRef.current.touches.three,
        }
      }

      // Materials are now permanently DoubleSide to prevent shader recompilation lag

      if (!skipMove) {
        // Calculate bounding box excluding exterior accessories (like awnings) 
        // and gooseneck jacks that artificially expand the bounds.
        const box = computeTrailerBounds(modelGroupRef.current);

        const center = box.getCenter(new THREE.Vector3())
        const size = box.getSize(new THREE.Vector3())

        const isLongX = size.x >= size.z
        const eyeY = box.min.y + size.y * 0.55

        if (isLongX) {
          targetPosition = new THREE.Vector3(center.x - size.x * 0.15, eyeY, center.z)
        } else {
          targetPosition = new THREE.Vector3(center.x, eyeY, center.z - size.z * 0.15)
        }

        // ── Orbit Pivot ──────────────────────────────────────────────
        // Place the orbit target at the center of the trailer. This allows 
        // you to zoom in (dolly) towards the center of the room, though it means 
        // dragging will now orbit around the center rather than turning your head in place.
        targetLookAt = center.clone()

        targetFov = 75

        const interiorLength = isLongX ? size.x : size.z
        const interiorWidth = isLongX ? size.z : size.x

        // ── Distance limits ──────────────────────────────────────────────────────
        // Allow free distance during transition; will lock upon arrival
        const targetDist = targetPosition.distanceTo(targetLookAt)
        cameraControlsRef.current.minDistance = 0.1
        cameraControlsRef.current.maxDistance = Infinity
        cameraControlsRef.current.minY = -Infinity
        if (cameraControlsRef.current.resetBoundary) cameraControlsRef.current.resetBoundary()

        // ── Input overrides ──────────────────────────────────────────────────────
        // Disable pan and zoom inputs (0 = ACTION.NONE)
        cameraControlsRef.current.mouseButtons.middle = 0
        cameraControlsRef.current.mouseButtons.right = 0
        cameraControlsRef.current.mouseButtons.wheel = 0
        cameraControlsRef.current.touches.two = 0
        cameraControlsRef.current.touches.three = 0

        // ── Polar angle clamp ────────────────────────────────────────────────────
        // Prevent the camera from tilting through the floor or ceiling.
        // Math.PI * 0.15  ≈ 27° from zenith  (can't look straight up past ceiling)
        // Math.PI * 0.85  ≈ 27° from nadir   (can't look straight down through floor)
        cameraControlsRef.current.minPolarAngle = Math.PI * 0.15
        let maxCos = (0.05 - targetLookAt.y) / targetDist;
        maxCos = Math.max(-1, Math.min(1, maxCos));
        cameraControlsRef.current.maxPolarAngle = Math.min(Math.PI * 0.85, Math.acos(maxCos));

        // ── Azimuth clamp — no restriction ──────────────────────────────────────
        // Full 360° horizontal look-around is fine inside the model.
        cameraControlsRef.current.minAzimuthAngle = -Infinity
        cameraControlsRef.current.maxAzimuthAngle = Infinity
      }
    } else {
      // No need to restore exterior materials, they remain DoubleSide for performance

      if (!skipMove) {
        const box = computeTrailerBounds(modelGroupRef.current);
        const center = box.getCenter(new THREE.Vector3())
        const size = box.getSize(new THREE.Vector3())
        const maxDim = Math.max(size.x, size.y, size.z)

        const isMobile = canvasSize.width < 768;
        const pad = isMobile ? 2.0 : 1.0;

        const trailerWidth = size.x >= size.z ? size.x : size.z;
        const trailerHeight = size.y;
        const totalWidth = trailerWidth + pad * 2;
        const totalHeight = trailerHeight + pad * 2;

        targetFov = 35;
        const vFovRad = THREE.MathUtils.degToRad(targetFov);
        const aspect = canvasSize.width / Math.max(canvasSize.height, 1);
        const tanVFov = Math.tan(vFovRad / 2);
        const tanHFov = tanVFov * aspect;

        const distW = (totalWidth / 2) / tanHFov;
        const distH = (totalHeight / 2) / tanVFov;
        const distance = Math.max(distW, distH);

        // Flat side view: align camera exactly on the Z-axis, centered on the trailer
        targetPosition = new THREE.Vector3(center.x, center.y, center.z + distance)
        targetLookAt = center.clone()

        // Restore zoom limits for exterior (same as CameraFit)
        cameraControlsRef.current.minDistance = maxDim * 0.1
        cameraControlsRef.current.maxDistance = maxDim * (isMobile ? 3.0 : 1.5)

        // Restore input defaults if available
        if (savedExteriorRef.current && savedExteriorRef.current.mouseButtonsRight !== undefined) {
          cameraControlsRef.current.mouseButtons.middle = savedExteriorRef.current.mouseButtonsMiddle
          cameraControlsRef.current.mouseButtons.right = savedExteriorRef.current.mouseButtonsRight
          cameraControlsRef.current.mouseButtons.wheel = savedExteriorRef.current.mouseButtonsWheel
          cameraControlsRef.current.touches.two = savedExteriorRef.current.touchesTwo
          cameraControlsRef.current.touches.three = savedExteriorRef.current.touchesThree
        }

        // Restore angle constraints to clean defaults, ignoring corrupted saved values
        cameraControlsRef.current.minPolarAngle = 0;
        cameraControlsRef.current.maxPolarAngle = Math.PI / 2; // Floor boundary
        cameraControlsRef.current.minAzimuthAngle = -Infinity;
        cameraControlsRef.current.maxAzimuthAngle = Infinity;
        // minY intentionally NOT set — GroundClamp handles floor boundary
        // smoothly via lerp. A hard minY here creates a snap "wall" that
        // fights the lerp correction and causes jitter.
        cameraControlsRef.current.minY = -Infinity;

        // Clear saved ref so next switch captures fresh state
        savedExteriorRef.current = null;
      }
    }

    if (skipMove) {
      cameraControlsRef.current.skipDefaultMove = false
      // Don't call setIsTransitioning(false) here; let FocusedCameraListener handle it
      // when its custom animation completes.
      return
    }

    let cancelled = false

    setIsTransitioning(true)

    // Cancel any in-progress drag inertia by snapping controls to their
    // current position synchronously (no animation), then immediately
    // animate to the new target. Without this step, accumulated rotation
    // deltas from manual orbiting would replay during the transition.
    // Skip this if another controller (like FocusedCameraListener) is handling the move.
    if (!cameraControlsRef.current.skipDefaultMove) {
      const snapPos = new THREE.Vector3()
      const snapTarget = new THREE.Vector3()
      cameraControlsRef.current.getPosition(snapPos)
      cameraControlsRef.current.getTarget(snapTarget)
      cameraControlsRef.current.setLookAt(
        snapPos.x, snapPos.y, snapPos.z,
        snapTarget.x, snapTarget.y, snapTarget.z,
        false  // no animation — cancels any queued inertia
      )
    }

    // Changing material sides (DoubleSide <-> FrontSide) forces Three.js to recompile shaders.
    // This blocks the main thread for several hundred milliseconds on the first switch.
    // If we start the time-based camera animation before the blocking render, the delta time
    // will jump past the 0.2s duration, causing the camera to instantly snap to the target.
    // We defer the animation by a couple of frames to let the heavy render complete first.
    requestAnimationFrame(() => {
      if (cancelled) return
      requestAnimationFrame(() => {
        if (cancelled || !cameraControlsRef.current) return

        cameraControlsRef.current.smoothTime = 0.35

        // Normalize azimuth angle to prevent "unwinding" spins
        let az = cameraControlsRef.current.azimuthAngle;
        az = ((az + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
        cameraControlsRef.current.rotateTo(az, cameraControlsRef.current.polarAngle, false);

        cameraControlsRef.current.setLookAt(
          targetPosition.x, targetPosition.y, targetPosition.z,
          targetLookAt.x, targetLookAt.y, targetLookAt.z,
          true
        ).then(() => {
          if (!cancelled) {
            setIsTransitioning(false)
            if (viewMode === 'INTERIOR' && cameraControlsRef.current && targetPosition && targetLookAt) {
              const targetDist = targetPosition.distanceTo(targetLookAt)
              cameraControlsRef.current.minDistance = targetDist
              cameraControlsRef.current.maxDistance = targetDist
            }
          }
        })

        const animateFov = () => {
          if (cancelled || !targetFov) return
          if (Math.abs(camera.fov - targetFov) > 0.3) {
            camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, 0.08)
            camera.updateProjectionMatrix()
            requestAnimationFrame(animateFov)
          } else {
            camera.fov = targetFov
            camera.updateProjectionMatrix()
          }
        }
        animateFov()
      })
    })

    return () => {
      cancelled = true
    }
  }, [viewMode, cameraResetTrigger]) // eslint-disable-line react-hooks/exhaustive-deps

  return null
}

function FocusedCameraListener({ modelGroupRef, cameraControlsRef, setIsTransitioning }) {
  const { focusedCamera, focusedCameraTrigger, setFocusedCamera, viewMode, setViewMode } = useConfigurator()
  const { camera } = useThree()

  useEffect(() => {
    if (focusedCamera && modelGroupRef.current && cameraControlsRef.current) {
      console.log('FocusedCameraListener: Triggered for', focusedCamera)

      let lastPositionStr = null;
      let stableCount = 0;

      const tryFindCamera = (attemptsLeft = 40) => {
        let targetCamera = modelGroupRef.current.getObjectByName(focusedCamera)

        // Fallback for exported models where spaces are converted to underscores
        if (!targetCamera) {
          const underscoredName = focusedCamera.replace(/ /g, '_')
          targetCamera = modelGroupRef.current.getObjectByName(underscoredName)
        }

        if (targetCamera && !modelGroupRef.current.userData.isAnimatingSize) {
          modelGroupRef.current.updateMatrixWorld(true)
          const pos = new THREE.Vector3()
          targetCamera.getWorldPosition(pos)
          
          // Use formatted string with precision to avoid float noise
          const currentPosStr = `${pos.x.toFixed(3)},${pos.y.toFixed(3)},${pos.z.toFixed(3)}`

          if (lastPositionStr === currentPosStr) {
            stableCount++;
          } else {
            stableCount = 0;
          }
          lastPositionStr = currentPosStr;

          // Require position to be completely stable for 2 consecutive checks
          if (stableCount >= 2) {
            handleCameraFound(targetCamera)
            return;
          }
        }

        if (attemptsLeft > 0) {
          console.log(`FocusedCameraListener: Camera not found, animating, or stabilizing... (${attemptsLeft} attempts left)`)
          setTimeout(() => tryFindCamera(attemptsLeft - 1), 50)
        } else {
          console.error('FocusedCameraListener: Camera object NOT FOUND in model:', focusedCamera)
          // Log all available cameras to help debug
          const availableCameras = []
          modelGroupRef.current.traverse(node => {
            if (node.isPerspectiveCamera || node.isOrthographicCamera || node.name.toLowerCase().includes('camera')) {
              availableCameras.push(node.name)
            }
          })
          console.log('FocusedCameraListener: Available cameras/objects containing "camera" in name:', availableCameras)
        }
      }

      const handleCameraFound = (targetCamera) => {
        // Force update the entire model hierarchy's world matrix to ensure parents are updated
        modelGroupRef.current.updateMatrixWorld(true)

        const cameraPosition = new THREE.Vector3()
        targetCamera.getWorldPosition(cameraPosition)

        const currentPos = new THREE.Vector3()
        cameraControlsRef.current.getPosition(currentPos)

        const distance = currentPos.distanceTo(cameraPosition)
        if (distance < 0.01) {
          console.log('FocusedCameraListener: Already nearby, skipping move. Distance:', distance)
          return
        }

        // ALWAYS skip the default camera move if we are doing a focused animation.
        // This prevents the main CameraController from overriding our animation
        // if ModularTrailerModel automatically triggers a viewMode switch.
        cameraControlsRef.current.skipDefaultMove = true

        console.log('FocusedCameraListener: Found camera object', targetCamera)

        let relatedObjectName = targetCamera.name.replace(' Camera', '').replace('_Camera', '');
        let relatedObject = modelGroupRef.current.getObjectByName(relatedObjectName) ||
          modelGroupRef.current.getObjectByName(relatedObjectName.replace(/ /g, '_'));

        // Auto-switch viewMode if the camera specifies it in Blender custom properties,
        // or if it matches known interior cameras that might be missing the property.
        let isForceInterior = targetCamera.userData.isInterior ||
          (relatedObject && relatedObject.userData.isInterior) ||
          targetCamera.name.includes('Recessed_Tire') ||
          targetCamera.name.includes('Mini_Split') ||
          targetCamera.name.includes('Interior') ||
          targetCamera.name.toLowerCase().includes('cabinet') ||
          targetCamera.name.toLowerCase().includes('e-track') ||
          targetCamera.name.toLowerCase().includes('d-ring');

        if (!isForceInterior && relatedObject) {
          relatedObject.traverse((child) => {
            if (child.userData && child.userData.isInterior) {
              isForceInterior = true;
            }
          });
        }

        if (isForceInterior && viewMode !== 'INTERIOR') {
          setViewMode('INTERIOR')
        } else if (!isForceInterior && viewMode !== 'EXTERIOR') {
          setViewMode('EXTERIOR')
        }

        const cameraDirection = new THREE.Vector3()
        // Extract the negative Z axis from the world matrix to ensure we get the -Z direction
        // uniformly for both Cameras and Object3Ds, while being resilient to non-uniform scaling.
        const e = targetCamera.matrixWorld.elements
        cameraDirection.set(-e[8], -e[9], -e[10]).normalize()

        const pivotDistance = isForceInterior ? 1.5 : 5.0;
        const lookAtTarget = new THREE.Vector3().copy(cameraPosition).add(cameraDirection.multiplyScalar(pivotDistance))

        cameraControlsRef.current.smoothTime = 0.5
        cameraControlsRef.current.minPolarAngle = 0
        cameraControlsRef.current.minDistance = 0.1
        cameraControlsRef.current.maxDistance = Infinity

        if (isForceInterior) {
          // Compute maxPolarAngle dynamically to prevent camera from going below ground
          let maxCos = (0.05 - lookAtTarget.y) / pivotDistance;
          maxCos = Math.max(-1, Math.min(1, maxCos));
          cameraControlsRef.current.maxPolarAngle = Math.acos(maxCos);
          
          cameraControlsRef.current.minY = -Infinity
          
          const noBoundary = new THREE.Box3();
          noBoundary.min.set(-Infinity, 0.05, -Infinity); // Prevent panning target below ground
          noBoundary.max.set(Infinity, Infinity, Infinity);
          cameraControlsRef.current.setBoundary(noBoundary);

          // Enable panning and boost truckSpeed so panning is fast despite the small pivot distance
          cameraControlsRef.current.mouseButtons.right = 2 // TRUCK
          cameraControlsRef.current.truckSpeed = 5.0 
        } else {
          cameraControlsRef.current.maxPolarAngle = Math.PI / 2
          cameraControlsRef.current.truckSpeed = 2.0 // Default
        }

        setTimeout(() => {
          if (!cameraControlsRef.current) return
          cameraControlsRef.current.enabled = true; 

          // Normalize azimuth angle to prevent "unwinding" spins
          let az = cameraControlsRef.current.azimuthAngle;
          az = ((az + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
          cameraControlsRef.current.rotateTo(az, cameraControlsRef.current.polarAngle, false);

          if (setIsTransitioning) setIsTransitioning(true)

          cameraControlsRef.current.setLookAt(
            cameraPosition.x, cameraPosition.y, cameraPosition.z,
            lookAtTarget.x, lookAtTarget.y, lookAtTarget.z,
            true
          ).then(() => {
            if (setIsTransitioning) setIsTransitioning(false)
            if (cameraControlsRef.current) cameraControlsRef.current.skipDefaultMove = false
          })
        }, 50)


        if (targetCamera.fov) {
          const targetFov = targetCamera.fov;
          const animateFov = () => {
            if (Math.abs(camera.fov - targetFov) > 0.3) {
              camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, 0.08)
              camera.updateProjectionMatrix()
              requestAnimationFrame(animateFov)
            } else {
              camera.fov = targetFov
              camera.updateProjectionMatrix()
            }
          }
          animateFov()
        }
      }

      // Start the search process
      tryFindCamera()
    }
  }, [focusedCameraTrigger]) // Trigger solely on the counter changing

  return null
}

// Temporarily disabled: resets camera when clicking the canvas while focusedCamera is active
// function CanvasClickListener({ cameraControlsRef }) {
//   const { focusedCamera, setFocusedCamera, triggerCameraReset } = useConfigurator()
//   const { gl } = useThree()
//   const focusedCameraRef = useRef(focusedCamera)
//   focusedCameraRef.current = focusedCamera
//
//   useEffect(() => {
//     const dom = gl.domElement
//     if (!dom) return
//
//     const handlePointerAction = (e) => {
//       // Only track primary mouse button (left click) or touch/pen
//       if (e.pointerType === 'mouse' && e.button !== 0) return
//
//       if (focusedCameraRef.current) {
//         if (cameraControlsRef.current) {
//           cameraControlsRef.current.skipDefaultMove = false
//         }
//         setFocusedCamera(null)
//         triggerCameraReset()
//       }
//     }
//
//     dom.addEventListener('pointerdown', handlePointerAction)
//     dom.addEventListener('pointerup', handlePointerAction)
//
//     return () => {
//       dom.removeEventListener('pointerdown', handlePointerAction)
//       dom.removeEventListener('pointerup', handlePointerAction)
//     }
//   }, [gl, setFocusedCamera, triggerCameraReset, cameraControlsRef])
//
//   return null
// }

// ── shadow setup ───────────────────────────────────────────────────────────────

// Marks every model mesh as a shadow caster/receiver every frame.
// Must run unconditionally (no early-exit) because triplanar onBeforeCompile
// patches reset the internal shadow program state on material recompile.
function ShadowCasterSetup({ modelRef }) {
  useFrame(() => {
    if (!modelRef.current) return
    modelRef.current.traverse((o) => {
      if (o.isMesh) {
        // Prevent glass/transmissive objects from casting solid black shadows
        if (o.material && o.material.transmission > 0) {
          o.castShadow = false
        } else {
          o.castShadow = true
        }
        o.receiveShadow = true
      }
    })
  })
  return null
}

function WireframeSetup({ modelRef, enabled }) {
  const { invalidate } = useThree()

  useEffect(() => {
    invalidate()
  }, [enabled, invalidate])

  useFrame(() => {
    if (!modelRef.current) return
    modelRef.current.traverse((o) => {
      if (!o.isMesh || !o.material) return
      const mats = Array.isArray(o.material) ? o.material : [o.material]
      for (const mat of mats) {
        if (!mat) continue
        if (mat.userData.origWireframe === undefined) {
          mat.userData.origWireframe = !!mat.wireframe
        }
        const target = enabled ? true : mat.userData.origWireframe
        if (mat.wireframe !== target) {
          mat.wireframe = target
          mat.needsUpdate = true
        }
      }
    })
  })

  return null
}

// Positions a directional light above the model and dynamically fits its
// ortho-frustum to the model's bounding box every frame, so the shadow map
// always fully captures the trailer regardless of its current size.
// Also manages a dedicated shadow-receiver plane placed at the model floor.
function ShadowLightSetup({ modelRef }) {
  const lightRef = useRef()
  const floorRef = useRef()
  const frameCount = useRef(0)
  const lastMinY = useRef(null)
  const boundsRef = useRef(new THREE.Box3())
  const centerRef = useRef(new THREE.Vector3())
  const sizeRef = useRef(new THREE.Vector3())

  useFrame(({ gl }) => {
    frameCount.current++
    const light = lightRef.current
    if (!light || !modelRef.current) return

    // one-time diagnostic


    let hasMeshes = false
    modelRef.current.traverse(o => { if (o.isMesh) hasMeshes = true })
    if (!hasMeshes) return

    const bbox = computeTrailerBounds(modelRef.current)
    boundsRef.current.copy(bbox)
    const center = centerRef.current
    const size = sizeRef.current
    bbox.getCenter(center)
    bbox.getSize(size)


    // position floor plane at model bottom each time it changes
    if (floorRef.current && lastMinY.current !== bbox.min.y) {
      lastMinY.current = bbox.min.y
      floorRef.current.position.set(center.x, bbox.min.y - 0.001, center.z)

    }

    // Keep the shadow light centered so the front and rear halves of the
    // trailer receive the same shadow coverage from every viewing angle.
    const lightHeight = bbox.max.y + Math.max(size.x, size.z) * 1.5
    light.position.set(center.x, lightHeight, center.z)
    light.target.position.copy(center)
    light.target.updateMatrixWorld()

    // fit ortho frustum to model footprint + padding
    const pad = Math.max(size.x, size.z) * 0.6
    light.shadow.camera.left = -(size.x / 2 + pad)
    light.shadow.camera.right = size.x / 2 + pad
    light.shadow.camera.top = size.z / 2 + pad
    light.shadow.camera.bottom = -(size.z / 2 + pad)
    light.shadow.camera.near = 0.1
    light.shadow.camera.far = lightHeight + Math.abs(bbox.min.y) + 5
    light.shadow.camera.updateProjectionMatrix()
    light.shadow.needsUpdate = true

    if (frameCount.current === 1) {
      // console.log('[Shadow] light pos:', light.position, '| target:', center)
      // console.log('[Shadow] frustum L/R/T/B:',
      //   light.shadow.camera.left.toFixed(2), light.shadow.camera.right.toFixed(2),
      //   light.shadow.camera.top.toFixed(2), light.shadow.camera.bottom.toFixed(2)
      // )

    }
  })

  return (
    <>
      <directionalLight
        ref={lightRef}
        castShadow
        intensity={1.2}
        position={[15, 25, 10]}
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0005}
      />
      {/* Dedicated shadow-receiver floor plane — ShadowMaterial is transparent
          everywhere except where the directional light's shadow map projects.
          Positioned at model floor level by the useFrame above. */}
      <mesh
        ref={floorRef}
        receiveShadow
        renderOrder={2}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.001, 0]}
      >
        <planeGeometry args={[80, 80]} />
        <shadowMaterial transparent opacity={0.45} depthWrite={false} />
      </mesh>
    </>
  )
}



function DynamicContactShadow({ modelRef }) {
  const { width, length } = useConfigurator()
  const shadowRef = useRef()
  const centerRef = useRef(new THREE.Vector3())
  const animCenterRef = useRef(new THREE.Vector3())
  const initializedCenterRef = useRef(false)

  const targetLengthFt = getLengthFt(length) || 12
  const targetWidthFt = WIDTH_FT[width] || 8.5
  const animRef = useRef({ lengthFt: targetLengthFt, widthFt: targetWidthFt })

  useFrame(() => {
    if (!shadowRef.current || !modelRef?.current) return
    let hasMeshes = false
    modelRef.current.traverse(o => { if (o.isMesh) hasMeshes = true })
    if (!hasMeshes) return

    const bbox = computeTrailerBounds(modelRef.current)
    const center = centerRef.current
    bbox.getCenter(center)

    if (!initializedCenterRef.current) {
      animCenterRef.current.copy(center)
      initializedCenterRef.current = true
    }

    const curr = animRef.current;
    const prevLength = curr.lengthFt;
    curr.lengthFt += (targetLengthFt - curr.lengthFt) * 0.18;
    curr.widthFt += (targetWidthFt - curr.widthFt) * 0.18;

    const isAnimating = !!modelRef.current.userData.isAnimatingSize;
    if (isAnimating) {
      const deltaLengthFt = curr.lengthFt - prevLength;
      animCenterRef.current.x += (deltaLengthFt * 0.305) / 2;
      animCenterRef.current.y = center.y;
      animCenterRef.current.z = center.z;
    } else {
      animCenterRef.current.copy(center);
    }

    const predictedSizeZ = (curr.lengthFt * 0.305) + 1.7;
    const predictedSizeX = (curr.widthFt * 0.305) + 0.5;
    const shadowSpan = Math.max(predictedSizeX, predictedSizeZ)

    // Position contact shadow slightly above the ground plane
    shadowRef.current.position.set(animCenterRef.current.x, bbox.min.y - 0.001, animCenterRef.current.z)
    shadowRef.current.scale.setScalar(Math.max(20, shadowSpan + 3.0))
  })

  return (
    <ContactShadows
      ref={shadowRef}
      frames={Infinity}
      opacity={0.75}
      scale={40}
      blur={2}
      far={16}
      resolution={1024}
      color="#000000"
    />
  )
}

function CameraLayerSetup() {
  const { camera } = useThree()
  useEffect(() => {
    camera.layers.enable(1)
  }, [camera])
  return null
}

// ── ground model ───────────────────────────────────────────────────────────────

function GroundModel({ modelRef }) {
  const { width, length } = useConfigurator()
  const { scene } = useGLTF('/models/Ground.glb')
  const [colorMap, opacityMap] = useTexture([
    '/Ground Color.jpg',
    '/Ground Opacity.jpg'
  ])
  const groundRef = useRef()
  const centerRef = useRef(new THREE.Vector3())
  const animCenterRef = useRef(new THREE.Vector3())
  const initializedCenterRef = useRef(false)
  const baseFootprintRef = useRef(0)
  const smoothedDesiredRef = useRef(null)
  const accessoryOvershootRef = useRef(0)
  const frameCount = useRef(0)

  const targetLengthFt = getLengthFt(length) || 12
  const targetWidthFt = WIDTH_FT[width] || 8.5
  const animRef = useRef({ lengthFt: targetLengthFt, widthFt: targetWidthFt })

  useEffect(() => {
    if (!baseFootprintRef.current) {
      const baseBounds = new THREE.Box3().setFromObject(scene)
      const baseSize = new THREE.Vector3()
      baseBounds.getSize(baseSize)
      baseFootprintRef.current = Math.max(baseSize.x, baseSize.z) || 1
    }

    if (colorMap) {
      colorMap.colorSpace = THREE.SRGBColorSpace
      colorMap.flipY = false
      colorMap.wrapS = THREE.RepeatWrapping
      colorMap.wrapT = THREE.RepeatWrapping
      colorMap.anisotropy = 16
      colorMap.needsUpdate = true
    }
    if (opacityMap) {
      opacityMap.colorSpace = THREE.NoColorSpace
      opacityMap.flipY = false
      opacityMap.wrapS = THREE.ClampToEdgeWrapping
      opacityMap.wrapT = THREE.ClampToEdgeWrapping
      opacityMap.needsUpdate = true
    }

    // console.log('[GroundModel] Textures loaded:', { 
    //   colorMap: !!colorMap, 
    //   opacityMap: !!opacityMap
    // })
    // console.log('[GroundModel] Ground Scene:', scene)

    const baseMaterial = new THREE.MeshBasicMaterial({
      map: colorMap,
      alphaMap: opacityMap,
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
    })

    scene.traverse((child) => {
      if (child.isMesh) {
        if (!child.geometry.attributes.normal) {
          child.geometry.computeVertexNormals()
        }
        child.geometry.center() // Center the geometry to fix off-center offset
        child.material = baseMaterial   // Use standard UV mapping, no triplanar needed for a flat plane
        child.receiveShadow = true      // Receive shadows for better realism
        child.renderOrder = 0   // draws first
      }
    })
  }, [scene, colorMap, opacityMap])

  useFrame(() => {
    if (!groundRef.current || !modelRef?.current) return
    let hasMeshes = false
    modelRef.current.traverse(o => { if (o.isMesh) hasMeshes = true })
    if (!hasMeshes) return

    const bbox = computeTrailerBounds(modelRef.current)
    const center = centerRef.current
    bbox.getCenter(center)

    if (!initializedCenterRef.current) {
      animCenterRef.current.copy(center)
      initializedCenterRef.current = true
    }

    const curr = animRef.current;
    const prevLength = curr.lengthFt;
    curr.lengthFt += (targetLengthFt - curr.lengthFt) * 0.18;
    curr.widthFt += (targetWidthFt - curr.widthFt) * 0.18;

    const isAnimating = !!modelRef.current.userData.isAnimatingSize;
    if (isAnimating) {
      const deltaLengthFt = curr.lengthFt - prevLength;
      animCenterRef.current.x += (deltaLengthFt * 0.305) / 2;
      animCenterRef.current.y = center.y;
      animCenterRef.current.z = center.z;
    } else {
      animCenterRef.current.copy(center);
    }

    // Position ground slightly below the shadow material plane (which is at bbox.min.y - 0.001)
    groundRef.current.position.set(animCenterRef.current.x, bbox.min.y - 0.002, animCenterRef.current.z)

    // Scale the ground footprint so it always extends comfortably past the trailer's footprint.
    if (baseFootprintRef.current) {
      // Instead of a multiplier (which makes the extra space shrink on smaller trailers),
      // we add a fixed physical amount of padding (in meters) so the margin is always consistent.
      const marginPadding = 1.5;
      const bboxSize = new THREE.Vector3();
      bbox.getSize(bboxSize);

      // Trailer is oriented along the X axis, so length maps to X and width maps to Z.
      const predictedSizeX = (curr.lengthFt * 0.305) + 1.7;
      const predictedSizeZ = (curr.widthFt * 0.305) + 0.5;
      
      const isAnimating = !!modelRef.current.userData.isAnimatingSize;
      const isSizeStable = Math.abs(targetLengthFt - curr.lengthFt) < 0.1 && Math.abs(targetWidthFt - curr.widthFt) < 0.1;
      
      if (!isAnimating && isSizeStable) {
        // Calculate how much the actual geometry extends beyond the FINAL target prediction.
        // We only do this when both the 3D geometry AND our math lerping have fully settled.
        // Otherwise, a mismatch between bboxSize and targetLengthFt will cause a wild overshoot spike.
        const targetPredX = (targetLengthFt * 0.305) + 1.7;
        const targetPredZ = (targetWidthFt * 0.305) + 0.5;
        const overshootX = Math.max(0, bboxSize.x - targetPredX);
        const overshootZ = Math.max(0, bboxSize.z - targetPredZ);
        accessoryOvershootRef.current = Math.max(overshootX, overshootZ);
      }

      // Calculate target size taking into account the base prediction 
      // PLUS the locked accessory overshoot to ensure smooth shrinking during animations.
      const targetDesired = Math.max(predictedSizeX, predictedSizeZ) + accessoryOvershootRef.current + marginPadding;



      if (smoothedDesiredRef.current === null) {
        smoothedDesiredRef.current = targetDesired;
      } else {
        smoothedDesiredRef.current += (targetDesired - smoothedDesiredRef.current) * 0.1;
      }

      const scale = smoothedDesiredRef.current / baseFootprintRef.current
      groundRef.current.scale.set(scale, 1, scale)

      // Dynamically adjust tiling for textures that should tile in world space
      // opacityMap stays 1x1 to stretch the fade effect across the whole scaled mesh
      if (colorMap) colorMap.repeat.set(10 * scale, 10 * scale)
      // if (roughnessMap) roughnessMap.repeat.set(10 * scale, 10 * scale)
    }
  })

  return <primitive ref={groundRef} object={scene} />
}

useGLTF.preload('/models/Ground.glb')

// ── viewer ────────────────────────────────────────────────────────────────────

function SceneReadyNotifier({ meshRef, onReady }) {
  const triggered = useRef(false)
  useEffect(() => {
    if (triggered.current) return
    // Poll every frame until the group has actual meshes — handles both
    // procedural (immediate) and async-loaded (delayed) model types.
    const check = () => {
      if (triggered.current) return
      if (!meshRef.current) { requestAnimationFrame(check); return }
      let hasMeshes = false
      meshRef.current.traverse(o => { if (o.isMesh) hasMeshes = true })
      if (hasMeshes) {
        triggered.current = true
        onReady(meshRef.current)
      } else {
        requestAnimationFrame(check)
      }
    }
    requestAnimationFrame(check)
  }, [meshRef, onReady])
  return null
}




const TrailerViewer = forwardRef(function TrailerViewer({ onModelReady, fullscreen, onToggleFullscreen, onARLoadingChange }, ref) {
  const { width, length, interiorHeight, showDimensions, setShowDimensions, showWireframe, setShowWireframe, viewMode, cameraResetTrigger } = useConfigurator()

  // Automatically turn off dimensions in the UI when the user changes the size
  useEffect(() => {
    if (showDimensions) {
      setShowDimensions(false)
    }
  }, [width, length, interiorHeight]) // eslint-disable-line react-hooks/exhaustive-deps

  const [arUrl, setArUrl] = useState(null)
  const [arExporting, setArExporting] = useState(false)
  const [showQR, setShowQR] = useState(false)
  const [showARPrompt, setShowARPrompt] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const [clickedName, setClickedName] = useState(null)
  const [modelReport, setModelReport] = useState(null)
  const [environment, setEnvironment] = useState('/trailer_hdri.hdr')
  const [showEnvironment, setShowEnvironment] = useState(false)
  const [showGround, setShowGround] = useState(true)
  const [isTransitioning, setIsTransitioning] = useState(false)
  const nameTimerRef = useRef(null)
  const modelGroupRef = useRef()
  const cameraControlsRef = useRef()
  const arViewerRef = useRef()
  const modelReportRef = useRef(null)
  const groundYRef = useRef(0)

  // const handleMeshClick = (e) => {
  //   e.stopPropagation()
  //   const name = e.object.name || e.object.uuid
  //   if (nameTimerRef.current) clearTimeout(nameTimerRef.current)
  //   setClickedName(name)
  //   nameTimerRef.current = setTimeout(() => setClickedName(null), 2000)
  // }

  const widthFt = WIDTH_FT[width] ?? 8.5
  const lengthFt = getLengthFt(length)
  const heightFt = getHeightFt(interiorHeight)
  const configKey = `${widthFt}-${lengthFt}-${heightFt}`

  const handleViewInDriveway = () => setShowQR(true)

  const handleOpenAR = async () => {
    console.log('[AR Export] handleOpenAR called — modelGroupRef.current:', modelGroupRef.current)
    if (!modelGroupRef.current) { console.error('[AR Export] modelGroupRef.current is null — aborting'); return }
    if (arExporting) { console.warn('[AR Export] already exporting, skipping'); return }
    const childCount = modelGroupRef.current.children.length

    modelGroupRef.current.traverse(o => {
      if (o.isMesh) console.log(`  mesh: ${o.name || '(unnamed)'}  visible=${o.visible}`)
    })
    setArExporting(true)
    if (onARLoadingChange) onARLoadingChange(true)
    try {
      const result = await exportForAR(modelGroupRef.current)

      const blob = new Blob([result], { type: 'model/gltf-binary' })
      const url = URL.createObjectURL(blob)

      setArUrl(url)
      setShowQR(false)
    } catch (err) {
      console.error('[AR Export] export error:', err)
      if (onARLoadingChange) onARLoadingChange(false)
    } finally {
      setArExporting(false)
    }
  }

  useImperativeHandle(ref, () => ({
    openARViewer: handleOpenAR,
  }))

  // Auto-activate AR on the hidden model-viewer once the GLB blob URL is ready
  useEffect(() => {
    if (!arUrl) return
    const viewer = arViewerRef.current
    if (!viewer) return
    const handleLoad = () => {
      viewer.removeEventListener('load', handleLoad)
      if (onARLoadingChange) onARLoadingChange(false)
      if (viewer.canActivateAR) {
        if (isAndroidDevice()) {
          setShowARPrompt(true)
        } else {
          viewer.activateAR()
        }
      }
    }
    viewer.addEventListener('load', handleLoad)
    viewer.setAttribute('src', arUrl)
    return () => viewer.removeEventListener('load', handleLoad)
  }, [arUrl, onARLoadingChange])

  const handleDownload = async () => {
    if (!modelGroupRef.current || downloading) return
    setDownloading(true)
    try {
      const result = await exportForAR(modelGroupRef.current)
      const blob = new Blob([result], { type: 'model/gltf-binary' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `trailer-${lengthFt}ft-${widthFt}ft.glb`
      a.click()
      URL.revokeObjectURL(url)
    } catch (err) {
      console.error('Download error:', err)
    } finally {
      setDownloading(false)
    }
  }

  useEffect(() => { modelReportRef.current = modelReport }, [modelReport])

  useEffect(() => {
    window.gltfreport = async () => {
      if (modelReportRef.current) { setModelReport(null); return }
      if (!modelGroupRef.current) { console.warn('[gltfreport] Model not ready'); return }
      // console.log('[gltfreport] Generating report...')
      try {
        const glbBuffer = await exportForAR(modelGroupRef.current)
        const report = await generateModelReport(glbBuffer, modelGroupRef.current, `trailer-${lengthFt}ft-${widthFt}ft.glb`)
        setModelReport(report)
        // console.log('[gltfreport] Done')
      } catch (err) {
        console.error('[gltfreport] Error:', err)
      }
    }
    return () => { delete window.gltfreport }
  }, [])

  const handleCloseQR = () => setShowQR(false)

  const handleCloseAR = () => {
    if (arUrl) URL.revokeObjectURL(arUrl)
    setArUrl(null)
    setShowARPrompt(false)
  }

  const handleOpenFromPrompt = () => {
    const viewer = arViewerRef.current
    if (viewer?.canActivateAR) viewer.activateAR()
  }

  const isHdr = environment.endsWith('.hdr') || environment.endsWith('.exr')
  const stageEnvironment = isHdr
    ? {
      files: environment,
      background: false,
    }
    : {
      preset: environment,
      background: false,
    }

  return (
    <div className="relative flex-1 flex flex-col min-h-0">
      <div className="relative flex-1 min-h-0">
        <div className="absolute inset-0">
          <Suspense
            fallback={
              <div className="flex items-center justify-center w-full h-full">
                <img src="/loader.gif" alt="Loading" className="w-24 h-24" />
              </div>
            }
          >
            <Canvas
              frameloop="demand"
              shadows
              camera={{ fov: 35 }}
              dpr={[0.75, 1.5]}
              style={{ width: '100%', height: '100%' }}
              gl={{
                antialias: true,
                // outputColorSpace: THREE.SRGBColorSpace,
                // toneMapping: THREE.ACESFilmicToneMapping,
                // toneMappingExposure: 1.0,
              }}
            >
              <ResizeWakeup />
              <Stage
                intensity={0.6}
                environment={null}
                shadows={false}
                center={{ disable: isHdr }}
                adjustCamera={false}
              >
                <ambientLight intensity={isHdr ? 0.6 : 0.3} />
                <group ref={modelGroupRef}>
                  <ModularTrailerModel
                    widthFt={widthFt}
                    lengthFt={lengthFt}
                    heightFt={heightFt}
                    environment={environment}
                  />
                </group>
                {onModelReady && (
                  <SceneReadyNotifier meshRef={modelGroupRef} onReady={onModelReady} />
                )}
              </Stage>

              {/* Separate Environment with Y-scale to bring ceiling reflections into view */}
              <ScaledEnvironment environment={environment} scaleY={1.5} offsetZ={0.14} intensity={0.5} />

              {/* Dynamic shadow system that follows the trailer's actual size */}
              <ShadowCasterSetup modelRef={modelGroupRef} />
              <WireframeSetup modelRef={modelGroupRef} enabled={showWireframe} />
              <ShadowLightSetup modelRef={modelGroupRef} />

              {/* Ground model loaded from public/models/Ground.glb */}
              {showGround && <GroundModel modelRef={modelGroupRef} />}


              {showDimensions && (
                <ModelDimensions groupRef={modelGroupRef} />
              )}
              <CameraFit
                modelGroupRef={modelGroupRef}
                cameraControlsRef={cameraControlsRef}
                configKey={configKey}
                viewMode={viewMode}
                groundYRef={groundYRef}
              />
              <GroundClamp
                cameraControlsRef={cameraControlsRef}
                viewMode={viewMode}
                groundYRef={groundYRef}
              />
              <CameraController
                viewMode={viewMode}
                cameraResetTrigger={cameraResetTrigger}
                modelGroupRef={modelGroupRef}
                cameraControlsRef={cameraControlsRef}
                setIsTransitioning={setIsTransitioning}
              />
              <FocusedCameraListener
                modelGroupRef={modelGroupRef}
                cameraControlsRef={cameraControlsRef}
                setIsTransitioning={setIsTransitioning}
              />
              {/* <CanvasClickListener
                cameraControlsRef={cameraControlsRef}
              /> */}
              <CameraControls
                ref={cameraControlsRef}
                enabled={!isTransitioning}
                dollySpeed={0.5}
                draggingSmoothTime={0.4}
              />
              <CameraLayerSetup />

              <EffectComposer
                disableNormalPass
                alpha={true}
                multisampling={8}
              >
                <Bloom luminanceThreshold={5} intensity={0.5} />
                <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
              </EffectComposer>
            </Canvas>
          </Suspense>

          {clickedName && (
            <div className="absolute bottom-20 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
              <div className="bg-black/70 text-white text-sm font-medium px-4 py-2 rounded-lg tracking-wide">
                {clickedName}
              </div>
            </div>
          )}
        </div>

        {/* View controls — overlaid on canvas, desktop only */}
        <div className="hidden lg:flex absolute bottom-6 left-0 right-0 items-center justify-center gap-3 z-10">
          <button
            aria-label="Toggle Fullscreen"
            onClick={onToggleFullscreen}
            className={`w-11 h-9 flex items-center justify-center bg-[#383a3b] rounded-lg transition-colors border ${fullscreen ? 'border-[#DA634B]' : 'border-[#3a3a3a] hover:border-[#DA634B]'}`}
          >
            <img src="/eyes.png" alt="" />
          </button>
          {/* <button 
            aria-label="Scenic View" 
            onClick={() => setEnvironment(prev => prev === 'city' ? '/trailer_hdri.exr' : '/trailer_hdri.exr')}
            className={`w-11 h-9 flex items-center justify-center bg-[#2a2a2a] rounded-lg transition-colors border ${isHdr ? 'border-[#DA634B]' : 'border-[#3a3a3a] hover:border-[#DA634B]'}`}
          >
            <img src="/view.png" alt="" />
          </button> */}
          {/* <button
            aria-label="Toggle Environment"
            onClick={() => setShowEnvironment(prev => !prev)}
            className={`w-11 h-9 flex items-center justify-center bg-[#2a2a2a] rounded-lg transition-colors border ${showEnvironment ? 'border-[#DA634B]' : 'border-[#3a3a3a] hover:border-[#DA634B]'}`}
          >
            <svg className="w-4 h-4 text-gray-300" fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M2 20h20M4 20c0-4.418 3.582-8 8-8s8 3.582 8 8M12 4a4 4 0 100 8 4 4 0 000-8z" />
            </svg>
          </button> */}
          <button
            aria-label="Toggle Dimensions"
            onClick={() => setShowDimensions(prev => !prev)}
            className={`w-11 h-9 flex items-center justify-center bg-[#383a3b] rounded-lg transition-colors border ${showDimensions ? 'border-[#DA634B]' : 'border-[#3a3a3a] hover:border-[#DA634B]'}`}
          >
            <img src="/Dimension.png" alt="" />
          </button>
          <button
            aria-label="Toggle Wireframe"
            title="Toggle Wireframe"
            onClick={() => setShowWireframe(prev => !prev)}
            className={`w-11 h-9 flex items-center justify-center bg-[#383a3b] rounded-lg transition-colors border ${showWireframe ? 'border-[#DA634B] text-[#DA634B]' : 'border-[#3a3a3a] text-gray-300 hover:border-[#DA634B] hover:text-white'}`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.6" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 12l8-4.5M12 12v9M12 12L4 7.5" />
            </svg>
          </button>
          {/* <button
            aria-label="Toggle Ground"
            onClick={() => setShowGround(prev => !prev)}
            className={`w-11 h-9 flex items-center justify-center bg-[#2a2a2a] rounded-lg transition-colors border ${showGround ? 'border-[#DA634B]' : 'border-[#3a3a3a] hover:border-[#DA634B]'}`}
          >
            <svg className="w-4 h-4 text-gray-300" fill="none" stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24">
              {showGround ? (
                <>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 19h16" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 15l3-6 3 4 2-3 4 5" />
                </>
              ) : (
                <>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 19h16" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 15l3-6 3 4 2-3 4 5" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 5l14 14" />
                </>
              )}
            </svg>
          </button> */}
          <button
            onClick={handleViewInDriveway}
            className="flex items-center gap-2 px-5 py-3 bg-[#383a3b] border border-[#3a3a3a] rounded-lg text-xs  tracking-widest uppercase text-gray-300 hover:border-[#DA634B] hover:text-white transition-all"
          >
            VIEW IN YOUR DRIVEWAY
          </button>


        </div>
      </div>

      {showQR && (
        <QRModal
          onClose={handleCloseQR}
          onOpenAR={handleOpenAR}
          exporting={arExporting}
        />
      )}
      {showARPrompt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm px-4">
          <div className="w-full max-w-md rounded-[28px] bg-[#2a2a2a] border border-white/10 shadow-2xl px-5 pt-6 pb-5">
            <h2 className="text-white text-[22px] leading-tight font-extrabold">
              View in AR?
            </h2>
            <p className="mt-3 text-white/70 text-[14px] leading-relaxed">
              You can view this object in 3D and place it in your surroundings using augmented reality.
            </p>
            <div className="mt-7 grid grid-cols-2 gap-3">
              <button
                onClick={() => setShowARPrompt(false)}
                className="h-12 rounded-full bg-white/10 text-white text-sm font-semibold hover:bg-white/15 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleOpenFromPrompt}
                className="h-12 rounded-full bg-[#5a5a5a] text-white text-sm font-semibold hover:bg-[#686868] transition-colors"
              >
                View in AR
              </button>
            </div>
          </div>
        </div>
      )}
      <model-viewer
        ref={arViewerRef}
        ar
        ar-modes={isAndroidDevice() ? 'webxr' : 'quick-look webxr'}
        reveal="auto"
        shadow-intensity="1"
        className="fixed top-0 left-0 w-px h-px opacity-0 pointer-events-none"
      />
      {modelReport && (
        <ModelReportPanel report={modelReport} onClose={() => setModelReport(null)} />
      )}
    </div>
  )
})

/**
 * Renders the HDRI onto an inverted sphere with compressed Y-axis,
 * then generates a PMREM environment map from the result.
 * scaleY < 1 squishes vertically → ceiling becomes visible in reflections.
 */
function ScaledEnvironment({ environment, scaleY = 1.5, offsetY = 0.14, intensity = 1.0 }) {
  const { gl, scene } = useThree()
  const isHdr = environment?.endsWith('.hdr') || environment?.endsWith('.exr')
  const texture = useEnvironment(isHdr ? { files: environment } : { preset: environment })

  useEffect(() => {
    if (!texture) return

    const envScene = new THREE.Scene()
    const geo = new THREE.SphereGeometry(100, 64, 64)
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        envMap: { value: texture },
        scaleY: { value: scaleY },
        offsetY: { value: offsetY },
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D envMap;
        uniform float scaleY;
        uniform float offsetY;
        varying vec3 vWorldPos;
        #define PI 3.14159265359
        void main() {
          vec3 dir = normalize(vWorldPos);
          dir.y = dir.y * scaleY + offsetY;
          dir = normalize(dir);
          float u = atan(dir.z, dir.x) / (2.0 * PI) + 0.5;
          float v = asin(clamp(dir.y, -1.0, 1.0)) / PI + 0.5;
          gl_FragColor = texture2D(envMap, vec2(u, v));
        }
      `,
      side: THREE.BackSide,
    })
    envScene.add(new THREE.Mesh(geo, mat))

    // Use a high-resolution CubeCamera instead of the downscaled PMREMGenerator
    const cubeRenderTarget = new THREE.WebGLCubeRenderTarget(1024, {
      generateMipmaps: true,
      minFilter: THREE.LinearMipmapLinearFilter,
      type: THREE.HalfFloatType, // <--- Preserves HDR values!
      colorSpace: THREE.LinearSRGBColorSpace,
    })
    const cubeCamera = new THREE.CubeCamera(0.1, 1000, cubeRenderTarget)
    cubeCamera.update(gl, envScene)

    scene.environment = cubeRenderTarget.texture
    scene.environmentIntensity = intensity

    geo.dispose()
    mat.dispose()

    return () => {
      cubeRenderTarget.dispose()
      scene.environment = null
    }
  }, [texture, scaleY, offsetY, gl, scene])

  return null
}

export default TrailerViewer

