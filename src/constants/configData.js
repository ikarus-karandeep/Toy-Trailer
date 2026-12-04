export const PANEL_SECTIONS = {
  'SIZE & CAPACITY': ['WIDTH', 'LENGTH', 'FLOOR FRAMING', 'INTERIOR HEIGHT', 'SPREAD AXLE W/ CORVETTE FENDERS', 'AXLE SUSPENSION', 'AXLE COUNT', 'AXLE CAPACITY'],
  'EXTERIOR': ['EXTERIOR FINISH', 'EXTERIOR ACCESSORIES', 'RADIO PACKAGE SPEAKER', 'AWNINGS', 'FRONT STYLE', 'ROOF BUILD', 'LADDER RACKS', 'TRAILER PROTECTION (SIDES & REAR)', 'TRAILER PROTECTION (FRONT)', 'WHEELS AND FINISHING'],
  'INTERIOR': ['PIT PACK', 'FLOOR', 'FLOOR INSULATION', 'WALLS', 'WALL INSULATION', 'CEILING', 'CABINETS', 'WALL RUN', 'SPARE TIRE'],
  'SYSTEMS': ['ELECTRICAL', 'LIGHTS', 'CLIMATE CONTROL'],
  'LOADING': ['REAR ENTRANCE', 'SIDE DOOR', 'ESCAPE DOOR', 'WINDOWS', 'TIE DOWNS (MULTI-CHOICE)', 'ELECTRIC TONGUE JACK', 'STABILIZERS'],
  'ADD-ONS': ['BATHROOM PACKAGES', 'WATER PACKAGE & SINK', 'CONCESSION DOOR', 'BASE ADDONS'],
}

export const TABS = [
  'SIZE & CAPACITY',
  'EXTERIOR',
  'INTERIOR',
  'SYSTEMS',
  'LOADING',
  'ADD-ONS',
];

// Size & Capacity
export const WIDTH_OPTIONS = [
  { id: '7ft',    label: '7FT',     price: null,  note: "7' wide trailer" },
  { id: '8.5ft',  label: '8.5FT',  price: null,  note: "8.5' wide trailer" },
  { id: '8.5ftgn', label: '8.5FT GOOSENECK', price: 9999, note: "8.5' gooseneck wide" },
];

export const LENGTH_OPTIONS = [
  { id: '14', label: "14'", price: null },
  { id: '16', label: "16'", price: null },
  { id: '18', label: "18'", price: null },
  { id: '20', label: "20'", price: null },
  { id: '22', label: "22'", price: null },
  { id: '24', label: "24'", price: null },
  { id: '26', label: "26'", price: null },
  { id: '28', label: "28'", price: null },
  { id: '30', label: "30'", price: null },
  { id: '32', label: "32'", price: null },
  { id: '34', label: "34'", price: null },
  { id: '36', label: "36'", price: null },
];

export const FLOOR_FRAMING_OPTIONS = [
  { id: '16oc', label: '16" ON-CENTER', isStandard: true },
  { id: '12oc', label: '12" ON-CENTER', price: null },
];

export const FRAME_SIZE_OPTIONS = [
  { id: '4in',  label: '4"',  isStandard: false, price: null, locked: true },
  { id: '6in',  label: '6"',       isStandard: true },
  { id: '8in',  label: '8"',       isStandard: false, price: null },
];

export const AXLE_COUNT_OPTIONS = [
  { id: 'tandem', label: 'TANDEM', isStandard: true },
  { id: 'triple', label: 'TRIPLE', price: 9999 },
];

export const AXLE_SUSPENSION_OPTIONS = [
  { id: 'dropspring', label: 'LEAF SPRING', isStandard: false, price: null },
  { id: 'torsion',    label: 'TORSION',     isStandard: true },
];

export const AXLE_CAPACITY_OPTIONS = [
  { id: '3500lb',  label: '3500LB',  isStandard: true },
  { id: '6000lb',  label: '6000LB',  price: 999 },
  { id: '7000lb',  label: '7000LB',  price: 1006 },
];

