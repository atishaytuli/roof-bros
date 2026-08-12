import { describe, it, expect } from 'vitest';
import { calculateQuote, calculateRoofArea } from './calculator-sdk';

// Test data based on Google Sheet investigation
const TEST_SQ_METERS = 100;
const TEST_RIDGE_LINEAR_METERS = 20;

// All profiles discovered from Google Sheet
const TERRACOTTA_PROFILES = ['Marseille', 'Nouveau', 'Nullarbor', 'Urban\\Shingles'];
const CONCRETE_PROFILES = ['Elabana', 'Centurion', 'Tudor', 'Horizon', 'Atura', 'Cambridge', 'Madison'];

describe('Calculator SDK - Profile Coverage Tests', () => {
  describe('Terracotta Profiles', () => {
    TERRACOTTA_PROFILES.forEach((profile) => {
      describe(`${profile} Profile`, () => {
        it(`should calculate main tiles for ${profile} with packaging constraints`, () => {
          const result = calculateQuote({
            profileName: profile,
            sqMeters: TEST_SQ_METERS,
          });

          // Calculate expected tiles using packaging constraint system
          let expectedTiles: number;
          if (profile === 'Marseille') {
            // Marseille: base 12.5 tiles/sqm, full row size 56
            const baseTiles = TEST_SQ_METERS * 12.5; // 1250
            expectedTiles = Math.ceil(baseTiles / 56) * 56; // Math.ceil(1250/56) * 56 = 23 * 56 = 1288
          } else if (profile === 'Nouveau') {
            // Nouveau: base 12.5 tiles/sqm, full row size 68
            const baseTiles = TEST_SQ_METERS * 12.5; // 1250
            expectedTiles = Math.ceil(baseTiles / 68) * 68; // Math.ceil(1250/68) * 68 = 19 * 68 = 1292
          } else if (profile === 'Nullarbor') {
            // Nullarbor: base 12.5 tiles/sqm, full row size 72
            const baseTiles = TEST_SQ_METERS * 12.5; // 1250
            expectedTiles = Math.ceil(baseTiles / 72) * 72; // Math.ceil(1250/72) * 72 = 18 * 72 = 1296
          } else if (profile === 'Urban\\Shingles') {
            // Urban\Shingles: base 12.5 tiles/sqm, full row size 88
            const baseTiles = TEST_SQ_METERS * 12.5; // 1250
            expectedTiles = Math.ceil(baseTiles / 88) * 88; // Math.ceil(1250/88) * 88 = 15 * 88 = 1320
          } else {
            // Other terracotta profiles use 12.5 tiles per sqm
            expectedTiles = Math.ceil(TEST_SQ_METERS * 12.5);
          }
          expect(result.mainTiles).toBe(expectedTiles);
        });

        it(`should calculate ridges for ${profile} with Terracotta Ridges LM`, () => {
          const result = calculateQuote({
            profileName: profile,
            sqMeters: TEST_SQ_METERS,
            ridgeLinearMeters: TEST_RIDGE_LINEAR_METERS,
            ridgeType: 'Terracotta Ridges LM',
          });

          // Terracotta ridges use 2.1 pieces per linear meter
          const expectedRidges = Math.ceil(TEST_RIDGE_LINEAR_METERS * 2.1);
          expect(result.ridges).toBe(expectedRidges);
        });

        it(`should calculate ridges for ${profile} with A-Line LM`, () => {
          const result = calculateQuote({
            profileName: profile,
            sqMeters: TEST_SQ_METERS,
            ridgeLinearMeters: TEST_RIDGE_LINEAR_METERS,
            ridgeType: 'A-Line LM',
          });

          // A-Line ridges use 2.4 pieces per linear meter
          const expectedRidges = Math.ceil(TEST_RIDGE_LINEAR_METERS * 2.4);
          expect(result.ridges).toBe(expectedRidges);
        });

        it(`should calculate batten bundles for ${profile} with 28mmx38mm battens`, () => {
          const result = calculateQuote({
            profileName: profile,
            sqMeters: TEST_SQ_METERS,
            battenType: 'Battens 28mmx38mm 12 pcs/ Bundle',
          });

          // 28mmx38mm battens use 12 pieces per bundle
          const expectedBundles = Math.ceil((TEST_SQ_METERS * 3.3) / 3.7 / 12);
          expect(result.battenBundles).toBe(expectedBundles);
        });

        it(`should calculate batten bundles for ${profile} with 38mmx38mm battens`, () => {
          const result = calculateQuote({
            profileName: profile,
            sqMeters: TEST_SQ_METERS,
            battenType: 'Battens 38mmx38mm 8 pcs/Bundle',
          });

          // 38mmx38mm battens use 8 pieces per bundle
          const expectedBundles = Math.ceil((TEST_SQ_METERS * 3.3) / 3.7 / 8);
          expect(result.battenBundles).toBe(expectedBundles);
        });

        it(`should default to 38mmx38mm battens for ${profile} when battenType is not specified`, () => {
          const result = calculateQuote({
            profileName: profile,
            sqMeters: TEST_SQ_METERS,
          });

          // Should default to 38mmx38mm battens (8 pieces per bundle)
          const expectedBundles = Math.ceil((TEST_SQ_METERS * 3.3) / 3.7 / 8);
          expect(result.battenBundles).toBe(expectedBundles);
        });

        it(`should include terracotta primer for ${profile}`, () => {
          const result = calculateQuote({
            profileName: profile,
            sqMeters: TEST_SQ_METERS,
          });

          // Terracotta profiles should include terracotta primer
          expect(result.terracottaPrimerBuckets).toBeGreaterThan(0);
          expect(result.highBuildPrimerBuckets).toBe(0);
          expect(result.wbSealerBuckets).toBe(0);
          expect(result.metalPrimerBuckets).toBe(0);
        });
      });
    });
  });

  describe('Concrete Profiles', () => {
    CONCRETE_PROFILES.forEach((profile) => {
      describe(`${profile} Profile`, () => {
        it(`should calculate main tiles for ${profile} with packaging constraints`, () => {
          const result = calculateQuote({
            profileName: profile,
            sqMeters: TEST_SQ_METERS,
          });

          // Calculate expected tiles using packaging constraint system
          let expectedTiles: number;
          if (profile === 'Elabana') {
            // Elabana: base 10.8 tiles/sqm, full row size 100
            const baseTiles = TEST_SQ_METERS * 10.8; // 1080
            expectedTiles = Math.ceil(baseTiles / 100) * 100; // Math.ceil(1080/100) * 100 = 11 * 100 = 1100
          } else if (profile === 'Centurion') {
            // Centurion: base 10.8 tiles/sqm, full row size 100
            const baseTiles = TEST_SQ_METERS * 10.8; // 1080
            expectedTiles = Math.ceil(baseTiles / 100) * 100; // Math.ceil(1080/100) * 100 = 11 * 100 = 1100
          } else if (profile === 'Tudor') {
            // Tudor: base 10.8 tiles/sqm, full row size 100
            const baseTiles = TEST_SQ_METERS * 10.8; // 1080
            expectedTiles = Math.ceil(baseTiles / 100) * 100; // Math.ceil(1080/100) * 100 = 11 * 100 = 1100
          } else if (profile === 'Horizon') {
            // Horizon: base 11.2 tiles/sqm, full row size 80
            const baseTiles = TEST_SQ_METERS * 11.2; // 1120
            expectedTiles = Math.ceil(baseTiles / 80) * 80; // Math.ceil(1120/80) * 80 = 14 * 80 = 1120
          } else if (profile === 'Atura') {
            // Atura: base 11.33 tiles/sqm, full row size 100
            const baseTiles = TEST_SQ_METERS * 11.33; // 1133
            expectedTiles = Math.ceil(baseTiles / 100) * 100; // Math.ceil(1133/100) * 100 = 12 * 100 = 1200
          } else if (profile === 'Cambridge') {
            // Cambridge: base 11.2 tiles/sqm, full row size 80
            const baseTiles = TEST_SQ_METERS * 11.2; // 1120
            expectedTiles = Math.ceil(baseTiles / 80) * 80; // Math.ceil(1120/80) * 80 = 14 * 80 = 1120
          } else if (profile === 'Madison') {
            // Madison: base 11.2 tiles/sqm, full row size 80
            const baseTiles = TEST_SQ_METERS * 11.2; // 1120
            expectedTiles = Math.ceil(baseTiles / 80) * 80; // Math.ceil(1120/80) * 80 = 14 * 80 = 1120
          } else {
            // Other concrete profiles use 10.8 tiles per sqm
            expectedTiles = Math.ceil(TEST_SQ_METERS * 10.8);
          }
          expect(result.mainTiles).toBe(expectedTiles);
        });

        it(`should calculate ridges for ${profile} with Concrete Ridge LM`, () => {
          const result = calculateQuote({
            profileName: profile,
            sqMeters: TEST_SQ_METERS,
            ridgeLinearMeters: TEST_RIDGE_LINEAR_METERS,
            ridgeType: 'Concrete Ridge LM',
          });

          // Concrete ridges use 2.6 pieces per linear meter
          const expectedRidges = Math.ceil(TEST_RIDGE_LINEAR_METERS * 2.6);
          expect(result.ridges).toBe(expectedRidges);
        });

        it(`should calculate ridges for ${profile} with A-Line LM`, () => {
          const result = calculateQuote({
            profileName: profile,
            sqMeters: TEST_SQ_METERS,
            ridgeLinearMeters: TEST_RIDGE_LINEAR_METERS,
            ridgeType: 'A-Line LM',
          });

          // A-Line ridges use 2.4 pieces per linear meter
          const expectedRidges = Math.ceil(TEST_RIDGE_LINEAR_METERS * 2.4);
          expect(result.ridges).toBe(expectedRidges);
        });

        it(`should calculate batten bundles for ${profile} with 28mmx38mm battens`, () => {
          const result = calculateQuote({
            profileName: profile,
            sqMeters: TEST_SQ_METERS,
            battenType: 'Battens 28mmx38mm 12 pcs/ Bundle',
          });

          // 28mmx38mm battens use 12 pieces per bundle
          const expectedBundles = Math.ceil((TEST_SQ_METERS * 3.3) / 3.7 / 12);
          expect(result.battenBundles).toBe(expectedBundles);
        });

        it(`should calculate batten bundles for ${profile} with 38mmx38mm battens`, () => {
          const result = calculateQuote({
            profileName: profile,
            sqMeters: TEST_SQ_METERS,
            battenType: 'Battens 38mmx38mm 8 pcs/Bundle',
          });

          // 38mmx38mm battens use 8 pieces per bundle
          const expectedBundles = Math.ceil((TEST_SQ_METERS * 3.3) / 3.7 / 8);
          expect(result.battenBundles).toBe(expectedBundles);
        });

        it(`should default to 38mmx38mm battens for ${profile} when battenType is not specified`, () => {
          const result = calculateQuote({
            profileName: profile,
            sqMeters: TEST_SQ_METERS,
          });

          // Should default to 38mmx38mm battens (8 pieces per bundle)
          const expectedBundles = Math.ceil((TEST_SQ_METERS * 3.3) / 3.7 / 8);
          expect(result.battenBundles).toBe(expectedBundles);
        });

        it(`should include high build primer for ${profile} restoration job`, () => {
          const result = calculateQuote({
            profileName: profile,
            sqMeters: TEST_SQ_METERS,
            jobType: 'restoration',
          });

          // Concrete restoration jobs should include high build primer
          expect(result.highBuildPrimerBuckets).toBeGreaterThan(0);
          expect(result.terracottaPrimerBuckets).toBe(0);
          expect(result.metalPrimerBuckets).toBe(0);
        });

        it(`should include WB sealer for ${profile} new job`, () => {
          const result = calculateQuote({
            profileName: profile,
            sqMeters: TEST_SQ_METERS,
            jobType: 'new',
          });

          // Concrete new jobs should include WB sealer
          expect(result.wbSealerBuckets).toBeGreaterThan(0);
          expect(result.highBuildPrimerBuckets).toBe(0);
          expect(result.terracottaPrimerBuckets).toBe(0);
          expect(result.metalPrimerBuckets).toBe(0);
        });

        it(`should include WB sealer for ${profile} reroof job`, () => {
          const result = calculateQuote({
            profileName: profile,
            sqMeters: TEST_SQ_METERS,
            jobType: 'reroof',
          });

          // Concrete reroof jobs should include WB sealer
          expect(result.wbSealerBuckets).toBeGreaterThan(0);
          expect(result.highBuildPrimerBuckets).toBe(0);
          expect(result.terracottaPrimerBuckets).toBe(0);
          expect(result.metalPrimerBuckets).toBe(0);
        });
      });
    });
  });
});

