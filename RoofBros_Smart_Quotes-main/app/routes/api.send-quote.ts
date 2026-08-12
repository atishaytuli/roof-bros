import { json, type ActionFunction } from '@remix-run/node';
// import { sendQuoteEmail } from '~/utils/emailService'; // Kept for future use
import { saveQuote } from '~/utils/db.server';
import { calculateQuote } from '../../calculator-sdk';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[0-9()+\-\s]{8,20}$/;
const VALID_TILE_TYPES = new Set(['terracotta', 'concrete', 'metal']);
const VALID_JOB_TYPES = new Set(['restoration', 'new']);
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const RATE_LIMIT_MAX = 5;
const requestHistory = new Map<string, number[]>();
function getClientId(request: Request) {
  const forwarded = request.headers.get('x-forwarded-for') || '';
  const ip = forwarded.split(',')[0].trim();
  if (ip) return ip;
  const cfConnectingIp = request.headers.get('cf-connecting-ip');
  if (cfConnectingIp) return cfConnectingIp;
  const realIp = request.headers.get('x-real-ip');
  if (realIp) return realIp;
  return 'unknown';
}

function rateLimited(clientId: string) {
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;
  const history = requestHistory.get(clientId) || [];
  const recent = history.filter((timestamp) => timestamp > windowStart);
  if (recent.length >= RATE_LIMIT_MAX) {
    requestHistory.set(clientId, recent);
    return true;
  }
  recent.push(now);
  requestHistory.set(clientId, recent);
  return false;
}

type IncomingQuote = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  businessName?: string;
  projectDescription?: string;
  isUrgent: boolean;
  tileType: 'terracotta' | 'concrete' | 'metal';
  selectedProfile: string;
  selectedColor: string;
  selectedJobType: 'restoration' | 'new';
  selectedPaintBrand?: string;
  isMetalRoof?: boolean;
  metalRoofArea?: number;
  metalRoofConfidence?: number;
  imageUrl?: string;
  roofFeatures?: unknown;
  bbox?: string;
};

function sanitizeString(value: unknown, maxLength = 200): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

function parseBoolean(value: unknown): boolean {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    if (['true', '1', 'yes', 'on'].includes(normalized)) return true;
    if (['false', '0', 'no', 'off', ''].includes(normalized)) return false;
  }
  if (typeof value === 'number') {
    return value === 1;
  }
  return false;
}

function validateQuotePayload(payload: unknown) {
  const errors: string[] = [];

  if (!payload || typeof payload !== 'object') {
    return { errors: ['Invalid request body.'] };
  }

  const record = payload as Record<string, unknown>;

  const firstName = sanitizeString(record.firstName, 80);
  const lastName = sanitizeString(record.lastName, 80);
  const email = sanitizeString(record.email, 120);
  const phone = sanitizeString(record.phone, 32);
  const businessName = sanitizeString(record.businessName, 120) || undefined;
  const projectDescription = sanitizeString(record.projectDescription, 2000) || undefined;
  const isUrgent = parseBoolean(record.isUrgent);
  const metalRoofAreaRaw = record.metalRoofArea;
  const metalRoofArea =
    typeof metalRoofAreaRaw === 'number'
      ? metalRoofAreaRaw
      : typeof metalRoofAreaRaw === 'string' && metalRoofAreaRaw.trim() !== ''
      ? Number(metalRoofAreaRaw)
      : undefined;
  const metalRoofConfidenceRaw = record.metalRoofConfidence;
  const metalRoofConfidence =
    typeof metalRoofConfidenceRaw === 'number'
      ? metalRoofConfidenceRaw
      : typeof metalRoofConfidenceRaw === 'string' && metalRoofConfidenceRaw.trim() !== ''
      ? Number(metalRoofConfidenceRaw)
      : undefined;
  const isMetalRoof = parseBoolean(record.isMetalRoof);
  const tileTypeRaw = sanitizeString(record.tileType, 20).toLowerCase();
  const selectedProfile = sanitizeString(record.selectedProfile, 80);
  const selectedColor = sanitizeString(record.selectedColor, 40);
  const selectedPaintBrand = sanitizeString(record.selectedPaintBrand, 80);
  const jobTypeRaw = sanitizeString(record.selectedJobType, 20).toLowerCase();
  const imageUrl = sanitizeString(record.imageUrl, 2000);

  if (!firstName) errors.push('First name is required.');
  if (!lastName) errors.push('Last name is required.');
  if (!email || !EMAIL_REGEX.test(email)) errors.push('A valid email address is required.');
  if (!phone || !PHONE_REGEX.test(phone)) errors.push('A valid phone number is required (8–20 digits).');
  if (!VALID_TILE_TYPES.has(tileTypeRaw)) errors.push('Tile type must be terracotta, concrete, or metal.');
  if (!VALID_JOB_TYPES.has(jobTypeRaw)) errors.push('Job type must be restoration or new.');
  
  // Skip color, paint brand, and profile validation for metal roofs
  if (!isMetalRoof && tileTypeRaw !== 'metal') {
    if (!selectedColor) errors.push('Colour selection is required.');
    
    // Validation based on job type (only for non-metal roofs)
    if (jobTypeRaw === 'restoration') {
      if (!selectedPaintBrand) errors.push('Paint brand selection is required for restoration jobs.');
    } else {
      if (!selectedProfile) errors.push('Profile selection is required for new roof jobs.');
    }
  }

  if (errors.length) {
    return { errors };
  }

  const sanitized: IncomingQuote = {
    firstName,
    lastName,
    email,
    phone,
    businessName,
    projectDescription,
    isUrgent,
    tileType: tileTypeRaw as IncomingQuote['tileType'],
    selectedProfile,
    selectedColor,
    selectedJobType: jobTypeRaw as IncomingQuote['selectedJobType'],
    selectedPaintBrand: selectedPaintBrand || undefined,
    isMetalRoof,
    metalRoofArea: typeof metalRoofArea === 'number' && Number.isFinite(metalRoofArea) ? metalRoofArea : undefined,
    metalRoofConfidence:
      typeof metalRoofConfidence === 'number' && Number.isFinite(metalRoofConfidence) ? metalRoofConfidence : undefined,
    imageUrl: imageUrl || undefined,
  };

  return { sanitized };
}

