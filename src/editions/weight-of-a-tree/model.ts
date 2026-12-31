// The numbers of "The weight of a tree". Van Helmont's pot (about 1648) and the sums behind the ledger of where wood
// comes from. Sources are listed on the page.

export const LB_KG = 0.45359237;

export const HELMONT = {
  treeStartLb: 5,
  treeEndLb: 169,
  soilStartLb: 200,
  soilLostOz: 2, // the soil was "two ounces" lighter at the end
  years: 5,
};

export const soilEndLb = HELMONT.soilStartLb - HELMONT.soilLostOz / 16;
export const treeGainLb = HELMONT.treeEndLb - HELMONT.treeStartLb;
/** How many times more the tree gained than the soil lost. */
export const gainOverLoss = (treeGainLb * 16) / HELMONT.soilLostOz;

// Cellulose, one unit, C6H10O5: the carbon and oxygen in it come from carbon dioxide, the hydrogen from water.
// (Photosynthesis, 6 CO2 + 5 H2O -> C6H10O5 + 6 O2, with the O2 coming from the water.)
const C = 12.011;
const H = 1.008;
const O = 15.999;
const CELLULOSE = 6 * C + 10 * H + 5 * O;
/** Share of the organic part of dry wood that was carbon dioxide, and that was water. */
export const AIR_SHARE = (6 * C + 5 * O) / CELLULOSE;
export const WATER_SHARE = (10 * H) / CELLULOSE;

/** Grams of ash left from 100 g of dry wood (the sources give about 0.4 to 1.8, firewood near 1). */
export const ASH_G = 1;

/** Grams of the 100 g that came from air, water and soil minerals. */
export const LEDGER = {
  soil: ASH_G,
  water: (100 - ASH_G) * WATER_SHARE,
  air: (100 - ASH_G) * AIR_SHARE,
};

/** Mass left of a 100 g dry log when it has burned a share b (0 to 1). The ash stays. */
export const massLeft = (b: number) => 100 - (100 - ASH_G) * b;

/** Carbon dioxide taken in for a given dry mass of wood that is half carbon, in the same unit. */
export const CARBON_SHARE = 0.5;
export const co2For = (dry: number) => (dry * CARBON_SHARE * 44.01) / C;