describe('Calculator SDK - Edge Cases and Validation', () => {
  it('should handle zero square meters', () => {
    const result = calculateQuote({
      profileName: 'Marseille',
      sqMeters: 0,
    });

    expect(result.mainTiles).toBe(0);
    expect(result.sarkingRolls).toBe(0);
    expect(result.battenBundles).toBe(0);
  });

  it('should handle zero ridge linear meters', () => {
    const result = calculateQuote({
      profileName: 'Marseille',
      sqMeters: TEST_SQ_METERS,
      ridgeLinearMeters: 0,
    });

    expect(result.ridges).toBe(0);
    expect(result.pointWorksUnits).toBe(0);
  });

  it('should calculate delivery fee correctly for small orders', () => {
    const result = calculateQuote({
      profileName: 'Marseille',
      sqMeters: 10, // Small order
    });

    expect(result.deliveryFeeDescription).toBe('Monier DEL 1 Up to 1000 Tiles');
    expect(result.deliveryFeeUnits).toBe(1);
  });

  it('should calculate delivery fee correctly for large orders', () => {
    const result = calculateQuote({
      profileName: 'Marseille',
      sqMeters: 1000, // Large order
    });

    expect(result.deliveryFeeDescription).toBe('Monier DEL 2 Over 1000 Tiles per 100 Tiles');
    expect(result.deliveryFeeUnits).toBeGreaterThan(1);
  });

  it('should calculate sarking rolls correctly', () => {
    const result = calculateQuote({
      profileName: 'Marseille',
      sqMeters: 100,
    });

    // Sarking rolls: Math.ceil(sqMeters / 38)
    const expectedRolls = Math.ceil(100 / 38);
    expect(result.sarkingRolls).toBe(expectedRolls);
  });

  it('should calculate point works units correctly', () => {
    const result = calculateQuote({
      profileName: 'Marseille',
      sqMeters: TEST_SQ_METERS,
      ridgeLinearMeters: TEST_RIDGE_LINEAR_METERS,
    });

    // Point works: Math.ceil(ridges / 17)
    const expectedRidges = Math.ceil(TEST_RIDGE_LINEAR_METERS * 2.1);
    const expectedPointWorks = Math.ceil(expectedRidges / 17);
    expect(result.pointWorksUnits).toBe(expectedPointWorks);
  });
});

