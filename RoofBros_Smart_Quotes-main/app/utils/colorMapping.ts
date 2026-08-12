// Color mapping utility to convert hex values to color names

// Profile data with colors for new roof installations
const PROFILE_COLORS: Record<string, Array<{ name: string; value: string }>> = {
  // Terracotta profiles
  Marseille: [
    { name: 'Titan Gloss', value: '#373939' },
    { name: 'Peak', value: '#4e5258' },
    { name: 'Comet', value: '#848f99' },
    { name: 'Pottery Brown', value: '#4d423f' },
    { name: 'Bedrock', value: '#5e565b' },
    { name: 'Delta Sands', value: '#D2B48C' },
    { name: 'Riverstone', value: '#978d7e' },
    { name: 'Earth', value: '#e7774e' },
    { name: 'Mars', value: '#d5775e' },
    { name: 'Aurora', value: '#d28c78' },
    { name: 'Florence Red', value: '#953c24' },
    { name: 'Tanbark', value: '#925e53' },
    { name: 'Sunset', value: '#a26454' },
    { name: 'Cottage Red', value: '#86441e' },
  ],
  Nouveau: [
    { name: 'Titan', value: '#373939' },
    { name: 'Bedrock', value: '#5e565b' },
    { name: 'Peak', value: '#4e5258' },
    { name: 'Ravine', value: '#6a6c63' },
    { name: 'Comet', value: '#848f99' },
    { name: 'Riverstone', value: '#978d7e' },
    { name: 'Mars', value: '#d5775e' },
    { name: 'Earth', value: '#e7774e' },
  ],
  Nullarbor: [
    { name: 'Peru', value: '#CD853F' },
    { name: 'Sandy Brown', value: '#F4A460' },
    { name: 'Tan', value: '#D2B48C' },
  ],
  'Urban\\Shingles': [
    { name: 'Bedrock', value: '#5e565b' },
    { name: 'Earth', value: '#e7774e' },
    { name: 'Peak', value: '#4e5258' },
    { name: 'Ravine', value: '#6a6c63' },
    { name: 'Titan', value: '#373939' },
  ],
  // Concrete profiles
  Elabana: [
    { name: 'Sambucca', value: '#171b1c' },
    { name: 'Barramundi', value: '#292a27' },
    { name: 'Babylon', value: '#716d65' },
    { name: 'Aniseed', value: '#64533d' },
    { name: 'Wild Rice', value: '#c7c2bc' },
    { name: 'Salt Spray', value: '#dce1d6' },
    { name: 'Saffron', value: '#b04923' },
    { name: 'Chilli', value: '#5d2d1e' },
    { name: 'Mist Grey', value: '#5e6468' },
    { name: 'Seashell', value: '#e3dbce' },
  ],
  Centurion: [
    { name: 'Dim Gray', value: '#696969' },
    { name: 'Steel Blue', value: '#4682B4' },
    { name: 'Navy', value: '#2F4F4F' },
  ],
  Tudor: [
    { name: 'Dark Slate', value: '#2F4F4F' },
    { name: 'Forest Green', value: '#228B22' },
    { name: 'Olive', value: '#6B8E23' },
  ],
  Horizon: [
    { name: 'Salt Spray', value: '#dce1d6' },
    { name: 'Wild Rice', value: '#c7c2bc' },
    { name: 'Silver Perch', value: '#9c988d' },
    { name: 'Babylon', value: '#716d65' },
    { name: 'Caraway', value: '#766857' },
    { name: 'Aniseed', value: '#64533d' },
    { name: 'Chilli', value: '#5d2d1e' },
    { name: 'Wollemi', value: '#525346' },
    { name: 'Camelot', value: '#343636' },
    { name: 'Sambucca', value: '#171b1c' },
    { name: 'Barramundi', value: '#292a27' },
    { name: 'Seashell', value: '#e3dbce' },
    { name: 'Mist Grey', value: '#5e6468' },
  ],
  Atura: [
    { name: 'Salt Spray', value: '#dce1d6' },
    { name: 'Wild Rice', value: '#c7c2bc' },
    { name: 'Silver Perch', value: '#9c988d' },
    { name: 'Babylon', value: '#716d65' },
    { name: 'Caraway', value: '#766857' },
    { name: 'Aniseed', value: '#64533d' },
    { name: 'Chilli', value: '#5d2d1e' },
    { name: 'Wollemi', value: '#525346' },
    { name: 'Camelot', value: '#343636' },
    { name: 'Barramundi', value: '#292a27' },
    { name: 'Sambuca', value: '#171b1c' },
    { name: 'Mist Grey', value: '#5e6468' },
    { name: 'Seashell', value: '#e3dbce' },
  ],
  Cambridge: [
    { name: 'Soho Night', value: '#424141' },
  ],
  Madison: [
    { name: 'Soho Night', value: '#424141' },
  ],
};

