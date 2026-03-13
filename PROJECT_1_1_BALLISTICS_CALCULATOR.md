# Project 1.1 — External Ballistics Calculator

## Goal

Build a browser-based ballistics calculator using plain HTML, CSS, and JavaScript. No frameworks. Ships on GitHub Pages. Matches JBM Ballistics output within 1" of drop at 500 yards.

---

## Project Structure

```
ballistics-calculator/
├── index.html
├── style.css
├── js/
│   ├── main.js          # DOM handling, form logic, render results
│   ├── solver.js         # Point-mass trajectory solver
│   ├── drag-tables.js    # G1 and G7 standard drag coefficient tables
│   └── utils.js          # Unit conversions, interpolation helpers
├── test/
│   └── validation.js     # Compare output against known JBM values
├── README.md
└── .gitignore
```

---

## Step 1 — Repo Setup

1. Create a new directory called `ballistics-calculator`
2. Run `git init`
3. Create `.gitignore` with `node_modules/`, `.DS_Store`, `*.log`
4. Create the folder structure above with empty files
5. Initial commit: `git commit -m "scaffold project structure"`

---

## Step 2 — Drag Tables (`js/drag-tables.js`)

This is the foundation. Everything else depends on it.

### What to build

Export two arrays: `G1_TABLE` and `G7_TABLE`. Each is an array of objects `{ mach, cd }` mapping Mach number to drag coefficient.

### G1 Standard Drag Table (key values)

These are the standard G1 drag coefficients. Include at minimum these data points — more is better for interpolation accuracy:

```
Mach  |  Cd
------|------
0.00  | 0.2629
0.05  | 0.2558
0.10  | 0.2487
0.15  | 0.2413
0.20  | 0.2344
0.25  | 0.2278
0.30  | 0.2214
0.35  | 0.2155
0.40  | 0.2104
0.45  | 0.2061
0.50  | 0.2032
0.55  | 0.2020
0.60  | 0.2034
0.65  | 0.2165
0.70  | 0.2230
0.75  | 0.2313
0.80  | 0.2417
0.85  | 0.2546
0.90  | 0.2706
0.925 | 0.2802
0.95  | 0.2920
0.975 | 0.3078
1.00  | 0.3310
1.025 | 0.3611
1.05  | 0.3884
1.075 | 0.4068
1.10  | 0.4205
1.125 | 0.4302
1.15  | 0.4378
1.20  | 0.4516
1.25  | 0.4568
1.30  | 0.4594
1.35  | 0.4595
1.40  | 0.4571
1.45  | 0.4537
1.50  | 0.4494
1.55  | 0.4441
1.60  | 0.4390
1.65  | 0.4336
1.70  | 0.4279
1.75  | 0.4221
1.80  | 0.4162
1.85  | 0.4102
1.90  | 0.4042
1.95  | 0.3981
2.00  | 0.3919
2.05  | 0.3855
2.10  | 0.3788
2.15  | 0.3721
2.20  | 0.3652
2.25  | 0.3583
2.30  | 0.3515
2.35  | 0.3447
2.40  | 0.3381
2.45  | 0.3314
2.50  | 0.3249
2.60  | 0.3122
2.70  | 0.2999
2.80  | 0.2881
2.90  | 0.2767
3.00  | 0.2657
3.10  | 0.2551
3.20  | 0.2449
3.30  | 0.2351
3.40  | 0.2257
3.50  | 0.2168
3.60  | 0.2083
3.70  | 0.2003
3.80  | 0.1928
3.90  | 0.1858
4.00  | 0.1793
4.20  | 0.1674
4.40  | 0.1574
4.60  | 0.1487
4.80  | 0.1412
5.00  | 0.1349
```

### G7 Standard Drag Table (key values)