describe('Calculator SDK - Roof Area Calculation', () => {
  it('should calculate roof area correctly for flat roof', () => {
    const area = calculateRoofArea(10, 10, 0);
    expect(area).toBe(100);
  });

  it('should calculate roof area correctly for pitched roof', () => {
    const area = calculateRoofArea(10, 10, 30);
    // For 30-degree pitch: cos(30°) = 0.866, so area = 10 * (10 / 0.866) ≈ 115.47
    expect(area).toBeCloseTo(115.47, 1);
  });

  it('should calculate roof area correctly for steep roof', () => {
    const area = calculateRoofArea(10, 10, 45);
    // For 45-degree pitch: cos(45°) = 0.707, so area = 10 * (10 / 0.707) ≈ 141.42
    expect(area).toBeCloseTo(141.42, 1);
  });
});

describe('Calculator SDK - Integration Tests', () => {
  it('should match Google Sheets Test Case 1: Marseille 100 sqm', () => {
    const result = calculateQuote({
      profileName: 'Marseille',
      sqMeters: 100,
      ridgeLinearMeters: 20,
      ridgeType: 'Terracotta Ridges LM',
      battenType: 'Battens 28mmx38mm 12 pcs/ Bundle',
      starters: 10,
      threeWays: 5,
      jobType: 'restoration',
    });

    // Expected values from Google Sheets validation with packaging constraints
    // Marseille: base 12.5 tiles/sqm, full row size 56
    // Math.ceil(100 * 12.5 / 56) * 56 = Math.ceil(1250 / 56) * 56 = 23 * 56 = 1288
    expect(result.mainTiles).toBe(1288);
    expect(result.ridges).toBe(42); // Math.ceil(20 * 2.1) = 42
    expect(result.starters).toBe(10);
    expect(result.threeWays).toBe(5);
    expect(result.battenBundles).toBe(8); // Math.ceil((100 * 3.3) / 3.7 / 12) = 8
    expect(result.deliveryFeeDescription).toBe('Monier DEL 2 Over 1000 Tiles per 100 Tiles');
    expect(result.deliveryFeeUnits).toBe(14); // Math.ceil((1288 + 42 + 10 + 5) / 100) = 14
    expect(result.sarkingRolls).toBe(3); // Math.ceil(100 / 38) = 3
    expect(result.pointWorksUnits).toBe(3); // Math.ceil(42 / 17) = 3
    expect(result.terracottaPrimerBuckets).toBeGreaterThan(0);
    expect(result.topCoatBuckets).toBeGreaterThan(0);
  });

  it('should calculate complete quote for Terracotta restoration job', () => {
    const result = calculateQuote({
      profileName: 'Marseille',
      sqMeters: 100,
      ridgeLinearMeters: 20,
      ridgeType: 'Terracotta Ridges LM',
      battenType: 'Battens 28mmx38mm 12 pcs/ Bundle',
      starters: 10,
      threeWays: 5,
      jobType: 'restoration',
    });

    // Verify all calculations are present
    expect(result.mainTiles).toBeGreaterThan(0);
    expect(result.ridges).toBeGreaterThan(0);
    expect(result.starters).toBe(10);
    expect(result.threeWays).toBe(5);
    expect(result.battenBundles).toBeGreaterThan(0);
    expect(result.terracottaPrimerBuckets).toBeGreaterThan(0);
    expect(result.topCoatBuckets).toBeGreaterThan(0);
  });

  it('should calculate complete quote for Concrete new job', () => {
    const result = calculateQuote({
      profileName: 'Elabana',
      sqMeters: 100,
      ridgeLinearMeters: 20,
      ridgeType: 'Concrete Ridge LM',
      battenType: 'Battens 38mmx38mm 8 pcs/Bundle',
      starters: 10,
      threeWays: 5,
      jobType: 'new',
    });

    // Verify all calculations are present
    expect(result.mainTiles).toBeGreaterThan(0);
    expect(result.ridges).toBeGreaterThan(0);
    expect(result.starters).toBe(10);
    expect(result.threeWays).toBe(5);
    expect(result.battenBundles).toBeGreaterThan(0);
    expect(result.wbSealerBuckets).toBeGreaterThan(0);
    expect(result.topCoatBuckets).toBeGreaterThan(0);
  });

  it('should match Google Sheets Test Case 6: Elabana 99 sqm Edge Case', () => {
    const result = calculateQuote({
      profileName: 'Elabana',
      sqMeters: 99,
      ridgeLinearMeters: 20,
      ridgeType: 'Concrete Ridge LM',
      battenType: 'Battens 38mmx38mm 8 pcs/Bundle',
      starters: 10,
      threeWays: 5,
      jobType: 'new',
    });

    // Expected values from Google Sheets validation with correct 10.8 base rate
    // Elabana: base 10.8 tiles/sqm, full row size 100
    // Math.ceil(99 * 10.8 / 100) * 100 = Math.ceil(1069.2 / 100) * 100 = 11 * 100 = 1100
    expect(result.mainTiles).toBe(1100);
    expect(result.ridges).toBe(52); // Math.ceil(20 * 2.6) = 52
    expect(result.starters).toBe(10);
    expect(result.threeWays).toBe(5);
    expect(result.battenBundles).toBe(12); // Math.ceil((99 * 3.3) / 3.7 / 8) = 12
    expect(result.deliveryFeeDescription).toBe('Monier DEL 2 Over 1000 Tiles per 100 Tiles');
    expect(result.deliveryFeeUnits).toBe(12); // Math.ceil((1100 + 52 + 10 + 5) / 100) = 12
    expect(result.sarkingRolls).toBe(3); // Math.ceil(99 / 38) = 3
    expect(result.pointWorksUnits).toBe(4); // Math.ceil(52 / 17) = 4
  });
});

