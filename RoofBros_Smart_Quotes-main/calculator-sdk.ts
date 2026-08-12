// Pure TypeScript SDK for Roof Quote Calculation (no sheet/schema dependency)

export interface QuoteInput {
  profileName: string;
  sqMeters: number;
  ridgeLinearMeters?: number;
  ridgeType?: string;
  starters?: number;
  threeWays?: number;
  battenType?: string;
  jobType?: 'restoration' | 'reroof' | 'new';
}

export interface QuoteResult {
  mainTiles: number;
  ridges: number;
  starters: number;
  threeWays: number;
  deliveryFeeDescription: string;
  deliveryFeeUnits: number;
  sarkingRolls: number;
  pointWorksUnits: number;
  battenBundles: number;
  topCoatBuckets: number;
  highBuildPrimerBuckets: number;
  wbSealerBuckets: number;
  metalPrimerBuckets: number;
  terracottaPrimerBuckets: number;
}

// Updated with ALL profiles discovered from Google Sheet investigation
const TERRACOTTA_PROFILES = ['Marseille', 'Nouveau', 'Nullarbor', 'Urban\\Shingles'];
const CONCRETE_PROFILES = ['Elabana', 'Centurion', 'Tudor', 'Horizon', 'Atura', 'Cambridge', 'Madison'];

function isTerracotta(profileName: string) {
  return TERRACOTTA_PROFILES.includes(profileName);
}
function isConcrete(profileName: string) {
  return CONCRETE_PROFILES.includes(profileName);
}

// Main Tiles - Updated with packaging constraint system from Google Sheets
function calculateMainTiles(profileName: string, sqMeters: number): number {
  // Base tiles-per-sqm values from Google Sheets investigation
  const tilesPerSqm: Record<string, number> = {
    // Terracotta profiles
    Marseille: 12.5, // Base rate (will be adjusted by packaging constraints)
    Nouveau: 12.5, // Base rate (will be adjusted by packaging constraints)
    Nullarbor: 12.5, // Base rate (will be adjusted by packaging constraints)
    'Urban\\Shingles': 12.5, // Base rate (will be adjusted by packaging constraints)
    // Concrete profiles - Updated with correct base rates from Google Sheets testing
    Elabana: 10.8, // From Google Sheets formula: ROUNDUP(B3*10.8,0)
    Centurion: 10.8, // Assumed same as Elabana (needs testing)
    Tudor: 10.8, // Assumed same as Elabana (needs testing)
    Horizon: 11.2, // Base rate (will be adjusted by packaging constraints)
    Atura: 11.33, // Assumed same as Elabana (needs testing)
    Cambridge: 11.2, // Base rate (will be adjusted by packaging constraints)
    Madison: 11.2, // Base rate (will be adjusted by packaging constraints)
  };

  // Full row sizes from Sheet 1 (packaging constraints)
  const fullRowSizes: Record<string, number> = {
    // Terracotta profiles
    Marseille: 56, // From Sheet 1: 56 tiles per full row
    Nouveau: 68, // From Sheet 1: 68 tiles per full row
    Nullarbor: 72, // From Sheet 1: 72 tiles per full row
    'Urban\\Shingles': 88, // From Sheet 1: 88 tiles per full row
    // Concrete profiles
    Elabana: 100, // From Sheet 1: 100 tiles per full row
    Centurion: 100, // From Sheet 1: 100 tiles per full row
    Tudor: 100, // From Sheet 1: 100 tiles per full row
    Horizon: 80, // From Sheet 1: 80 tiles per full row
    Atura: 100, // From Sheet 1: 100 tiles per full row
    Cambridge: 80, // From Sheet 1: 80 tiles per full row
    Madison: 80, // From Sheet 1: 80 tiles per full row
  };

  const tilesPerSqmValue = tilesPerSqm[profileName];
  const fullRowSize = fullRowSizes[profileName];

  if (tilesPerSqmValue === undefined || fullRowSize === undefined) {
    throw new Error('Unknown profile for main tiles: ' + profileName);
  }

  // Calculate base tiles (customer requirement)
  const baseTiles = sqMeters * tilesPerSqmValue;

  // Apply packaging constraint: round up to nearest full row
  // Formula: ROUNDUP(baseTiles / fullRowSize, 0) * fullRowSize
  return Math.ceil(baseTiles / fullRowSize) * fullRowSize;
}
// Ridges
function calculateRidges(
  profileName: string,
  ridgeLinearMeters: number = 0,
  ridgeType: string = 'Terracotta Ridges LM'
): number {
  if (isTerracotta(profileName)) {
    // Terracotta profiles: Terracotta Ridges LM (2.1) or A-Line LM (2.4)
    return Math.ceil(ridgeLinearMeters * (ridgeType === 'Terracotta Ridges LM' ? 2.1 : 2.4));
  }
  if (isConcrete(profileName)) {
    // Concrete profiles: Concrete Ridge LM (2.6) or A-Line LM (2.4)
    return Math.ceil(ridgeLinearMeters * (ridgeType === 'Concrete Ridge LM' ? 2.6 : 2.4));
  }
  return 0;
}
// Delivery Fee Description
function calculateDeliveryFeeDescription(totalItems: number): string {
  return totalItems < 1001 ? 'Monier DEL 1 Up to 1000 Tiles' : 'Monier DEL 2 Over 1000 Tiles per 100 Tiles';
}
// Delivery Fee Units
function calculateDeliveryFeeUnits(totalItems: number): number {
  return totalItems < 1001 ? 1 : Math.ceil(totalItems / 100);
}
// Sarking Rolls
function calculateSarkingRolls(sqMeters: number): number {
  return Math.ceil(sqMeters / 38);
}
// Point Works Units
function calculatePointWorksUnits(ridges: number): number {
  return Math.ceil(ridges / 17);
}
// Batten Bundles
function calculateBattenBundles(sqMeters: number, battenType: string = 'Battens 38mmx38mm 8 pcs/Bundle'): number {
  // Based on Google Sheet validation:
  // "Battens 28mmx38mm 12 pcs/ Bundle" uses 12 pieces per bundle
  // "Battens 38mmx38mm 8 pcs/Bundle" uses 8 pieces per bundle
  // This matches the XLSX calculations: 230 sqm → 26 bundles, 90 sqm → 11 bundles
  return Math.ceil((sqMeters * 3.3) / 3.7 / (battenType === 'Battens 28mmx38mm 12 pcs/ Bundle' ? 12 : 8));
}

