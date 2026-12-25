export type M3Seed = "copper" | "lavender" | "sage" | "ocean";

export const DEFAULT_SEED: M3Seed = "copper";

export const SEEDS: { id: M3Seed; label: string; swatch: string }[] = [
  { id: "copper", label: "Copper", swatch: "#D27A3F" },
  { id: "lavender", label: "Lavender", swatch: "#9A82DB" },
  { id: "sage", label: "Sage", swatch: "#6AA873" },
  { id: "ocean", label: "Ocean", swatch: "#6B9BF2" },
];

const STORAGE_KEY = "m3-seed";
const SEED_ATTRIBUTE = "data-m3-seed";

export function readStoredSeed(): M3Seed {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return SEEDS.find((s) => s.id === saved)?.id ?? DEFAULT_SEED;
  } catch {
    return DEFAULT_SEED;
  }
}

export function storeSeed(seed: M3Seed) {
  // The default palette lives on :root, so it needs no attribute.
  if (seed === DEFAULT_SEED) {
    document.documentElement.removeAttribute(SEED_ATTRIBUTE);
  } else {
    document.documentElement.setAttribute(SEED_ATTRIBUTE, seed);
  }
  try {
    localStorage.setItem(STORAGE_KEY, seed);
  } catch {
    // Ignore storage errors
  }
}

const nonDefaultIds = SEEDS.map((s) => s.id).filter((id) => id !== DEFAULT_SEED);

/** Runs inline before first paint so a saved palette never flashes the default. */
export const SEED_INIT_SCRIPT = `try{var s=localStorage.getItem("${STORAGE_KEY}");if(${JSON.stringify(
  nonDefaultIds
)}.indexOf(s)>-1)document.documentElement.setAttribute("${SEED_ATTRIBUTE}",s)}catch(e){}`;