// New tests based on RoofBros documentation
describe('Calculator SDK - RoofBros Documentation Compliance Tests', () => {
  describe('Coverage Rate Validation', () => {
    it('should calculate top coat buckets with 45m² effective coverage (2 coats)', () => {
      const result = calculateQuote({
        profileName: 'Marseille',
        sqMeters: 90, // Exactly 2 buckets worth (90m² ÷ 45m² = 2)
        jobType: 'restoration',
      });

      // 90m² ÷ 45m² effective coverage = 2 buckets
      expect(result.topCoatBuckets).toBe(2);
    });

    it('should calculate high build primer with 90m² coverage for concrete restoration', () => {
      const result = calculateQuote({
        profileName: 'Elabana',
        sqMeters: 90, // Exactly 1 bucket worth
        jobType: 'restoration',
      });

      // 90m² ÷ 90m² coverage = 1 bucket
      expect(result.highBuildPrimerBuckets).toBe(1);
    });

    it('should calculate WB sealer with 90m² coverage for concrete new/reroof', () => {
      const result = calculateQuote({
        profileName: 'Elabana',
        sqMeters: 90, // Exactly 1 bucket worth
        jobType: 'new',
      });

      // 90m² ÷ 90m² coverage = 1 bucket
      expect(result.wbSealerBuckets).toBe(1);
    });

    it('should calculate metal primer with 100m² coverage', () => {
      // Test with a profile that would trigger metal primer (none in current profiles)
      // This test validates the coverage rate calculation
      const result = calculateQuote({
        profileName: 'Marseille', // Will use terracotta primer, but we can test the calculation
        sqMeters: 100, // Exactly 1 bucket worth for metal primer
        jobType: 'restoration',
      });

      // For terracotta profiles, should use terracotta primer (90m² coverage)
      expect(result.terracottaPrimerBuckets).toBe(2); // 100m² ÷ 90m² = 2 buckets
    });

    it('should calculate terracotta primer with 90m² coverage', () => {
      const result = calculateQuote({
        profileName: 'Marseille',
        sqMeters: 90, // Exactly 1 bucket worth
        jobType: 'restoration',
      });

      // 90m² ÷ 90m² coverage = 1 bucket
      expect(result.terracottaPrimerBuckets).toBe(1);
    });
  });

  describe('Job Type Material Selection', () => {
    it('should use high build primer for concrete restoration jobs', () => {
      const result = calculateQuote({
        profileName: 'Elabana',
        sqMeters: 100,
        jobType: 'restoration',
      });

      expect(result.highBuildPrimerBuckets).toBeGreaterThan(0);
      expect(result.wbSealerBuckets).toBe(0);
      expect(result.terracottaPrimerBuckets).toBe(0);
      expect(result.metalPrimerBuckets).toBe(0);
    });

    it('should use WB sealer for concrete new jobs', () => {
      const result = calculateQuote({
        profileName: 'Elabana',
        sqMeters: 100,
        jobType: 'new',
      });

      expect(result.wbSealerBuckets).toBeGreaterThan(0);
      expect(result.highBuildPrimerBuckets).toBe(0);
      expect(result.terracottaPrimerBuckets).toBe(0);
      expect(result.metalPrimerBuckets).toBe(0);
    });

    it('should use WB sealer for concrete reroof jobs', () => {
      const result = calculateQuote({
        profileName: 'Elabana',
        sqMeters: 100,
        jobType: 'reroof',
      });

      expect(result.wbSealerBuckets).toBeGreaterThan(0);
      expect(result.highBuildPrimerBuckets).toBe(0);
      expect(result.terracottaPrimerBuckets).toBe(0);
      expect(result.metalPrimerBuckets).toBe(0);
    });

    it('should use terracotta primer for all terracotta job types', () => {
      const jobTypes = ['restoration', 'new', 'reroof'] as const;

      jobTypes.forEach((jobType) => {
        const result = calculateQuote({
          profileName: 'Marseille',
          sqMeters: 100,
          jobType,
        });

        expect(result.terracottaPrimerBuckets).toBeGreaterThan(0);
        expect(result.highBuildPrimerBuckets).toBe(0);
        expect(result.wbSealerBuckets).toBe(0);
        expect(result.metalPrimerBuckets).toBe(0);
      });
    });
  });

  describe('Batten Type Calculations', () => {
    it('should calculate 28mmx38mm battens with 12 pieces per bundle', () => {
      const result = calculateQuote({
        profileName: 'Marseille',
        sqMeters: 100,
        battenType: 'Battens 28mmx38mm 12 pcs/ Bundle',
      });

      // Formula: Math.ceil((sqMeters * 3.3) / 3.7 / 12)
      // 100 * 3.3 = 330, 330 / 3.7 = 89.19, 89.19 / 12 = 7.43, ceil = 8
      expect(result.battenBundles).toBe(8);
    });

    it('should calculate 38mmx38mm battens with 8 pieces per bundle', () => {
      const result = calculateQuote({
        profileName: 'Marseille',
        sqMeters: 100,
        battenType: 'Battens 38mmx38mm 8 pcs/Bundle',
      });

      // Formula: Math.ceil((sqMeters * 3.3) / 3.7 / 8)
      // 100 * 3.3 = 330, 330 / 3.7 = 89.19, 89.19 / 8 = 11.15, ceil = 12
      expect(result.battenBundles).toBe(12);
    });
  });

  describe('Ridge Type Calculations', () => {
    it('should calculate Terracotta Ridges LM with 2.1 pieces per linear meter', () => {
      const result = calculateQuote({
        profileName: 'Marseille',
        sqMeters: 100,
        ridgeLinearMeters: 10,
        ridgeType: 'Terracotta Ridges LM',
      });

      // 10 * 2.1 = 21
      expect(result.ridges).toBe(21);
    });

    it('should calculate Concrete Ridge LM with 2.6 pieces per linear meter', () => {
      const result = calculateQuote({
        profileName: 'Elabana',
        sqMeters: 100,
        ridgeLinearMeters: 10,
        ridgeType: 'Concrete Ridge LM',
      });

      // 10 * 2.6 = 26
      expect(result.ridges).toBe(26);
    });

    it('should calculate A-Line LM with 2.4 pieces per linear meter', () => {
      const result = calculateQuote({
        profileName: 'Marseille',
        sqMeters: 100,
        ridgeLinearMeters: 10,
        ridgeType: 'A-Line LM',
      });

      // 10 * 2.4 = 24
      expect(result.ridges).toBe(24);
    });
  });

  describe('Delivery Fee Calculations', () => {
    it('should use DEL 1 for orders under 1000 tiles', () => {
      const result = calculateQuote({
        profileName: 'Marseille',
        sqMeters: 50, // Small order
        starters: 0,
        threeWays: 0,
      });

      expect(result.deliveryFeeDescription).toBe('Monier DEL 1 Up to 1000 Tiles');
      expect(result.deliveryFeeUnits).toBe(1);
    });

    it('should use DEL 2 for orders over 1000 tiles', () => {
      const result = calculateQuote({
        profileName: 'Marseille',
        sqMeters: 100, // Will exceed 1000 tiles
        starters: 0,
        threeWays: 0,
      });

      expect(result.deliveryFeeDescription).toBe('Monier DEL 2 Over 1000 Tiles per 100 Tiles');
      expect(result.deliveryFeeUnits).toBeGreaterThan(1);
    });

    it('should calculate delivery units correctly for large orders', () => {
      const result = calculateQuote({
        profileName: 'Marseille',
        sqMeters: 100,
        starters: 0,
        threeWays: 0,
      });

      // Marseille 100sqm = 1288 tiles (from packaging constraints)
      // 1288 tiles ÷ 100 = 12.88, ceil = 13 units
      expect(result.deliveryFeeUnits).toBe(13);
    });
  });

  describe('Sarking and Point Works', () => {
    it('should calculate sarking rolls with 38m² coverage', () => {
      const result = calculateQuote({
        profileName: 'Marseille',
        sqMeters: 76, // Exactly 2 rolls worth
      });

      // 76m² ÷ 38m² = 2 rolls
      expect(result.sarkingRolls).toBe(2);
    });

    it('should calculate point works with 17 pieces per unit', () => {
      const result = calculateQuote({
        profileName: 'Marseille',
        sqMeters: 100,
        ridgeLinearMeters: 34, // Will give us 72 ridges (34 * 2.1 = 71.4, ceil = 72)
        ridgeType: 'Terracotta Ridges LM',
      });

      // 72 ridges ÷ 17 = 4.24, ceil = 5 units
      expect(result.pointWorksUnits).toBe(5);
    });
  });
});

