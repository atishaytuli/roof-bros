import { json, type LoaderFunctionArgs, type ErrorResponse } from '@remix-run/node';
import { Link, useLoaderData, isRouteErrorResponse, useRouteError } from '@remix-run/react';
import { requireAdmin } from '~/utils/auth.server';
import { getQuoteById, type QuoteRecord } from '~/utils/db.server';
import { getColorName } from '~/utils/colorMapping';
import { Button } from '~/components/Button';
import { RoofMap } from '~/components/RoofMap';
import type { QuoteResult } from '../../../calculator-sdk';

export async function loader({ request, params }: LoaderFunctionArgs) {
  console.log('=== QUOTE DETAIL LOADER CALLED ===');
  console.log('URL:', request.url);
  console.log('Params:', params);
  
  try {
    console.log('Checking admin authentication...');
    await requireAdmin(request);
    console.log('Admin authenticated');

    const quoteId = params.id;
    console.log('Quote ID from params:', quoteId);
    
    if (!quoteId) {
      console.log('No quote ID provided');
      return json({ error: 'Quote ID is required' }, { status: 400 });
    }

    console.log('Fetching quote with ID:', quoteId);
    const quote = await getQuoteById(quoteId);
    
    if (!quote) {
      console.log('Quote not found for ID:', quoteId);
      return json({ error: 'Quote not found' }, { status: 404 });
    }

    console.log('Quote found:', quote.id);
    return json({ quote });
  } catch (error) {
    console.error('Error in quote detail loader:', error);
    if (error instanceof Response) {
      // This is a redirect from requireAdmin
      console.log('Redirect detected, throwing response');
      throw error;
    }
    return json(
      { error: 'Failed to load quote', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat('en-AU', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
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

function parseCalculationResult(calcResult: unknown): QuoteResult | null {
  if (!calcResult) return null;
  if (typeof calcResult === 'string') {
    try {
      return JSON.parse(calcResult) as QuoteResult;
    } catch {
      return null;
    }
  }
  return calcResult as QuoteResult;
}

export default function QuoteDetail() {
  const loaderData = useLoaderData<typeof loader>();
  
  // Early return for errors
  if (!loaderData || typeof loaderData !== 'object') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Error</h1>
          <p className="text-gray-600">Invalid data received</p>
          <Link to="/admin/quotes" className="mt-4 inline-block text-primary hover:underline">
            ← Back to Quotes
          </Link>
        </div>
      </div>
    );
  }
  
  if ('error' in loaderData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Error</h1>
          <p className="text-gray-600">{loaderData.error}</p>
          <Link to="/admin/quotes" className="mt-4 inline-block text-primary hover:underline">
            ← Back to Quotes
          </Link>
        </div>
      </div>
    );
  }

  if (!loaderData.quote) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Error</h1>
          <p className="text-gray-600">Quote data not found</p>
          <Link to="/admin/quotes" className="mt-4 inline-block text-primary hover:underline">
            ← Back to Quotes
          </Link>
        </div>
      </div>
    );
  }

  const { quote } = loaderData;
  
  const calculationResult = parseCalculationResult(quote.calculation_result);
  const isRestoration = quote.selected_job_type === 'restoration';
  const isMetalRoof = quote.is_metal_roof || false;
  const tileTypeDisplay = quote.tile_type ? quote.tile_type.charAt(0).toUpperCase() + quote.tile_type.slice(1) : '';

  const colorName = getColorName(
    quote.selected_color || '',
    isRestoration ? undefined : quote.selected_profile,
    isRestoration ? quote.selected_paint_brand : undefined
  );

  // Parse roof features and materials from stored data (same format as main page)
  const roofFeatures = (quote as any).roof_features 
    ? (typeof (quote as any).roof_features === 'string' 
        ? JSON.parse((quote as any).roof_features) 
        : (quote as any).roof_features)
    : undefined;
  
  const materials = isMetalRoof && quote.metal_roof_area && quote.metal_roof_confidence
    ? {
        metal: {
          area: quote.metal_roof_area,
          confidence: quote.metal_roof_confidence
        }
      }
    : quote.roof_area
    ? {
        tile: {
          area: quote.roof_area,
          confidence: 1.0 // Default confidence if not stored
        }
      }
    : undefined;

  return (
    <div className="min-h-screen bg-gray-50 mt-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex items-center justify-between">
          <Link to="/admin/quotes" className="text-primary hover:text-primary/80">
            ← Back to Quotes
          </Link>
          <form action="/admin/logout" method="post">
            <Button type="submit" variant="outline" size="sm">
              Logout
            </Button>
          </form>
        </div>

        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          {/* Header */}
          <div className="bg-primary text-white px-6 py-4">
            <h1 className="text-2xl font-bold">Quote Details</h1>
            <p className="text-primary/90 mt-1">Created: {formatDate(quote.created_at)}</p>
            {quote.is_urgent && (
              <span className="inline-flex items-center justify-center mt-2 px-3 py-1 bg-red-600 rounded-md text-xs font-semibold text-white">
                ⚠️ Urgent
              </span>
            )}
          </div>

          <div className="p-6 space-y-8">
            {/* Roof Image & Measurements - moved to top */}
            {quote.image_url && (
              <section>
                <h2 className="text-xl font-semibold text-gray-900 mb-4 border-b pb-2">Roof Image & Measurements</h2>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Image with RoofMap overlay - same as main page */}
                  <div className="lg:col-span-2">
                    <div className="rounded-lg overflow-hidden border border-gray-200">
                      <RoofMap
                        imageUrl={quote.image_url || ''}
                        roofFeatures={roofFeatures}
                        materials={materials}
                        bbox={(quote as any).bbox}
                        className="h-[600px] rounded-lg overflow-hidden border border-gray-200"
                        showLoadingState={false}
                        showMeasurements={true}
                      />
                    </div>
                  </div>
                  
                  {/* Measurements */}
                  <div className="lg:col-span-1">
                    <div className="bg-white rounded-lg border border-gray-200 p-4 h-full">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Measurements</h3>
                      <div className="space-y-4">
                        {quote.roof_area && (
                          <div>
                            <label className="text-sm font-medium text-gray-500">Total Roof Area</label>
                            <p className="text-lg font-semibold text-gray-900 mt-1">
                              {formatMetric(quote.roof_area, ' m²')}
                            </p>
                          </div>
                        )}
                        {quote.pitch && (
                          <div>
                            <label className="text-sm font-medium text-gray-500">Roof Pitch</label>
                            <p className="text-lg font-semibold text-gray-900 mt-1">
                              {formatMetric(quote.pitch, '°', 1)}
                            </p>
                          </div>
                        )}
                        {(quote as any).ridge_linear_meters && (
                          <div>
                            <label className="text-sm font-medium text-gray-500">Ridge Length</label>
                            <p className="text-lg font-semibold text-gray-900 mt-1">
                              {formatMetric((quote as any).ridge_linear_meters, ' m', 2)}
                            </p>
                          </div>
                        )}
                        {isMetalRoof && quote.metal_roof_area && (
                          <div>
                            <label className="text-sm font-medium text-gray-500">Metal Roof Area</label>
                            <p className="text-lg font-semibold text-gray-900 mt-1">
                              {formatMetric(quote.metal_roof_area, ' m²')}
                            </p>
                            {quote.metal_roof_confidence && (
                              <p className="text-xs text-gray-500 mt-1">
                                Confidence: {formatMetric(quote.metal_roof_confidence, '%', 1)}
                              </p>
                            )}
                          </div>
                        )}
                        {calculationResult && !isMetalRoof && (
                          <div className="pt-4 border-t border-gray-200">
                            <label className="text-sm font-medium text-gray-500 mb-2 block">Material Quantities</label>
                            <div className="space-y-2 text-sm">
                              {calculationResult.mainTiles > 0 && (
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Main Tiles:</span>
                                  <span className="font-semibold text-gray-900">{formatMetric(calculationResult.mainTiles, '', 0)}</span>
                                </div>
                              )}
                              {calculationResult.ridges > 0 && (
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Ridge Tiles:</span>
                                  <span className="font-semibold text-gray-900">{formatMetric(calculationResult.ridges, '', 0)}</span>
                                </div>
                              )}
                              {calculationResult.starters > 0 && (
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Starters:</span>
                                  <span className="font-semibold text-gray-900">{formatMetric(calculationResult.starters, '', 0)}</span>
                                </div>
                              )}
                              {calculationResult.threeWays > 0 && (
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Three Ways:</span>
                                  <span className="font-semibold text-gray-900">{formatMetric(calculationResult.threeWays, '', 0)}</span>
                                </div>
                              )}
                              {calculationResult.sarkingRolls > 0 && (
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Sarking Rolls:</span>
                                  <span className="font-semibold text-gray-900">{formatMetric(calculationResult.sarkingRolls, '', 0)}</span>
                                </div>
                              )}
                              {calculationResult.battenBundles > 0 && (
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Batten Bundles:</span>
                                  <span className="font-semibold text-gray-900">{formatMetric(calculationResult.battenBundles, '', 0)}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* Customer Information */}
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4 border-b pb-2">Customer Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Name</label>
                  <p className="text-gray-900">{quote.first_name} {quote.last_name}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Email</label>
                  <p className="text-gray-900">
                    <a href={`mailto:${quote.email}`} className="text-primary hover:underline">
                      {quote.email}
                    </a>
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Phone</label>
                  <p className="text-gray-900">
                    <a href={`tel:${quote.phone}`} className="text-primary hover:underline">
                      {quote.phone}
                    </a>
                  </p>
                </div>
                {quote.business_name && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">Business Name</label>
                    <p className="text-gray-900">{quote.business_name}</p>
                  </div>
                )}
                {quote.address && (
                  <div className="md:col-span-2">
                    <label className="text-sm font-medium text-gray-500">Address</label>
                    <p className="text-gray-900">{quote.address}</p>
                  </div>
                )}
              </div>
            </section>

            {/* Project Overview */}
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4 border-b pb-2">Project Overview</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Job Type</label>
                  <p className="text-gray-900">
                    {isRestoration ? 'Roof Restoration' : 'New Roof Installation'}
                  </p>
                </div>
                {isMetalRoof ? (
                  <>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Roof Type</label>
                      <p className="text-gray-900">Metal Roof</p>
                    </div>
                    {quote.metal_roof_area && (
                      <div>
                        <label className="text-sm font-medium text-gray-500">Metal Roof Area</label>
                        <p className="text-gray-900">{formatMetric(quote.metal_roof_area, ' m²')}</p>
                      </div>
                    )}
                    {quote.metal_roof_confidence && (
                      <div>
                        <label className="text-sm font-medium text-gray-500">Confidence</label>
                        <p className="text-gray-900">{formatMetric(quote.metal_roof_confidence, '%', 1)}</p>
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Tile Type</label>
                      <p className="text-gray-900">{tileTypeDisplay}</p>
                    </div>
                    {isRestoration ? (
                      <>
                        <div>
                          <label className="text-sm font-medium text-gray-500">Paint Brand</label>
                          <p className="text-gray-900">{quote.selected_paint_brand || 'Not specified'}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-500">Paint Colour</label>
                          <div className="flex items-center gap-2">
                            <div
                              className="w-6 h-6 rounded border border-gray-300"
                              style={{ backgroundColor: quote.selected_color }}
                            />
                            <p className="text-gray-900">{colorName || 'Not specified'}</p>
                          </div>
                        </div>
                      </>
                    ) : (
                      <>
                        <div>
                          <label className="text-sm font-medium text-gray-500">Profile</label>
                          <p className="text-gray-900">{quote.selected_profile || 'Not specified'}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-500">Colour</label>
                          <div className="flex items-center gap-2">
                            <div
                              className="w-6 h-6 rounded border border-gray-300"
                              style={{ backgroundColor: quote.selected_color }}
                            />
                            <p className="text-gray-900">{colorName || 'Not specified'}</p>
                          </div>
                        </div>
                      </>
                    )}
                  </>
                )}
                {quote.roof_area && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">Roof Area</label>
                    <p className="text-gray-900">{formatMetric(quote.roof_area, ' m²')}</p>
                  </div>
                )}
                {quote.pitch && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">Pitch</label>
                    <p className="text-gray-900">{formatMetric(quote.pitch, '°', 1)}</p>
                  </div>
                )}
              </div>
            </section>

            {/* Project Description */}
            {quote.project_description && (
              <section>
                <h2 className="text-xl font-semibold text-gray-900 mb-4 border-b pb-2">Project Description</h2>
                <p className="text-gray-700 whitespace-pre-wrap">{quote.project_description}</p>
              </section>
            )}

            {/* Calculation Results */}
            {calculationResult && !isMetalRoof && !isRestoration && (
              <section>
                <h2 className="text-xl font-semibold text-gray-900 mb-4 border-b pb-2">Reroof Materials</h2>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Material
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Quantity
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Notes
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {calculationResult.mainTiles > 0 && (
                        <tr>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">Main Tiles</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {formatMetric(calculationResult.mainTiles, '', 0)}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-500">Primary roof coverage</td>
                        </tr>
                      )}
                      {calculationResult.ridges > 0 && (
                        <tr>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">Ridge Tiles</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {formatMetric(calculationResult.ridges, '', 0)}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-500">Ridge and hip coverage</td>
                        </tr>
                      )}
                      {calculationResult.starters > 0 && (
                        <tr>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">Starters</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {formatMetric(calculationResult.starters, '', 0)}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-500">Edge treatments</td>
                        </tr>
                      )}
                      {calculationResult.threeWays > 0 && (
                        <tr>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">Three Ways</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {formatMetric(calculationResult.threeWays, '', 0)}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-500">Complex intersections</td>
                        </tr>
                      )}
                      {calculationResult.sarkingRolls > 0 && (
                        <tr>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">Sarking Rolls</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {formatMetric(calculationResult.sarkingRolls, '', 0)}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-500">Underlayment protection</td>
                        </tr>
                      )}
                      {calculationResult.battenBundles > 0 && (
                        <tr>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">Batten Bundles</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {formatMetric(calculationResult.battenBundles, '', 0)}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-500">Structural support</td>
                        </tr>
                      )}
                      {calculationResult.pointWorksUnits > 0 && (
                        <tr>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">Point Works Units</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {formatMetric(calculationResult.pointWorksUnits, '', 0)}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-500">Finishing materials</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* Coating Materials (for restoration) */}
            {calculationResult && isRestoration && (
              <section>
                <h2 className="text-xl font-semibold text-gray-900 mb-4 border-b pb-2">Coating Materials</h2>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Coating
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Quantity
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Usage
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {calculationResult.topCoatBuckets > 0 && (
                        <tr>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">Top Coat Buckets</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {formatMetric(calculationResult.topCoatBuckets, ' bucket(s)', 0)}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-500">Finish coats (2 layers)</td>
                        </tr>
                      )}
                      {calculationResult.highBuildPrimerBuckets > 0 && (
                        <tr>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">High Build Primer</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {formatMetric(calculationResult.highBuildPrimerBuckets, ' bucket(s)', 0)}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-500">Concrete restoration</td>
                        </tr>
                      )}
                      {calculationResult.wbSealerBuckets > 0 && (
                        <tr>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">WB Sealer</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {formatMetric(calculationResult.wbSealerBuckets, ' bucket(s)', 0)}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-500">New concrete installs</td>
                        </tr>
                      )}
                      {calculationResult.terracottaPrimerBuckets > 0 && (
                        <tr>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">Terracotta Primer</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {formatMetric(calculationResult.terracottaPrimerBuckets, ' bucket(s)', 0)}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-500">Terracotta preparation</td>
                        </tr>
                      )}
                      {calculationResult.metalPrimerBuckets > 0 && (
                        <tr>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">Metal Primer</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {formatMetric(calculationResult.metalPrimerBuckets, ' bucket(s)', 0)}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-500">Metal roof prep</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* Delivery Information (reroof / tile delivery only) */}
            {calculationResult && !isRestoration && calculationResult.deliveryFeeDescription && (
              <section>
                <h2 className="text-xl font-semibold text-gray-900 mb-4 border-b pb-2">Delivery Information</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Delivery Fee</label>
                    <p className="text-gray-900">{calculationResult.deliveryFeeDescription}</p>
                  </div>
                  {calculationResult.deliveryFeeUnits > 0 && (
                    <div>
                      <label className="text-sm font-medium text-gray-500">Delivery Units</label>
                      <p className="text-gray-900">{formatMetric(calculationResult.deliveryFeeUnits, '', 0)}</p>
                    </div>
                  )}
                </div>
              </section>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}

export function ErrorBoundary() {
  const error = useRouteError();

  if (isRouteErrorResponse(error)) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            {error.status} {error.statusText}
          </h1>
          <p className="text-gray-600 mb-4">{error.data}</p>
          <Link to="/admin/quotes" className="inline-block text-primary hover:underline">
            ← Back to Quotes
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Error</h1>
        <p className="text-gray-600 mb-4">
          {error instanceof Error ? error.message : 'An unexpected error occurred'}
        </p>
        <Link to="/admin/quotes" className="inline-block text-primary hover:underline">
          ← Back to Quotes
        </Link>
      </div>
    </div>
  );
}
