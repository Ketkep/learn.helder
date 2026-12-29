// The sums of "The speed limit of a call": the shortest possible time for a signal to go there and back, set by the
// distance and by how fast light travels. In a vacuum light goes 299,792 km a second. In glass fibre it goes
// about a third slower (refractive index about 1.47), around 204,000 km a second. Real cables are longer than the
// straight line over the Earth, so the real delay is more. Distances are great-circle distances on a sphere.

export const C_KM_S = 299792.458;
export const FIBRE_KM_S = C_KM_S / 1.4675;
export const R_KM = 6371;
/** The height of the orbit in which a satellite stays above one place on the equator. */
export const GEO_KM = 35786;

export interface City {
  name: string;
  lat: number;
  lon: number;
}

export const CITIES: City[] = [
  { name: 'Amsterdam', lat: 52.37, lon: 4.9 },
  { name: 'London', lat: 51.51, lon: -0.13 },
  { name: 'New York', lat: 40.71, lon: -74.01 },
  { name: 'Los Angeles', lat: 34.05, lon: -118.24 },
  { name: 'São Paulo', lat: -23.55, lon: -46.63 },
  { name: 'Cape Town', lat: -33.92, lon: 18.42 },
  { name: 'Dubai', lat: 25.2, lon: 55.27 },
  { name: 'Mumbai', lat: 19.08, lon: 72.88 },
  { name: 'Singapore', lat: 1.35, lon: 103.82 },
  { name: 'Tokyo', lat: 35.68, lon: 139.69 },
  { name: 'Sydney', lat: -33.87, lon: 151.21 },
];

const rad = (d: number) => (d * Math.PI) / 180;

/** The shortest distance over the Earth's surface between two places, by the haversine formula. */
export function distanceKm(a: City, b: City): number {
  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R_KM * Math.asin(Math.sqrt(h));
}

/** The shortest round trip in milliseconds over a distance at a speed. */
export const roundTripMs = (km: number, speed: number) => ((2 * km) / speed) * 1000;

/** The shortest round trip for a call by satellite overhead: up, down, and the same again for the reply, in ms. */
export const satelliteRoundTripMs = (heightKm: number) => ((4 * heightKm) / C_KM_S) * 1000;
