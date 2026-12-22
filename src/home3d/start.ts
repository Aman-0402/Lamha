import type { Look } from "./watch";

/** The watch on the home page. Kept apart from build.ts, so the page does not load three.js to read it. */
export const START: Look = { shape: "round", metal: "steel", dial: "midnight", strap: "tan", size: "m", move: "quartz", time: null, text: "", back: false };
