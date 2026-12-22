import { useEffect, useMemo, useState } from "react";
import { START, type Look } from "./home3d/build";
import { fromQuery, toQuery } from "./logic.js";
import { CASES, DIALS, ENGRAVE, GLASS, METALS, MOVES, SIZES, STRAPS, WATER } from "./site";

/** Everything a buyer chooses: what the 3D watch shows, plus the glass and the water rating. */
export type Pick = Look & { glass: string; water: string };

export const PICK0: Pick = { ...START, glass: "mineral", water: "3" };
export const DATA = { cases: CASES, metals: METALS, dials: DIALS, straps: STRAPS, sizes: SIZES, moves: MOVES, glass: GLASS, water: WATER, engrave: ENGRAVE };
const IDS = {
  shape: CASES.map((c) => c.id), metal: METALS.map((x) => x.id), dial: DIALS.map((x) => x.id), strap: STRAPS.map((x) => x.id),
  size: SIZES.map((x) => x.id), move: MOVES.map((x) => x.id), glass: GLASS.map((x) => x.id), water: WATER.map((x) => x.id),
};

export const readPick = (search: string): Pick => fromQuery(search, PICK0, IDS) as Pick;

/** The choices, kept in the address bar so the page can be sent to a friend. */
export function usePick() {
  const [pick, set] = useState(() => readPick(location.search));
  useEffect(() => {
    history.replaceState(null, "", `${location.pathname}${toQuery(pick, PICK0)}`);
  }, [pick]);
  const patch = (p: Partial<Pick>) => set((c) => ({ ...c, ...p }));
  return [pick, patch] as const;
}

/** The part of a pick the 3D watch draws, stable between renders unless it really changed. */
export function useLook(p: Pick, back = p.back): Look {
  return useMemo(
    () => ({ shape: p.shape, metal: p.metal, dial: p.dial, strap: p.strap, size: p.size, move: p.move, time: p.time, text: p.text, back }),
    [p.shape, p.metal, p.dial, p.strap, p.size, p.move, p.time, p.text, back],
  );
}