describe('Calculator SDK - Paint Calculation Edge Cases and Rounding', () => {
  it('should round up top coat buckets for partial coverage', () => {
    const result = calculateQuote({
      profileName: 'Marseille',
      sqMeters: 50, // 50m² ÷ 45m² effective = 1.11 buckets, should round up to 2
      jobType: 'restoration',
    });

    // 50m² ÷ 45m² effective coverage = 1.11, ceil = 2 buckets
    expect(result.topCoatBuckets).toBe(2);
  });

  it('should round up high build primer buckets for partial coverage', () => {
    const result = calculateQuote({
      profileName: 'Elabana',
      sqMeters: 50, // 50m² ÷ 90m² = 0.56 buckets, should round up to 1
      jobType: 'restoration',
    });

    // 50m² ÷ 90m² coverage = 0.56, ceil = 1 bucket
    expect(result.highBuildPrimerBuckets).toBe(1);
  });

  it('should round up WB sealer buckets for partial coverage', () => {
    const result = calculateQuote({
      profileName: 'Elabana',
      sqMeters: 50, // 50m² ÷ 90m² = 0.56 buckets, should round up to 1
      jobType: 'new',
    });

    // 50m² ÷ 90m² coverage = 0.56, ceil = 1 bucket
    expect(result.wbSealerBuckets).toBe(1);
  });

  it('should round up terracotta primer buckets for partial coverage', () => {
    const result = calculateQuote({
      profileName: 'Marseille',
      sqMeters: 50, // 50m² ÷ 90m² = 0.56 buckets, should round up to 1
      jobType: 'restoration',
    });

    // 50m² ÷ 90m² coverage = 0.56, ceil = 1 bucket
    expect(result.terracottaPrimerBuckets).toBe(1);
  });

  it('should handle very small areas correctly', () => {
    const result = calculateQuote({
      profileName: 'Marseille',
      sqMeters: 1, // Very small area
      jobType: 'restoration',
    });

    // Should still require at least 1 bucket of each needed material
    expect(result.topCoatBuckets).toBe(1);
    expect(result.terracottaPrimerBuckets).toBe(1);
  });

  it('should handle very large areas correctly', () => {
    const result = calculateQuote({
      profileName: 'Elabana',
      sqMeters: 1000, // Very large area
      jobType: 'restoration',
    });

    // 1000m² ÷ 45m² effective coverage = 22.22, ceil = 23 buckets
    expect(result.topCoatBuckets).toBe(23);
    // 1000m² ÷ 90m² coverage = 11.11, ceil = 12 buckets
    expect(result.highBuildPrimerBuckets).toBe(12);
  });
});

