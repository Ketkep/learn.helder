// The sums of "The giant who could not stand": scale a body up by s in every direction and everything that
// is a length grows by s, every area by s squared and every volume (and so the weight) by s cubed.

/** The load a bone can take, as a multiple of its usual load. Made up for this page: the sources say a few times. */
export const LIMIT = 4;

export const weight = (s: number) => s ** 3;
export const boneArea = (s: number) => s ** 2;
/** The load on each square centimetre of bone: weight divided by bone area. */
export const load = (s: number) => weight(s) / boneArea(s);

/** A straight copy fails when the load per square centimetre is at or over the limit. */
export const copyFails = (s: number) => load(s) >= LIMIT;

/** How many times wider, compared with the height, the legs of a body built to cope must be: the leg area must grow with the weight, so the width grows by s to the 1.5 and the height by s. */
export const coping = (s: number) => Math.sqrt(s);

/** Height of a 1.7 m person scaled by s, in metres. */
export const height = (s: number) => 1.7 * s;
