// The sums of "How far is the horizon?": a straight line of sight that just touches a round sea. For an eye h
// metres above the sea, the distance to the horizon is the square root of 2 times the radius times h, which is
// about 3.57 times the square root of h kilometres. Atmospheric refraction is left out (it adds a few per cent).

export const R_KM = 6371;
export const SHIP_M = 30;

/** Distance to the horizon in km for an eye (or a ship's top) h metres above the sea. */
export const horizonKm = (h: number) => Math.sqrt(2 * R_KM * (h / 1000));

/** How much of a ship's height is hidden below the horizon, in metres, when it is d km away from an eye h metres up. */
export function hiddenM(dKm: number, eyeM: number): number {
  const beyond = dKm - horizonKm(eyeM);
  if (beyond <= 0) return 0;
  return Math.min(SHIP_M, ((beyond * 1000) ** 2) / (2 * R_KM * 1000));
}

/** The share of the ship that can be seen (0 to 1). */
export const visibleShare = (dKm: number, eyeM: number) => 1 - hiddenM(dKm, eyeM) / SHIP_M;

/** The farthest a ship of height `top` metres can be seen from an eye `eye` metres up: the two horizons added. */
export const seeUntilKm = (eyeM: number, topM: number) => horizonKm(eyeM) + horizonKm(topM);
