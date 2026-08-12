/**
 * Shown when TEMP_QUOTE_FLOW_MATERIALS_ONLY is true (see ~/config/temporaryQuoteFlow.ts).
 * Set that flag to false to stop linking here from the modal; this route can stay for bookmarks.
 */
import { Link, useLocation } from '@remix-run/react';
import { useEffect, useState } from 'react';
import { Page } from '~/components/layouts/Page';
import { Button } from '~/components/Button';
import { getColorName } from '~/utils/colorMapping';
import type { QuoteResult } from '../../calculator-sdk';

/** Passed from QuoteModal via navigate state (not persisted). */
export type QuoteMaterialsLocationState = {
  calculationResult: QuoteResult | null;
  isMetalRoof: boolean;
  isRestoration: boolean;
  tileType: 'terracotta' | 'concrete' | 'metal';
  selectedProfile: string;
  selectedColor: string;
  selectedPaintBrand?: string;
  isUrgent?: boolean;
  generatedAt: string;
};

function formatDate(iso: string): string {
  const d = new Date(iso);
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

export default function QuoteMaterials() {
  const location = useLocation();
  const [data, setData] = useState<QuoteMaterialsLocationState | null>(null);

  useEffect(() => {
    const s = location.state as QuoteMaterialsLocationState | null;
    if (s && typeof s === 'object' && 'generatedAt' in s) {
      setData(s);
    }
  }, [location.state]);

  if (!data) {
    return (
      <Page className="mt-20">
        <div className="max-w-5xl mx-auto text-center py-16">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">No materials summary</h1>
          <p className="text-gray-600 mb-6">Start from the estimator to generate a materials list.</p>
          <Link to="/" className="text-primary font-medium hover:underline">
            ← Back to home
          </Link>
        </div>
      </Page>
    );
  }

  const {
    calculationResult,
    isMetalRoof,
    isRestoration,
    tileType,
    selectedProfile,
    selectedColor,
    selectedPaintBrand,
    isUrgent,
    generatedAt,
  } = data;

  const tileTypeDisplay = tileType ? tileType.charAt(0).toUpperCase() + tileType.slice(1) : '';

  const colorName = getColorName(
    selectedColor || '',
    isRestoration ? undefined : selectedProfile,
    isRestoration ? selectedPaintBrand : undefined
  );

  return (
    <>
      <style>{`
        @media print {
          header { display: none !important; }
          .quote-materials-no-print { display: none !important; }
        }
      `}</style>
      <Page className="mt-20 !max-w-none px-0">
        <div className="min-h-screen bg-gray-50">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="quote-materials-no-print mb-6 flex flex-wrap items-center justify-between gap-3">
              <Link to="/" className="text-primary hover:text-primary/80">
                ← Back to estimator
              </Link>
              <Button type="button" variant="outline" size="sm" onClick={() => window.print()}>
                Download as PDF
              </Button>
            </div>

            <div id="quote-print-root" className="bg-white rounded-lg shadow-lg overflow-hidden">
              <div className="bg-primary text-white px-6 py-4">
                <h1 className="text-2xl font-bold">Quote Details</h1>
                <p className="text-primary/90 mt-1">Created: {formatDate(generatedAt)}</p>
                {isUrgent && (
                  <span className="inline-flex items-center justify-center mt-2 px-3 py-1 bg-red-600 rounded-md text-xs font-semibold text-white">
                    ⚠️ Urgent
                  </span>
                )}
              </div>

              <div className="p-6 space-y-8">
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
                      <div>
                        <label className="text-sm font-medium text-gray-500">Roof Type</label>
                        <p className="text-gray-900">Metal Roof</p>
                      </div>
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
                              <p className="text-gray-900">{selectedPaintBrand || 'Not specified'}</p>
                            </div>
                            <div>
                              <label className="text-sm font-medium text-gray-500">Paint Colour</label>
                              <div className="flex items-center gap-2">
                                <div
                                  className="w-6 h-6 rounded border border-gray-300"
                                  style={{ backgroundColor: selectedColor }}
                                />
                                <p className="text-gray-900">{colorName || 'Not specified'}</p>
                              </div>
                            </div>
                          </>
                        ) : (
                          <>
                            <div>
                              <label className="text-sm font-medium text-gray-500">Profile</label>
                              <p className="text-gray-900">{selectedProfile || 'Not specified'}</p>
                            </div>
                            <div>
                              <label className="text-sm font-medium text-gray-500">Colour</label>
                              <div className="flex items-center gap-2">
                                <div
                                  className="w-6 h-6 rounded border border-gray-300"
                                  style={{ backgroundColor: selectedColor }}
                                />
                                <p className="text-gray-900">{colorName || 'Not specified'}</p>
                              </div>
                            </div>
                          </>
                        )}
                      </>
                    )}
                  </div>
                </section>

                {isMetalRoof && (
                  <section>
                    <h2 className="text-xl font-semibold text-gray-900 mb-4 border-b pb-2">Metal roof</h2>
                    <p className="text-gray-700">
                      Tile-based material quantities do not apply. Contact RoofBros for a metal roof estimate.
                    </p>
                  </section>
                )}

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
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                Main Tiles
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {formatMetric(calculationResult.mainTiles, '', 0)}
                              </td>
                              <td className="px-6 py-4 text-sm text-gray-500">Primary roof coverage</td>
                            </tr>
                          )}
                          {calculationResult.ridges > 0 && (
                            <tr>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                Ridge Tiles
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {formatMetric(calculationResult.ridges, '', 0)}
                              </td>
                              <td className="px-6 py-4 text-sm text-gray-500">Ridge and hip coverage</td>
                            </tr>
                          )}
                          {calculationResult.starters > 0 && (
                            <tr>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                Starters
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {formatMetric(calculationResult.starters, '', 0)}
                              </td>
                              <td className="px-6 py-4 text-sm text-gray-500">Edge treatments</td>
                            </tr>
                          )}
                          {calculationResult.threeWays > 0 && (
                            <tr>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                Three Ways
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {formatMetric(calculationResult.threeWays, '', 0)}
                              </td>
                              <td className="px-6 py-4 text-sm text-gray-500">Complex intersections</td>
                            </tr>
                          )}
                          {calculationResult.sarkingRolls > 0 && (
                            <tr>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                Sarking Rolls
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {formatMetric(calculationResult.sarkingRolls, '', 0)}
                              </td>
                              <td className="px-6 py-4 text-sm text-gray-500">Underlayment protection</td>
                            </tr>
                          )}
                          {calculationResult.battenBundles > 0 && (
                            <tr>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                Batten Bundles
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {formatMetric(calculationResult.battenBundles, '', 0)}
                              </td>
                              <td className="px-6 py-4 text-sm text-gray-500">Structural support</td>
                            </tr>
                          )}
                          {calculationResult.pointWorksUnits > 0 && (
                            <tr>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                Point Works Units
                              </td>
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
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                Top Coat Buckets
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {formatMetric(calculationResult.topCoatBuckets, ' bucket(s)', 0)}
                              </td>
                              <td className="px-6 py-4 text-sm text-gray-500">Finish coats (2 layers)</td>
                            </tr>
                          )}
                          {calculationResult.highBuildPrimerBuckets > 0 && (
                            <tr>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                High Build Primer
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {formatMetric(calculationResult.highBuildPrimerBuckets, ' bucket(s)', 0)}
                              </td>
                              <td className="px-6 py-4 text-sm text-gray-500">Concrete restoration</td>
                            </tr>
                          )}
                          {calculationResult.wbSealerBuckets > 0 && (
                            <tr>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                WB Sealer
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {formatMetric(calculationResult.wbSealerBuckets, ' bucket(s)', 0)}
                              </td>
                              <td className="px-6 py-4 text-sm text-gray-500">New concrete installs</td>
                            </tr>
                          )}
                          {calculationResult.terracottaPrimerBuckets > 0 && (
                            <tr>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                Terracotta Primer
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {formatMetric(calculationResult.terracottaPrimerBuckets, ' bucket(s)', 0)}
                              </td>
                              <td className="px-6 py-4 text-sm text-gray-500">Terracotta preparation</td>
                            </tr>
                          )}
                          {calculationResult.metalPrimerBuckets > 0 && (
                            <tr>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                Metal Primer
                              </td>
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
      </Page>
    </>
  );
}
