import { useMemo } from 'react';
import {
  WIDTH_OPTIONS, LENGTH_OPTIONS, FLOOR_FRAMING_OPTIONS, INTERIOR_HEIGHT_OPTIONS,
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
  SIDE_DOOR_OPTIONS, ROOF_BUILD_OPTIONS, LUG_OPTIONS, TIRE_SIZE_OPTIONS, WATER_PACKAGE_OPTIONS, SINK_PACKAGE_OPTIONS, EXTERIOR_ACCESSORIES_OPTIONS,
  ESCAPE_DOOR_SIZE_OPTIONS, AWNING_OPTIONS, GENERATOR_BOX_OPTIONS
} from '../constants/configData';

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

const findPrice = (opts, id) => {
  const o = opts.find(x => x.id === id);
  return o && typeof o.price === 'number' ? o.price : 0;
};

export const getBaseTrailerPrice = (width, length) => {
  if (width === '8.5ft') {
    switch (length) {
      case '18': return 8465;
      case '20': return 8675;
      case '22': return 8870;
      case '24': return 9070;
      case '26': return 11340;
      case '28': return 11610;
      case '30': return 12055;
      case '32': return 12460;
      case '34': return 14005;
      default: return 0;
    }
  }
  return 0;
};

export const getInteriorHeightPrice = (heightId, lengthStr) => {
  const h = INTERIOR_HEIGHT_OPTIONS.find(o => o.id === heightId);
  if (!h || !h.rate) return 0;
  const len = parseInt(lengthStr) || 0;
  return h.rate * len;
};

export const getAxleConfigurationPrice = (count, suspension, capacity, lengthStr) => {
  const len = parseInt(lengthStr) || 0;
  const isTriple = count === 'triple';
  const cap = capacity;
  const susp = suspension;

  if (len >= 18 && len <= 24) {
    if (!isTriple && cap === '3500lb' && susp === 'dropspring') return 0;
    if (!isTriple && cap === '3500lb' && susp === 'torsion') return 410;
    if (!isTriple && (cap === '5200lb' || cap === '6000lb') && susp === 'dropspring') return 875;
    if (!isTriple && (cap === '5200lb' || cap === '6000lb') && susp === 'torsion') return 1080;
    if (!isTriple && cap === '7000lb' && susp === 'dropspring') return 1350;
    if (!isTriple && cap === '7000lb' && susp === 'torsion') return 1755;
    if (!isTriple && cap === '8000lb' && susp === 'torsion') return 4050;

    if (isTriple && cap === '3500lb' && susp === 'torsion') return 1485;
    if (isTriple && (cap === '5200lb' || cap === '6000lb') && susp === 'torsion') return 1890;
    if (isTriple && cap === '7000lb' && susp === 'torsion') return 2765;
  } else if (len >= 26) {
    if (!isTriple && (cap === '5200lb' || cap === '6000lb') && susp === 'dropspring') return 0;
    if (!isTriple && (cap === '5200lb' || cap === '6000lb') && susp === 'torsion') return 640;
    if (!isTriple && cap === '7000lb' && susp === 'dropspring') return 910;
    if (!isTriple && cap === '7000lb' && susp === 'torsion') return 1315;
    if (!isTriple && cap === '8000lb' && susp === 'torsion') return 3510;

    if (isTriple && (cap === '5200lb' || cap === '6000lb') && susp === 'torsion') return 1755;
    if (isTriple && cap === '7000lb' && susp === 'torsion') return 2630;
  }
  return 0;
};