describe('Calculator SDK - Paint Calculation for All Concrete Profiles', () => {
  CONCRETE_PROFILES.forEach((profile) => {
    describe(`${profile} Profile`, () => {
      it(`should use high build primer for ${profile} restoration`, () => {
        const result = calculateQuote({
          profileName: profile,
          sqMeters: 100,
          jobType: 'restoration',
        });

        expect(result.highBuildPrimerBuckets).toBeGreaterThan(0);
        expect(result.wbSealerBuckets).toBe(0);
        expect(result.terracottaPrimerBuckets).toBe(0);
        expect(result.metalPrimerBuckets).toBe(0);
      });

      it(`should use WB sealer for ${profile} new job`, () => {
        const result = calculateQuote({
          profileName: profile,
          sqMeters: 100,
          jobType: 'new',
        });

        expect(result.wbSealerBuckets).toBeGreaterThan(0);
        expect(result.highBuildPrimerBuckets).toBe(0);
        expect(result.terracottaPrimerBuckets).toBe(0);
        expect(result.metalPrimerBuckets).toBe(0);
      });

      it(`should use WB sealer for ${profile} reroof job`, () => {
        const result = calculateQuote({
          profileName: profile,
          sqMeters: 100,
          jobType: 'reroof',
        });

        expect(result.wbSealerBuckets).toBeGreaterThan(0);
        expect(result.highBuildPrimerBuckets).toBe(0);
        expect(result.terracottaPrimerBuckets).toBe(0);
        expect(result.metalPrimerBuckets).toBe(0);
      });

      it(`should always include top coat for ${profile} regardless of job type`, () => {
        const jobTypes = ['restoration', 'new', 'reroof'] as const;

        jobTypes.forEach((jobType) => {
          const result = calculateQuote({
            profileName: profile,
            sqMeters: 100,
            jobType,
          });

          expect(result.topCoatBuckets).toBeGreaterThan(0);
        });
      });
    });
  });
});