// Paint brand colors for restoration jobs
const PAINT_BRAND_COLORS: Record<string, Array<{ name: string; value: string }>> = {
  'Industrial roof coatings': [
    { name: 'Dover White', value: '#F5F5F0' },
    { name: 'Classic Cream', value: '#F5E6D3' },
    { name: 'Paperbark', value: '#D4C4A8' },
    { name: 'Surfmist', value: '#D8D5C7' },
    { name: 'Evening Haze', value: '#A8A68A' },
    { name: 'Dune', value: '#B8A082' },
    { name: 'Cove', value: '#8A9A8B' },
    { name: 'Gully', value: '#6B7A6B' },
    { name: 'Terrain', value: '#8B6F47' },
    { name: 'Southerly', value: '#9FB4C7' },
    { name: 'Bluegum', value: '#6B7D8A' },
    { name: 'Denial', value: '#8A8A8A' },
    { name: 'Shale Grey', value: '#7A7A7A' },
    { name: 'Windspray', value: '#6B6B6B' },
    { name: 'Wallaby', value: '#5A5A5A' },
    { name: 'Basalt', value: '#636363' },
    { name: 'Slate Grey', value: '#3A3A3A' },
    { name: 'Woodland Grey', value: '#4A4A4A' },
    { name: 'Monument', value: '#2A2A2A' },
    { name: 'Charcoal', value: '#2F2F2F' },
    { name: 'Black', value: '#000000' },
    { name: 'Coastal Terracotta', value: '#A0522D' },
    { name: 'Dark Terracotta', value: '#8B4513' },
    { name: 'Homestead', value: '#6B3410' },
    { name: 'Manor Red', value: '#8B0000' },
    { name: 'Brunswick Green', value: '#1B4D3E' },
    { name: 'Heritage Green', value: '#2F4F2F' },
  ],
  'Shield coat': [
    // Reds
    { name: 'Roof Red', value: '#8B1A1A' },
    { name: 'Manor Red®', value: '#7A0F0F' },
    { name: 'Tamborine', value: '#6B0A0A' },
    // Terracottas
    { name: 'Tuscan Red', value: '#A0522D' },
    { name: 'Coast Terracotta', value: '#CD6B3D' },
    { name: 'Mid Terracotta', value: '#D28B5C' },
    { name: 'Tile Terracotta', value: '#B85A3A' },
    { name: 'Tuscany', value: '#E8A87C' },
    { name: 'Pale Terracotta', value: '#F4C2A1' },
    // Creams and Beiges
    { name: 'Classic Cream™', value: '#F5E6D3' },
    { name: 'Paperbark®', value: '#D4C4A8' },
    { name: 'Stone', value: '#8B8680' },
    // Greys and Browns
    { name: 'Dune®', value: '#B8A082' },
    { name: 'Gully™', value: '#6B7A6B' },
    { name: 'Chocolate', value: '#3D2817' },
    { name: 'Wallaby™', value: '#5A5A5A' },
    { name: 'Jasper®', value: '#4A3A2A' },
    { name: 'Mission Brown', value: '#1A0F0A' },
    // Whites and Light Greys
    { name: 'Arctic White', value: '#FFFFFF' },
    { name: 'Silverscreen', value: '#E8E8E8' },
    { name: 'Surfmist®', value: '#D8D5C7' },
    { name: 'Shale Grey™', value: '#7A7A7A' },
    { name: 'Windspray®', value: '#6B6B6B' },
    { name: 'Basalt™', value: '#636363' },
    // Dark Greys
    { name: 'Woodland Grey®', value: '#4A4A4A' },
    { name: 'Slate Grey', value: '#3A3A3A' },
    { name: 'Charcoal', value: '#2F2F2F' },
    { name: 'Monument®', value: '#2A2A2A' },
    { name: 'Dark Charcoal', value: '#1F1F2F' },
    { name: 'Night Sky®', value: '#000000' },
    // Blues
    { name: 'Ironstone®', value: '#4A5A6A' },
    { name: 'Torres Blue', value: '#2E7D8E' },
    { name: 'Deep Ocean®', value: '#1A3A4A' },
    // Greens
    { name: 'Pale Eucalypt®', value: '#9FA88A' },
    { name: 'Mountain Green', value: '#4A6B4A' },
    { name: 'Cottage Green®', value: '#2A4A2A' },
  ],
};

