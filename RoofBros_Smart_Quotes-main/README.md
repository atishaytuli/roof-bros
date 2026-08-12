# RoofBros Smart Quotes - Roof Tile Calculator

A comprehensive roof tile calculation system that provides accurate material estimates for roofing projects.

## 🏗️ How It Works

### Core Calculation System

The calculator uses a **packaging constraint system** to ensure realistic tile quantities:

```
Main Tiles = ROUNDUP(baseTiles / fullRowSize) * fullRowSize
```

Where:

- `baseTiles = squareMeters × tilesPerSqm`
- `fullRowSize` varies by profile (see table below)

### AI-Powered Address Lookup & Roof Detection

The system now includes advanced AI-powered features:

1. **Address Lookup**: Google Places API integration for accurate address autocomplete
2. **Roof Detection**: Nearmap API integration for automatic roof area detection
3. **Interactive Map Editor**: Draw polygons around your roof for precise measurements
4. **Seamless Flow**: From address selection to quote generation in minutes

#### Required API Keys

To use the address lookup and roof detection features, you'll need:

```bash
# Google Maps API Key for address autocomplete
GOOGLE_MAPS_API_KEY=your_google_maps_api_key_here

# Nearmap API Key for roof data and imagery
NEARMAP_API_KEY=your_nearmap_api_key_here
NEARMAP_AUTH_TOKEN=your_nearmap_auth_token_here
```

**Note**: The Google Maps API key needs to have the following APIs enabled:
- Places API (for address autocomplete)
- Maps JavaScript API (for map display, if using Google Maps)

#### How the AI Flow Works

1. **Address Entry**: User enters their address in a simple text input
2. **Preview Request**: Nearmap API is called with `preview=true` (no token cost)
3. **Token Retrieval**: Nearmap returns a token for subsequent requests
4. **Image Display**: Nearmap aerial imagery is loaded for the address
5. **Polygon Drawing**: User draws around their roof using the interactive map editor
6. **AI Analysis**: Nearmap AI analyzes the polygon using the token (token cost)
7. **Area Calculation**: System extracts roof area and confidence metrics
8. **Quote Generation**: Calculator generates accurate material estimates

#### Token Management

The system uses a two-step approach to minimize API token usage:

- **Preview requests** (`preview=true`) are free and return tokens
- **Data requests** use the returned tokens and consume credits
- **Test mode** available for development without using tokens

### Supported Profiles

| Profile            | Type       | Base Rate (tiles/sqm) | Full Row Size | Pallet Size |
| ------------------ | ---------- | --------------------- | ------------- | ----------- |
| **Marseille**      | Terracotta | 12.5                  | 56            | 280         |
| **Nouveau**        | Terracotta | 12.5                  | 68            | 272         |
| **Urban\Shingles** | Terracotta | 12.5                  | 88            | 352         |
| **Elabana**        | Concrete   | 10.8                  | 100           | 300         |
| **Centurion**      | Concrete   | 10.8                  | 100           | 300         |
| **Tudor**          | Concrete   | 10.8                  | 100           | 300         |
| **Horizon**        | Concrete   | 11.2                  | 80            | 240         |
| **Atura**          | Concrete   | 11.33                 | 100           | 300         |
| **Cambridge**      | Concrete   | 11.2                  | 80            | 240         |
| **Madison**        | Concrete   | 11.2                  | 80            | 240         |

_Note: Nullarbor is no longer available_

### Ridge Calculations

| Ridge Type           | Pieces per Linear Meter |
| -------------------- | ----------------------- |
| Terracotta Ridges LM | 2.1                     |
| Concrete Ridge LM    | 2.6                     |
| A-Line LM            | 2.4                     |

### Batten Calculations

| Batten Type | Pieces per Bundle |
| ----------- | ----------------- |
| 28mm×38mm   | 12                |
| 38mm×38mm   | 8                 |

## 📊 Example Calculation

**Marseille Profile - 100 sqm:**

```
Base tiles: 100 × 12.5 = 1,250 tiles
Full row size: 56 tiles
Main tiles: ROUNDUP(1,250 ÷ 56) × 56 = 23 × 56 = 1,288 tiles
```

## 🚀 Usage

### Manual Calculation

```typescript
import { calculateQuote } from './calculator-sdk';

const quote = calculateQuote({
  profileName: 'Marseille',
  sqMeters: 100,
  ridgeLinearMeters: 20,
  ridgeType: 'Terracotta Ridges LM',
  battenType: 'Battens 38mmx38mm 8 pcs/Bundle',
  starters: 10,
  threeWays: 5,
  jobType: 'restoration',
});

console.log(quote);
// Output includes: mainTiles, ridges, starters, threeWays,
// battenBundles, deliveryFee, sarkingRolls, pointWorks, etc.
```

### AI-Powered Flow

The system now supports a complete AI-powered workflow:

1. **Address Lookup**: Users can search for their address with autocomplete
2. **Roof Detection**: AI analyzes aerial imagery to detect roof boundaries
3. **Area Calculation**: Automatic roof area calculation with confidence metrics
4. **Quote Generation**: Instant material estimates based on detected area

### Nearmap SDK

The system includes a dedicated `nearmap-sdk.ts` for clean API interactions:

```typescript
import { createNearmapSDK } from './nearmap-sdk';

const nearmapSDK = createNearmapSDK();

// Get initial data when user enters an address
const initialData = await nearmapSDK.getDataByAddress('1 Joalah Road, Kincumber');

// Get roof data when user draws a polygon
const roofData = await nearmapSDK.getRoofData(polygonString);

// Find the largest roof feature
const mainRoof = nearmapSDK.getLargestRoof(roofData.features);
```

The SDK handles:

- Authentication and API key management
- Polygon creation for initial data fetching
- Roof feature extraction and analysis
- Error handling and validation
- Credit tracking and API key validation

## ✅ Validation

All calculations have been validated against the official Google Sheets calculator with 100% accuracy across all profiles and scenarios.

## 🧪 Testing

Run the comprehensive test suite:

```bash
npm test
```

Tests cover all profiles, ridge types, batten types, and edge cases including large commercial projects.
