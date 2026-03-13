export function degToRad(degrees) {
  return degrees * (Math.PI / 180);
}

export function radToDeg(radians) {
  return radians * (180 / Math.PI);
}

export function inchesToMOA(inches, yards) {
  return inches / (1.047 * yards / 100);
}

export function inchesToMils(inches, yards) {
  return inches / (3.6 * yards / 100);
}

export function fpsToMach(fps, tempF) {
  const speedOfSound = 49.0223 * Math.sqrt(tempF + 459.67);
  return fps / speedOfSound;
}

export function grainsToPounds(grains) {
  return grains / 7000;
}

export function grainsToKg(grains) {
  return grains / 15432.36;
}

export function ydsToFeet(yards) {
  return yards * 3;
}

export function feetToYards(feet) {
  return feet / 3;
}
