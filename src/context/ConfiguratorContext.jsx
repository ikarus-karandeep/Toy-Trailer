import { createContext, useContext, useState, useMemo, useCallback, useEffect, useRef } from 'react'
import { usePricing } from '../hooks/usePricing'
import { INTERIOR_HEIGHT_OPTIONS } from '../constants/configData'

const makeToggle = (setter) => (id) =>
  setter(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])

const ConfiguratorContext = createContext(null)

export function ConfiguratorProvider({ children, initialConfig: ic = {} }) {
  const [activeTab, setActiveTab] = useState('SIZE & CAPACITY')
  const [viewMode, setViewMode] = useState('EXTERIOR')
  const [summaryOpen, setSummaryOpen] = useState(false)
  const [quoteModalOpen, setQuoteModalOpen] = useState(false)
  const [packageId, setPackageId] = useState(ic.packageId ?? null)
  const [focusedCamera, setFocusedCameraName] = useState(null)
  const [focusedCameraTrigger, setFocusedCameraTrigger] = useState(0)

  const setFocusedCamera = useCallback(() => {
    // Temporarily disabled: prevent option selection from triggering camera hotspots
    // setFocusedCameraName(val)
    // if (val) setFocusedCameraTrigger(t => t + 1)
  }, [])

  const [cameraResetTrigger, setCameraResetTrigger] = useState(0)
  const triggerCameraReset = useCallback(() => setCameraResetTrigger(t => t + 1), [])


  // Size & Capacity
  const [width, setWidth] = useState(ic.width ?? '8.5ft')
  const [length, setLength] = useState(() => {
    const initLen = ic.length ?? '32'
    const isGN = (ic.width === '8.5ftgn') || (ic.frontStyle && ic.frontStyle.toLowerCase().includes('gooseneck'))
    if (isGN && parseInt(initLen, 10) < 28) return '28'
    return initLen
  })
  const [frameSize, setFrameSize] = useState(ic.frameSize ?? '6in')
  const [axleCount, setAxleCount] = useState(ic.axleCount ?? 'tandem')
  const [axleSuspension, setAxleSuspension] = useState(ic.axleSuspension ?? 'torsion')
  const [axleCapacity, setAxleCapacity] = useState(ic.axleCapacity ?? '7000lb')
  const [interiorHeight, setInteriorHeight] = useState(ic.interiorHeight ?? '8ft6')
  const [spreadAxle, setSpreadAxle] = useState(ic.spreadAxle ?? false)

  // Automatically select 'torsion' suspension when spread axle is turned on
  const isFirstSpreadAxle = useRef(true);
  useEffect(() => {
    if (isFirstSpreadAxle.current) {
      isFirstSpreadAxle.current = false;
      return;
    }
    if (spreadAxle) {
      setAxleSuspension('torsion');
    }
  }, [spreadAxle])
  const [axleAngled, setAxleAngled] = useState(ic.axleAngled ?? false)
  const [axleAtp, setAxleAtp] = useState(ic.axleAtp ?? false)
  // axleRating is DERIVED from axleCount + axleSuspension + axleCapacity
  // so the 3-D model (which reads axleRating) stays in sync automatically.
  const axleRating = useMemo(() => {
    return `${axleCapacity}-${axleSuspension}`;
  }, [axleSuspension, axleCapacity])

  // Exterior
  const [exteriorFinish, setExteriorFinish] = useState(ic.exteriorFinish ?? null)
  const [selectedColor, setSelectedColor] = useState(ic.selectedColor ?? 'black')
  const [exteriorAccessories, setExteriorAccessories] = useState(ic.exteriorAccessories && ic.exteriorAccessories !== 'rearwings' ? ic.exteriorAccessories : null)
  const [frontStyle, setFrontStyle] = useState(ic.frontStyle ?? 'vnose24')
  const [roofBuild, setRoofBuild] = useState(ic.roofBuild ?? 'onepieceroof')
  const [protectionType, setProtectionType] = useState(ic.protectionType ?? null)
  const [protectionSize, setProtectionSize] = useState(ic.protectionSize ?? '24')
  const [frontProtection, setFrontProtection] = useState(ic.frontProtection ?? 'polishedcaps')
  const [lugType, setLugType] = useState(ic.lugType ?? '5lug')
  const [tireSize, setTireSize] = useState(ic.tireSize ?? '15')
  const [wheelType, setWheelType] = useState(ic.wheelType ?? 'standardsilver')
  const [spareTire, setSpareTire] = useState(ic.spareTire ?? false)
  const [sideDoorsType, setSideDoorsType] = useState(ic.sideDoorsType ?? 'flatpanel')
  const [driverSideDoor, setDriverSideDoor] = useState(() => {
    const initLen = parseFloat(ic.length ?? '32')
    if (initLen < 16) return 'none'
    const d = ic.driverSideDoor ?? 'none'
    if (initLen < 18 && d === '48x78') return 'none'
    return d
  })
  const [passengerSideDoor, setPassengerSideDoor] = useState(() => {
    const initLen = parseFloat(ic.length ?? '32')
    if (initLen < 16) return 'none'
    const p = ic.passengerSideDoor ?? '36x72'
    if (initLen < 18 && p === '48x78') return 'none'
    return p
  })
  const prevSideDoorsRef = useRef((() => {
    const initLen = parseFloat(ic.length ?? '32')
    if (initLen < 16) {
      const prevD = ic.driverSideDoor ?? 'none'
      const prevP = ic.passengerSideDoor ?? '36x72'
      if (prevD !== 'none' || prevP !== 'none') {
        return { driver: prevD, passenger: prevP }
      }
    }
    return null
  })())
  const prev48x78DoorsRef = useRef((() => {
    const initLen = parseFloat(ic.length ?? '32')
    if (initLen < 18) {
      return {
        driver: ic.driverSideDoor === '48x78',
        passenger: ic.passengerSideDoor === '48x78',
      }
    }
    return { driver: false, passenger: false }
  })())
  const prevDriverDoorBeforeBathCabRef = useRef(null)
  const [sideDoorBarLock, setSideDoorBarLock] = useState(ic.sideDoorBarLock ?? false)

  // Interior
  const [floor, setFloor] = useState(ic.floor ?? '34plywood')
  const [floorFraming, setFloorFraming] = useState(ic.floorFraming ?? '16oc')
  const [floorOverlay, setFloorOverlay] = useState(ic.floorOverlay && ic.floorOverlay !== 'atp' && ic.floorOverlay !== 'tile' ? ic.floorOverlay : 'plywood')
  const [floorInsulation, setFloorInsulation] = useState(ic.floorInsulation ?? null)
  const [walls, setWalls] = useState(ic.walls ?? '38plywood')
  const [wallColor, setWallColor] = useState(ic.wallColor ?? 'pewter')
  const [ceiling, setCeiling] = useState(ic.ceiling ?? 'white_metal_ceiling')
  const [ceilingColor, setCeilingColor] = useState(ic.ceilingColor ?? 'pewter')
  const [wallInsulation, setWallInsulation] = useState(ic.wallInsulation ?? null)
  const [ceilingInsulation, setCeilingInsulation] = useState(ic.ceilingInsulation ?? null)
  const [atpWheelWells, setAtpWheelWells] = useState(ic.atpWheelWells ?? false)
  const [cabinets, setCabinetsRaw] = useState(() => {
    const initLen = parseFloat(ic.length ?? '32')
    const initCabs = ic.cabinets ?? ['frontbase36']
    if (initLen < 20) return initCabs.filter(c => c !== 'frontbase36' && c !== 'frontoverhead16')
    return initCabs
  })
  const prevFrontCabinetsRef = useRef((() => {
    const initLen = parseFloat(ic.length ?? '32')
    const initCabs = ic.cabinets ?? ['frontbase36']
    if (initLen < 20) {
      const removed = initCabs.filter(c => c === 'frontbase36' || c === 'frontoverhead16')
      return removed.length > 0 ? removed : null
    }
    return null
  })())
  const [blackoutCabinetDoors, setBlackoutCabinetDoors] = useState(ic.blackoutCabinetDoors ?? false)
  const [atpCabinets, setAtpCabinets] = useState(ic.atpCabinets ?? false)
  const [cabinetColor, setCabinetColor] = useState(ic.cabinetColor ?? 'black')

  const [toolBox, setToolBox] = useState(ic.toolBox ?? 'none')
  const [leftSide, setLeftSide] = useState(ic.leftSide ?? true)
  const [rightSide, setRightSide] = useState(ic.rightSide ?? true)

  // Systems
  const [electrical, setElectrical] = useState(ic.electrical ?? 'none')
  const [battery, setBattery] = useState(ic.battery ?? '12vbatterybox')
  const [lights, setLightsRaw] = useState(ic.lights ?? ['dome'])
  const [interiorLights, setInteriorLights] = useState(ic.interiorLights ?? { '12vleddome': 1, '12vflatpanel': 0 })
  const [ledRope, setLedRope] = useState(ic.ledRope ?? false)
  const [ventilation, setVentilation] = useState(ic.ventilation ?? 'none')
  const [climateControl, setClimateControl] = useState(ic.climateControl ?? 'none')
  const [acPrep, setAcPrep] = useState(ic.acPrep ?? false)
  const [receptacles, setReceptacles] = useState(ic.receptacles ?? { '110vinterior': 0, '110vgfi': 0 })



  const [exteriorLights, setExteriorLights] = useState(ic.exteriorLights ?? [])

  // Loading
  const [rampType, setRampType] = useState(ic.rampType ?? 'doublereardoors')
  const [atpRamp, setAtpRamp] = useState(ic.atpRamp ?? true)



  const [rearDoor, setRearDoor] = useState(ic.rearDoor ?? true)
  const [tieDowns, setTieDownsRaw] = useState(() => (ic.tieDowns ? ic.tieDowns.filter(t => t !== 'drings') : []))
  const [dRings, setDRings] = useState(() => {
    const initial = ic.dRings ? { ...ic.dRings } : {};
    delete initial.drings;
    delete initial.walldrings;
    const hasFloor = ic.tieDowns?.includes('floordrings');
    return {
      floordrings: initial.floordrings !== undefined ? initial.floordrings : (hasFloor ? 1 : 0),
    };
  })
  const [eTracks, setETracks] = useState(() => {
    const fromIc = ic.eTracks || {};
    return {
      wall: fromIc.wall !== undefined ? fromIc.wall : (ic.tieDowns?.includes('wall') ? 1 : 0),
      floor: fromIc.floor !== undefined ? fromIc.floor : (ic.tieDowns?.includes('floor') ? 1 : 0),
    };
  })
  const [jacks, setJacksRaw] = useState(ic.jacks ?? [])

  // Add-Ons
  const [waterPackage, setWaterPackage] = useState(ic.waterPackage ?? 'largewater')
  const [bathroom, setBathroom] = useState(() => {
    const initLen = parseFloat(ic.length ?? '32')
    if (initLen <= 22) return null
    return ic.bathroom ?? null
  })
  const prevBathroomRef = useRef((() => {
    const initLen = parseFloat(ic.length ?? '32')
    if (initLen <= 22) return ic.bathroom ?? '36x36'
    return null
  })())
  const [awning, setAwningRaw] = useState(ic.awning ?? [])
  const [sinkPackage, setSinkPackage] = useState(ic.sinkPackage ?? null)

  // Front Style addons (Front Style node graph)
  const [angledLights, setAngledLights] = useState(ic.angledLights ?? false)
  const [stairs, setStairs] = useState(ic.stairs ?? false)
  const [vNoseETrack, setVNoseETrack] = useState(ic.vNoseETrack ?? false)
  const [batteryBox, setBatteryBox] = useState(ic.batteryBox ?? false)
  const [lShapeCounter, setLShapeCounter] = useState(ic.lShapeCounter ?? false)
  const [genDoor, setGenDoor] = useState(ic.genDoor ?? false)

  // Base addons (Base node graph)
  const [escapeDoor, setEscapeDoor] = useState(ic.escapeDoor ?? 'none')
  const [concessionDoor, setConcessionDoor] = useState(ic.concessionDoor ?? 'none')
  const [glassScreen, setGlassScreen] = useState(ic.glassScreen ?? false)
  const [generatorBox, setGeneratorBox] = useState(ic.generatorBox ?? 'none')
  const [concessionWidth, setConcessionWidth] = useState(ic.concessionWidth ?? '72in')
  const [concessionHeight, setConcessionHeight] = useState(ic.concessionHeight ?? '36in')
  const [windows, setWindows] = useState(ic.windows ?? {
    vertical: 0,
    horizontal: 0,
    egress: 0,
  })
  const [windowSizes, setWindowSizes] = useState(ic.windowSizes ?? {
    vertical: '15x30',
    horizontal: '50x30',
    egress: '30x30',
  })

  // Cabinet Addons
  const [winchSystem, setWinchSystem] = useState(ic.winchSystem ?? false)

  // Height auto assignments
  const isFirstHeightRender = useRef(true);
  useEffect(() => {
    const heightIndex = INTERIOR_HEIGHT_OPTIONS.findIndex(o => o.id === interiorHeight);
    if (heightIndex >= 2) {
      setRampType('superduty');
    }

  }, [interiorHeight, setRampType]);

  // Awning length clamping based on trailer length
  useEffect(() => {
    if (!length || !awning || awning.length === 0) return;
    const trailerLen = parseInt(length);
    const currentAwning = parseInt(awning[0]);

    const isInvalid = currentAwning > trailerLen ||
      (currentAwning >= 24 && trailerLen < 32) ||
      (currentAwning >= 18 && currentAwning <= 22 && trailerLen <= 28) ||
      (currentAwning === 16 && trailerLen <= 26);

    if (isInvalid) {
      const validOptions = [8, 10, 12, 14, 16, 18, 20, 22, 24].filter(v => {
        if (v >= 24 && trailerLen < 32) return false;
        if (v >= 18 && v <= 22 && trailerLen <= 28) return false;
        if (v === 16 && trailerLen <= 26) return false;
        return v <= trailerLen;
      });
      if (validOptions.length > 0) {
        setAwningRaw([`${validOptions[validOptions.length - 1]}ft`]);
      } else {
        setAwningRaw([]);
      }
    }
  }, [length, awning, setAwningRaw]);

  // System/Exterior Addons (from Addons node graph)
  const [pitPack, setPitPack] = useState(ic.pitPack ?? false)
  const pitPackSnapshotRef = useRef(null)
  const [extendedTripleTongue, setExtendedTripleTongue] = useState(ic.extendedTripleTongue ?? false)
  const [radioPackageSpeaker, setRadioPackageSpeaker] = useState(ic.radioPackageSpeaker ?? false)
  const [rearSpoiler, setRearSpoiler] = useState(ic.rearSpoiler ?? false)

  // Structural / Exterior Addons
  const [ladderRacks, setLadderRacks] = useState(ic.ladderRacks ?? false)
  const [sidewallVents, setSidewallVents] = useState(ic.sidewallVents ?? false)
  const [recessedTireBox, setRecessedTireBox] = useState(ic.recessedTireBox ?? true)
  const [interiorTireMount, setInteriorTireMount] = useState(ic.interiorTireMount ?? false)

  const [showDimensions, setShowDimensions] = useState(false)
  const [showWireframe, setShowWireframe] = useState(false)

  // Door vs Cabinet conflict resolution (Always active across all panels)
  useEffect(() => {
    const hasPassengerDoor = (passengerSideDoor && passengerSideDoor !== 'none');
    const hasDriverSideConflict = (driverSideDoor && driverSideDoor !== 'none');

    if (hasPassengerDoor && cabinets.includes('fullheight')) {
      setCabinetsRaw(prev => prev.filter(c => c !== 'fullheight'));
    }

    // (Removed auto-stripping of wallrun cabinets on driverSideDoor per user request)

    // (Removed auto-stripping of wallrun cabinets on length < 24 to preserve user selection)

    // (Removed auto-stripping of wallrun cabinets on genDoor/escapeDoor/concessionDoor per user request)

    const hasWheelWallConflict =
      (escapeDoor && escapeDoor !== 'none') ||
      (concessionDoor === 'driver');

    if (hasWheelWallConflict && cabinets.includes('wheelwallcabinet')) {
      setCabinetsRaw(prev => prev.filter(c => c !== 'wheelwallcabinet'));
    }
  }, [driverSideDoor, passengerSideDoor, escapeDoor, concessionDoor, genDoor, length, cabinets, setCabinetsRaw]);


  // Windows & Doors conflict resolution
  useEffect(() => {
    if (concessionDoor === 'driver' && escapeDoor !== 'none') {
      setEscapeDoor('none');
    }
    if (escapeDoor !== 'none' && concessionDoor === 'driver') {
      setConcessionDoor('none');
    }
    if (concessionDoor === 'passenger') {
      if (windows.vertical > 0 || windows.horizontal > 0 || windows.egress > 0) {
        setWindows({ vertical: 0, horizontal: 0, egress: 0 });
      }
    }
    if (concessionDoor === 'none' && glassScreen) {
      setGlassScreen(false);
    }
  }, [concessionDoor, escapeDoor, windows, glassScreen, setEscapeDoor, setConcessionDoor, setWindows, setGlassScreen]);

  // Awning vs Concession Width conflict resolution
  useEffect(() => {
    if (awning?.length > 0 && awning[0] === '8ft' && concessionWidth === '96in') {
      setConcessionWidth('72in');
    }
  }, [awning, concessionWidth, setConcessionWidth]);

  // Sink package requires a bathroom
  useEffect(() => {
    const hasBath = Boolean(bathroom && bathroom !== 'none');
    if (!hasBath && sinkPackage) {
      setSinkPackage(null);
    }
  }, [bathroom, sinkPackage]);

  // Jacks conflict resolution
  useEffect(() => {
    const isGooseneck = width === '8.5ftgn' || (frontStyle && frontStyle.toLowerCase().includes('gooseneck'));
    if (isGooseneck && jacks.includes('5000relectric')) {
      setJacksRaw(prev => prev.filter(j => j !== '5000relectric'));
    }
  }, [width, frontStyle, jacks, setJacksRaw]);

  // Gooseneck minimum length enforcement (shortest length is 28)
  useEffect(() => {
    const isGooseneck = width === '8.5ftgn' || (frontStyle && frontStyle.toLowerCase().includes('gooseneck'));
    if (isGooseneck && parseInt(length, 10) < 28) {
      setLength('28');
    }
  }, [width, frontStyle, length]);

  // Triple axle is not available on 7ft trailers
  useEffect(() => {
    if (width === '7ft' && axleCount === 'triple') {
      setAxleCount('tandem');
    }
  }, [width, axleCount]);

  // Side doors require a minimum length of 16ft; 48x78 door requires a minimum length of 18ft.
  // Remember previously active doors (including 48x78) so they restore when length increases.
  useEffect(() => {
    const len = parseFloat(length);
    if (len < 16) {
      if (driverSideDoor !== 'none' || passengerSideDoor !== 'none') {
        if (driverSideDoor === '48x78') prev48x78DoorsRef.current.driver = true;
        if (passengerSideDoor === '48x78') prev48x78DoorsRef.current.passenger = true;
        prevSideDoorsRef.current = {
          driver: driverSideDoor,
          passenger: passengerSideDoor,
        };
        if (driverSideDoor !== 'none') setDriverSideDoor('none');
        if (passengerSideDoor !== 'none') setPassengerSideDoor('none');
      }
    } else {
      if (prevSideDoorsRef.current) {
        const { driver, passenger } = prevSideDoorsRef.current;
        prevSideDoorsRef.current = null;
        if (driver !== 'none') {
          if (len < 18 && driver === '48x78') {
            prev48x78DoorsRef.current.driver = true;
            setDriverSideDoor('none');
          } else {
            setDriverSideDoor(driver);
          }
        }
        if (passenger !== 'none') {
          if (len < 18 && passenger === '48x78') {
            prev48x78DoorsRef.current.passenger = true;
            setPassengerSideDoor('none');
          } else {
            setPassengerSideDoor(passenger);
          }
        }
      } else if (len < 18) {
        if (driverSideDoor === '48x78') {
          prev48x78DoorsRef.current.driver = true;
          setDriverSideDoor('none');
        }
        if (passengerSideDoor === '48x78') {
          prev48x78DoorsRef.current.passenger = true;
          setPassengerSideDoor('none');
        }
      } else {
        if (prev48x78DoorsRef.current.driver) {
          prev48x78DoorsRef.current.driver = false;
          setDriverSideDoor('48x78');
        }
        if (prev48x78DoorsRef.current.passenger) {
          prev48x78DoorsRef.current.passenger = false;
          setPassengerSideDoor('48x78');
        }
      }
    }
  }, [length, driverSideDoor, passengerSideDoor]);

  // Bathrooms are disabled on trailers 22ft length and under;
  // remember previously active bathroom so it restores when length goes > 22ft.
  useEffect(() => {
    if (parseFloat(length) <= 22) {
      if (bathroom) {
        prevBathroomRef.current = bathroom;
        setBathroom(null);
      }
    } else if (prevBathroomRef.current) {
      const saved = prevBathroomRef.current;
      prevBathroomRef.current = null;
      setBathroom(saved);
    }
  }, [length, bathroom]);

  // Front cabinets require a minimum length of 20ft;
  // remember previously active front cabinets so they restore when length >= 20ft.
  useEffect(() => {
    if (parseFloat(length) < 20) {
      const frontCabs = cabinets.filter(c => c === 'frontbase36' || c === 'frontoverhead16');
      if (frontCabs.length > 0) {
        prevFrontCabinetsRef.current = frontCabs;
        setCabinetsRaw(cabinets.filter(c => c !== 'frontbase36' && c !== 'frontoverhead16'));
      }
    } else if (prevFrontCabinetsRef.current) {
      const saved = prevFrontCabinetsRef.current;
      prevFrontCabinetsRef.current = null;
      setCabinetsRaw(curr => [...new Set([...curr, ...saved])]);
    }
  }, [length, cabinets]);



  const [visitedTabs, setVisitedTabs] = useState(new Set(['SIZE & CAPACITY']))
  const markTabVisited = useCallback((tab) => setVisitedTabs(prev => new Set([...prev, tab])), [])
  const completionPercent = useMemo(() => Math.round((visitedTabs.size / 6) * 100), [visitedTabs])

  const pricing = usePricing({
    width, length, interiorHeight, axleAtp, axleCount, axleSuspension, axleCapacity, spreadAxle,
    electrical, battery, ventilation, climateControl, rampType, atpRamp,
    sideDoorsType, lights, interiorLights, exteriorLights, receptacles, tieDowns, jacks,
    waterPackage, bathroom, stairs, angledLights, vNoseETrack, batteryBox, sinkPackage,
    escapeDoor, generatorBox, winchSystem, extendedTripleTongue, radioPackageSpeaker,
    rearSpoiler, ladderRacks, sidewallVents, recessedTireBox, interiorTireMount,
    exteriorFinish, exteriorAccessories, frontStyle, roofBuild,
    protectionType, protectionSize, frontProtection, lugType, tireSize, wheelType,
    spareTire, floor, floorOverlay, floorInsulation, walls, ceiling, wallInsulation, ceilingInsulation, atpWheelWells, cabinets, blackoutCabinetDoors, atpCabinets, toolBox, dRings, eTracks,
    windows, acPrep, sideDoorBarLock, driverSideDoor, passengerSideDoor,
    concessionDoor, glassScreen, concessionWidth, concessionHeight
  })

  const totalPrice = pricing.totalPrice

  const toggleLight = useCallback(makeToggle(setLightsRaw), [])
  const toggleTieDown = useCallback(makeToggle(setTieDownsRaw), [])
  const toggleJack = useCallback(makeToggle(setJacksRaw), [])
  const toggleCabinet = useCallback(makeToggle(setCabinetsRaw), [])
  const toggleAwning = useCallback(makeToggle(setAwningRaw), [])

  const togglePitPack = useCallback(() => {
    const newValue = !pitPack
    setPitPack(newValue)
    if (newValue) {
      pitPackSnapshotRef.current = {
        cabinets: [...cabinets],
        walls,
        wallColor,
        ceiling,
        ceilingColor,
        exteriorFinish,
        blackoutCabinetDoors,
        floorOverlay,
        atpRamp,
        angledLights,
        electrical,
        battery,
      }
      setCabinetsRaw(prev => [...new Set([...prev.filter(c => c !== 'wallrun36' && c !== 'wallrun16'), 'frontbase36', 'frontoverhead16'])])
      setWalls('white_metal_walls')
      setWallColor('white')
      setCeiling('white_metal_ceiling')
      setCeilingColor('white')
      setExteriorFinish('blackout')
      setBlackoutCabinetDoors(true)
      setFloorOverlay('rtp')
      setAtpRamp(true)
      setAngledLights(true)
      setElectrical('50amp')
      setBattery('12vdeepcycle')
    } else {
      const prev = pitPackSnapshotRef.current
      if (prev) {
        setCabinetsRaw(curr => {
          const next = curr.filter(c => {
            if (c === 'frontbase36' && !prev.cabinets.includes('frontbase36')) return false
            if (c === 'frontoverhead16' && !prev.cabinets.includes('frontoverhead16')) return false
            return true
          })
          if (prev.cabinets.includes('wallrun36') && !next.includes('wallrun36') && !next.includes('frontbase36')) {
            next.push('wallrun36')
          }
          if (prev.cabinets.includes('wallrun16') && !next.includes('wallrun16') && !next.includes('frontoverhead16')) {
            next.push('wallrun16')
          }
          return next
        })
        if (walls === 'white_metal_walls') setWalls(prev.walls)
        if (wallColor === 'white') setWallColor(prev.wallColor)
        if (ceiling === 'white_metal_ceiling') setCeiling(prev.ceiling)
        if (ceilingColor === 'white') setCeilingColor(prev.ceilingColor)
        if (exteriorFinish === 'blackout') setExteriorFinish(prev.exteriorFinish)
        if (blackoutCabinetDoors === true) setBlackoutCabinetDoors(prev.blackoutCabinetDoors)
        if (floorOverlay === 'rtp') setFloorOverlay(prev.floorOverlay)
        if (atpRamp === true) setAtpRamp(prev.atpRamp)
        if (angledLights === true) setAngledLights(prev.angledLights)
        if (electrical === '50amp') setElectrical(prev.electrical)
        if (battery === '12vdeepcycle') setBattery(prev.battery)
      }
      pitPackSnapshotRef.current = null
    }
  }, [
    pitPack, cabinets, walls, wallColor, ceiling, ceilingColor, exteriorFinish, blackoutCabinetDoors,
    floorOverlay, atpRamp, angledLights, electrical, battery,
  ])

  const applyPackage = useCallback((pkgId, pkgConfig) => {
    setPackageId(pkgId);
    setPitPack(false);
    pitPackSnapshotRef.current = null;
    setExteriorAccessories(pkgConfig.exteriorAccessories ?? null);
    setRearSpoiler(pkgConfig.rearSpoiler ?? false);
    setWheelType(pkgConfig.wheelType ?? 'standardsilver');
    setAngledLights(pkgConfig.angledLights ?? false);
    setExteriorFinish(pkgConfig.exteriorFinish ?? null);

    // if (pkgConfig.exteriorFinish === 'blackout') {
    //   setSelectedColor('black');
    // } else {
    //   setSelectedColor('brandywine');
    // }

    const pkgTieDowns = (pkgConfig.tieDowns ?? []).filter(t => t !== 'drings');
    setTieDownsRaw(pkgTieDowns);
    setETracks(pkgConfig.eTracks ?? {
      wall: pkgTieDowns.includes('wall') ? 1 : 0,
      floor: pkgTieDowns.includes('floor') ? 1 : 0,
    });
    setDRings(pkgConfig.dRings ?? {
      floordrings: pkgTieDowns.includes('floordrings') ? 1 : 0,
    });
    setSpreadAxle(pkgConfig.spreadAxle ?? false);
    setAxleCapacity(pkgConfig.axleCapacity ?? '3500lb');
    setAxleSuspension(pkgConfig.axleSuspension ?? 'torsion');
    setCabinetsRaw(pkgConfig.cabinets ?? ['frontbase36']);
    setJacksRaw(pkgConfig.jacks ?? []);
    setElectrical(pkgConfig.electrical ?? '110v8space');
    setRecessedTireBox(pkgConfig.recessedTireBox ?? false);
    setClimateControl(pkgConfig.climateControl ?? 'none');
    setWalls(pkgConfig.walls ?? '38plywood');
    setWallColor(pkgConfig.wallColor ?? 'pewter');
    setCeiling(pkgConfig.ceiling ?? 'white_metal_ceiling');
    setCeilingColor(pkgConfig.ceilingColor ?? 'pewter');
  }, []);

  const value = useMemo(() => ({
    packageId, setPackageId, applyPackage,
    focusedCamera, setFocusedCamera, focusedCameraTrigger,
    cameraResetTrigger, triggerCameraReset,
    activeTab, setActiveTab,
    viewMode, setViewMode,
    summaryOpen, setSummaryOpen,
    width, setWidth,
    length, setLength,
    frameSize, setFrameSize,
    axleCount, setAxleCount,
    axleSuspension, setAxleSuspension,
    axleCapacity, setAxleCapacity,
    interiorHeight, setInteriorHeight,
    spreadAxle, setSpreadAxle,
    axleAngled, setAxleAngled,
    axleAtp, setAxleAtp,
    axleRating,
    exteriorFinish, setExteriorFinish,
    selectedColor, setSelectedColor,
    exteriorAccessories, setExteriorAccessories,
    frontStyle, setFrontStyle,
    roofBuild, setRoofBuild,
    protectionType, setProtectionType,
    protectionSize, setProtectionSize,
    frontProtection, setFrontProtection,
    lugType, setLugType,
    tireSize, setTireSize,
    wheelType, setWheelType,
    spareTire, setSpareTire,
    sideDoorsType, setSideDoorsType,
    driverSideDoor, setDriverSideDoor,
    passengerSideDoor, setPassengerSideDoor,
    sideDoorBarLock, setSideDoorBarLock,
    floor, setFloor,
    floorFraming, setFloorFraming,
    floorOverlay, setFloorOverlay,
    floorInsulation, setFloorInsulation,
    walls, setWalls,
    wallColor, setWallColor,
    ceiling, setCeiling,
    ceilingColor, setCeilingColor,
    wallInsulation, setWallInsulation,
    ceilingInsulation, setCeilingInsulation,
    atpWheelWells, setAtpWheelWells,
    cabinets, setCabinetsRaw, toggleCabinet,
    blackoutCabinetDoors, setBlackoutCabinetDoors,
    atpCabinets, setAtpCabinets,
    cabinetColor, setCabinetColor,
    toolBox, setToolBox,
    leftSide, setLeftSide,
    rightSide, setRightSide,
    electrical, setElectrical,
    battery, setBattery,
    lights, setLightsRaw, toggleLight,
    interiorLights, setInteriorLights,
    exteriorLights, setExteriorLights,
    ledRope, setLedRope,
    ventilation, setVentilation,
    climateControl, setClimateControl,
    acPrep, setAcPrep,
    receptacles, setReceptacles,
    rampType, setRampType,
    atpRamp, setAtpRamp,
    rearDoor, setRearDoor,
    tieDowns, setTieDownsRaw, toggleTieDown,
    dRings, setDRings,
    eTracks, setETracks,
    jacks, setJacksRaw, toggleJack,
    waterPackage, setWaterPackage,
    bathroom, setBathroom,
    awning, setAwningRaw, toggleAwning,
    sinkPackage, setSinkPackage,
    angledLights, setAngledLights,
    stairs, setStairs,
    vNoseETrack, setVNoseETrack,
    batteryBox, setBatteryBox,
    escapeDoor, setEscapeDoor,
    concessionDoor, setConcessionDoor,
    glassScreen, setGlassScreen,
    generatorBox, setGeneratorBox,
    concessionWidth, setConcessionWidth,
    concessionHeight, setConcessionHeight,
    lShapeCounter, setLShapeCounter,
    genDoor, setGenDoor,
    windows, setWindows,
    windowSizes, setWindowSizes,
    winchSystem, setWinchSystem,
    extendedTripleTongue, setExtendedTripleTongue,
    pitPack, setPitPack, togglePitPack,
    radioPackageSpeaker, setRadioPackageSpeaker,
    rearSpoiler, setRearSpoiler,
    ladderRacks, setLadderRacks,
    sidewallVents, setSidewallVents,
    recessedTireBox, setRecessedTireBox,
    interiorTireMount, setInteriorTireMount,
    showDimensions, setShowDimensions,
    showWireframe, setShowWireframe,
    pricing,
    totalPrice,
    completionPercent, markTabVisited,
    quoteModalOpen, setQuoteModalOpen,
  }), [
    packageId, applyPackage, activeTab, viewMode, summaryOpen, quoteModalOpen, focusedCamera, cameraResetTrigger, triggerCameraReset,
    width, length, frameSize, axleCount, axleSuspension, axleCapacity, interiorHeight,
    spreadAxle, axleAngled, axleAtp, axleRating,
    exteriorFinish, selectedColor, exteriorAccessories, frontStyle, sideDoorsType, driverSideDoor, passengerSideDoor, sideDoorBarLock, roofBuild, protectionType, protectionSize, frontProtection, lugType, tireSize, wheelType, spareTire,
    floor, floorFraming, floorOverlay, floorInsulation, walls, wallColor, ceiling, ceilingColor, wallInsulation, ceilingInsulation, atpWheelWells, cabinets, blackoutCabinetDoors, atpCabinets, cabinetColor, toolBox, leftSide, rightSide,
    electrical, battery, lights, interiorLights, exteriorLights, ledRope, ventilation, climateControl, acPrep, receptacles,
    rampType, atpRamp, rearDoor, tieDowns, dRings, eTracks, jacks,
    waterPackage, bathroom, awning, sinkPackage,
    angledLights, stairs, vNoseETrack, batteryBox,
    escapeDoor, concessionDoor, glassScreen, generatorBox, concessionWidth, concessionHeight, lShapeCounter, genDoor, winchSystem,
    windows, windowSizes,
    extendedTripleTongue, radioPackageSpeaker, rearSpoiler,
    pitPack, togglePitPack,
    ladderRacks, sidewallVents, recessedTireBox, interiorTireMount,
    showDimensions, showWireframe, visitedTabs, completionPercent, pricing, totalPrice,
    toggleLight, toggleTieDown, toggleJack, toggleCabinet, toggleAwning, markTabVisited,
  ])

  return (
    <ConfiguratorContext.Provider value={value}>
      {children}
    </ConfiguratorContext.Provider>
  )
}

export const useConfigurator = () => useContext(ConfiguratorContext)
