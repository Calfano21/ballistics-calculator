import { G1_TABLE, G7_TABLE, lookupCd } from './drag-tables.js';
import { degToRad, fpsToMach, grainsToPounds, inchesToMOA, inchesToMils } from './utils.js';

function calcDensityRatio(tempF, barometricPressureInHg) {
  const pressureRatio = barometricPressureInHg / 29.92;
  const temperatureRatio = (59 + 459.67) / (tempF + 459.67);
  return pressureRatio * temperatureRatio;
}

function runTrajectory(config, boreAngleRad) {
  const {
    muzzleVelocityFPS,
    bulletWeightGrains,
    ballisticCoefficient: BC,
    dragModel,
    sightHeightInches,
    shootingAngleDeg,
    windSpeedMPH,
    windAngleDeg,
    tempF,
    barometricPressureInHg,
  } = config;

  const densityRatio = calcDensityRatio(tempF, barometricPressureInHg);
  const shootingAngle = degToRad(shootingAngleDeg);
  const windAngle = degToRad(windAngleDeg);

  const dt = 0.001;
  const maxRangeFt = 3600; // 1200 yards

  // Wind components (mph to fps: * 1.467)
  const wx = windSpeedMPH * 1.467 * Math.cos(windAngle);
  const wz = windSpeedMPH * 1.467 * Math.sin(windAngle);

  // Initial state
  let x = 0;
  let y = -sightHeightInches / 12;
  let z = 0;
  let vx = muzzleVelocityFPS * Math.cos(shootingAngle + boreAngleRad);
  let vy = muzzleVelocityFPS * Math.sin(shootingAngle + boreAngleRad);
  let vz = 0;
  let time = 0;

  const mass = grainsToPounds(bulletWeightGrains) / 32.174; // slugs
  const dataPoints = [];
  let nextRangeFt = 0; // capture at 0 yards too

  while (x <= maxRangeFt) {
    // Check if we've crossed the next 25-yard (75 ft) mark
    if (x >= nextRangeFt) {
      const rangeYards = Math.round(nextRangeFt / 3);
      const velocity = Math.sqrt(vx * vx + vy * vy + vz * vz);
      const dropInches = y * 12;
      const windDriftInches = z * 12;
      const energyFtLbs = 0.5 * mass * velocity * velocity;

      dataPoints.push({
        rangeYards,
        dropInches,
        windDriftInches,
        velocityFPS: velocity,
        energyFtLbs,
        timeOfFlightSec: time,
        machNumber: fpsToMach(velocity, tempF),
      });

      nextRangeFt += 75; // 25 yards = 75 ft
    }

    // Velocity relative to air
    const vxAir = vx - wx;
    const vyAir = vy;
    const vzAir = vz - wz;
    const vTotal = Math.sqrt(vxAir * vxAir + vyAir * vyAir + vzAir * vzAir);

    // Drag: Cd × V² × K / BC, where K = ρ₀ × A_ref / (2 × m_ref) = 2.08551e-4
    const table = dragModel === 'G7' ? G7_TABLE : G1_TABLE;
    const mach = fpsToMach(vTotal, tempF);
    const cd = lookupCd(mach, table);
    const dragAccel = densityRatio * cd * vTotal * vTotal * 2.08551e-4 / BC;

    // Accelerations
    const ax = -dragAccel * (vxAir / vTotal);
    const ay = -dragAccel * (vyAir / vTotal) - 32.174;
    const az = -dragAccel * (vzAir / vTotal);

    // Update positions (before velocity, so we use pre-drag velocity)
    x += vx * dt;
    y += vy * dt;
    z += vz * dt;

    // Update velocities
    vx += ax * dt;
    vy += ay * dt;
    vz += az * dt;

    time += dt;
  }

  return dataPoints;
}

export function solve(config) {
  const zeroRangeFt = config.zeroRangeYards * 3;

  // Iterative zero: find bore angle that puts impact at sight line at zero range
  let boreAngle = 0;
  for (let i = 0; i < 5; i++) {
    const trajectory = runTrajectory(config, boreAngle);

    // Find the data point closest to zero range
    let dropAtZero = 0;
    for (const pt of trajectory) {
      if (pt.rangeYards === config.zeroRangeYards) {
        dropAtZero = pt.dropInches;
        break;
      }
    }

    // Adjust bore angle: positive angle raises impact
    boreAngle += Math.atan2(-dropAtZero / 12, zeroRangeFt);
  }

  // Final run with converged bore angle
  const trajectory = runTrajectory(config, boreAngle);

  // Add MOA and MIL conversions
  return trajectory.map((pt) => {
    const rangeYards = pt.rangeYards;
    return {
      rangeYards,
      dropInches: pt.dropInches,
      dropMOA: rangeYards > 0 ? inchesToMOA(pt.dropInches, rangeYards) : 0,
      dropMils: rangeYards > 0 ? inchesToMils(pt.dropInches, rangeYards) : 0,
      windDriftInches: pt.windDriftInches,
      windDriftMOA: rangeYards > 0 ? inchesToMOA(pt.windDriftInches, rangeYards) : 0,
      windDriftMils: rangeYards > 0 ? inchesToMils(pt.windDriftInches, rangeYards) : 0,
      velocityFPS: pt.velocityFPS,
      energyFtLbs: pt.energyFtLbs,
      timeOfFlightSec: pt.timeOfFlightSec,
    };
  });
}