// Paint/Primer Calculation Functions
// ---
// These functions calculate the number of buckets needed for each coating/primer type.
// Coverage rates are based on industry standards and RoofBros documentation:
// - Top Coat: 90m² per bucket, but 2 coats required (so 45m² per bucket effectively)
// - High Build Primer: 90m² per bucket (concrete tile roof)
// - WB Sealer: 90m² per bucket (concrete tile roof, usually for new/reroof)
// - Metal Primer: 100m² per bucket
// - Terracotta Primer: 90m² per bucket
// ---
function calculateTopCoatBuckets(sqMeters: number, coats: number = 2): number {
  // 2 coats is standard for all roof types
  return Math.ceil((sqMeters * coats) / 90);
}
function calculateHighBuildPrimerBuckets(sqMeters: number): number {
  return Math.ceil(sqMeters / 90);
}
function calculateWBSealerBuckets(sqMeters: number): number {
  return Math.ceil(sqMeters / 90);
}
function calculateMetalPrimerBuckets(sqMeters: number): number {
  return Math.ceil(sqMeters / 100);
}
function calculateTerracottaPrimerBuckets(sqMeters: number): number {
  return Math.ceil(sqMeters / 90);
}

// Encapsulated logic for which coatings/primers are needed
// ---
// Rules:
// - Concrete tile (restoration): Needs Top Coat and High Build Primer
// - Concrete tile (reroof/new): Needs Top Coat and WB Sealer
// - Terracotta tile: Needs Top Coat and Terracotta Primer
// - Metal roof: Needs Top Coat and Metal Primer
// These rules are based on RoofBros process documentation and industry best practices.
// ---
function getCoatingNeeds(profileName: string, jobType: 'restoration' | 'reroof' | 'new' = 'restoration') {
  if (isConcrete(profileName)) {
    // Concrete tile logic
    if (jobType === 'restoration') {
      // Restoration jobs for concrete tiles need a high build primer
      return {
        needsTopCoat: true,
        needsHighBuildPrimer: true,
        needsWBSealer: false,
        needsMetalPrimer: false,
        needsTerracottaPrimer: false,
      };
    } else if (jobType === 'reroof' || jobType === 'new') {
      // New or reroof jobs for concrete tiles use WB Sealer instead
      return {
        needsTopCoat: true,
        needsHighBuildPrimer: false,
        needsWBSealer: true, // Use WB Sealer for new/reroof
        needsMetalPrimer: false,
        needsTerracottaPrimer: false,
      };
    }
  }
  if (isTerracotta(profileName)) {
    // Terracotta tiles always need a terracotta primer and top coat
    return {
      needsTopCoat: true,
      needsHighBuildPrimer: false,
      needsWBSealer: false,
      needsMetalPrimer: false,
      needsTerracottaPrimer: true,
    };
  }
  // Assume metal for any other
  // Metal roofs need a metal primer and top coat
  return {
    needsTopCoat: true,
    needsHighBuildPrimer: false,
    needsWBSealer: false,
    needsMetalPrimer: true,
    needsTerracottaPrimer: false,
  };
}