export const INTERIOR_HEIGHT_OPTIONS = [
  { id: '7ft0',  label: "7'0\"",  value: 0,  price: null, rate: 16 },
  { id: '7ft6',  label: "7'6\"",  value: 1,  rate: 31, badge: '+$31/LFT' },
  { id: '8ft0',  label: "8'0\"",  value: 2,  rate: 41, badge: '+$41/LFT' },
  { id: '8ft6',  label: "8'6\"",  value: 3,  rate: 55, badge: '+$55/LFT' },
  { id: '9ft0',  label: "9'0\"",  value: 4,  rate: 65, badge: '+$65/LFT' },
  { id: '9ft6',  label: "9'6\"",  value: 5,  rate: 80, badge: '+$80/LFT' },
  { id: '10ft0', label: "10'0\"", value: 6,  rate: 89, badge: '+$89/LFT' },
];

export const AXLE_OPTIONS = [
  { id: 'baseatp',         label: 'BASE ATP',          isStandard: true },
  { id: 'atpangledside',   label: 'ATP ANGLED SIDE',   price: 9999 },
  { id: 'atpflatside',     label: 'ATP FLAT SIDE',     price: 9999 },
  { id: 'panelangledside', label: 'PANEL ANGLED SIDE', price: 9999 },
  { id: 'panelflatside',   label: 'PANEL FLAT SIDE',   price: 9999 },
];

export const AXLE_RATING_OPTIONS = [
  { id: '5200leafspring', label: '5200 lb Leaf Spring', isStandard: true },
  { id: '5200torsion',    label: '5200 lb Torsion',     price: 9999 },
  { id: '7000dropspring', label: '7000 lb Leaf Spring', price: 9999 },
  { id: '7000torsion',    label: '7000 lb Torsion',     price: 9999 },
  { id: '8000torsion16k', label: '8000 lb Torsion 16K', price: 9999 },
  { id: '10000lbtandem',  label: '10,000 lb Tandem',   price: 9999 },
];

// Exterior
export const EXTERIOR_FINISH_OPTIONS = [
  { 
    id: 'blackout', 
    label: 'BLACKOUT PACKAGE', 
    price: 18, 
    badge: '+$18/LFT',
    subtext: 'Black trim, black ATP stoneguard, black ATP noseguard, black ATP fenders, black steel wheels'
  },
];

export const EXTERIOR_ACCESSORIES_OPTIONS = [
  { id: 'rearwingspoiler', label: 'REAR SPOILER WING W/ (2) RACING LIGHTS (STANDALONE)', popular: true, popularRank: 1, popularLabel: 'REAR WING SPOILER W/ ANGLED LIGHTS', price: 540, subtext: 'Rear wing — included in Race Package, available separately on any build' },
];

export const LADDER_RACK_OPTIONS = [
  { id: 'standard', label: 'STANDARD LADDER RACK', price: 250 },
  { id: 'lowprofile', label: 'LOW PROFILE LADDER RACK', price: 250 },
];

export const AWNING_OPTIONS = [
  { id: '8ft', label: '8ft', price: 0 },
  { id: '10ft', label: '10ft', price: 0 },
  { id: '12ft', label: '12ft', price: 0 },
  { id: '14ft', label: '14ft', price: 0 },
  { id: '16ft', label: '16ft', price: 0 },
  { id: '18ft', label: '18ft', price: 1820 },
  { id: '20ft', label: '20ft', price: 1955 },
  { id: '22ft', label: '22ft', price: 2090 },
];

