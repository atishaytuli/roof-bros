import nodemailer from 'nodemailer';
import { google } from 'googleapis';
import type { QuoteResult } from '../../calculator-sdk';
import { getColorName } from './colorMapping';

interface QuoteData {
  // User information
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  businessName?: string;
  projectDescription?: string;
  isUrgent: boolean;

  // Quote information
  tileType: 'terracotta' | 'concrete' | 'metal';
  selectedProfile: string;
  selectedColor: string;
  selectedJobType: string;
  selectedPaintBrand?: string;

  // Roof calculations
  roofArea?: number | string;
  pitch?: number | string;
  address?: string;
  imageUrl?: string;
  calculationResult?: QuoteResult | string | null;
  isMetalRoof?: boolean;
  metalRoofArea?: number;
  metalRoofConfidence?: number;
}

const BRAND_COLOR = '#7D1017';
const BRAND_ACCENT = '#FBEDEA';
const BRAND_TEXT = '#2E2E2E';

function normalizeCalculationResult(raw: QuoteData['calculationResult']): QuoteResult | null {
  if (!raw) return null;
  if (typeof raw === 'string') {
    try {
      return JSON.parse(raw) as QuoteResult;
    } catch {
      return null;
    }
  }
  return raw;
}

function formatMetric(value?: string | number | null, suffix = '', digits = 1): string {
  if (value === undefined || value === null || value === '') {
    return '—';
  }
  const numeric = typeof value === 'string' ? Number(value) : value;
  if (Number.isFinite(numeric)) {
    return `${Number(numeric).toLocaleString('en-AU', {
      maximumFractionDigits: digits,
      minimumFractionDigits: digits > 0 ? Math.min(1, digits) : 0,
    })}${suffix}`;
  }
  return String(value);
}

function buildMaterialTableRows(calculationResult: QuoteResult | null) {
  if (!calculationResult) {
    return `<tr><td colspan="2">Material breakdown unavailable</td></tr>`;
  }

  const rows = [
    { label: 'Main Tiles', value: calculationResult.mainTiles, note: 'Primary roof coverage' },
    { label: 'Ridge Tiles', value: calculationResult.ridges, note: 'Ridge and hip coverage' },
    { label: 'Starters', value: calculationResult.starters, note: 'Edge treatments' },
    { label: 'Three Ways', value: calculationResult.threeWays, note: 'Complex intersections' },
    { label: 'Sarking Rolls', value: calculationResult.sarkingRolls, note: 'Underlayment protection' },
    { label: 'Batten Bundles', value: calculationResult.battenBundles, note: 'Structural support' },
    { label: 'Point Works Units', value: calculationResult.pointWorksUnits, note: 'Finishing materials' },
  ];

  const renderedRows = rows
    .filter((row) => typeof row.value === 'number' && row.value > 0)
    .map(
      (row) => `
        <tr>
          <td>${row.label}</td>
          <td>${formatMetric(row.value, '', 0)}</td>
          <td>${row.note}</td>
        </tr>
      `
    )
    .join('');

  return renderedRows || `<tr><td colspan="3">Material breakdown unavailable</td></tr>`;
}

function buildCustomerTable(quoteData: QuoteData): string {
  const rows = [
    { label: 'Name', value: `${quoteData.firstName} ${quoteData.lastName}` },
    { label: 'Email', value: quoteData.email },
    { label: 'Phone', value: quoteData.phone },
    ...(quoteData.businessName ? [{ label: 'Business', value: quoteData.businessName }] : []),
    ...(quoteData.address ? [{ label: 'Address', value: quoteData.address }] : []),
  ];

  const renderedRows = rows
    .map(
      (row) => `
        <tr>
          <td>${row.label}</td>
          <td>${row.value}</td>
        </tr>
      `
    )
    .join('');

  return `<table class="data-table">
      <thead>
        <tr>
          <th>Field</th>
          <th>Value</th>
        </tr>
      </thead>
      <tbody>
        ${renderedRows}
      </tbody>
    </table>`;
}

