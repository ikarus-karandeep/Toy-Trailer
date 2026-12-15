import { useEffect } from 'react'
import { useConfigurator } from '../../context/ConfiguratorContext'
import { usePackageBadge } from '../../hooks/usePackageBadge'
import {
  PIT_PACK_OPTIONS,
  FLOOR_MATERIAL_OPTIONS,
  FLOOR_OVERLAY_OPTIONS,
  FLOOR_INSULATION_OPTIONS,
  WALL_MATERIAL_OPTIONS,
  WALL_INSULATION_OPTIONS,
  CEILING_MATERIAL_OPTIONS,
  CEILING_INSULATION_OPTIONS,
  BASE_CABINET_OPTIONS,
  OVERHEAD_CABINET_OPTIONS,
  WALL_RUN_OPTIONS,
  FULL_HEIGHT_CABINET_OPTIONS,
  WHEEL_WALL_CABINET_OPTIONS,
  TOOL_BOX_OPTIONS,
  ROOFTOP_AC_OPTIONS,
  MINI_SPLIT_OPTIONS,
  COLOR_OPTIONS,
} from '../../constants/configData'
import PopularHint from '../../components/PopularSection'
import OptionSection from '../../components/OptionSection'
import OptionPill from '../../components/OptionPill'
import DetailedOptionCard from '../../components/DetailedOptionCard'
import ToggleSwitch from '../../components/ToggleSwitch'
import ColorSwatch from '../../components/ColorSwatch'