export const action: ActionFunction = async ({ request }) => {
  if (request.method !== 'POST') {
    return json({ error: 'Method not allowed' }, { status: 405 });
  }

  const clientId = getClientId(request);
  if (rateLimited(clientId)) {
    return json(
      {
        error: 'Too many requests. Please wait a few minutes and try again.',
      },
      { status: 429 }
    );
  }

  try {
    const incomingPayload = await request.json();
    const { sanitized, errors } = validateQuotePayload(incomingPayload);

    if (errors || !sanitized) {
      return json(
        {
          error: 'Invalid request payload',
          details: errors,
        },
        { status: 400 }
      );
    }

    // Get roof data from URL parameters or use defaults for calculation
    const url = new URL(request.url);
    const roofArea = parseFloat(url.searchParams.get('roofArea') || '100'); // Default to 100m² if not provided
    const pitch = parseFloat(url.searchParams.get('pitch') || '25'); // Default to 25° if not provided
    const address = url.searchParams.get('address') || 'Address not provided';

    // Extract ridge linear meters from payload early (needed for calculation)
    const ridgeLinearMetersRaw = (incomingPayload as Record<string, unknown>).ridgeLinearMeters;
    const ridgeLinearMeters = typeof ridgeLinearMetersRaw === 'number' && Number.isFinite(ridgeLinearMetersRaw)
      ? ridgeLinearMetersRaw
      : typeof ridgeLinearMetersRaw === 'string' && ridgeLinearMetersRaw.trim() !== ''
      ? parseFloat(ridgeLinearMetersRaw)
      : undefined;

    // Perform calculation for new roof installations and restoration jobs (not metal roofs)
    let calculationResult = null;
    if (sanitized.tileType !== 'metal') {
      try {
        // For restoration jobs, use a default profile for paint calculation purposes
        // (restoration doesn't need tiles, just paint/coating)
        const profileName =
          sanitized.selectedJobType === 'restoration'
            ? 'Elabana' // Default to concrete profile for restoration paint calculations
            : sanitized.selectedProfile;

        const quoteInput = {
          profileName,
          sqMeters: roofArea,
          ridgeLinearMeters: ridgeLinearMeters || 0, // Use actual ridge length if available
          ridgeType: sanitized.tileType === 'terracotta' ? 'Terracotta Ridges LM' : 'Concrete Ridge LM',
          starters: 0,
          threeWays: 0,
          battenType: '28mm×38mm',
          jobType: (sanitized.selectedJobType === 'restoration' ? 'restoration' : 'new') as 'restoration' | 'new',
        };

        calculationResult = calculateQuote(quoteInput);
      } catch (calcError) {
        console.warn('Calculation failed:', calcError);
        // Continue without calculation results
      }
    }

    // Extract roof features and bbox from payload
    const roofFeatures = (incomingPayload as Record<string, unknown>).roofFeatures;
    const bbox = typeof (incomingPayload as Record<string, unknown>).bbox === 'string' 
      ? (incomingPayload as Record<string, unknown>).bbox as string 
      : undefined;

    // Prepare quote data for database
    const quoteData = {
      ...sanitized,
      roofArea,
      pitch,
      address,
      imageUrl: sanitized.imageUrl,
      calculationResult: calculationResult || undefined,
      roofFeatures: roofFeatures || undefined,
      bbox: bbox || undefined,
      ridgeLinearMeters: ridgeLinearMeters || undefined,
    };

    // Save quote to database
    try {
      const quoteId = await saveQuote(quoteData);

      return json({
        success: true,
        message: 'Quote request saved successfully',
        quoteId,
      });
    } catch (dbError) {
      console.error('Failed to save quote to database:', dbError);
      return json(
        {
          error: 'Failed to save quote',
          details: dbError instanceof Error ? dbError.message : 'Unknown error',
        },
        { status: 500 }
      );
    }

    // Email logic kept for future use:
    // const emailData = {
    //   ...sanitized,
    //   roofArea,
    //   pitch,
    //   address,
    //   imageUrl: sanitized.imageUrl,
    //   calculationResult,
    // };
    // const emailResult = await sendQuoteEmail(emailData);
  } catch (error) {
    console.error('Error processing quote request:', error);
    return json(
      {
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
};