function buildProjectOverviewTable(
  quoteData: QuoteData,
  isRestoration: boolean,
  tileTypeDisplay: string,
  calculationResult: QuoteResult | null
): string {
  const rows = [
    { label: 'Job Type', value: isRestoration ? 'Roof Restoration' : 'New Roof Installation' },
    ...(isRestoration
      ? [
          { label: 'Paint Brand', value: quoteData.selectedPaintBrand || 'Not specified' },
          {
            label: 'Paint Colour',
            value:
              getColorName(quoteData.selectedColor || '', undefined, quoteData.selectedPaintBrand) || 'Not specified',
          },
        ]
      : [
          { label: 'Tile Type', value: tileTypeDisplay },
          { label: 'Profile', value: quoteData.selectedProfile || 'Not specified' },
          {
            label: 'Colour',
            value: getColorName(quoteData.selectedColor || '', quoteData.selectedProfile) || 'Not specified',
          },
        ]),
    ...(quoteData.roofArea ? [{ label: 'Roof Area', value: formatMetric(quoteData.roofArea, ' m²') }] : []),
    ...(quoteData.pitch ? [{ label: 'Pitch', value: formatMetric(quoteData.pitch, '°', 1) }] : []),
    ...(calculationResult && !isRestoration
      ? [
          { label: 'Delivery', value: calculationResult.deliveryFeeDescription },
          {
            label: 'Delivery Units',
            value: formatMetric(calculationResult.deliveryFeeUnits, '', 0),
          },
        ]
      : []),
  ];

  const renderedRows = rows
    .map(
      (row) => `
        <tr>
          <td>${row.label}</td>
          <td>${row.value}</td>
        </tr>
      `
    )
    .join('');

  return `<table class="data-table">
      <thead>
        <tr>
          <th>Field</th>
          <th>Value</th>
        </tr>
      </thead>
      <tbody>
        ${renderedRows}
      </tbody>
    </table>`;
}

function buildCoatingTableRows(calculationResult: QuoteResult | null) {
  if (!calculationResult) {
    return '';
  }

  const rows = [
    { label: 'Top Coat Buckets', value: calculationResult.topCoatBuckets, usage: 'Finish coats (2 layers)' },
    { label: 'High Build Primer', value: calculationResult.highBuildPrimerBuckets, usage: 'Concrete restoration' },
    { label: 'WB Sealer', value: calculationResult.wbSealerBuckets, usage: 'New concrete installs' },
    { label: 'Terracotta Primer', value: calculationResult.terracottaPrimerBuckets, usage: 'Terracotta preparation' },
    { label: 'Metal Primer', value: calculationResult.metalPrimerBuckets, usage: 'Metal roof prep' },
  ];

  const renderedRows = rows
    .filter((row) => typeof row.value === 'number' && row.value > 0)
    .map(
      (row) => `
        <tr>
          <td>${row.label}</td>
          <td>${formatMetric(row.value, ' bucket(s)', 0)}</td>
          <td>${row.usage}</td>
        </tr>
      `
    )
    .join('');

  return renderedRows
    ? `<table class="data-table">
        <thead>
          <tr>
            <th>Coating</th>
            <th>Qty</th>
            <th>Usage</th>
          </tr>
        </thead>
        <tbody>
          ${renderedRows}
        </tbody>
      </table>`
    : '';
}

let transporterPromise: Promise<nodemailer.Transporter> | null = null;

async function getTransporter() {
  if (!transporterPromise) {
    transporterPromise = createTransporter();
  }
  return transporterPromise;
}

async function createTransporter(): Promise<nodemailer.Transporter> {
  const hasOAuthConfig =
    process.env.GMAIL_CLIENT_ID &&
    process.env.GMAIL_CLIENT_SECRET &&
    process.env.GMAIL_REFRESH_TOKEN &&
    process.env.SMTP_USER;

  if (hasOAuthConfig) {
    const oauth2Client = new google.auth.OAuth2(
      process.env.GMAIL_CLIENT_ID,
      process.env.GMAIL_CLIENT_SECRET,
      process.env.GMAIL_REDIRECT_URL || 'https://developers.google.com/oauthplayground'
    );

    oauth2Client.setCredentials({
      refresh_token: process.env.GMAIL_REFRESH_TOKEN,
    });

    const accessTokenResponse = await oauth2Client.getAccessToken();
    const accessToken = typeof accessTokenResponse === 'string' ? accessTokenResponse : accessTokenResponse?.token;

    if (!accessToken) {
      throw new Error('Failed to acquire Gmail OAuth2 access token.');
    }

    return nodemailer.createTransport({
      service: 'gmail',
      auth: {
        type: 'OAuth2',
        user: process.env.SMTP_USER,
        clientId: process.env.GMAIL_CLIENT_ID,
        clientSecret: process.env.GMAIL_CLIENT_SECRET,
        refreshToken: process.env.GMAIL_REFRESH_TOKEN,
        accessToken,
      },
    });
  }

  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587', 10),
      secure: process.env.SMTP_PORT === '465',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  throw new Error('Email transport configuration is missing.');
}