```
Mach  |  Cd
------|------
0.00  | 0.1198
0.05  | 0.1197
0.10  | 0.1196
0.15  | 0.1194
0.20  | 0.1193
0.25  | 0.1194
0.30  | 0.1194
0.35  | 0.1194
0.40  | 0.1193
0.45  | 0.1193
0.50  | 0.1194
0.55  | 0.1193
0.60  | 0.1194
0.65  | 0.1197
0.70  | 0.1202
0.725 | 0.1207
0.75  | 0.1215
0.775 | 0.1226
0.80  | 0.1242
0.825 | 0.1266
0.85  | 0.1306
0.875 | 0.1368
0.90  | 0.1464
0.925 | 0.1660
0.95  | 0.2054
0.975 | 0.2993
1.00  | 0.3803
1.025 | 0.4015
1.05  | 0.4043
1.075 | 0.4034
1.10  | 0.4014
1.125 | 0.3987
1.15  | 0.3955
1.20  | 0.3884
1.25  | 0.3810
1.30  | 0.3732
1.35  | 0.3657
1.40  | 0.3580
1.50  | 0.3440
1.55  | 0.3376
1.60  | 0.3315
1.65  | 0.3260
1.70  | 0.3209
1.75  | 0.3160
1.80  | 0.3117
1.85  | 0.3078
1.90  | 0.3042
1.95  | 0.3010
2.00  | 0.2980
2.05  | 0.2951
2.10  | 0.2922
2.15  | 0.2892
2.20  | 0.2864
2.25  | 0.2835
2.30  | 0.2807
2.35  | 0.2779
2.40  | 0.2752
2.45  | 0.2725
2.50  | 0.2697
2.55  | 0.2670
2.60  | 0.2643
2.65  | 0.2615
2.70  | 0.2588
2.75  | 0.2561
2.80  | 0.2533
2.85  | 0.2506
2.90  | 0.2479
2.95  | 0.2451
3.00  | 0.2424
3.50  | 0.2157
4.00  | 0.1920
4.50  | 0.1710
5.00  | 0.1521
```

### Implementation notes

- Export both tables as named exports
- Add a `lookupCd(mach, table)` function that does linear interpolation between the two nearest data points
- Clamp: if Mach is below the table minimum, return the first Cd value; if above the max, return the last

---

## Step 3 — Utility Functions (`js/utils.js`)

Export these helper functions:

```
degToRad(degrees)           → radians
radToDeg(radians)           → degrees
inchesToMOA(inches, yards)  → MOA value  (formula: inches / (1.047 * yards / 100))
inchesToMils(inches, yards) → MIL value  (formula: inches / (3.6 * yards / 100))
fpsToMach(fps, tempF)       → Mach number
  - Speed of sound formula: speedOfSound = 49.0223 * sqrt(tempF + 459.67) fps
  - Return fps / speedOfSound
grainsToPounds(grains)      → pounds (grains / 7000)
grainsToKg(grains)          → kg (grains / 15432.36)
ydsToFeet(yards)            → feet
feetToYards(feet)           → yards
```

---

## Step 4 — Trajectory Solver (`js/solver.js`)

This is the core physics engine. Implement a point-mass 3DOF trajectory solver.

### Input parameters (pass as a single config object)

```
{
  muzzleVelocityFPS: 2700,      // ft/s
  bulletWeightGrains: 168,       // grains
  ballisticCoefficient: 0.462,   // G1 or G7 value
  dragModel: "G1",               // "G1" or "G7"
  zeroRangeYards: 100,           // yards
  sightHeightInches: 1.5,        // inches above bore center
  shootingAngleDeg: 0,           // uphill/downhill angle
  windSpeedMPH: 10,              // full crosswind speed
  windAngleDeg: 90,              // 0=headwind, 90=full cross from right, 180=tailwind
  tempF: 59,                     // degrees Fahrenheit (standard day = 59°F)
  altitudeFt: 0,                 // altitude above sea level
  barometricPressureInHg: 29.92, // inches of mercury
  humidityPercent: 50            // relative humidity
}
```

### Atmospheric density calculation

Calculate air density adjusted for altitude, temperature, pressure, and humidity:

```
1. Standard air density at sea level, 59°F, 29.92 inHg = 0.076474 lb/ft³
2. Pressure ratio = barometricPressureInHg / 29.92
3. Temperature ratio = (59 + 459.67) / (tempF + 459.67)
4. Air density = 0.076474 * pressureRatio * temperatureRatio
5. Density ratio = airDensity / 0.076474
```

(Humidity has a small effect — skip it for v1, note it as a known limitation.)

### Solver algorithm (Euler integration)

```
dt = 0.0001 seconds (time step — small for accuracy)

Initialize:
  - Convert bullet weight to mass in slugs: mass = grainsToLbs(weight) / 32.174
  - Convert BC to sectional density form: the BC already accounts for form factor
  - Position: x = 0 (downrange ft), y = -sightHeightInches/12 (below sight line, in ft)
  - Velocity components:
    vx = muzzleVelocityFPS * cos(shootingAngle)
    vy = muzzleVelocityFPS * sin(shootingAngle)
  - Wind components:
    wx = windSpeedMPH * 1.467 * cos(windAngle)   // convert mph to fps, headwind component
    wy = 0                                         // no vertical wind
    wz = windSpeedMPH * 1.467 * sin(windAngle)    // crosswind component (fps)
  - z = 0 (lateral drift), vz = 0 (no initial lateral velocity)
  - time = 0

Loop until x > maxRange (in feet, e.g., 1000 yds = 3000 ft):
  1. Total velocity relative to air:
     vxAir = vx - wx
     vyAir = vy
     vzAir = vz - wz
     vTotal = sqrt(vxAir² + vyAir² + vzAir²)

  2. Mach number = fpsToMach(vTotal, tempF)

  3. Look up Cd from drag table using Mach number

  4. Drag deceleration magnitude:
     dragAccel = (densityRatio * vTotal² * Cd) / (2 * BC)
     NOTE: This uses the "ballistic coefficient" formulation where:
     drag = (ρ/ρ₀) × (V² × Cd_standard) / (2 × BC)
     The BC already encodes the bullet's sectional density and form factor

  5. Apply drag as deceleration opposing velocity direction:
     ax = -dragAccel * (vxAir / vTotal)
     ay = -dragAccel * (vyAir / vTotal) - 32.174  // subtract gravity (ft/s²)
     az = -dragAccel * (vzAir / vTotal)

  6. Update velocities:
     vx += ax * dt
     vy += ay * dt
     vz += az * dt

  7. Update positions:
     x += vx * dt
     y += vy * dt
     z += vz * dt

  8. time += dt

  9. At each 25-yard increment (when x crosses the next multiple of 75 ft),
     record a data point:
     {
       rangeYards: x / 3,
       dropInches: y * 12,
       windDriftInches: z * 12,
       velocityFPS: sqrt(vx² + vy² + vz²),
       energyFtLbs: 0.5 * mass * velocity² / 32.174,  // KE = mv²/2, convert slugs
       timeOfFlightSec: time,
       machNumber: mach
     }
```

### Zero adjustment

After running the full trajectory, find the drop value at the zero range. Then apply a sight angle correction:

```
1. Find dropAtZero = dropInches at zeroRangeYards
2. sightAngle = atan(dropAtZero / (zeroRangeYards * 36)) // in radians, using inches
3. Subtract the sight correction from all drop values:
   For each data point:
     correctedDrop = dropInches - (rangeYards * 36 * tan(sightAngle))
     // Then the value at zero range should be ~0
```

Actually, the cleaner way: re-run the solver with the bore angle adjusted so impact at zero range = sight height. Use a simple iterative approach:

```
1. Run solver with 0 bore angle offset
2. Check drop at zero range
3. Adjust bore angle: angleCorrection += atan2(-dropAtZeroRange, zeroRange * 3 * 12) 
4. Re-run (usually converges in 2-3 iterations)
```

### Output

Export a function `solve(config)` that returns an array of data points at 25-yard increments from 0 to 1000 yards.

Each data point:
```
{
  rangeYards,
  dropInches,        // negative = below point of aim
  dropMOA,           // converted using inchesToMOA
  dropMils,          // converted using inchesToMils
  windDriftInches,
  windDriftMOA,
  windDriftMils,
  velocityFPS,
  energyFtLbs,
  timeOfFlightSec
}
```