export function calculateQuote(input: QuoteInput): QuoteResult {
  const mainTiles = calculateMainTiles(input.profileName, input.sqMeters);
  const ridges = calculateRidges(input.profileName, input.ridgeLinearMeters ?? 0, input.ridgeType ?? 'Type1');
  const starters = input.starters ?? 0;
  const threeWays = input.threeWays ?? 0;
  const totalItems = mainTiles + ridges + starters + threeWays;
  const deliveryFeeDescription = calculateDeliveryFeeDescription(totalItems);
  const deliveryFeeUnits = calculateDeliveryFeeUnits(totalItems);
  const sarkingRolls = calculateSarkingRolls(input.sqMeters);
  const pointWorksUnits = calculatePointWorksUnits(ridges);
  const battenBundles = calculateBattenBundles(input.sqMeters, input.battenType ?? 'Battens 38mmx38mm 8 pcs/Bundle');

  // Paint/primer logic
  const { needsTopCoat, needsHighBuildPrimer, needsWBSealer, needsMetalPrimer, needsTerracottaPrimer } =
    getCoatingNeeds(input.profileName, input.jobType ?? 'restoration');
  const topCoatBuckets = needsTopCoat ? calculateTopCoatBuckets(input.sqMeters, 2) : 0;
  const highBuildPrimerBuckets = needsHighBuildPrimer ? calculateHighBuildPrimerBuckets(input.sqMeters) : 0;
  const wbSealerBuckets = needsWBSealer ? calculateWBSealerBuckets(input.sqMeters) : 0;
  const metalPrimerBuckets = needsMetalPrimer ? calculateMetalPrimerBuckets(input.sqMeters) : 0;
  const terracottaPrimerBuckets = needsTerracottaPrimer ? calculateTerracottaPrimerBuckets(input.sqMeters) : 0;

  return {
    mainTiles,
    ridges,
    starters,
    threeWays,
    deliveryFeeDescription,
    deliveryFeeUnits,
    sarkingRolls,
    pointWorksUnits,
    battenBundles,
    topCoatBuckets,
    highBuildPrimerBuckets,
    wbSealerBuckets,
    metalPrimerBuckets,
    terracottaPrimerBuckets,
  };
}

/**
 * Calculates the roof area (sqm2) given width, height, and pitch (degrees).
 * Formula: area = width * (height / cos(pitch in radians))
 * - width: horizontal width of the roof (meters)
 * - height: horizontal length of the roof (meters)
 * - pitch: roof pitch in degrees
 */
export function calculateRoofArea(width: number, height: number, pitch: number): number {
  const pitchRadians = (pitch * Math.PI) / 180;
  return width * (height / Math.cos(pitchRadians));
}
