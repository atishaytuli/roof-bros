import { describe, it } from 'vitest';
import { calculateQuote } from '../calculator-sdk';

describe('XLSX Validation Tests', () => {
  describe('Terracotta Marseille - 230 sqm', () => {
    const input = {
      profileName: 'Marseille',
      sqMeters: 230,
      ridgeLinearMeters: 30,
      ridgeType: 'Type1',
      starters: 4,
      threeWays: 2,
      battenType: 'Battens 38mmx38mm 8 pcs/Bundle',
    };

    it('shows current vs XLSX calculations', () => {
      const result = calculateQuote(input);

      console.log('\n=== Terracotta Marseille 230 sqm ===');
      console.log('Current calculation vs XLSX:');
      console.log(`Main tiles: ${result.mainTiles} (current) vs 2875 (XLSX calculated) vs 2912 (XLSX purchased)`);
      console.log(`Ridges: ${result.ridges} (current) vs 63 (XLSX)`);
      console.log(`Batten bundles: ${result.battenBundles} (current) vs 26 (XLSX)`);
      console.log(`Sarking rolls: ${result.sarkingRolls} (current) vs 7 (XLSX)`);
      console.log(`Point works: ${result.pointWorksUnits} (current) vs 4 (XLSX)`);

      // Current calculation: (230 * 3.3) / 3.7 / 12 = 17.1 → 18
      // XLSX shows: 26 bundles
      // This suggests the XLSX uses a different formula

      // Let's try different formulas to match XLSX
      const formulas = [
        { name: 'Current', value: Math.ceil((230 * 3.3) / 3.7 / 12) },
        { name: 'Alternative 1', value: Math.ceil((230 * 3.3) / 3.7 / 8) }, // Using 8 instead of 12
        { name: 'Alternative 2', value: Math.ceil(230 / 8.85) }, // 230 / 8.85 ≈ 26
        { name: 'Alternative 3', value: Math.ceil(230 / 9) }, // 230 / 9 ≈ 25.6 → 26
      ];

      console.log('\nBatten bundle formula attempts:');
      formulas.forEach((f) => console.log(`${f.name}: ${f.value}`));
    });
  });

  describe('Concrete Elabana - 90 sqm', () => {
    const input = {
      profileName: 'Elabana',
      sqMeters: 90,
      ridgeLinearMeters: 63,
      ridgeType: 'Type1',
      starters: 0,
      threeWays: 0,
      battenType: 'Battens 38mmx38mm 8 pcs/Bundle',
    };

    it('shows current vs XLSX calculations', () => {
      const result = calculateQuote(input);

      console.log('\n=== Concrete Elabana 90 sqm ===');
      console.log('Current calculation vs XLSX:');
      console.log(`Main tiles: ${result.mainTiles} (current) vs 972 (XLSX calculated) vs 1000 (XLSX purchased)`);
      console.log(`Ridges: ${result.ridges} (current) vs 164 (XLSX)`);
      console.log(`Batten bundles: ${result.battenBundles} (current) vs 11 (XLSX)`);
      console.log(`Sarking rolls: ${result.sarkingRolls} (current) vs 3 (XLSX)`);
      console.log(`Point works: ${result.pointWorksUnits} (current) vs 10 (XLSX)`);

      // Current calculation: (90 * 3.3) / 3.7 / 12 = 6.7 → 7
      // XLSX shows: 11 bundles

      // Let's try different formulas to match XLSX
      const formulas = [
        { name: 'Current', value: Math.ceil((90 * 3.3) / 3.7 / 12) },
        { name: 'Alternative 1', value: Math.ceil((90 * 3.3) / 3.7 / 8) }, // Using 8 instead of 12
        { name: 'Alternative 2', value: Math.ceil(90 / 8.18) }, // 90 / 8.18 ≈ 11
        { name: 'Alternative 3', value: Math.ceil(90 / 8) }, // 90 / 8 = 11.25 → 12
      ];

      console.log('\nBatten bundle formula attempts:');
      formulas.forEach((f) => console.log(`${f.name}: ${f.value}`));
    });
  });
});