/**
 * Normalizes a hex color value for comparison (uppercase, no spaces)
 */
function normalizeHex(hex: string): string {
  return hex.trim().toUpperCase().replace(/\s+/g, '');
}

/**
 * Gets the color name from a hex value
 * @param hexValue - The hex color value (e.g., '#8B4513')
 * @param profile - Optional profile name for new roof installations
 * @param paintBrand - Optional paint brand name for restoration jobs
 * @returns The color name if found, otherwise returns the original hex value
 */
export function getColorName(
  hexValue: string,
  profile?: string,
  paintBrand?: string
): string {
  if (!hexValue || typeof hexValue !== 'string') {
    return hexValue || 'Not specified';
  }

  const normalizedHex = normalizeHex(hexValue);

  // If we have a profile, search in that profile's colors first
  if (profile && PROFILE_COLORS[profile]) {
    const color = PROFILE_COLORS[profile].find(
      (c) => normalizeHex(c.value) === normalizedHex
    );
    if (color) return color.name;
    
    // If profile was provided but color not found in that profile, 
    // only search other profiles (not paint brands) as fallback
    for (const [profileKey, colors] of Object.entries(PROFILE_COLORS)) {
      if (profileKey !== profile) {
        const color = colors.find((c) => normalizeHex(c.value) === normalizedHex);
        if (color) return color.name;
      }
    }
    // If still not found and we have a profile, return hex value (don't search paint brands)
    return hexValue;
  }

  // If we have a paint brand, search in that brand's colors
  if (paintBrand && PAINT_BRAND_COLORS[paintBrand]) {
    const color = PAINT_BRAND_COLORS[paintBrand].find(
      (c) => normalizeHex(c.value) === normalizedHex
    );
    if (color) return color.name;
    
    // If paint brand was provided but color not found, search other paint brands as fallback
    for (const [brandKey, colors] of Object.entries(PAINT_BRAND_COLORS)) {
      if (brandKey !== paintBrand) {
        const color = colors.find((c) => normalizeHex(c.value) === normalizedHex);
        if (color) return color.name;
      }
    }
    // If still not found and we have a paint brand, return hex value
    return hexValue;
  }

  // Fallback: search all profiles (when no profile or paint brand specified)
  for (const colors of Object.values(PROFILE_COLORS)) {
    const color = colors.find((c) => normalizeHex(c.value) === normalizedHex);
    if (color) return color.name;
  }

  // Fallback: search all paint brands (when no profile or paint brand specified)
  for (const colors of Object.values(PAINT_BRAND_COLORS)) {
    const color = colors.find((c) => normalizeHex(c.value) === normalizedHex);
    if (color) return color.name;
  }

  // If not found, return the original hex value
  return hexValue;
}

