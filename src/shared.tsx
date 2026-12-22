import { CASES, DIALS, METALS, MOVES, SIZES, STRAPS, type CaseId, type DialId, type MetalId, type MoveId, type SizeId, type StrapId } from "./site";

/** The still pictures, drawn from the 3D models (see home3d/stills.ts). */
export const photo = (name: string) => `${import.meta.env.BASE_URL}photos/${name}.webp`;

export const caseOf = (id: CaseId) => CASES.find((c) => c.id === id)!;
export const metalOf = (id: MetalId) => METALS.find((c) => c.id === id)!;
export const dialOf = (id: DialId) => DIALS.find((c) => c.id === id)!;
export const strapOf = (id: StrapId) => STRAPS.find((c) => c.id === id)!;
export const sizeOf = (id: SizeId) => SIZES.find((c) => c.id === id)!;
export const moveOf = (id: MoveId) => MOVES.find((c) => c.id === id)!;