export async function sendQuoteEmail(quoteData: QuoteData) {
  const transporter = await getTransporter();
  const fromAddress = process.env.SMTP_FROM || process.env.SMTP_USER;

  if (!fromAddress) {
    throw new Error('Missing SMTP_FROM/SMTP_USER for email sender address.');
  }

  // Email content
  const emailBody = generateEmailBody(quoteData);

  // Email options
  const customerName = `${quoteData.firstName} ${quoteData.lastName}`;
  const address = quoteData.address || 'Address not provided';
  const mailOptions = {
    from: fromAddress,
    to: process.env.QUOTE_EMAIL || 'quotes@roofbros.com.au',
    subject: `New Quote Request - ${customerName} - ${address}`,
    html: emailBody,
  };

  try {
    const result = await transporter.sendMail(mailOptions);
    console.log('Email sent successfully:', result.messageId);
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error('Error sending email:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
}

function generateEmailBody(quoteData: QuoteData): string {
  const calculationResult = normalizeCalculationResult(quoteData.calculationResult);
  const materialRows = buildMaterialTableRows(calculationResult);
  const coatingTable = buildCoatingTableRows(calculationResult);
  const customerTable = buildCustomerTable(quoteData);
  const isMetalRoof = quoteData.tileType === 'metal' || quoteData.isMetalRoof;
  const isRestoration = quoteData.selectedJobType === 'restoration';
  const tileTypeDisplay = quoteData.tileType === 'metal' ? 'Metal' : quoteData.tileType;
  const projectOverviewTable = buildProjectOverviewTable(quoteData, isRestoration, tileTypeDisplay, calculationResult);
  const urgentBanner = quoteData.isUrgent
    ? `<div class="urgent-banner">
        <strong>Priority request.</strong> This customer asked for a faster turnaround—please reach out promptly.
      </div>`
    : '';
  const metalDisclaimer = isMetalRoof
    ? `<div class="metal-disclaimer">
        <h3>Metal Roof Detected</h3>
        <p>
          Our AI detected a metal roof on this property. Tile-based material calculations are not applicable.
          Please contact the customer directly to discuss a custom metal-roof quote.
        </p>
        <ul>
          <li><strong>Estimated roof size:</strong> ${formatMetric(
            quoteData.roofArea || quoteData.metalRoofArea,
            ' m²'
          )}</li>
          ${quoteData.address ? `<li><strong>Site address:</strong> ${quoteData.address}</li>` : ''}
        </ul>
      </div>`
    : '';

  return `
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <title>RoofBros Quote Breakdown</title>
        <style>
          * { box-sizing: border-box; }
          body {
            font-family: 'Apercu Pro', 'Helvetica Neue', Arial, sans-serif;
            margin: 0;
            padding: 24px;
            background: #f6f3f2;
            color: ${BRAND_TEXT};
          }
          .wrapper {
            max-width: 760px;
            margin: 0 auto;
            background: #fff;
            border-radius: 24px;
            padding: 32px;
            box-shadow: 0 25px 60px rgba(0,0,0,0.08);
          }
          .pdf-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-bottom: 2px solid ${BRAND_ACCENT};
            padding-bottom: 18px;
            margin-bottom: 20px;
          }
          .eyebrow {
            text-transform: uppercase;
            letter-spacing: 0.15em;
            font-size: 11px;
            color: ${BRAND_COLOR};
            font-weight: 600;
          }
          h1 {
            margin: 6px 0 0;
            font-size: 30px;
            color: ${BRAND_COLOR};
          }
          .chip {
            border-radius: 999px;
            padding: 6px 18px;
            font-size: 13px;
            font-weight: 600;
            border: 1px solid ${BRAND_COLOR};
            color: ${BRAND_COLOR};
            display: inline-flex;
            align-items: center;
            gap: 6px;
          }
          .chip--urgent {
            background: ${BRAND_ACCENT};
          }
          .urgent-banner {
            margin: 18px 0 12px;
            padding: 16px;
            border: 1px solid ${BRAND_COLOR};
            border-radius: 16px;
            background: #fff7f7;
            color: ${BRAND_COLOR};
          }
          .urgent-banner p {
            margin: 10px 0 0;
            font-size: 14px;
          }
          .section {
            margin: 26px 0;
          }
          .section-title {
            font-size: 16px;
            font-weight: 700;
            margin-bottom: 14px;
            color: ${BRAND_COLOR};
          }
          .info-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
            gap: 14px;
          }
          .info-item {
            border: 1px solid #f1e4e3;
            border-radius: 14px;
            padding: 14px;
          }
          .info-label {
            font-size: 12px;
            text-transform: uppercase;
            letter-spacing: 0.08em;
            color: #8a7b7b;
          }
          .info-value {
            font-size: 18px;
            font-weight: 600;
            margin-top: 4px;
          }
          .data-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 12px;
            border: 1px solid #f1e4e3;
          }
          .data-table th {
            background: #fdf8f7;
            text-align: left;
            padding: 10px;
            font-size: 12px;
            letter-spacing: 0.05em;
            color: #a08a89;
          }
          .data-table td {
            padding: 12px 10px;
            border-top: 1px solid #f1e4e3;
            font-size: 14px;
          }
          .project-notes {
            background: #faf7f6;
            border-radius: 18px;
            border: 1px solid #f1e4e3;
            padding: 18px;
            line-height: 1.6;
          }
          .roof-image {
            width: 100%;
            max-width: 100%;
            height: auto;
            border-radius: 12px;
            border: 1px solid #f1e4e3;
            margin-top: 12px;
          }
          .footer {
            margin-top: 26px;
            padding-top: 16px;
            border-top: 1px solid #f1e4e3;
            font-size: 12px;
            color: #8a7b7b;
            text-align: center;
          }
        </style>
      </head>
      <body>
        <div class="wrapper">
          <div class="pdf-header">
            <div>
              <div class="eyebrow">RoofBros Smart Quotes</div>
              <h1>Quote Breakdown</h1>
              <div style="font-size:13px; color:#7c6e6f;">
                ${new Date().toLocaleString('en-AU', { timeZone: 'Australia/Sydney' })}
              </div>
            </div>
          </div>

          ${urgentBanner}
          ${metalDisclaimer}

          ${
            quoteData.imageUrl
              ? `<div class="section">
                  <div class="section-title">Aerial Roof View</div>
                  <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="width: 100%; margin-top: 12px;">
                    <tr>
                      <td style="padding: 0;">
                        <img src="${quoteData.imageUrl.replace(/"/g, '&quot;').replace(/'/g, '&#39;')}" alt="Aerial view of roof" style="width: 100%; max-width: 100%; height: auto; display: block; border-radius: 12px; border: 1px solid #f1e4e3;" />
                      </td>
                    </tr>
                  </table>
                </div>`
              : ''
          }

          <div class="section">
            <div class="section-title">Customer</div>
            ${customerTable}
          </div>

          <div class="section">
            <div class="section-title">Project Overview</div>
            ${projectOverviewTable}
          </div>

          ${
            !isMetalRoof && !isRestoration
              ? `
          <div class="section">
            <div class="section-title">Materials</div>
            <table class="data-table">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Quantity</th>
                  <th>Notes</th>
                </tr>
              </thead>
              <tbody>
                ${materialRows}
              </tbody>
            </table>
          </div>`
              : ''
          }
          ${
            coatingTable && !isMetalRoof && isRestoration
              ? `<div class="section">
                  <div class="section-title">Coatings & Primers</div>
                  ${coatingTable}
                </div>`
              : ''
          }

          ${
            quoteData.projectDescription
              ? `<div class="section">
                  <div class="section-title">Project Notes</div>
                  <div class="project-notes">${quoteData.projectDescription}</div>
                </div>`
              : ''
          }

          <div class="footer">
            Generated by RoofBros Smart Quotes • Please contact the customer within 24 hours.
          </div>
        </div>
      </body>
    </html>
  `;
}