---

## Step 5 — HTML Form (`index.html`)

Build the input form and results area. Structure:

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Ballistics Calculator</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header>
    <h1>External Ballistics Calculator</h1>
    <p>Point-mass trajectory solver with G1/G7 drag models</p>
  </header>

  <main>
    <section id="inputs">
      <h2>Cartridge & Bullet</h2>
      <!-- Preset dropdown: .308 Win 168gr SMK, .223 Rem 77gr SMK, 6.5 CM 140gr ELD-M, .300 WM 190gr SMK -->
      <select id="preset">...</select>
      
      <label>Muzzle Velocity (fps)<input type="number" id="muzzleVelocity" value="2700" step="1"></label>
      <label>Bullet Weight (gr)<input type="number" id="bulletWeight" value="168" step="0.1"></label>
      <label>Ballistic Coefficient<input type="number" id="bc" value="0.462" step="0.001"></label>
      <label>Drag Model
        <select id="dragModel"><option value="G1">G1</option><option value="G7">G7</option></select>
      </label>

      <h2>Sight & Zero</h2>
      <label>Zero Range (yds)<input type="number" id="zeroRange" value="100" step="1"></label>
      <label>Sight Height (in)<input type="number" id="sightHeight" value="1.5" step="0.1"></label>

      <h2>Environment</h2>
      <label>Temperature (°F)<input type="number" id="temp" value="59" step="1"></label>
      <label>Altitude (ft)<input type="number" id="altitude" value="0" step="100"></label>
      <label>Pressure (inHg)<input type="number" id="pressure" value="29.92" step="0.01"></label>

      <h2>Wind</h2>
      <label>Wind Speed (mph)<input type="number" id="windSpeed" value="10" step="0.5"></label>
      <label>Wind Angle (°)<input type="number" id="windAngle" value="90" step="1"></label>
      <p class="hint">0° = headwind, 90° = full cross right, 180° = tailwind</p>

      <h2>Shooting Angle</h2>
      <label>Angle (°)<input type="number" id="shootingAngle" value="0" step="0.5"></label>

      <button id="calculate">Calculate Trajectory</button>
    </section>

    <section id="results" style="display:none;">
      <h2>Trajectory Table</h2>
      <div class="table-controls">
        <label><input type="checkbox" id="showMOA" checked> MOA</label>
        <label><input type="checkbox" id="showMils"> MILs</label>
      </div>
      <div id="table-container">
        <!-- Table rendered here by JS -->
      </div>
    </section>
  </main>

  <footer>
    <p>Point-mass solver using standard G1/G7 drag functions. 
       Not a substitute for actual field verification.</p>
  </footer>

  <script type="module" src="js/main.js"></script>
</body>
</html>
```

### Preset cartridge data to hardcode

```
.308 Win 168gr SMK:     MV 2700, Weight 168, BC 0.462 G1 (or 0.230 G7), Zero 100
.223 Rem 77gr SMK:      MV 2750, Weight 77,  BC 0.372 G1 (or 0.197 G7), Zero 100
6.5 Creedmoor 140 ELDM: MV 2710, Weight 140, BC 0.610 G1 (or 0.315 G7), Zero 100
.300 Win Mag 190gr SMK:  MV 2900, Weight 190, BC 0.533 G1 (or 0.275 G7), Zero 100
```

---

## Step 6 — CSS (`style.css`)

Requirements:

- Dark theme by default (dark gray background, light text) — fits the tactical aesthetic
- Clean, readable data table with alternating row colors
- Responsive: on mobile (<768px), the table scrolls horizontally
- Inputs should be large enough to tap on mobile (min 44px height)
- Monospace font for the data table (numbers need to align)
- Subtle accent color (pick a muted green or amber)
- No external fonts or dependencies — use system font stack + monospace
- Max content width 1000px, centered

---

## Step 7 — Main JS (`js/main.js`)

Wire everything together:

1. Import `solve` from `solver.js`, presets
2. On preset change: populate all input fields with preset values
3. On calculate button click:
   - Read all inputs, parse to numbers
   - Validate (positive MV, positive weight, BC between 0.01 and 1.0, etc.)
   - Call `solve(config)`
   - Render results table into `#table-container`