export const COLOR_OPTIONS = [
  { id: 'white',            label: 'WHITE',             color: '#ffffff',  image: '/white.png' },
  { id: 'orangeconcession', label: 'ORANGE CONCESSION', color: '#e66b1e',  image: '/Orange.png' },
  { id: 'sierra',           label: 'ARIZONA BEIGE',     color: '#c49a5a',  image: '/sahara desert.png' },
  { id: 'electricblue',     label: 'DEEP BLUE',         color: '#183c6d',  image: '/electric blue.png' },
  { id: 'red',              label: 'RED',               color: '#cf1a1a',  image: '/red.png' },
  { id: 'charcolgrey',      label: 'CHARCOAL GRAY',     color: '#555b63',  image: '/charcol grey.png' },
  { id: 'black',            label: 'BLACK',             color: '#1a1a1a',  image: '/black.png' },
  { id: 'matteblack',       label: 'MATTE BLACK',       color: '#242424',  image: '/black.png' },
  { id: 'electricgreen',    label: 'ELECTRIC GREEN',    color: '#1a8c2a',  image: '/electric green.png' },
  { id: 'indigoblue',       label: 'INDIGO BLUE',       color: '#3f4aad',  image: '/indigo blue.png' },
  { id: 'silver',           label: 'SILVER FROST',      color: '#b0b8c1',  image: '/Silver.png' },
  { id: 'yellow',           label: 'PENSKE YELLOW',     color: '#c8a800',  image: '/Yellow.png' },
  { id: 'penskeyellow2',    label: 'PENSKE YELLOW 2',   color: '#e29b1d',  image: '/Yellow.png' },
  { id: 'pewter',           label: 'PEWTER',            color: '#8f9296',  image: '/pewter.svg' },
  { id: 'brandywine',       label: 'BRANDYWINE',        color: '#7a1f30',  image: '/Brandy Wine.png' },
  { id: 'orange',           label: 'ORANGE',            color: '#e07820',  image: '/Orange.png' },
];


export const SIDE_DOOR_OPTIONS = [
  { id: 'flatpanel',   label: 'FLAT PANEL',   isStandard: true },
  { id: 'singledoor',  label: 'SINGLE DOOR',  price: 9999 },
  { id: 'doubledoor',  label: 'DOUBLE DOOR',  price: 9999 },
]

export const FRONT_STYLE_OPTIONS = [
  { id: 'vnose24', label: 'V-NOSE W/ 24" STONE GUARD' },
  { id: 'flatfront', label: 'FLAT FRONT', price: 68 },
  { id: 'slantvnose', label: 'SLANT V-NOSE W/ ATP ON SLANT', price: 203 },
  { id: 'extendedvnose', label: "5' EXTENDED V-NOSE (INCL EXT TTT + SIDEWIND JACK)", price: 575, popular: true, popularRank: 8, popularLabel: 'EXTENDED TRIPLE TUBE TONGUE' },
];

export const FRONT_STYLE_NOTES = [
  'V-NOSE ADDS 3FT OF NOSE STORAGE'
];



export const ROOF_BUILD_OPTIONS = [
  { 
    id: 'onepieceroof', 
    label: 'ONE PIECE ALUMINUM ROOF',
    price: 18,
    badge: '+$18/LFT',
    subtext: 'Seamless aluminum roof vs standard galvalume'
  },
];

export const PROTECTION_TYPE_OPTIONS = [
  { id: 'atp', label: 'ATP' },
];

export const PROTECTION_SIZE_OPTIONS = [
  { 
    id: '12', 
    label: '12"', 
    price: 16,
    badge: '+$16/LFT',
    subtext: '12" ATP or colored metal band, sides and rear'
  },
  { 
    id: '24', 
    label: '24"', 
    price: 20,
    badge: '+$20/LFT',
    subtext: '24" ATP or colored metal band, sides and rear'
  },
];

export const FRONT_PROTECTION_OPTIONS = [
  { id: 'polishedcaps', label: 'POLISHED ANODIZED ALUMINUM CORNER CAPS', price: 419 },
];

export const WHEEL_TYPE_OPTIONS = [
  { id: 'standardsilver', label: 'STANDARD SILVER' },
  { id: 'blacksteel', label: 'BLACK STEEL' },
  { id: 'spideraluminum', label: 'SPIDER ALUMINUM MAGS' },
];

export const TIRE_SIZE_OPTIONS = [
  { id: '15', label: '15"', price: 808 },
  { id: '16', label: '16"', price: 440 },
];

export const LUG_OPTIONS = [
  { id: '5lug', label: '5-LUG' },
  { id: '6lug', label: '6-LUG' },
  { id: '8lug', label: '8-LUG' },
];