export default function InteriorPanel({ activeSectionTitle }) {
  const {
    floor, setFloor,
    floorOverlay, setFloorOverlay,
    walls, setWalls,
    wallColor, setWallColor,
    ceiling, setCeiling,
    ceilingColor, setCeilingColor,
    cabinets, toggleCabinet, setCabinetsRaw,
    blackoutCabinetDoors, setBlackoutCabinetDoors,
    atpCabinets, setAtpCabinets,
    cabinetColor, setCabinetColor,
    toolBox, setToolBox,
    climateControl, setClimateControl,
    length, interiorHeight, axleCount, frontStyle,
    bathroom,
    genDoor,
    driverSideDoor, passengerSideDoor, escapeDoor, concessionDoor,
    sinkPackage,
    viewMode, setViewMode,
    wallInsulation, setWallInsulation,
    ceilingInsulation, setCeilingInsulation,
    floorInsulation, setFloorInsulation,
    atpWheelWells, setAtpWheelWells,
    recessedTireBox, setRecessedTireBox,
    spareTire, setSpareTire,
    lugType,
    pitPack, togglePitPack,
    setFocusedCamera
  } = useConfigurator()

  const getBadge = usePackageBadge()

  const show = (title) => !activeSectionTitle || activeSectionTitle === title

  const hasPassengerDoor = (passengerSideDoor && passengerSideDoor !== 'none');
  const hasDriverSideConflict = (driverSideDoor && driverSideDoor !== 'none');
  const hasGenDoorConflict = false; // user requested to remove conflict
  const hasWallRunConflict = hasDriverSideConflict || hasGenDoorConflict;
  const hasWheelWallConflict =
    (escapeDoor && escapeDoor !== 'none') ||
    (concessionDoor === 'driver');
  const hasSinkConflict = sinkPackage === 'sink';
  const hasBathroom = bathroom && bathroom !== 'none';
  const hasFullHeightConflict = hasPassengerDoor || parseFloat(length) < 24;
  const isACUnitInstalled = Boolean(climateControl && climateControl !== 'none' && MINI_SPLIT_OPTIONS.some(opt => opt.id === climateControl));

  const renderColorGrid = (title, selectedId, onSelect) => (
    <div className="bg-[#1a1a1a] rounded-3xl border border-[#2a2a2a] p-4 lg:p-6">
      <div className="flex justify-center mb-6">
        <span className="border border-gray-500 rounded-full px-6 py-2 text-gray-300 text-xs tracking-widest uppercase">
          {title}
        </span>
      </div>
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-3 gap-3 sm:gap-4">
        {COLOR_OPTIONS.map((opt) => (
          <ColorSwatch
            key={opt.id}
            id={opt.id}
            label={opt.label}
            color={opt.color}
            image={opt.image}
            isSelected={selectedId === opt.id}
            onClick={() => onSelect(opt.id)}
          />
        ))}
      </div>
    </div>
  );



  useEffect(() => {
    let changed = false;
    let next = [...cabinets];
    if (sinkPackage === 'sink' && (next.includes('wallrun36') || next.includes('frontbase36'))) {
      next = next.filter(c => c !== 'wallrun36' && c !== 'frontbase36');
      changed = true;
    }
    if (next.includes('frontbase36') && next.includes('wallrun36')) {
      next = next.filter(c => c !== 'wallrun36');
      changed = true;
    }
    if (next.includes('frontoverhead16') && next.includes('wallrun16')) {
      next = next.filter(c => c !== 'wallrun16');
      changed = true;
    }
    if (changed) {
      setCabinetsRaw(next);
    }
  }, [cabinets, sinkPackage])

  useEffect(() => {
    if (!cabinets.includes('frontbase36') && toolBox && toolBox !== 'none') {
      setToolBox('none');
    }
  }, [cabinets, toolBox, setToolBox])

  return (
    <div
      className="contents"
      onClickCapture={() => {
        if (viewMode !== 'INTERIOR') setViewMode('INTERIOR');
      }}
    >
      {show('PIT PACK') && (
        <OptionSection title="PIT PACK">
          <div className="flex flex-col gap-2">
            {PIT_PACK_OPTIONS.map((opt) => (
              <DetailedOptionCard
                key={opt.id}
                label={opt.label}
                price={opt.price} badge={opt.badge}
                originalPrice={opt.originalPrice}
                isSelected={pitPack}
                onClick={togglePitPack}
                includedItems={[
                  'Base & overhead Cabinet',
                  'ATP/RTP floor & Ramp',
                  'White metal walls & ceiling',
                  '(2) Angled racing Lights',
                  '2 rear loading lights',
                  '50 AMP electric',
                  '12v deep cycle battery',
                  'Solar Trickle Charger',
                  'Blackout interior'
                ]}
              />
            ))}
          </div>
        </OptionSection>
      )}

      {show('FLOOR') && (
        <OptionSection title="FLOOR">
          <div className="mb-6">
            <h4 className="text-white text-sm font-semibold uppercase tracking-wider mb-1">MATERIAL</h4>
            <PopularHint options={FLOOR_MATERIAL_OPTIONS} className="mb-2" />
            <p className="text-gray-400 text-xs tracking-wider mb-4">Choose double ply wood for extra structural rigidity</p>
            <div className="flex flex-wrap gap-2">
              {FLOOR_MATERIAL_OPTIONS.map((opt) => (
                <OptionPill
                  key={opt.id}
                  label={opt.label}
                  price={opt.price} badge={opt.badge}
                  isSelected={floor === opt.id}
                  onClick={() => setFloor(opt.id)}
                  packageBadge={getBadge(opt.id)}
                />
              ))}
            </div>
          </div>
          <p className='border-t border-[#5D5E60]'></p>
          <div className="mb-6">
            <h4 className="text-white text-sm font-semibold uppercase tracking-wider mb-3">FLOOR OVERLAY</h4>
            <PopularHint options={FLOOR_OVERLAY_OPTIONS} className="mb-2 -mt-1" />
            <div className="flex flex-wrap gap-2">
              {FLOOR_OVERLAY_OPTIONS.map((opt) => (
                <OptionPill
                  key={opt.id}
                  label={opt.label}
                  price={opt.price} badge={opt.badge}
                  image={opt.image}
                  keepTextColorOnSelect={opt.keepTextColorOnSelect || opt.id === 'plywood' || opt.id === 'tile'}
                  isSelected={floorOverlay === opt.id}
                  onClick={() => setFloorOverlay(opt.id === floorOverlay ? 'plywood' : opt.id)}
                />
              ))}
            </div>
          </div>
          <p className='border-t border-[#5D5E60]'></p>
          <div>
            <ToggleSwitch
              label="ATP Covered Wheel Wells (+$236 each)"
              checked={atpWheelWells}
              onChange={setAtpWheelWells}
            />
            <p className="text-gray-400 text-[11px] mt-1 ml-14">Diamond plate over axle humps — clean floor look</p>
          </div>
        </OptionSection>
      )}

      {show('FLOOR INSULATION') && (
        <OptionSection title="FLOOR INSULATION" popularOptions={FLOOR_INSULATION_OPTIONS}>
          <div className="flex flex-wrap gap-2">
            {FLOOR_INSULATION_OPTIONS.map((opt) => (
              <OptionPill
                key={opt.id}
                label={opt.label}
                price={opt.price} badge={opt.badge}
                isSelected={floorInsulation === opt.id}
                onClick={() => setFloorInsulation(opt.id === floorInsulation ? null : opt.id)}
              />
            ))}
          </div>
        </OptionSection>
      )}

      {show('WALLS') && (
        <OptionSection title="WALLS" popularOptions={WALL_MATERIAL_OPTIONS}>
          <div className="mb-4">
            <h4 className="text-white text-sm font-semibold uppercase tracking-wider mb-1">MATERIAL</h4>
            <p className="text-gray-400 text-xs tracking-wider mb-4">White Metal Walls w/ Clean, Durable, Washable Liners</p>
            <div className="flex flex-wrap gap-2">
              {WALL_MATERIAL_OPTIONS.map((opt) => (
                <OptionPill
                  key={opt.id}
                  label={opt.label}
                  price={opt.price} badge={opt.badge}
                  isSelected={walls === opt.id}
                  onClick={() => setWalls(opt.id)}
                  packageBadge={getBadge(opt.id)}
                />
              ))}
            </div>
            {walls === 'white_metal_walls' && (
              <div className="mt-4">
                {renderColorGrid('Wall Colors', wallColor || 'pewter', (id) => {
                  setWallColor(id);
                })}
              </div>
            )}
          </div>
        </OptionSection>
      )}

      {show('WALL INSULATION') && (
        <OptionSection title="WALL INSULATION" popularOptions={WALL_INSULATION_OPTIONS}>
          <div className="flex flex-wrap gap-2">
            {WALL_INSULATION_OPTIONS.map((opt) => (
              <OptionPill
                key={opt.id}
                label={opt.label}
                price={opt.price} badge={opt.badge}
                isSelected={wallInsulation === opt.id}
                onClick={() => setWallInsulation(opt.id === wallInsulation ? null : opt.id)}
              />
            ))}
          </div>
        </OptionSection>
      )}

      {show('CEILING') && (
        <OptionSection title="CEILING">
          <div className="mb-4">
            <h4 className="text-white text-sm font-semibold uppercase tracking-wider mb-3">MATERIAL</h4>
            <PopularHint options={CEILING_MATERIAL_OPTIONS} className="mb-2 -mt-1" />
            <div className="flex flex-col gap-2">
              {CEILING_MATERIAL_OPTIONS.map((opt) => (
                <OptionPill
                  key={opt.id}
                  label={opt.label}
                  price={opt.price} badge={opt.badge}
                  isSelected={ceiling === opt.id}
                  onClick={() => setCeiling(opt.id)}
                  packageBadge={getBadge(opt.id)}
                />
              ))}
            </div>
            {ceiling === 'white_metal_ceiling' && (
              <div className="mt-4">
                {renderColorGrid('Ceiling Colors', ceilingColor || 'pewter', (id) => {
                  setCeilingColor(id);
                })}
              </div>
            )}
          </div>
          <p className='border-t border-[#5D5E60]'></p>
          <div>
            <h4 className="text-white text-sm font-semibold uppercase tracking-wider mb-1">CEILING INSULATION</h4>
            <PopularHint options={CEILING_INSULATION_OPTIONS} className="mb-2" />
            <p className="text-gray-400 text-xs tracking-wider mb-4">Thermal + Acoustic Ceiling Insulation. Pairs with AC</p>
            <div className="flex flex-wrap gap-2">
              {CEILING_INSULATION_OPTIONS.map((opt) => (
                <OptionPill
                  key={opt.id}
                  label={opt.label}
                  price={opt.price} badge={opt.badge}
                  isSelected={ceilingInsulation === opt.id}
                  onClick={() => setCeilingInsulation(opt.id === ceilingInsulation ? null : opt.id)}
                />
              ))}
            </div>
          </div>
        </OptionSection>
      )}

      {show('CABINETS') && (
        <OptionSection title="CABINETS" popularOptions={[BASE_CABINET_OPTIONS, OVERHEAD_CABINET_OPTIONS]}>
          <div className="mb-4">
            <h4 className="text-white text-sm font-semibold uppercase tracking-wider mb-1">BASE CABINETS</h4>
            <p className="text-gray-400 text-xs tracking-wider mb-4">ATP Diamond Plate Finish. Countertop Included.</p>
            <div className="flex flex-col gap-2">
              {BASE_CABINET_OPTIONS.map((opt) => {
                let isLocked = hasSinkConflict;
                let reason = hasSinkConflict ? "Base cabinets are disabled because the Sink Package is currently applied." : null;
                if (!isLocked && opt.id === 'frontbase36' && parseFloat(length) < 20) {
                  isLocked = true;
                  reason = "Front Base Cabinet requires a minimum length of 20ft.";
                }
                if (!isLocked && opt.id === 'frontbase36' && cabinets.includes('wallrun36')) {
                  isLocked = true;
                  reason = "Front Base Cabinet is disabled because Wall Run 36\"H is applied.";
                }
                if (!isLocked && opt.id === 'frontbase36' && hasBathroom && hasDriverSideConflict) {
                  isLocked = true;
                  reason = "Front Base Cabinet is disabled when both a Bathroom and Driver Side Door are applied.";
                }
                let displayPrice = opt.price;
                if ((opt.id === 'frontbase36' || opt.id === 'frontoverhead16') && frontStyle === 'flatfront') {
                  displayPrice = 0;
                }

                return (
                  <OptionPill
                    key={opt.id}
                    label={opt.label}
                    price={displayPrice}
                    isLocked={isLocked}
                    disabledReason={reason}
                    isSelected={cabinets.includes(opt.id)}
                    hasSettings={opt.id === 'frontbase36'}
                    onClick={() => {
                      if (isLocked) return;
                      if (!cabinets.includes(opt.id)) {
                        const baseIds = BASE_CABINET_OPTIONS.map(o => o.id);
                        const toRemove = [...baseIds, 'wallrun36'];
                        const newCabinets = cabinets.filter(c => !toRemove.includes(c));
                        setCabinetsRaw([...newCabinets, opt.id]);
                        if (opt.id === 'frontbase36') setFocusedCamera("Front_Cabinets_Camera");
                      } else {
                        // Toggle off - do not remove overhead automatically
                        const newCabinets = cabinets.filter(c => c !== opt.id);
                        setCabinetsRaw(newCabinets);
                      }
                    }}
                    isMulti={true}
                    packageBadge={getBadge(opt.id)}
                  />
                );
              })}
            </div>
          </div>
          <p className='border-t border-[#5D5E60]'></p>
          <div className="mb-4">
            <h4 className="text-white text-sm font-semibold uppercase tracking-wider mb-1">OVERHEAD CABINETS</h4>
            <p className="text-gray-400 text-xs tracking-wider mb-4">N/A with Slant/ Slant V-Nose.</p>
            <div className="flex flex-col gap-2">
              {OVERHEAD_CABINET_OPTIONS.map((opt) => {
                let isLocked = false;
                let reason = null;
                if (opt.id === 'frontoverhead16' && parseFloat(length) < 20) {
                  isLocked = true;
                  reason = "Front Overhead Cabinet requires a minimum length of 20ft.";
                } else if (opt.id === 'frontoverhead16' && cabinets.includes('wallrun16')) {
                  isLocked = true;
                  reason = "Front Overhead Cabinet is disabled because Wall Run 16\"H is applied.";
                } else if (opt.id === 'frontoverhead16' && hasBathroom && hasDriverSideConflict && parseFloat(interiorHeight) < 8) {
                  isLocked = true;
                  reason = "Front Overhead Cabinet is disabled when height is under 8ft with a bathroom and driver side door.";
                }

                return (
                  <OptionPill
                    key={opt.id}
                    label={opt.label}
                    price={(opt.id === 'frontoverhead16' && frontStyle === 'flatfront') ? 0 : opt.price}
                    isLocked={isLocked}
                    disabledReason={reason}
                    isSelected={cabinets.includes(opt.id)}
                    onClick={() => {
                      if (isLocked) return;
                      if (!cabinets.includes(opt.id)) {
                        // Check if an AC unit is installed
                        if (isACUnitInstalled) {
                          const proceed = window.confirm("An AC unit is currently installed in this location. Would you like to replace the AC with the overhead cabinet?");
                          if (!proceed) return;
                          setClimateControl('none');
                        }

                        // Remove other overhead cabinets when selecting one
                        const overheadIds = OVERHEAD_CABINET_OPTIONS.map(o => o.id);
                        const toRemove = [...overheadIds, 'wallrun16'];
                        const newCabinets = cabinets.filter(c => !toRemove.includes(c));
                        setCabinetsRaw([...newCabinets, opt.id]);
                        if (opt.id === 'frontoverhead16') setFocusedCamera("Front_Cabinets_Camera");
                      } else {
                        // Toggle off
                        setCabinetsRaw(cabinets.filter(c => c !== opt.id));
                      }
                    }}
                    isMulti={true}
                  />
                );
              })}
            </div>
          </div>
          <div>
            <ToggleSwitch
              label="Blackout Cabinet Doors"
              checked={blackoutCabinetDoors}
              onChange={(val) => {
                setBlackoutCabinetDoors(val);
                if (val) setFocusedCamera("Front_Cabinets_Camera");
              }}
            />
          </div>

          {!blackoutCabinetDoors && (
            <div className="space-y-3">
              <ToggleSwitch
                label="Diamond Plate (ATP) Cabinets"
                subtext="Upgrade cabinets from painted finish to ATP diamond plate"
                price="30/LFT"
                checked={atpCabinets}
                onChange={(val) => {
                  setAtpCabinets(val);
                  setFocusedCamera("Front_Cabinets_Camera");
                }}
              />

              {!atpCabinets && renderColorGrid('Cabinet Colors', cabinetColor || 'black', (id) => {
                setCabinetColor(id);
                setFocusedCamera("Front_Cabinets_Camera");
              })}
            </div>
          )}

          <p className='border-t border-[#5D5E60]'></p>

          <div className="mb-4">
            <h4 className="text-white text-sm font-semibold uppercase tracking-wider mb-3">FLOOR TO CEILING CABINETS</h4>
            <div className="flex flex-col gap-2">
              {FULL_HEIGHT_CABINET_OPTIONS.map((opt) => {
                const fullHeightReason = parseFloat(length) < 24
                  ? 'Floor to Ceiling Cabinet is not available for trailers under 24ft length.'
                  : hasPassengerDoor
                    ? 'Floor to Ceiling Cabinet is not available when a Passenger Side Door is applied.'
                    : null;

                return (
                  <OptionPill
                    key={opt.id}
                    label={opt.label}
                    price={opt.price} badge={opt.badge}
                    isSelected={cabinets.includes(opt.id)}
                    onClick={() => {
                      toggleCabinet(opt.id);
                      if (!cabinets.includes(opt.id)) setFocusedCamera("Floor_to_Ceiling_Cabinet_Camera");
                    }}
                    isMulti={true}
                    isLocked={hasFullHeightConflict}
                    disabledReason={hasFullHeightConflict ? fullHeightReason : null}
                  />
                )
              })}
            </div>
          </div>
          <p className='border-t border-[#5D5E60]'></p>

          <div>
            <h4 className="text-white text-sm font-semibold uppercase tracking-wider mb-3">WHEEL WALL CABINET</h4>
            <div className="flex flex-col gap-2">
              {WHEEL_WALL_CABINET_OPTIONS.map((opt) => {
                let displayPrice = opt.price;
                if (opt.id === 'wheelwallcabinet') {
                  displayPrice = (axleCount === 'triple') ? 1890 : 1620;
                }
                return (
                  <OptionPill
                    key={opt.id}
                    label={opt.label}
                    price={displayPrice}
                    isSelected={cabinets.includes(opt.id)}
                    onClick={() => {
                      if (!hasWheelWallConflict) {
                        toggleCabinet(opt.id);
                        if (!cabinets.includes(opt.id)) setFocusedCamera("Wheel_Wall_Cabinet_Camera");
                      }
                    }}
                    isMulti={true}
                    isLocked={hasWheelWallConflict}
                    disabledReason={hasWheelWallConflict ? "Wheel Wall Cabinet is not available when an Escape Door or Driver Side Concession Door is applied." : null}
                    packageBadge={getBadge(opt.id)}
                  />
                )
              })}
            </div>
          </div>
        </OptionSection>
      )}

      {show('WALL RUN') && (
        <OptionSection title="WALL RUN">
          <p className="text-gray-400 text-xs tracking-wider mb-4 -mt-3">
            Wall cabinet runs require a specified run length — price updates live as the slider moves.
          </p>
          <div>
            <h4 className="text-white text-sm font-semibold uppercase tracking-wider mb-3">BASE CABINETS</h4>
            <div className="flex flex-col gap-2">
              {WALL_RUN_OPTIONS.filter((opt) => opt.id === 'wallrun36').map((opt) => {
                let isLocked = false;
                let reason = null;
                if (hasSinkConflict) {
                  isLocked = true;
                  reason = `${opt.label} cabinet is disabled because the Sink Package is currently applied.`;
                } else if (parseFloat(length) <= 20) {
                  isLocked = true;
                  reason = `${opt.label} cabinet is disabled for trailers 20ft length or less.`;
                } else if (hasWallRunConflict) {
                  isLocked = true;
                  reason = `${opt.label} cabinet is disabled because a driver side door is currently applied.`;
                } else if (cabinets.includes('frontbase36')) {
                  isLocked = true;
                  reason = `${opt.label} cabinet is disabled because Front Base Cabinet is applied.`;
                }

                return (
                  <OptionPill
                    key={opt.id}
                    label={opt.label}
                    price={opt.price}
                    badge={opt.badge}
                    isLocked={isLocked}
                    disabledReason={reason}
                    isSelected={cabinets.includes(opt.id)}
                    onClick={() => {
                      if (isLocked) return;
                      if (!cabinets.includes(opt.id)) {
                        const newCabinets = cabinets.filter(c => c !== 'frontbase36');
                        setCabinetsRaw([...newCabinets, opt.id]);
                        setFocusedCamera("Wall_Run_Cabinet_Camera");
                      } else {
                        setCabinetsRaw(cabinets.filter(c => c !== opt.id));
                      }
                    }}
                    isMulti={true}
                    packageBadge={getBadge(opt.id)}
                  />
                );
              })}
            </div>
          </div>
          <p className='border-t border-[#5D5E60]'></p>
          <div>
            <h4 className="text-white text-sm font-semibold uppercase tracking-wider mb-3">OVERHEAD CABINETS</h4>
            <div className="flex flex-col gap-2">
              {WALL_RUN_OPTIONS.filter((opt) => opt.id === 'wallrun16').map((opt) => {
                let isLocked = false;
                let reason = null;
                if (parseFloat(length) <= 20) {
                  isLocked = true;
                  reason = `${opt.label} cabinet is disabled for trailers 20ft length or less.`;
                } else if (hasWallRunConflict) {
                  isLocked = true;
                  reason = `${opt.label} cabinet is disabled because a driver side door is currently applied.`;
                } else if (cabinets.includes('frontoverhead16')) {
                  isLocked = true;
                  reason = `${opt.label} cabinet is disabled because Front Overhead Cabinet is applied.`;
                }

                return (
                  <OptionPill
                    key={opt.id}
                    label={opt.label}
                    price={opt.price}
                    badge={opt.badge}
                    isLocked={isLocked}
                    disabledReason={reason}
                    isSelected={cabinets.includes(opt.id)}
                    onClick={() => {
                      if (isLocked) return;
                      if (!cabinets.includes(opt.id)) {
                        // Check if an AC unit is installed
                        if (isACUnitInstalled) {
                          const proceed = window.confirm("An AC unit is currently installed in this location. Would you like to replace the AC with the overhead cabinet?");
                          if (!proceed) return;
                          setClimateControl('none');
                        }

                        const newCabinets = cabinets.filter(c => c !== 'frontoverhead16');
                        setCabinetsRaw([...newCabinets, opt.id]);
                        setFocusedCamera("Overhead_Wall_Run_Cabinet_Camera");
                      } else {
                        setCabinetsRaw(cabinets.filter(c => c !== opt.id));
                      }
                    }}
                    isMulti={true}
                    packageBadge={getBadge(opt.id)}
                  />
                );
              })}
            </div>
          </div>
        </OptionSection>
      )}

      {show('CABINETS') && cabinets.includes('frontbase36') && (
        <OptionSection title="BUILT - IN TOOL CABINET">
          <ToggleSwitch
            label="INCLUDE TOOL CABINET"
            checked={toolBox !== 'none' && toolBox !== false}
            onChange={(checked) => {
              setToolBox(checked ? 'frontbox' : 'none');
              if (checked) setFocusedCamera("Front_Cabinets_Camera");
            }}
          />
        </OptionSection>
      )}

      {show('SPARE TIRE') && (
        <OptionSection title="SPARE TIRE">
          <div className="flex flex-col gap-2">
            <OptionPill
              label="SPARE TIRE"
              price={lugType === '6lug' ? 200 : lugType === '8lug' ? null : 160}
              isSelected={spareTire}
              packageBadge={getBadge('sparetire') || (spareTire ? getBadge('spareTire') : null)}
              onClick={() => {
                if (spareTire) {
                  setSpareTire(false);
                } else {
                  setSpareTire(true);
                  setRecessedTireBox(false);
                  setFocusedCamera("Spare Tire Mount Camera");
                }
              }}
            />
            <OptionPill
              label="RECESSED TIRE BOX"
              price={200}
              isSelected={recessedTireBox}
              packageBadge={getBadge('recessedTireBox')}
              onClick={() => {
                if (recessedTireBox) {
                  setRecessedTireBox(false);
                } else {
                  setRecessedTireBox(true);
                  setSpareTire(false);
                  setFocusedCamera("Recessed Tire Box Camera");
                }
              }}
            />
          </div>
        </OptionSection>
      )}
    </div>
  )
}