4. Table columns: Range (yds) | Drop (in) | Drop (MOA) | Drop (MIL) | Drift (in) | Drift (MOA) | Velocity (fps) | Energy (ft·lbs) | ToF (s)
5. MOA/MIL columns toggle visibility based on checkboxes
6. Highlight the zero range row
7. Color-code drop values: green near zero, yellow moderate, red extreme

---

## Step 8 — Validation (`test/validation.js`)

Create a simple test script that runs in the browser console or as a Node script.

### Known-good comparison data (from JBM Ballistics)

**.308 Win 168gr SMK, G1 BC 0.462, MV 2700fps, Zero 100yds, 59°F, Sea Level, 10mph crosswind:**

```
Range  | Drop (in) | Velocity | Wind Drift (in) | ToF (s)
-------|-----------|----------|-----------------|--------
100    |  0.0      | 2485     | 0.7             | 0.115
200    | -3.6      | 2280     | 2.9             | 0.238
300    | -13.1     | 2084     | 6.8             | 0.370
400    | -29.4     | 1897     | 12.7            | 0.512
500    | -53.6     | 1721     | 20.6            | 0.666
600    | -87.2     | 1556     | 31.0            | 0.833
700    | -131.6    | 1404     | 44.0            | 1.015
800    | -189.0    | 1266     | 60.0            | 1.215
900    | -261.7    | 1148     | 79.3            | 1.434
1000   | -352.7    | 1056     | 101.8           | 1.672
```

Write assertions that check your solver output is within:
- ±1 inch of drop at 500 yards
- ±2 inches of drop at 1000 yards
- ±15 fps of velocity at any range
- ±0.5 inches of drift at 500 yards

Log PASS/FAIL for each check. If anything fails by a large margin, the drag table interpolation or integration step size likely needs adjustment.

---

## Step 9 — README.md

Write a README covering:

- What this is (one sentence)
- Screenshot of the app (take one after it works, add to repo)
- How to run it (just open index.html or visit the GitHub Pages URL)
- Physics model: explain the point-mass model, Euler integration, G1/G7 drag standards in 2-3 paragraphs
- Validation: show your comparison table against JBM with pass/fail
- Known limitations: no spin drift, no Coriolis, no Magnus effect, humidity not modeled, Euler integration (not RK4)
- Future improvements: RK4 integration, spin drift, Coriolis for extreme long range, custom drag curves

---

## Step 10 — Deploy to GitHub Pages

1. Create a GitHub repo: `ballistics-calculator`
2. Push all code
3. In repo Settings → Pages → Source: Deploy from branch `main`, folder `/ (root)`
4. Wait 1-2 minutes, then your app is live at `https://yourusername.github.io/ballistics-calculator`
5. Add the live URL to your repo description and README

---

## Definition of Done Checklist

- [ ] Repo on GitHub with clean commit history
- [ ] Live on GitHub Pages with working URL
- [ ] G1 and G7 drag tables implemented with interpolation
- [ ] Point-mass solver produces trajectory from 0-1000 yards in 25-yard increments
- [ ] All input fields work with validation
- [ ] Preset cartridges load correctly
- [ ] Results table shows drop, drift, velocity, energy, ToF
- [ ] MOA and MIL columns toggle on/off
- [ ] Validation script passes against JBM reference data (within tolerances)
- [ ] Responsive layout works on mobile
- [ ] README with physics explanation, screenshot, and validation results
- [ ] Zero range row highlighted in table

---

## After This Project

Once this is shipped and live, move to **Project 1.2 — Weapon Maintenance & Round Count Tracker**. That project introduces React, client-side databases, and PWA architecture. The step-by-step for 1.2 will be provided when you're ready.