export function usePricing(ctx) {
  return useMemo(() => {
    let trailerBuild = 0; // Base price
    let configurations = 0;
    let appearance = 0;

    // TRAILER BUILD
    trailerBuild += getBaseTrailerPrice(ctx.width, ctx.length);
    trailerBuild += findPrice(FLOOR_FRAMING_OPTIONS, ctx.floorFraming);
    trailerBuild += getInteriorHeightPrice(ctx.interiorHeight, ctx.length);

    trailerBuild += getAxleConfigurationPrice(ctx.axleCount, ctx.axleSuspension, ctx.axleCapacity, ctx.length);

    if (ctx.spreadAxle) {
      if (ctx.axleCount === 'triple') {
        trailerBuild += 505;
      } else {
        trailerBuild += 338;
      }
    }

    // CONFIGURATIONS (Systems & Loading & Add-ons)
    configurations += findPrice(ELECTRICAL_OPTIONS, ctx.electrical);
    configurations += findPrice(BATTERY_OPTIONS, ctx.battery);
    configurations += findPrice(VENTILATION_OPTIONS, ctx.ventilation);
    configurations += findPrice(CLIMATE_OPTIONS, ctx.climateControl);
    if (ctx.acPrep) configurations += 70;
    configurations += findPrice(RAMP_OPTIONS, ctx.rampType);
    if (ctx.atpRamp) configurations += 400;

    
    // Side Doors Pricing (Driver/Passenger strict assignments)
    if (ctx.driverSideDoor === '48x78') configurations += 120;
    
    if (ctx.passengerSideDoor === '36x78' || ctx.passengerSideDoor === '36x72') configurations += 295;
    else if (ctx.passengerSideDoor === '48x78') configurations += 335;

    if (ctx.sideDoorBarLock) configurations += 60;

    if (ctx.lights) {
      const interiorLightIds = new Set(Object.keys(ctx.interiorLights || {}));
      const exteriorLightIds = new Set(ctx.exteriorLights || []);
      ctx.lights.forEach(id => { 
        if (!interiorLightIds.has(id) && !exteriorLightIds.has(id)) {
          configurations += findPrice(LIGHT_OPTIONS, id); 
        }
      });
    }
    // interiorLights: quantity-based (id -> qty object)
    if (ctx.interiorLights) {
      Object.entries(ctx.interiorLights).forEach(([id, qty]) => {
        if (qty > 0) {
          const opt = INTERIOR_LIGHTING_OPTIONS.find(o => o.id === id);
          if (opt && typeof opt.price === 'number') configurations += opt.price * qty;
        }
      });
    }
    // exteriorLights: boolean array
    if (ctx.exteriorLights) {
      ctx.exteriorLights.forEach(id => {
        const opt = EXTERIOR_LIGHTING_OPTIONS.find(o => o.id === id);
        if (opt && typeof opt.price === 'number') configurations += opt.price;
      });
    }
    // receptacles: quantity-based (id -> qty object)
    if (ctx.receptacles) {
      Object.entries(ctx.receptacles).forEach(([id, qty]) => {
        if (qty > 0) {
          const opt = RECEPTACLE_OPTIONS.find(o => o.id === id);
          if (opt && typeof opt.price === 'number') configurations += opt.price * qty;
        }
      });
    }
    if (ctx.tieDowns) {
      ctx.tieDowns.forEach(id => { 
        let price = findPrice(TIE_DOWN_OPTIONS, id);
        if (id === 'wall' || id === 'floor') {
          const len = parseInt(ctx.length) || 0;
          price *= len;
          const qty = (ctx.eTracks && typeof ctx.eTracks[id] === 'number' && ctx.eTracks[id] > 0) ? ctx.eTracks[id] : 1;
          price *= qty;
        } else if (ctx.dRings && typeof ctx.dRings[id] === 'number' && ctx.dRings[id] > 0) {
          price *= ctx.dRings[id];
        }
        configurations += price; 
      });
    }
    if (ctx.jacks) {
      ctx.jacks.forEach(id => { configurations += findPrice(JACKS_OPTIONS, id); });
    }


    // Add-ons
    configurations += findPrice(WATER_PACKAGE_OPTIONS, ctx.waterPackage);
    configurations += findPrice(SINK_PACKAGE_OPTIONS, ctx.sinkPackage);
    configurations += findPrice(BATHROOM_OPTIONS, ctx.bathroom);
    if (ctx.stairs) configurations += 150;
    if (ctx.batteryBox) configurations += 120;
    if (ctx.atpRamp) configurations += 270;
    configurations += findPrice(ESCAPE_DOOR_SIZE_OPTIONS, ctx.escapeDoor);
    
    const isConcessionPriced = ctx.concessionDoor && ctx.concessionDoor !== 'none'
                            && ctx.glassScreen
                            && ctx.concessionWidth === '72in'
                            && ctx.concessionHeight === '36in';
    if (isConcessionPriced) configurations += 1250;
    
    configurations += findPrice(GENERATOR_BOX_OPTIONS, ctx.generatorBox);
    if (ctx.recessedTireBox) configurations += 200;
    if (ctx.spareTire) {
      if (ctx.lugType === '6lug') {
        configurations += 200;
      } else if (ctx.lugType === '8lug') {
        configurations += 0;
      } else {
        configurations += 160;
      }
    }


    // APPEARANCE
    let exteriorFinishPrice = findPrice(EXTERIOR_FINISH_OPTIONS, ctx.exteriorFinish);
    if (ctx.exteriorFinish === 'blackout') {
      exteriorFinishPrice *= parseInt(ctx.length) || 0;
    }
    appearance += exteriorFinishPrice;
    appearance += findPrice(EXTERIOR_ACCESSORIES_OPTIONS, ctx.exteriorAccessories);
    if (ctx.awning && ctx.awning.length > 0) {
      const awningLen = ctx.awning[0];
      appearance += findPrice(AWNING_OPTIONS, awningLen);
    }
    if (ctx.ladderRacks) appearance += 250;
    appearance += findPrice(FRONT_STYLE_OPTIONS, ctx.frontStyle);
    let roofBuildPrice = findPrice(ROOF_BUILD_OPTIONS, ctx.roofBuild);
    if (ctx.roofBuild === 'onepieceroof') roofBuildPrice *= parseInt(ctx.length) || 0;
    appearance += roofBuildPrice;

    if (ctx.protectionType === 'atp' && ctx.axleAtp !== false) {
      appearance += findPrice(PROTECTION_OPTIONS, ctx.protectionType);
      let protectionSizePrice = findPrice(PROTECTION_OPTIONS, ctx.protectionSize);
      if (ctx.protectionSize === '24' || ctx.protectionSize === '12') protectionSizePrice *= parseInt(ctx.length) || 0;
      appearance += protectionSizePrice;
    }
    appearance += findPrice(PROTECTION_OPTIONS, ctx.frontProtection);
    appearance += findPrice(LUG_OPTIONS, ctx.lugType);
    appearance += findPrice(TIRE_SIZE_OPTIONS, ctx.tireSize);
    appearance += findPrice(WHEEL_OPTIONS, ctx.wheelType);
    let baseFloorPrice = findPrice(FLOOR_OPTIONS, ctx.floor);
    if (ctx.floor === 'double34') {
      baseFloorPrice *= (parseInt(ctx.length) || 0);
    }
    appearance += baseFloorPrice;
    if (ctx.floorOverlay) {
      let floorOverlayPrice = findPrice(FLOOR_OPTIONS, ctx.floorOverlay);
      if (['atp', 'rtp', 'coin'].includes(ctx.floorOverlay)) {
        floorOverlayPrice *= (parseInt(ctx.length) || 0);
      }
      appearance += floorOverlayPrice;
    }
    if (ctx.floorInsulation) {
      appearance += findPrice(FLOOR_OPTIONS, ctx.floorInsulation);
    }
    let baseWallPrice = findPrice(WALL_OPTIONS, ctx.walls);
    if (['34plywood', 'white_metal_walls'].includes(ctx.walls)) {
      baseWallPrice *= (parseInt(ctx.length) || 0);
    }
    appearance += baseWallPrice;
    if (ctx.wallInsulation) {
      let wallInsulationPrice = findPrice(WALL_OPTIONS, ctx.wallInsulation);
      appearance += wallInsulationPrice * (parseInt(ctx.length) || 0);
    }
    let baseCeilingPrice = findPrice(CEILING_OPTIONS, ctx.ceiling);
    if (['white_metal_ceiling'].includes(ctx.ceiling)) {
      baseCeilingPrice *= (parseInt(ctx.length) || 0);
    }
    appearance += baseCeilingPrice;
    if (ctx.ceilingInsulation) {
      let ceilingInsulationPrice = findPrice(CEILING_OPTIONS, ctx.ceilingInsulation);
      appearance += ceilingInsulationPrice * (parseInt(ctx.length) || 0);
    }
    if (ctx.atpWheelWells) appearance += 472; // $236 each * 2
    
    if (ctx.cabinets) {
      ctx.cabinets.forEach(id => { 
        let price = findPrice(CABINET_OPTIONS, id);
        if (id === 'wallrun36' || id === 'wallrun16') {
          price *= parseInt(ctx.length) || 0;
        } else if (id === 'wheelwallcabinet') {
          price = (ctx.axleCount === 'triple') ? 1890 : 1620;
        } else if (id === 'frontbase36' || id === 'frontoverhead16') {
          const isVNose = ctx.frontStyle && ctx.frontStyle !== 'flatfront';
          if (!isVNose) price = 0;
        }
        appearance += price; 
      });
      if (ctx.atpCabinets && !ctx.blackoutCabinetDoors && ctx.cabinets.length > 0) {
        appearance += 30 * (parseInt(ctx.length) || 0);
      }
    }
    appearance += findPrice(TOOL_BOX_OPTIONS, ctx.toolBox);

    const totalPrice = trailerBuild + configurations + appearance;

    return {
      trailerBuild,
      configurations,
      appearance,
      totalPrice
    };
  }, [
    ctx.width, ctx.length, ctx.floorFraming, ctx.interiorHeight, ctx.axleAtp, ctx.axleCount, ctx.axleSuspension, ctx.axleCapacity, ctx.spreadAxle,
    ctx.electrical, ctx.battery, ctx.ventilation, ctx.climateControl, ctx.acPrep, ctx.rampType, ctx.atpRamp,
    ctx.sideDoorsType, ctx.lights, ctx.interiorLights, ctx.exteriorLights, ctx.receptacles, ctx.tieDowns, ctx.jacks,
    ctx.waterPackage, ctx.bathroom, ctx.stairs, ctx.angledLights, ctx.vNoseETrack, ctx.batteryBox, ctx.sinkPackage, ctx.awning,
    ctx.escapeDoor, ctx.generatorBox, ctx.winchSystem, ctx.extendedTripleTongue, ctx.radioPackageSpeaker,
    ctx.rearSpoiler, ctx.ladderRacks, ctx.sidewallVents, ctx.recessedTireBox, ctx.interiorTireMount,
    ctx.exteriorFinish, ctx.exteriorAccessories, ctx.frontStyle, ctx.roofBuild,
    ctx.protectionType, ctx.protectionSize, ctx.frontProtection, ctx.lugType, ctx.tireSize, ctx.wheelType,
    ctx.spareTire, ctx.floor, ctx.floorOverlay, ctx.floorInsulation, ctx.walls, ctx.ceiling, ctx.wallInsulation, ctx.ceilingInsulation, ctx.atpWheelWells, ctx.cabinets, ctx.blackoutCabinetDoors, ctx.atpCabinets, ctx.toolBox, ctx.dRings, ctx.eTracks,
    ctx.driverSideDoor, ctx.passengerSideDoor, ctx.sideDoorBarLock, ctx.concessionDoor,
    ctx.glassScreen, ctx.concessionWidth, ctx.concessionHeight
  ]);
}
