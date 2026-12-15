import { useState } from 'react'
import { useConfigurator } from '../context/ConfiguratorContext'
import {
  WIDTH_OPTIONS, LENGTH_OPTIONS, FLOOR_FRAMING_OPTIONS, INTERIOR_HEIGHT_OPTIONS, AXLE_RATING_OPTIONS,
  AXLE_SUSPENSION_OPTIONS, AXLE_CAPACITY_OPTIONS,
  ELECTRICAL_OPTIONS, OFF_GRID_POWER_OPTIONS, INTERIOR_LIGHTING_OPTIONS, EXTERIOR_LIGHTING_OPTIONS,
  RECEPTACLE_OPTIONS,
  PASSIVE_VENTILATION_OPTIONS, ROOFTOP_AC_OPTIONS, MINI_SPLIT_OPTIONS,
  REAR_ENTRANCE_OPTIONS, D_RINGS_OPTIONS, ADDITIONAL_D_RINGS_OPTIONS, E_TRACKS_OPTIONS, JACKS_OPTIONS,
  BATHROOM_PACKAGE_OPTIONS,
  EXTERIOR_FINISH_OPTIONS, COLOR_OPTIONS, FRONT_STYLE_OPTIONS,
  PROTECTION_TYPE_OPTIONS, PROTECTION_SIZE_OPTIONS, FRONT_PROTECTION_OPTIONS,
  WHEEL_TYPE_OPTIONS, FLOOR_MATERIAL_OPTIONS, FLOOR_OVERLAY_OPTIONS, FLOOR_INSULATION_OPTIONS,
  WALL_MATERIAL_OPTIONS, WALL_INSULATION_OPTIONS, CEILING_MATERIAL_OPTIONS, CEILING_INSULATION_OPTIONS,
  BASE_CABINET_OPTIONS, OVERHEAD_CABINET_OPTIONS, WALL_RUN_OPTIONS, FULL_HEIGHT_CABINET_OPTIONS, WHEEL_WALL_CABINET_OPTIONS, TOOL_BOX_OPTIONS,
  SIDE_DOOR_OPTIONS, ROOF_BUILD_OPTIONS, LUG_OPTIONS, TIRE_SIZE_OPTIONS, WATER_PACKAGE_OPTIONS, SINK_PACKAGE_OPTIONS, EXTERIOR_ACCESSORIES_OPTIONS, WINCH_OPTIONS, GENERATOR_BOX_OPTIONS, ESCAPE_DOOR_SIZE_OPTIONS, AWNING_OPTIONS
} from '../constants/configData'
import { getBaseTrailerPrice, getInteriorHeightPrice, getAxleConfigurationPrice } from '../hooks/usePricing'

const LIGHT_OPTIONS = [...INTERIOR_LIGHTING_OPTIONS, ...EXTERIOR_LIGHTING_OPTIONS];
const VENTILATION_OPTIONS = PASSIVE_VENTILATION_OPTIONS;
const CLIMATE_OPTIONS = [...ROOFTOP_AC_OPTIONS, ...MINI_SPLIT_OPTIONS];
const RAMP_OPTIONS = REAR_ENTRANCE_OPTIONS;
const TIE_DOWN_OPTIONS = [...D_RINGS_OPTIONS, ...ADDITIONAL_D_RINGS_OPTIONS, ...E_TRACKS_OPTIONS];
const PROTECTION_OPTIONS = [...PROTECTION_TYPE_OPTIONS, ...PROTECTION_SIZE_OPTIONS, ...FRONT_PROTECTION_OPTIONS];
const WHEEL_OPTIONS = WHEEL_TYPE_OPTIONS;
const FLOOR_OPTIONS = [...FLOOR_MATERIAL_OPTIONS, ...FLOOR_OVERLAY_OPTIONS, ...FLOOR_INSULATION_OPTIONS];
const WALL_OPTIONS = [...WALL_MATERIAL_OPTIONS, ...WALL_INSULATION_OPTIONS];
const CEILING_OPTIONS = [...CEILING_MATERIAL_OPTIONS, ...CEILING_INSULATION_OPTIONS];
const CABINET_OPTIONS = [...BASE_CABINET_OPTIONS, ...OVERHEAD_CABINET_OPTIONS, ...WALL_RUN_OPTIONS, ...FULL_HEIGHT_CABINET_OPTIONS, ...WHEEL_WALL_CABINET_OPTIONS];
const BATTERY_OPTIONS = OFF_GRID_POWER_OPTIONS;
const BATHROOM_OPTIONS = BATHROOM_PACKAGE_OPTIONS;
const RECEPTACLE_OPTIONS_ALL = RECEPTACLE_OPTIONS;