// Interior
export const PIT_PACK_OPTIONS = [
  { id: 'pitpack', label: 'PIT PACK', price: 5599, originalPrice: 4911 },
];

export const FLOOR_MATERIAL_OPTIONS = [
  { id: '34plywood', label: '3/4" PLYWOOD', isStandard: true },
  { id: 'double34', label: 'DOUBLE 3/4" PLYWOOD', price: 34, badge: '+$34/LFT', subtext: 'Extra structural rigidity underfoot' },
];

export const FLOOR_OVERLAY_OPTIONS = [
  { id: 'plywood', label: 'PLYWOOD', isStandard: true, image: '/plywood.png', keepTextColorOnSelect: true },
  { id: 'rtp', label: 'RTP', price: 35, badge: '+$35/LFT', subtext: 'Rubber tread plate over plywood', packageBadge: 'Race / Contractor', image: '/RTP.png' },
  { id: 'coin', label: 'RUBBER COIN', price: 35, badge: '+$35/LFT', subtext: 'Coin pattern over plywood', packageBadge: 'Race / Contractor', image: '/coin.png' },
];

export const FLOOR_INSULATION_OPTIONS = [
  { id: 'rfoil_sheetmetal', label: 'R-FOIL + SHEET METAL', price: 808, popular: true, popularRank: 6 },
];

export const WALL_MATERIAL_OPTIONS = [
  { id: '38plywood', label: '3/8" PLYWOOD', isStandard: true },
  { id: '34plywood', label: '3/4" PLYWOOD WALLS', price: 34, badge: '+$34/LFT', subtext: 'Thicker structural walls' },
  { id: 'white_metal_walls', label: 'ALUMINUM INTERIOR WALLS', price: 38, badge: '+$38/LFT', subtext: 'White metal — clean, durable, washable', packageBadge: 'Race / LQ' },
];

export const WALL_INSULATION_OPTIONS = [
  { id: 'rfoil_walls', label: 'R-FOIL (THERMAL + ACOUSTIC BATTING)', price: 23, badge: '+$23/LFT', popular: true, popularRank: 6 },
];

export const CEILING_MATERIAL_OPTIONS = [
  { id: 'white_metal_ceiling', label: 'ALUMINUM INTERIOR CEILING', price: 30, badge: '+$30/LFT', subtext: 'White metal ceiling liner' },
  { id: 'atp_ceiling', label: 'ATP CEILING (DIAMOND PLATE CEILING)', price: null },
];

export const CEILING_INSULATION_OPTIONS = [
  { id: 'rfoil_ceiling', label: 'R-FOIL (THERMAL + ACOUSTIC BATTING)', price: 18, badge: '+$18/LFT', popular: true, popularRank: 6 },
];

export const BASE_CABINET_OPTIONS = [
  { id: 'frontbase36', label: 'FRONT BASE 36"H', price: 878, popular: true, popularRank: 3 },
];

export const OVERHEAD_CABINET_OPTIONS = [
  { id: 'frontoverhead16', label: 'FRONT OVERHEAD 16"H', price: 945, popular: true, popularRank: 3 },
];

export const WALL_RUN_OPTIONS = [
  { id: 'wallrun36', label: 'WALL RUN 36"H', price: 115, badge: '+$115/LFT' },
  { id: 'wallrun16', label: 'WALL RUN 16"H', price: 122, badge: '+$122/LFT' },
];

export const FULL_HEIGHT_CABINET_OPTIONS = [
  { id: 'fullheight', label: 'FULL HEIGHT CABINET', price: null },
];

export const WHEEL_WALL_CABINET_OPTIONS = [
  { id: 'wheelwallcabinet', label: 'WHEEL WALL CABINET', price: null },
];

export const TOOL_BOX_OPTIONS = [
  { id: 'none', label: 'NONE' },
  { id: 'frontbox', label: 'TOOL BOX', price: 640 },
];

