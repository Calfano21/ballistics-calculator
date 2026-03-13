import { solve } from './solver.js';

const PRESETS = {
  '308':   { mv: 2700, weight: 168, bc: 0.462, drag: 'G1', zero: 100 },
  '223':   { mv: 2750, weight: 77,  bc: 0.372, drag: 'G1', zero: 100 },
  '65cm':  { mv: 2710, weight: 140, bc: 0.610, drag: 'G1', zero: 100 },
  '300wm': { mv: 2900, weight: 190, bc: 0.533, drag: 'G1', zero: 100 },
};

// DOM refs
const presetEl       = document.getElementById('preset');
const mvEl           = document.getElementById('muzzleVelocity');
const weightEl       = document.getElementById('bulletWeight');
const bcEl           = document.getElementById('bc');
const dragModelEl    = document.getElementById('dragModel');
const zeroRangeEl    = document.getElementById('zeroRange');
const sightHeightEl  = document.getElementById('sightHeight');
const tempEl         = document.getElementById('temp');
const altitudeEl     = document.getElementById('altitude');
const pressureEl     = document.getElementById('pressure');
const windSpeedEl    = document.getElementById('windSpeed');
const windAngleEl    = document.getElementById('windAngle');
const shootingAngleEl = document.getElementById('shootingAngle');
const calculateBtn   = document.getElementById('calculate');
const resultsSection = document.getElementById('results');
const tableContainer = document.getElementById('table-container');
const showMOAEl      = document.getElementById('showMOA');
const showMilsEl     = document.getElementById('showMils');

// Preset handling
presetEl.addEventListener('change', () => {
  const p = PRESETS[presetEl.value];
  if (!p) return;
  mvEl.value     = p.mv;
  weightEl.value = p.weight;
  bcEl.value     = p.bc;
  dragModelEl.value = p.drag;
  zeroRangeEl.value = p.zero;
});

// Load default preset on page load
presetEl.dispatchEvent(new Event('change'));

// Calculate
calculateBtn.addEventListener('click', () => {
  const config = {
    muzzleVelocityFPS:       parseFloat(mvEl.value),
    bulletWeightGrains:      parseFloat(weightEl.value),
    ballisticCoefficient:    parseFloat(bcEl.value),
    dragModel:               dragModelEl.value,
    zeroRangeYards:          parseFloat(zeroRangeEl.value),
    sightHeightInches:       parseFloat(sightHeightEl.value),
    shootingAngleDeg:        parseFloat(shootingAngleEl.value),
    windSpeedMPH:            parseFloat(windSpeedEl.value),
    windAngleDeg:            parseFloat(windAngleEl.value),
    tempF:                   parseFloat(tempEl.value),
    altitudeFt:              parseFloat(altitudeEl.value),
    barometricPressureInHg:  parseFloat(pressureEl.value),
    humidityPercent:         50,
  };

  // Validation
  if (config.muzzleVelocityFPS <= 0)                   return alert('Muzzle velocity must be positive.');
  if (config.bulletWeightGrains <= 0)                   return alert('Bullet weight must be positive.');
  if (config.ballisticCoefficient < 0.01 || config.ballisticCoefficient > 1.0)
    return alert('BC must be between 0.01 and 1.0.');
  if (config.zeroRangeYards <= 0)                       return alert('Zero range must be positive.');

  const trajectory = solve(config);
  renderTable(trajectory, config.zeroRangeYards);
  resultsSection.style.display = '';
});

// Toggle MOA/MIL columns
showMOAEl.addEventListener('change', toggleColumns);
showMilsEl.addEventListener('change', toggleColumns);

function toggleColumns() {
  document.querySelectorAll('.col-moa').forEach(el => {
    el.style.display = showMOAEl.checked ? '' : 'none';
  });
  document.querySelectorAll('.col-mil').forEach(el => {
    el.style.display = showMilsEl.checked ? '' : 'none';
  });
}

function dropColorClass(inches) {
  const abs = Math.abs(inches);
  if (abs <= 5) return 'drop-green';
  if (abs <= 30) return 'drop-yellow';
  return 'drop-red';
}

function renderTable(data, zeroRange) {
  const rows = data.map(pt => {
    const isZero = pt.rangeYards === zeroRange;
    return `<tr class="${isZero ? 'zero-row' : ''}">
      <td>${pt.rangeYards}</td>
      <td class="${dropColorClass(pt.dropInches)}">${pt.dropInches.toFixed(1)}</td>
      <td class="col-moa">${pt.dropMOA.toFixed(2)}</td>
      <td class="col-mil">${pt.dropMils.toFixed(2)}</td>
      <td>${pt.windDriftInches.toFixed(1)}</td>
      <td class="col-moa">${pt.windDriftMOA.toFixed(2)}</td>
      <td class="col-mil">${pt.windDriftMils.toFixed(2)}</td>
      <td>${Math.round(pt.velocityFPS)}</td>
      <td>${Math.round(pt.energyFtLbs)}</td>
      <td>${pt.timeOfFlightSec.toFixed(3)}</td>
    </tr>`;
  }).join('');

  tableContainer.innerHTML = `<table>
    <thead><tr>
      <th>Range (yds)</th>
      <th>Drop (in)</th>
      <th class="col-moa">Drop (MOA)</th>
      <th class="col-mil">Drop (MIL)</th>
      <th>Drift (in)</th>
      <th class="col-moa">Drift (MOA)</th>
      <th class="col-mil">Drift (MIL)</th>
      <th>Velocity (fps)</th>
      <th>Energy (ft·lbs)</th>
      <th>ToF (s)</th>
    </tr></thead>
    <tbody>${rows}</tbody>
  </table>`;

  toggleColumns();
}