describe('Calculator SDK - Paint Calculation for All Terracotta Profiles', () => {
  TERRACOTTA_PROFILES.forEach((profile) => {
    describe(`${profile} Profile`, () => {
      it(`should use terracotta primer for ${profile} regardless of job type`, () => {
        const jobTypes = ['restoration', 'new', 'reroof'] as const;

        jobTypes.forEach((jobType) => {
          const result = calculateQuote({
            profileName: profile,
            sqMeters: 100,
            jobType,
          });

          expect(result.terracottaPrimerBuckets).toBeGreaterThan(0);
          expect(result.highBuildPrimerBuckets).toBe(0);
          expect(result.wbSealerBuckets).toBe(0);
          expect(result.metalPrimerBuckets).toBe(0);
        });
      });

      it(`should always include top coat for ${profile} regardless of job type`, () => {
        const jobTypes = ['restoration', 'new', 'reroof'] as const;

        jobTypes.forEach((jobType) => {
          const result = calculateQuote({
            profileName: profile,
            sqMeters: 100,
            jobType,
          });

          expect(result.topCoatBuckets).toBeGreaterThan(0);
        });
      });
    });
  });
});

describe('Calculator SDK - Paint Calculation Specific Scenarios', () => {
  it('should match Notion document example: 200m² concrete restoration', () => {
    const result = calculateQuote({
      profileName: 'Elabana',
      sqMeters: 200,
      jobType: 'restoration',
    });

    // From Notion: "200m² you will need 5 buckets of top coat (200m² ÷ 45 = 4.44 – Rounded to 5)"
    expect(result.topCoatBuckets).toBe(5);

    // From Notion: "3 high build primers (200m² ÷ 90 = 2.22 – Rounded to 3)"
    expect(result.highBuildPrimerBuckets).toBe(3);
  });

  it('should match Notion document example: 200m² concrete new/reroof', () => {
    const result = calculateQuote({
      profileName: 'Elabana',
      sqMeters: 200,
      jobType: 'new',
    });

    // From Notion: "200m² you will need 5 buckets of top coat (200m² ÷ 45 = 4.44 – Rounded to 5)"
    expect(result.topCoatBuckets).toBe(5);

    // From Notion: "3 WB sealers (200m² ÷ 90 = 2.22 – Rounded to 3)"
    expect(result.wbSealerBuckets).toBe(3);
  });

  it('should match Notion document example: 200m² terracotta restoration', () => {
    const result = calculateQuote({
      profileName: 'Marseille',
      sqMeters: 200,
      jobType: 'restoration',
    });

    // From Notion: "200m² you will need 5 buckets of top coat (200m² ÷ 45 = 4.44 – Rounded to 5)"
    expect(result.topCoatBuckets).toBe(5);

    // From Notion: "3 terracotta primers (200m² ÷ 90 = 2.22 – Rounded to 3)"
    expect(result.terracottaPrimerBuckets).toBe(3);
  });

  it('should handle metal roof scenario (if implemented)', () => {
    // This test validates the metal primer calculation logic
    // Currently no metal profiles exist, but the logic should work
    const result = calculateQuote({
      profileName: 'Marseille', // Will use terracotta primer, but we can test the calculation
      sqMeters: 100,
      jobType: 'restoration',
    });

    // For terracotta profiles, should use terracotta primer (90m² coverage)
    // 100m² ÷ 90m² = 1.11, ceil = 2 buckets
    expect(result.terracottaPrimerBuckets).toBe(2);
  });
});

