const LAHORE = { lat: 31.55, lon: 74.34, utcOffset: 5 };

/** Current hour in Lahore, 0 to 24, whatever the visitor's own clock says. */
export function lahoreHour(date = new Date()) {
  const h = date.getUTCHours() + LAHORE.utcOffset + date.getUTCMinutes() / 60 + date.getUTCSeconds() / 3600;
  return h % 24;
}

/** Sunrise and sunset in Lahore, good to a few minutes. */
export function sunTimes(date = new Date()) {
  const start = Date.UTC(date.getUTCFullYear(), 0, 0);
  const day = Math.floor((date.getTime() - start) / 86400000);
  const rad = Math.PI / 180;
  const decl = -23.44 * rad * Math.cos(((2 * Math.PI) / 365) * (day + 10));
  const b = ((2 * Math.PI) / 364) * (day - 81);
  const equation = (9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b)) / 60;
  const noon = 12 + (LAHORE.utcOffset * 15 - LAHORE.lon) / 15 - equation;
  const lat = LAHORE.lat * rad;
  const cosH = (Math.sin(-0.833 * rad) - Math.sin(lat) * Math.sin(decl)) / (Math.cos(lat) * Math.cos(decl));
  const half = Math.acos(cosH) / rad / 15;
  return { sunrise: noon - half, sunset: noon + half };
}