// Systems
export const ELECTRICAL_OPTIONS = [
  { id: 'none', label: 'NO ELECTRICAL', price: null },
  { id: '30amp', label: '30 AMP PACKAGE', price: 450, popular: true, popularRank: 2, popularLabel: '30 AMP ELECTRICAL' },
  { id: '50amp', label: '50 AMP PACKAGE', price: 540 },
];

export const RECEPTACLE_OPTIONS = [
  { id: '110vinterior', label: '110V INTERIOR RECEPTACLE (15 AMP)', price: 75  },
  { id: '110vgfi',      label: '110V GFI RECEPTACLE (20 AMP)',      price: 90  },
];

export const OFF_GRID_POWER_OPTIONS = [
  { id: '12vdeepcycle', label: '12V DEEP CYCLE BATTERY W/BOX', price: 2000 },
  { id: '12vsolartrickle', label: '12V SOLAR TRICKLE CHARGER', price: 1999 },
];

export const INTERIOR_LIGHTING_OPTIONS = [
  { id: '12vleddome',   label: '2 X 12V LED DOME LIGHT',            price: 20  },
  { id: '12vflatpanel', label: '2 X 12V 24" FLAT PANEL LED',         price: 135 },
  { id: 'ledrope',      label: 'LED ROPE LIGHTING',                   price: null },
];

export const EXTERIOR_LIGHTING_OPTIONS = [];

export const PASSIVE_VENTILATION_OPTIONS = [
  { id: 'nonpoweredvent',  label: 'NON-POWERED ROOF VENT',             price: 40,   subtext: 'Lets heat escape through the roof.' },
  { id: 'roofventinstead', label: 'ROOF VENT INSTEAD OF SIDE VENTS',   price: 0,    subtext: 'Swaps the standard side vents for a roof vent. No charge.' },
  { id: 'smokenonpowered', label: 'SMOKE NON-POWERED ROOF VENT',       price: 40,   subtext: 'Same roof vent with a tinted lid.' },
  { id: '12vpoweredvent',  label: '12V POWERED ROOF VENT',             price: 100,  subtext: 'Fan pulls hot air out. Needs a 12V battery.' },
];

export const ROOFTOP_AC_OPTIONS = [
  { id: '135kbtu', label: '13,000 BTU A/C + HEAT STRIP', price: 1485, popular: true, popularRank: 5, popularLabel: 'A/C WITH HEAT STRIP (13K BTU)' },
  { id: '15kbtu', label: '15,000 BTU A/C + HEAT STRIP', price: 1755 },
];

export const MINI_SPLIT_OPTIONS = [
  { id: '12kminisplit', label: 'MINI SPLIT 13K BTU', price: 1890 },
  { id: '18kminisplit', label: 'MINI SPLIT 18K BTU', price: 2430 },
  { id: '24kminisplit', label: 'MINI SPLIT 24K BTU', price: 3240 },
];

// Loading
export const REAR_ENTRANCE_OPTIONS = [
  { id: 'heavyduty', label: 'HEAVY DUTY RAMP W/FLAP - 4500 LB' },
  { id: 'doublereardoors', label: 'DOUBLE REAR DOORS I/O RAMP', price: 0 },
  { id: 'rampdropjacks', label: 'RAMP DOOR W/ DROP LEG JACKS', price: 538 },
  { id: 'superduty', label: 'SUPER DUTY RAMP W/ DROP LEG JACKS (7000LB CAPACITY)', price: 745 },
];

export const SIDE_DOOR_PLACEMENT_OPTIONS = [
  { id: 'driver', label: 'DRIVER SIDE' },
  { id: 'passenger', label: 'PASSENGER SIDE' },
];

export const SIDE_DOOR_SIZE_OPTIONS = [
  { id: 'none', label: 'NONE' },
  { id: '36x72', label: '36" X 72"' },
  { id: '36x78', label: '36" X 78"' },
  { id: '48x78', label: '48" X 78"' },
];

export const ESCAPE_DOOR_PLACEMENT_OPTIONS = [
  { id: 'driver', label: 'DRIVER SIDE' },
  { id: 'passenger', label: 'PASSENGER SIDE' },
];

