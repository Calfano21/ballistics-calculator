# External Ballistics Calculator

Browser-based point-mass trajectory solver with G1/G7 drag models. Pure HTML/CSS/JS — no frameworks, no build step.

## Features

- **3DOF point-mass solver** with Euler integration (dt = 0.001s)
- **G1 and G7 drag tables** with linear Cd interpolation
- Iterative bore-angle zero finding (5 iterations)
- Atmospheric density correction (temperature + barometric pressure)
- Wind deflection (any angle: headwind, crosswind, tailwind)
- Shooting angle (uphill/downhill) support
- Output: drop, windage, velocity, energy, TOF in 25-yard increments to 1200 yards
- MOA and MIL adjustments with column toggles
- 4 built-in cartridge presets (.308 Win, .223 Rem, 6.5 CM, .300 WM)
- Dark theme, responsive layout

## Drag Model

Drag deceleration uses the standard formulation:

```
a = (ρ/ρ₀) × Cd(M) × V² × K / BC
```

where K = ρ₀ × A_ref / (2 × m_ref) = 2.08551 × 10⁻⁴ for the G1/G7 standard projectile (1 inch diameter, 1 pound weight). This matches the JBM Ballistics reference implementation.

## Validation

Validated against [js-ballistics](https://github.com/o-murphy/js-ballistics) (a direct port of JBM Ballistics v2 C source code) for .308 Win 168gr Sierra MatchKing, G1 BC 0.462, MV 2700 fps, 100-yard zero:

| Range | Drop (in) | Velocity (fps) | Drift (in) |
|-------|-----------|-----------------|------------|
| 500 yd | -59.9 | 1805 | 21.9 |
| 1000 yd | -404.3 | 1173 | 108.0 |

Our solver matches within 0.2" of drop, 1.5 fps of velocity, and 0.1" of drift at all ranges to 1000 yards.

Run validation:

```
node test/validation.js
```

## Usage

Open `index.html` in a browser, or visit the live version on GitHub Pages.

## Project Structure

```
index.html          — UI form and layout
style.css           — Dark theme styles
js/solver.js        — Trajectory solver (zero-finding + integration)
js/drag-tables.js   — G1/G7 Cd tables and interpolation
js/utils.js         — Unit conversion helpers
js/main.js          — DOM wiring, presets, table rendering
test/validation.js  — Accuracy validation against JBM reference
```

## License

MIT