const TABS = ['TRAILER BUILD', 'CONFIGURATIONS', 'INTERIOR', 'ADD-ONS', 'APPEARANCE']
const find = (opts, id) => opts.find(o => o.id === id)

function LineItem({ label, price, unitPrice, qty, onRemove, subtext }) {
  return (
    <div className="flex items-center justify-between bg-[#252525] rounded-lg px-4 py-3">
      <div className="flex flex-col gap-0.5 min-w-0">
        <span className="text-white text-xs font-semibold tracking-widest uppercase">{label}</span>
        {subtext && (
          <span className="text-gray-400 text-[11px] tracking-wider mt-0.5">{subtext}</span>
        )}
        {qty > 1 && unitPrice != null && (
          <span className="text-gray-500 text-[10px] tracking-wider">${unitPrice.toLocaleString()} each × {qty}</span>
        )}
      </div>
      <div className="flex items-center gap-3 shrink-0 ml-3">
        {price != null && (
          <span className="text-[#DA634B] text-sm font-bold">+${price.toLocaleString()}</span>
        )}
        {onRemove && (
          <button onClick={onRemove} className="text-gray-500 hover:text-red-400 transition-colors">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        )}
      </div>
    </div>
  )
}

export default function SummaryPanel() {
  const ctx = useConfigurator()
  const { summaryOpen, setSummaryOpen, totalPrice, setQuoteModalOpen } = ctx
  const [activeTab, setActiveTab] = useState('TRAILER BUILD')
  const [instructions, setInstructions] = useState('')

  if (!summaryOpen) return null

  const getItems = () => {
    const {
      width, length, interiorHeight, axleAngled, axleAtp, axleRating, axleCount, axleSuspension, axleCapacity,
      electrical, battery, lights, toggleLight, ventilation, climateControl,
      rampType, atpRamp, rearDoor, tieDowns, toggleTieDown, dRings, setDRings, eTracks, setETracks, jacks, toggleJack,
      waterPackage, setWaterPackage, bathroom, setBathroom, awning, toggleAwning, sinkPackage,
      exteriorFinish, selectedColor, exteriorAccessories, frontStyle, sideDoorsType, roofBuild, protectionType, protectionSize, frontProtection, lugType, tireSize, wheelType, spareTire, setSpareTire,
      floor, walls, ceiling, cabinets, toggleCabinet, toolBox, stairs, setStairs,
      angledLights, setAngledLights, vNoseETrack, setVNoseETrack, batteryBox, setBatteryBox,
      escapeDoor, setEscapeDoor, generatorBox, setGeneratorBox, winchSystem, setWinchSystem,
      sideDoorBarLock, setSideDoorBarLock, concessionDoor, setConcessionDoor,
      driverSideDoor, passengerSideDoor,
      extendedTripleTongue, setExtendedTripleTongue, radioPackageSpeaker, setRadioPackageSpeaker, rearSpoiler, setRearSpoiler,
      ladderRacks, setLadderRacks, sidewallVents, setSidewallVents, recessedTireBox, setRecessedTireBox, interiorTireMount, setInteriorTireMount
    } = ctx

    if (activeTab === 'TRAILER BUILD') {
      const items = []
      const w = find(WIDTH_OPTIONS, width);
      const l = find(LENGTH_OPTIONS, length);
      if (w && l) {
        const wFormatted = w.label.replace('FT', '').replace(/ GN| GOOSENECK/gi, '').trim();
        const lFormatted = l.label.replace("'", '');
        const comboLabel = w.id === '8.5ftgn'
          ? `${wFormatted} x ${lFormatted} ft Gooseneck`
          : `${wFormatted} x ${lFormatted} ft`;
        items.push({ label: comboLabel, price: getBaseTrailerPrice(width, length) });
      }
      const h = find(INTERIOR_HEIGHT_OPTIONS, interiorHeight);
      if (h && !h.isStandard) {
        items.push({ label: `HEIGHT: ${h.label}`, price: getInteriorHeightPrice(interiorHeight, length) })
      }

      const susp = find(AXLE_SUSPENSION_OPTIONS, axleSuspension);
      const cap = find(AXLE_CAPACITY_OPTIONS, axleCapacity);

      const combinedAxlePrice = getAxleConfigurationPrice(axleCount, axleSuspension, axleCapacity, length);
      if (combinedAxlePrice > 0 || (susp && !susp.isStandard) || (cap && !cap.isStandard)) {
        items.push({
          label: `AXLE: ${axleCount.toUpperCase()} ${cap ? cap.label : ''} ${susp ? susp.label : ''}`,
          price: combinedAxlePrice
        });
      }

      if (ctx.spreadAxle) {
        if (ctx.axleCount === 'triple') {
          items.push({ label: 'SPREAD AXLE — TRIPLE', price: 505, subtext: 'Extended wheelbase, triple config', onRemove: () => ctx.setSpreadAxle(false) });
        } else {
          items.push({ label: 'SPREAD AXLE — TANDEM', price: 338, subtext: 'Extended wheelbase — wider stance, better stability, premium look', onRemove: () => ctx.setSpreadAxle(false) });
        }
      }
      const ff = find(FLOOR_FRAMING_OPTIONS, ctx.floorFraming);
      if (ff) {
        items.push({
          label: `FLOOR FRAMING: ${ff.label}`,
          price: ff.price ?? null,
          subtext: ff.id === '12oc' ? '12" on-center floor framing: stronger floor for heavy loads' : 'Standard cross members',
          ...(ff.id !== '16oc' ? { onRemove: () => ctx.setFloorFraming('16oc') } : {}),
        });
      }
      return items
    }
    if (activeTab === 'CONFIGURATIONS') {
      const items = []
      const e = find(ELECTRICAL_OPTIONS, electrical); if (e) items.push({ label: e.label, price: e.price })
      const b = find(BATTERY_OPTIONS, battery); if (b) items.push({ label: b.label, price: b.price })
      const v = find(VENTILATION_OPTIONS, ventilation); if (v && v.id !== 'none') items.push({ label: v.label, price: v.price })
      if (ctx.acPrep) items.push({ label: 'WIRE & BRACE FOR A/C (PREP ONLY)', price: 70, onRemove: () => ctx.setAcPrep(false) })
      const cc = find(CLIMATE_OPTIONS, climateControl); if (cc && cc.id !== 'none') items.push({ label: cc.label, price: cc.price })
      const r = find(RAMP_OPTIONS, rampType); if (r) items.push({ label: r.label, price: r.price })
      if (atpRamp) { items.push({ label: 'ATP/RTP RAMP & FLAP', price: 270, subtext: 'Matching diamond plate on the ramp surface', onRemove: () => ctx.setAtpRamp(false) }) }

      if (driverSideDoor === '48x78') {
        items.push({ label: '48" X 78" SIDE DOOR UPGRADE', price: 120, onRemove: () => ctx.setDriverSideDoor('36x78') });
      }

      if (passengerSideDoor === '36x78' || passengerSideDoor === '36x72') {
        items.push({ label: 'ADDITIONAL 36" SIDE DOOR', price: 295, onRemove: () => ctx.setPassengerSideDoor('none') });
      } else if (passengerSideDoor === '48x78') {
        items.push({ label: 'ADDITIONAL 48" X 78" SIDE DOOR', price: 335, onRemove: () => ctx.setPassengerSideDoor('none') });
      }

      // if (sideDoorBarLock) {
      //   items.push({ label: 'BAR LOCK ON SIDE DOOR', price: 60, onRemove: () => setSideDoorBarLock(false) });
      // }
      // Skip IDs managed by the quantity-based interiorLights and exteriorLights objects
      const interiorLightIds = new Set(Object.keys(ctx.interiorLights || {}));
      const exteriorLightIds = new Set(ctx.exteriorLights || []);
      lights.forEach(id => {
        if (interiorLightIds.has(id) || exteriorLightIds.has(id)) return; // handled below with qty × price
        const o = find(LIGHT_OPTIONS, id);
        if (o && o.price) items.push({ label: o.label, price: o.price, onRemove: () => toggleLight(id) });
      })
      // Interior lights (quantity-based)
      if (ctx.interiorLights) {
        Object.entries(ctx.interiorLights).forEach(([id, qty]) => {
          if (qty > 0) {
            const o = find([...INTERIOR_LIGHTING_OPTIONS], id);
            if (o && typeof o.price === 'number') {
              items.push({ label: o.label, price: o.price * qty, unitPrice: o.price, qty });
            }
          }
        });
      }
      // Exterior lights (boolean array)
      if (ctx.exteriorLights) {
        ctx.exteriorLights.forEach(id => {
          const o = find([...EXTERIOR_LIGHTING_OPTIONS], id);
          if (o && o.price != null) {
            items.push({ label: o.label, price: Number(o.price), onRemove: () => ctx.setExteriorLights(prev => prev.filter(i => i !== id)) });
          }
        });
      }
      // Receptacles (quantity-based)
      if (ctx.receptacles) {
        Object.entries(ctx.receptacles).forEach(([id, qty]) => {
          if (qty > 0) {
            const o = find([...RECEPTACLE_OPTIONS_ALL], id);
            if (o && typeof o.price === 'number') {
              items.push({ label: o.label, price: o.price * qty, unitPrice: o.price, qty });
            }
          }
        });
      }
      tieDowns.forEach(id => {
        const o = find(TIE_DOWN_OPTIONS, id);
        if (o) {
          if (id === 'wall' || id === 'floor') {
            const len = parseInt(ctx.length) || 0;
            const qty = (ctx.eTracks && typeof ctx.eTracks[id] === 'number' && ctx.eTracks[id] > 0) ? ctx.eTracks[id] : 1;
            const price = (o.price || 0) * len * qty;
            const label = qty > 1 ? `${qty} rows (${len}' each) ${o.label}` : `${len}'x ${o.label}`;
            items.push({
              label,
              price,
              unitPrice: (o.price || 0) * len,
              qty,
              onRemove: () => {
                toggleTieDown(id);
                if (ctx.setETracks) ctx.setETracks(prev => ({ ...prev, [id]: 0 }));
              }
            });
          } else {
            const qty = (ctx.dRings && typeof ctx.dRings[id] === 'number' && ctx.dRings[id] > 0) ? ctx.dRings[id] : 1;
            items.push({
              label: qty > 1 ? `${qty}x ${o.label}` : o.label,
              price: (o.price || 0) * qty,
              unitPrice: o.price || 0,
              qty,
              onRemove: () => {
                toggleTieDown(id);
                if (ctx.setDRings) ctx.setDRings(prev => ({ ...prev, [id]: 0 }));
              }
            });
          }
        }
      })
      jacks.forEach(id => { const o = find(JACKS_OPTIONS, id); if (o) items.push({ label: o.label, price: o.price, onRemove: () => toggleJack(id) }) })
      return items
    }
    if (activeTab === 'INTERIOR') {
      const items = []
      const fl = find(FLOOR_OPTIONS, floor);
      if (fl && !fl.isStandard) {
        let flPrice = fl.price;
        if (floor === 'double34') flPrice *= (parseInt(length) || 0);
        items.push({ label: fl.label, price: flPrice, subtext: fl.subtext });
      }
      if (ctx.floorOverlay) {
        const fo = find(FLOOR_OPTIONS, ctx.floorOverlay);
        if (fo && !fo.isStandard) {
          let foPrice = fo.price || 0;
          if (['atp', 'rtp', 'coin'].includes(ctx.floorOverlay)) foPrice *= (parseInt(ctx.length) || 0);
          items.push({ label: `FLOOR OVERLAY: ${fo.label}`, price: foPrice, onRemove: () => ctx.setFloorOverlay('plywood') });
        }
      }
      if (ctx.floorInsulation) {
        const fi = find(FLOOR_OPTIONS, ctx.floorInsulation);
        if (fi) items.push({ label: `FLOOR INSULATION: ${fi.label}`, price: fi.price || 0, onRemove: () => ctx.setFloorInsulation(null) });
      }
      if (ctx.atpWheelWells) {
        items.push({ label: 'ATP COVERED WHEEL WELLS', price: 472, subtext: 'Diamond plate over axle humps', onRemove: () => ctx.setAtpWheelWells(false) });
      }
      const wa = find(WALL_OPTIONS, walls);
      if (wa && !wa.isStandard) {
        let waPrice = wa.price;
        if (['34plywood', 'white_metal_walls'].includes(walls)) waPrice *= (parseInt(length) || 0);
        const wallColorLabel = find(COLOR_OPTIONS, ctx.wallColor || 'pewter')?.label || 'Pewter';
        const waSubtext = walls === 'white_metal_walls'
          ? `Color: ${wallColorLabel}`
          : wa.subtext;
        items.push({ label: wa.label, price: waPrice, subtext: waSubtext });
      }
      if (ctx.wallInsulation) {
        const wi = find(WALL_OPTIONS, ctx.wallInsulation);
        if (wi) items.push({ label: `WALL INSULATION: ${wi.label}`, price: (wi.price || 0) * (parseInt(ctx.length) || 0), onRemove: () => ctx.setWallInsulation(null) });
      }
      const ce = find(CEILING_OPTIONS, ceiling);
      if (ce && !ce.isStandard) {
        let cePrice = ce.price;
        if (['white_metal_ceiling'].includes(ceiling)) cePrice *= (parseInt(length) || 0);
        const ceilingColorLabel = find(COLOR_OPTIONS, ctx.ceilingColor || 'pewter')?.label || 'Pewter';
        const ceSubtext = ceiling === 'white_metal_ceiling'
          ? `Color: ${ceilingColorLabel}`
          : ce.subtext;
        items.push({ label: ce.label, price: cePrice, subtext: ceSubtext });
      }
      if (ctx.ceilingInsulation) {
        const ci = find(CEILING_OPTIONS, ctx.ceilingInsulation);
        if (ci) items.push({ label: `CEILING INSULATION: ${ci.label}`, price: (ci.price || 0) * (parseInt(ctx.length) || 0), onRemove: () => ctx.setCeilingInsulation(null) });
      }
      cabinets.forEach(id => {
        const o = find(CABINET_OPTIONS, id);
        if (o) {
          let price = o.price || 0;
          if (id === 'wallrun36' || id === 'wallrun16') price *= parseInt(ctx.length) || 0;
          else if (id === 'wheelwallcabinet') price = (ctx.axleCount === 'triple') ? 1890 : 1620;
          else if (id === 'frontbase36' || id === 'frontoverhead16') {
            const isVNose = ctx.frontStyle && ctx.frontStyle !== 'flatfront';
            if (!isVNose) price = 0;
          }
          const resolvedColorLabel = ctx.cabinetColor === 'exterior'
            ? `Matching Exterior (${find(COLOR_OPTIONS, ctx.selectedColor)?.label || 'Black'})`
            : (find(COLOR_OPTIONS, ctx.cabinetColor)?.label || 'Black');
          const subtext = ctx.blackoutCabinetDoors
            ? 'Blackout finish'
            : ctx.atpCabinets
              ? 'ATP Diamond Plate finish'
              : `Color: ${resolvedColorLabel}`;
          items.push({ label: o.label, price, subtext, onRemove: () => toggleCabinet(id) });
        }
      })
      if (ctx.atpCabinets && !ctx.blackoutCabinetDoors && cabinets.length > 0) {
        items.push({
          label: 'DIAMOND PLATE (ATP) CABINETS',
          price: 30 * (parseInt(ctx.length) || 0),
          subtext: '+$30/LFT upgrade',
          onRemove: () => ctx.setAtpCabinets(false),
        });
      }
      const tb = find(TOOL_BOX_OPTIONS, toolBox); if (tb && tb.id !== 'none') items.push({ label: `TOOL BOX: ${tb.label}`, price: tb.price })
      // Spare Tire / Recessed Tire Box
      if (spareTire) {
        let stPrice = 160;
        let stLabelExt = '5-lug';
        if (lugType === '6lug') { stPrice = 200; stLabelExt = '6-lug'; }
        else if (lugType === '8lug') { stPrice = 0; stLabelExt = '8-lug'; }
        items.push({ label: `SPARE TIRE (${stLabelExt})`, price: stPrice, subtext: 'Interior wall mounted', onRemove: () => setSpareTire(false) });
      }
      if (recessedTireBox) { items.push({ label: 'RECESSED TIRE BOX', price: 200, onRemove: () => setRecessedTireBox(false) }) }
      return items
    }
    if (activeTab === 'ADD-ONS') {
      const items = []

      const wp = find(WATER_PACKAGE_OPTIONS, waterPackage); if (wp && wp.id !== 'none') items.push({ label: wp.label, price: wp.price })
      if (sinkPackage) { const sp = find(SINK_PACKAGE_OPTIONS, sinkPackage); if (sp) items.push({ label: sp.label, price: sp.price, onRemove: () => ctx.setSinkPackage(null) }) }
      if (bathroom) { const o = find(BATHROOM_OPTIONS, bathroom); if (o) items.push({ label: o.label, price: o.price, onRemove: () => setBathroom(null) }) }
      if (stairs) { items.push({ label: 'ROOF LADDER', price: 150, onRemove: () => setStairs(false) }) }

      if (winchSystem) { items.push({ label: 'WINCH SYSTEM & BATTERY BOX', price: 0, onRemove: () => setWinchSystem(false) }) }
      if (batteryBox) { items.push({ label: 'BATTERY BOX', price: 120, onRemove: () => setBatteryBox(false) }) }
      if (escapeDoor && escapeDoor !== 'none') {
        const ed = find(ESCAPE_DOOR_SIZE_OPTIONS, escapeDoor);
        items.push({ label: ed ? ed.label : 'ESCAPE DOOR', price: ed ? ed.price : null, onRemove: () => setEscapeDoor('none') })
      }
      if (concessionDoor && concessionDoor !== 'none') {
        const isConcessionPriced = ctx.glassScreen
          && ctx.concessionWidth === '72in'
          && ctx.concessionHeight === '36in';
        if (isConcessionPriced) {
          items.push({ label: "3'x6' CONCESSION WINDOW (WITH GLASS)", price: 1250, onRemove: () => ctx.setConcessionDoor('none') })
        } else {
          items.push({ label: "CONCESSION DOOR / WINDOW", price: 0, onRemove: () => ctx.setConcessionDoor('none') })
        }
      }
      if (generatorBox && generatorBox !== 'none') {
        const genOpt = GENERATOR_BOX_OPTIONS.find(o => o.id === generatorBox);
        const genLabel = genOpt ? genOpt.label : 'GENERATOR BOX';
        const genPrice = genOpt && typeof genOpt.price === 'number' ? genOpt.price : 1114;
        items.push({ label: genLabel, price: genPrice, onRemove: () => setGeneratorBox('none') });
      }

      return items
    }
    if (activeTab === 'APPEARANCE') {
      const items = []
      const ef = find(EXTERIOR_FINISH_OPTIONS, exteriorFinish);
      if (ef && !ef.isStandard) {
        let price = ef.price;
        if (exteriorFinish === 'blackout') {
          price *= parseInt(ctx.length) || 0;
        }
        items.push({ label: ef.label, price });
      }
      const col = find(COLOR_OPTIONS, selectedColor); if (col) items.push({ label: `COLOR: ${col.label}` })
      const ea = find(EXTERIOR_ACCESSORIES_OPTIONS, exteriorAccessories); if (ea && !ea.isStandard) items.push({ label: ea.label, price: ea.price, subtext: ea.subtext, onRemove: () => setExteriorAccessories(null) })
      if (radioPackageSpeaker) items.push({ label: 'RADIO PACKAGE SPEAKER', subtext: '4 interior speakers + 2 exterior speakers package', onRemove: () => setRadioPackageSpeaker(false) })
      if (ctx.awning && ctx.awning.length > 0) {
        const awningLen = ctx.awning[0];
        const aOpt = find(AWNING_OPTIONS, awningLen);
        if (aOpt) {
          items.push({ label: `ELECTRIC AWNING ${aOpt.label}`, price: aOpt.price || 0, subtext: 'Solera electric retractable awning', onRemove: () => ctx.setAwningRaw([]) });
        }
      }
      if (ladderRacks) {
        const rackLabel = ladderRacks === 'lowprofile' ? 'LOW PROFILE LADDER RACK' : 'STANDARD LADDER RACK'
        items.push({ label: rackLabel, price: 250, onRemove: () => setLadderRacks(false) })
      }
      const fs = find(FRONT_STYLE_OPTIONS, frontStyle); if (fs && !fs.isStandard) items.push({ label: fs.label, price: fs.price })

      const rb = find(ROOF_BUILD_OPTIONS, roofBuild);
      if (rb && !rb.isStandard) {
        let price = rb.price;
        if (roofBuild === 'onepieceroof') price *= parseInt(ctx.length) || 0;
        items.push({ label: rb.label, price });
      }
      if (protectionType === 'atp' && ctx.axleAtp !== false) {
        const pt = find(PROTECTION_OPTIONS, protectionType); if (pt && !pt.isStandard) items.push({ label: pt.label, price: pt.price })
        const ps = find(PROTECTION_OPTIONS, protectionSize);
        if (ps && !ps.isStandard) {
          let price = ps.price;
          if (protectionSize === '24' || protectionSize === '12') price *= parseInt(ctx.length) || 0;
          items.push({ label: ps.label, price });
        }
      }
      const fp = find(PROTECTION_OPTIONS, frontProtection); if (fp && !fp.isStandard) items.push({ label: fp.label, price: fp.price })
      const lt = find(LUG_OPTIONS, lugType); if (lt && !lt.isStandard) items.push({ label: lt.label, price: lt.price })
      const ts = find(TIRE_SIZE_OPTIONS, tireSize); if (ts && !ts.isStandard) items.push({ label: ts.label, price: ts.price })
      const wh = find(WHEEL_OPTIONS, wheelType); if (wh && !wh.isStandard) items.push({ label: wh.label, price: wh.price })
      return items
    }
    return []
  }

  const items = getItems()

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center lg:mr-1 lg:items-end lg:justify-end">
      <div className="absolute inset-0 bg-black/60" onClick={() => setSummaryOpen(false)} />
      <div
        className="relative bg-[#1a1a1a] w-full lg:w-[500px] xl:w-[551px] max-h-[90dvh] flex flex-col overflow-hidden lg:mr-0 lg:mb-4 rounded-t-2xl lg:rounded-2xl animate-slide-up"
        style={{
          border: '1px solid transparent',
          backgroundImage: 'linear-gradient(#1a1a1a, #1a1a1a), linear-gradient(135deg, #F05637 0%, #FFCDC0 50%, #F05637 100%)',
          backgroundOrigin: 'border-box',
          backgroundClip: 'padding-box, border-box',
        }}
      >
        <div className="flex items-center justify-between px-8 pt-7 pb-4">
          <h2 className="text-white text-3xl font-bold">Your Build</h2>
          <button onClick={() => setSummaryOpen(false)} className="text-gray-400 hover:text-white transition-colors">
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="mx-6 mb-4 bg-[#252525] rounded-xl p-4 flex items-center gap-4">
          <img src="/trailer.png" alt="Trailer" className="w-24 h-14 object-contain"
            onError={(e) => { e.currentTarget.style.display = 'none' }} />
          <div>
            <p className="text-white font-bold text-base tracking-widest uppercase">CAR HAULER</p>
            <p className="text-white text-2xl font-bold">${totalPrice.toLocaleString()}</p>
          </div>
        </div>

        <div className="flex border-b border-[#333] px-6">
          {TABS.map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`px-3 py-3 text-[10px] font-bold tracking-widest uppercase transition-colors whitespace-nowrap ${activeTab === tab ? 'text-white border-b-2 border-white' : 'text-gray-500 hover:text-gray-300'
                }`}
            >{tab}</button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4 flex flex-col gap-2 scrollbar-thin min-h-[120px]">
          {items.length === 0
            ? <p className="text-gray-500 text-sm text-center py-8">No upgrades selected</p>
            : items.map((item, i) => <LineItem key={i} {...item} />)
          }
        </div>

        <div className="px-6 pt-4 border-t border-[#333]">
          <p className="text-white text-sm font-semibold mb-2">Special Instructions</p>
          <textarea value={instructions} onChange={e => setInstructions(e.target.value)}
            placeholder="I need it for a car meet in 3 weeks"
            rows={2}
            className="w-full bg-[#252525] border border-[#333] rounded-lg px-4 py-3 text-white text-sm placeholder-gray-600 resize-none outline-none focus:border-[#DA634B] transition-colors"
          />
        </div>

        <div className="px-6 py-4">
          <div className="space-y-1 mb-3">
            {[['Trailer Build', `$${ctx.pricing?.trailerBuild?.toLocaleString()}`], ['Configurations', `$${ctx.pricing?.configurations?.toLocaleString()}`], ['Appearance', `$${ctx.pricing?.appearance?.toLocaleString()}`]].map(([k, v]) => (
              <div key={k} className="flex justify-between text-sm text-gray-400"><span>{k}</span><span>{v}</span></div>
            ))}
          </div>
          <div className="flex justify-between text-white font-bold text-lg pt-3 border-t border-[#333]">
            <span>Total</span><span>${totalPrice.toLocaleString()}</span>
          </div>
        </div>

        <div className="px-6 pb-6">
          <button
            onClick={() => {
              setSummaryOpen(false)
              setQuoteModalOpen(true)
            }}
            className="w-full py-4 rounded-xl flex items-center justify-center gap-2 text-sm font-bold tracking-widest uppercase text-white transition-all bg-[#DA634B] hover:bg-[#c5573f] shadow-lg active:scale-[0.98]"
          >
            CHECKOUT
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}
