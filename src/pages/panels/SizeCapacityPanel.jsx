import { useMemo } from 'react'
import { useConfigurator } from '../../context/ConfiguratorContext'
import { usePackageBadge } from '../../hooks/usePackageBadge'
import {
  WIDTH_OPTIONS,
  LENGTH_OPTIONS,
  FLOOR_FRAMING_OPTIONS,
  AXLE_COUNT_OPTIONS,
  AXLE_SUSPENSION_OPTIONS,
  AXLE_CAPACITY_OPTIONS,
  INTERIOR_HEIGHT_OPTIONS,
} from '../../constants/configData'
import PopularHint from '../../components/PopularSection'
import OptionSection from '../../components/OptionSection'
import OptionPill from '../../components/OptionPill'
import ToggleSwitch from '../../components/ToggleSwitch'
import CarouselSlider from '../../components/CarouselSlider'
import LengthSelector from '../../components/LengthSelector'
import { getInteriorHeightPrice, getBaseTrailerPrice } from '../../hooks/usePricing'

export default function SizeCapacityPanel({ activeSectionTitle }) {
  const {
    width, setWidth,
    length, setLength,
    floorFraming, setFloorFraming,
    axleCount, setAxleCount,
    axleSuspension, setAxleSuspension,
    axleCapacity, setAxleCapacity,
    interiorHeight, setInteriorHeight,
    spreadAxle, setSpreadAxle,
    viewMode, setViewMode,
    setFocusedCamera,
    frontStyle,
  } = useConfigurator()

  const getBadge = usePackageBadge()

  const show = (title) => !activeSectionTitle || activeSectionTitle === title

  const isGooseneck = width === '8.5ftgn' || (frontStyle && frontStyle.toLowerCase().includes('gooseneck'))

  const lengthOptions = useMemo(() => {
    if (isGooseneck) {
      return LENGTH_OPTIONS.filter((opt) => parseInt(opt.id, 10) >= 28)
    }
    if (width === '7ft') {
      return LENGTH_OPTIONS.filter((o) => parseInt(o.id, 10) <= 20)
    }
    return LENGTH_OPTIONS
  }, [isGooseneck, width])

  const lengthIndex = lengthOptions.findIndex((o) => o.id === length)
  const selectedLength = lengthOptions[lengthIndex] ?? lengthOptions[0]
  const heightIndex = INTERIOR_HEIGHT_OPTIONS.findIndex((o) => o.id === interiorHeight)
  const selectedHeight = INTERIOR_HEIGHT_OPTIONS[heightIndex] ?? INTERIOR_HEIGHT_OPTIONS[0]

  const lengthFt = parseInt(length, 10)

  const lengthPrice = getBaseTrailerPrice(width, length);
  const lengthBadge = lengthPrice > 0 ? `+$${lengthPrice.toLocaleString()}` : null;

  const heightPrice = getInteriorHeightPrice(interiorHeight, length);
  const formattedPrice = heightPrice > 0 ? `+$${heightPrice.toLocaleString()}` : '';

  let interiorHeightBadge = null;
  if (heightIndex >= 2) {
    interiorHeightBadge = `${formattedPrice}`;
  } else if (heightPrice > 0) {
    interiorHeightBadge = formattedPrice;
  }

  return (
    <>
      {/* WIDTH */}
      {show('WIDTH') && (
        <OptionSection title="WIDTH" popularOptions={WIDTH_OPTIONS}>
          <div className="flex flex-wrap gap-2">
            {WIDTH_OPTIONS.map((opt) => (
              <OptionPill
                key={opt.id}
                label={opt.label}
                price={opt.price} badge={opt.badge}
                isSelected={width === opt.id}
                isLocked={opt.locked}
                onClick={() => {
                  setWidth(opt.id);
                  if (opt.id === '8.5ftgn') {
                    setFocusedCamera("Front Style Camera");
                    if (parseInt(length, 10) < 28) {
                      setLength('28');
                    }
                  } else if (opt.id === '7ft') {
                    if (axleCount === 'triple') {
                      setAxleCount('tandem');
                    }
                    if (parseInt(length, 10) > 20) {
                      setLength('20');
                    }
                  }
                }}
              />
            ))}
          </div>
        </OptionSection>
      )}

      {/* LENGTH */}
      {show('LENGTH') && (
        <OptionSection title="LENGTH (FT)" popularOptions={lengthOptions}>
          <LengthSelector
            options={lengthOptions}
            value={length}
            onChange={setLength}
            badge={lengthBadge}
            subtext={isGooseneck ? '8" frame on 28–36ft gooseneck models' : '6" frame on 14-24ft.  8" frame on 26-36ft'}
          />
        </OptionSection>
      )}

      {/* FLOOR FRAMING */}
      {show('FLOOR FRAMING') && (
        <OptionSection title="FLOOR FRAMING" popularOptions={FLOOR_FRAMING_OPTIONS}>
          <p className="text-gray-400 text-xs tracking-wider -mt-4">
            12&quot; on-center floor framing: stronger floor for heavy loads
          </p>
          <div className="flex flex-wrap gap-2">
            {FLOOR_FRAMING_OPTIONS.map((opt) => (
              <OptionPill
                key={opt.id}
                label={opt.label}
                price={opt.price}
                isStandard={opt.isStandard}
                isSelected={floorFraming === opt.id}
                onClick={() => setFloorFraming(opt.id)}
              />
            ))}
          </div>
        </OptionSection>
      )}

      {/* INTERIOR HEIGHT */}
      {show('INTERIOR HEIGHT') && (
        <OptionSection title="INTERIOR HEIGHT" popularOptions={INTERIOR_HEIGHT_OPTIONS}>
          <CarouselSlider
            options={INTERIOR_HEIGHT_OPTIONS}
            value={interiorHeight}
            onChange={setInteriorHeight}
            badge={interiorHeightBadge}
            formatLabel={(opt) => opt.label}
          />
        </OptionSection>
      )}

      {/* SPREAD AXLE W/ CORVETTE FENDERS */}
      {show('SPREAD AXLE W/ CORVETTE FENDERS') && (
        <div className="contents">
          <OptionSection title="SPREAD AXLE W/ CORVETTE FENDERS">
            <p className="text-gray-400 text-xs tracking-wider -mt-4 mb-4">
              Auto Applies Torsion
            </p>
            <ToggleSwitch
              label="Wider stance, Corvette-style fenders"
              checked={spreadAxle}
              onChange={(val) => {
                setSpreadAxle(val);
                setViewMode('EXTERIOR');
              }}
              price={axleCount === 'triple' ? 505 : 338}
            />
          </OptionSection>
        </div>
      )}

      {/* AXLES COMBINED */}
      {(show('AXLE COUNT') || show('AXLE SUSPENSION') || show('AXLE CAPACITY')) && (
        <OptionSection>
          {/* AXLE SUSPENSION */}
          {(show('AXLE SUSPENSION') || !activeSectionTitle) && (
            <div>
              <h2 className="text-white font-medium text-[18px] lg:text-[20px] tracking-widest uppercase mb-2">AXLE SUSPENSION</h2>
              <PopularHint options={AXLE_SUSPENSION_OPTIONS} className="mb-2" />
              <p className="text-gray-400 text-xs tracking-wider mb-6">
                Torsion Required For Spread Axle
              </p>
              <div className="flex flex-wrap gap-2">
                {AXLE_SUSPENSION_OPTIONS.map((opt) => (
                  <OptionPill
                    key={opt.id}
                    label={opt.label}
                    price={opt.price} badge={opt.badge}
                    isStandard={opt.isStandard}
                    isSelected={axleSuspension === opt.id}
                    isLocked={
                      (opt.id === 'dropspring' && spreadAxle)
                    }
                    onClick={() => {
                      setAxleSuspension(opt.id);
                      setViewMode('EXTERIOR');
                    }}
                    packageBadge={getBadge(opt.id)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* DIVIDER */}
          {(!activeSectionTitle || (show('AXLE SUSPENSION') && show('AXLE COUNT'))) && (
            <div className="border-t border-[#5D5E60]"></div>
          )}

          {/* AXLE COUNT */}
          {(show('AXLE COUNT') || !activeSectionTitle) && (
            <div>
              <h2 className="text-white font-medium text-[18px] lg:text-[20px] tracking-widest uppercase mb-2">AXLE COUNT</h2>
              <PopularHint options={AXLE_COUNT_OPTIONS} className="mb-2" />
              <p className="text-gray-400 text-xs tracking-wider mb-6">
                Tandem Axle default for builds under 34ft.
              </p>
              <div className="flex flex-wrap gap-2">
                {AXLE_COUNT_OPTIONS.map((opt) => {
                  const isTripleDisabled = width === '7ft' && opt.id === 'triple';
                  return (
                    <OptionPill
                      key={opt.id}
                      label={opt.label}
                      price={opt.price} badge={opt.badge}
                      isStandard={opt.isStandard}
                      isSelected={axleCount === opt.id}
                      disabled={isTripleDisabled}
                      disabledReason={isTripleDisabled ? "Triple Axle is not available on 7ft models" : null}
                      onClick={() => {
                        if (isTripleDisabled) return;
                        setAxleCount(opt.id);
                        setViewMode('EXTERIOR');
                      }}
                    />
                  );
                })}
              </div>

              {/* Axle diagram */}
              <div className="flex justify-center mt-6">
                <img src={axleCount === 'triple' ? "/triple.png" : "/Axle count.png"} alt="image" className="w-[120px] sm:w-[150px] md:w-full md:max-w-[200px] lg:max-w-[300px] mx-auto object-contain my-4" />
              </div>
            </div>
          )}

          {/* DIVIDER */}
          {(!activeSectionTitle || (show('AXLE COUNT') && show('AXLE CAPACITY'))) && (
            <div className="border-t border-[#5D5E60]"></div>
          )}

          {/* AXLE CAPACITY */}
          {(show('AXLE CAPACITY') || !activeSectionTitle) && (
            <div className="contents">
              <div>
                <h2 className="text-white font-medium text-[18px] lg:text-[20px] tracking-widest uppercase mb-2">AXLE CAPACITY</h2>
                <PopularHint options={AXLE_CAPACITY_OPTIONS} className="mb-2" />
                <p className="text-gray-400 text-xs tracking-wider mb-6">
                  6000lbs axle capacity for 26ft+.
                </p>
                <div className="flex flex-wrap gap-2">
                  {AXLE_CAPACITY_OPTIONS.map((opt) => (
                    <OptionPill
                      key={opt.id}
                      label={opt.label}
                      price={opt.price} badge={opt.badge}
                      isStandard={opt.isStandard}
                      isSelected={axleCapacity === opt.id}
                      onClick={() => {
                        setAxleCapacity(opt.id);
                        setViewMode('EXTERIOR');
                      }}
                      packageBadge={getBadge(opt.id)}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
        </OptionSection>
      )}


    </>
  )
}
