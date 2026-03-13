import { solve } from '../js/solver.js';

// .308 Win 168gr SMK, G1 BC 0.462, MV 2700fps, Zero 100yds, 59°F, Sea Level, 10mph crosswind
const config = {
  muzzleVelocityFPS: 2700,
  bulletWeightGrains: 168,
  ballisticCoefficient: 0.462,
  dragModel: 'G1',
  zeroRangeYards: 100,
  sightHeightInches: 1.5,
  shootingAngleDeg: 0,
  windSpeedMPH: 10,
  windAngleDeg: 90,
  tempF: 59,
  altitudeFt: 0,
  barometricPressureInHg: 29.92,
  humidityPercent: 50,
};

// Reference data from js-ballistics (JBM codebase port), single BC=0.462, G1
const jbm = [
  { range: 100,  drop: 0.0,    velocity: 2505, drift: 0.8,  tof: 0.115 },
  { range: 200,  drop: -4.0,   velocity: 2317, drift: 3.1,  tof: 0.240 },
  { range: 300,  drop: -14.6,  velocity: 2138, drift: 7.3,  tof: 0.375 },
  { range: 400,  drop: -32.8,  velocity: 1967, drift: 13.5, tof: 0.521 },
  { range: 500,  drop: -59.9,  velocity: 1805, drift: 21.9, tof: 0.680 },
  { range: 600,  drop: -97.8,  velocity: 1652, drift: 33.0, tof: 0.854 },
  { range: 700,  drop: -148.4, velocity: 1511, drift: 46.9, tof: 1.044 },
  { range: 800,  drop: -214.3, velocity: 1382, drift: 63.9, tof: 1.252 },
  { range: 900,  drop: -298.5, velocity: 1269, drift: 84.2, tof: 1.479 },
  { range: 1000, drop: -404.3, velocity: 1173, drift: 108.0, tof: 1.725 },
];

const trajectory = solve(config);

// Build lookup by range
const byRange = {};
for (const pt of trajectory) {
  byRange[pt.rangeYards] = pt;
}

let passed = 0;
let failed = 0;

function check(label, actual, expected, tolerance) {
  const diff = Math.abs(actual - expected);
  const ok = diff <= tolerance;
  const status = ok ? 'PASS' : 'FAIL';
  console.log(`  ${status}: ${label} — expected ${expected}, got ${actual.toFixed(2)}, diff ${diff.toFixed(2)} (tol ±${tolerance})`);
  if (ok) passed++; else failed++;
}

console.log('=== Ballistics Solver Validation ===\n');
console.log('Config: .308 Win 168gr SMK, G1 BC 0.462, MV 2700, Zero 100yds\n');

for (const ref of jbm) {
  const pt = byRange[ref.range];
  if (!pt) {
    console.log(`FAIL: No data point for ${ref.range} yards`);
    failed++;
    continue;
  }

  console.log(`--- ${ref.range} yards ---`);
  check('Drop (in)', pt.dropInches, ref.drop, ref.range <= 500 ? 1 : 2);
  check('Velocity (fps)', pt.velocityFPS, ref.velocity, 15);
  check('Drift (in)', pt.windDriftInches, ref.drift, ref.range <= 500 ? 0.5 : 2);
}

console.log(`\n=== Results: ${passed} passed, ${failed} failed ===`);