export const ESCAPE_DOOR_SIZE_OPTIONS = [
  { id: 'none', label: 'NONE' },
  { id: '54x48', label: '54" X 48"', price: 475 },
  { id: 'gullwing', label: 'GULLWING DOOR' },
];

export const CONCESSION_DOOR_PLACEMENT_OPTIONS = [
  { id: 'driver', label: 'DRIVER SIDE' },
  { id: 'passenger', label: 'PASSENGER SIDE' },
];

export const WINDOWS_OPTIONS = [
  { id: 'vertical', label: 'VERTICAL GLIDER', price: 568 },
  { id: 'horizontal', label: 'HORIZONTAL SLIDER', price: 568 },
];

export const WINDOWS_SIZE_OPTIONS = [
  { id: '15x30', label: '15" X 30"', price: 412 },
  { id: '30x30', label: '30" X 30"', price: 412 },
  { id: '36x36', label: '36" X 36"', price: 500 },
  { id: '50x30', label: '50" X 30"', price: 500 },
];

export const WINDOWS_EGRESS_OPTIONS = [
  { id: 'egress', label: 'EGRESS', price: null },
];

export const D_RINGS_OPTIONS = [];

export const ADDITIONAL_D_RINGS_OPTIONS = [
  { id: 'floordrings', label: 'ADDITIONAL FLOOR D-RINGS + BACKER', price: 23 },
];

export const E_TRACKS_OPTIONS = [
  { id: 'wall', label: 'WALL E-TRACK (CONTINUOUS ALUMINUM TRACK ALONG WALL)', price: 11, badge: '+$11/LFT' },
  { id: 'floor', label: 'FLOOR E-TRACK + STEEL BACKER', price: 14, badge: '+$14/LFT', popular: true, popularRank: 4, popularLabel: 'FLOOR E-TRACK' },
];

export const ELECTRIC_JACK_OPTIONS = [
  { id: '5000relectric', label: '5000LB ELECTRIC TONGUE JACK W/ DEEP CYCLE BATTERY', price: 540, popular: true, popularRank: 7, popularLabel: 'ELECTRIC TONGUE JACK' },
];

export const STABILIZER_OPTIONS = [
  { id: 'folddownjacks', label: 'FOLD DOWN STABILIZER JACKS' },
  { id: 'folddown', label: 'FOLD DOWN STABILIZER JACK (PAIR) (REAR CORNER STABILIZER)', price: 110 },
  { id: '5kscissorjacks', label: '5K SCISSOR JACKS' },
  { id: '5kscissor', label: '5K SCISSOR JACK W/ HANDLE (PAIR) (HEAVY DUTY SIDE STABILIZER)', price: 180 },
];

export const JACKS_OPTIONS = [
  ...ELECTRIC_JACK_OPTIONS,
  ...STABILIZER_OPTIONS,
];


// Add-Ons
export const WATER_PACKAGE_OPTIONS = [
  { id: 'small', label: 'SMALL WATER PACKAGE', locked: true },
  { id: 'large', label: 'LARGE WATER PACKAGE', price: 1890 },
];

export const SINK_PACKAGE_OPTIONS = [
  { id: 'sink', label: 'SINK PACKAGE', price: 4725 },
];

export const BATHROOM_PACKAGE_OPTIONS = [
  { id: 'half', label: 'HALF BATHROOM PACKAGE', price: 3375 },
  { id: '34x34', label: '34X34 FULL BATHROOM PACKAGE', price: 5195 },
  { id: '36x36', label: '36X36 FULL BATHROOM PACKAGE', price: 5530 },
];

export const WINCH_OPTIONS = [
  { id: 'winchsystem', label: 'WINCH SYSTEM (4500LB - 8000LB)' },
  { id: 'winchplate', label: 'WINCH PLATE ONLY', price: 68 },
];

export const GENERATOR_BOX_OPTIONS = [
  { id: 'none', label: 'NONE' },
  { id: 'complete', label: 'COMPLETE (VENTED DOOR + SLIDE-OUT TRAY)', price: 1114 },
];