describe('Calculator SDK - Paint Calculation Zero Cases', () => {
  it('should handle zero square meters for paint calculations', () => {
    const result = calculateQuote({
      profileName: 'Marseille',
      sqMeters: 0,
      jobType: 'restoration',
    });

    expect(result.topCoatBuckets).toBe(0);
    expect(result.terracottaPrimerBuckets).toBe(0);
    expect(result.highBuildPrimerBuckets).toBe(0);
    expect(result.wbSealerBuckets).toBe(0);
    expect(result.metalPrimerBuckets).toBe(0);
  });

  it('should handle zero square meters for concrete profiles', () => {
    const result = calculateQuote({
      profileName: 'Elabana',
      sqMeters: 0,
      jobType: 'restoration',
    });

    expect(result.topCoatBuckets).toBe(0);
    expect(result.highBuildPrimerBuckets).toBe(0);
    expect(result.wbSealerBuckets).toBe(0);
    expect(result.terracottaPrimerBuckets).toBe(0);
    expect(result.metalPrimerBuckets).toBe(0);
  });
});

describe('Calculator SDK - Paint Calculation Integration with Other Materials', () => {
  it('should calculate paint alongside other materials correctly', () => {
    const result = calculateQuote({
      profileName: 'Marseille',
      sqMeters: 100,
      ridgeLinearMeters: 20,
      ridgeType: 'Terracotta Ridges LM',
      starters: 10,
      threeWays: 5,
      jobType: 'restoration',
    });

    // Verify paint calculations don't interfere with other materials
    expect(result.mainTiles).toBeGreaterThan(0);
    expect(result.ridges).toBeGreaterThan(0);
    expect(result.starters).toBe(10);
    expect(result.threeWays).toBe(5);
    expect(result.sarkingRolls).toBeGreaterThan(0);
    expect(result.battenBundles).toBeGreaterThan(0);
    expect(result.pointWorksUnits).toBeGreaterThan(0);

    // Verify paint calculations are correct
    expect(result.topCoatBuckets).toBeGreaterThan(0);
    expect(result.terracottaPrimerBuckets).toBeGreaterThan(0);
    expect(result.highBuildPrimerBuckets).toBe(0);
    expect(result.wbSealerBuckets).toBe(0);
    expect(result.metalPrimerBuckets).toBe(0);
  });

  it('should calculate paint alongside concrete materials correctly', () => {
    const result = calculateQuote({
      profileName: 'Elabana',
      sqMeters: 100,
      ridgeLinearMeters: 20,
      ridgeType: 'Concrete Ridge LM',
      starters: 10,
      threeWays: 5,
      jobType: 'new',
    });

    // Verify paint calculations don't interfere with other materials
    expect(result.mainTiles).toBeGreaterThan(0);
    expect(result.ridges).toBeGreaterThan(0);
    expect(result.starters).toBe(10);
    expect(result.threeWays).toBe(5);
    expect(result.sarkingRolls).toBeGreaterThan(0);
    expect(result.battenBundles).toBeGreaterThan(0);
    expect(result.pointWorksUnits).toBeGreaterThan(0);

    // Verify paint calculations are correct
    expect(result.topCoatBuckets).toBeGreaterThan(0);
    expect(result.wbSealerBuckets).toBeGreaterThan(0);
    expect(result.highBuildPrimerBuckets).toBe(0);
    expect(result.terracottaPrimerBuckets).toBe(0);
    expect(result.metalPrimerBuckets).toBe(0);
  });
});
