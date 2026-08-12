# RoofBros Smart Quote - Quick Reference

## Job Type & Coating/Primer Rules

### Concrete Tile Roof

- **Restoration**: Needs Top Coat (2 coats) and High Build Primer
- **Reroof/New**: Needs Top Coat (2 coats) and WB Sealer

### Terracotta Tile Roof

- Needs Top Coat (2 coats) and Terracotta Primer

### Metal Roof

- Needs Top Coat (2 coats) and Metal Primer

---

## Paint/Primer Coverage & Calculation

- **Top Coat**: 90m² per bucket, but 2 coats required (so 45m² per bucket effectively)
  - Formula: `Math.ceil((area * 2) / 90)`
- **High Build Primer**: 90m² per bucket (concrete tile roof)
  - Formula: `Math.ceil(area / 90)`
- **WB Sealer**: 90m² per bucket (concrete tile roof, usually for new/reroof)
  - Formula: `Math.ceil(area / 90)`
- **Metal Primer**: 100m² per bucket
  - Formula: `Math.ceil(area / 100)`
- **Terracotta Primer**: 90m² per bucket
  - Formula: `Math.ceil(area / 90)`

---

## Other Material Calculations (from SDK)

- **Main Tiles**:
  - Terracotta: `Math.ceil(area * 12.5)`
  - Concrete: `Math.ceil(area * 10.8)`
- **Ridges**:
  - Terracotta: `Math.ceil(ridgeLm * (Type1 ? 2.1 : 2.4))`
  - Concrete: `Math.ceil(ridgeLm * (Type1 ? 2.6 : 2.4))`
- **Sarking Rolls**: `Math.ceil(area / 38)`
- **Point Works Units**: `Math.ceil(ridges / 17)`
- **Batten Bundles**: `Math.ceil((area * 3.3) / 3.7 / (battenType === 'TypeA' ? 12 : 8))`

---

## Notes

- These rules are based on RoofBros process documentation and industry best practices.
- If unsure, restoration is the most common job type for existing roofs.
- Always use 2 coats for top coat unless otherwise specified.
- For new/reroof concrete jobs, use WB Sealer instead of High Build Primer.
- Terracotta and metal jobs have their own specific primers.

---

_Keep this doc updated as business rules evolve!_
