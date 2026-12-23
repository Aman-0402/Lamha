// The 3D models: what each one is and how to build it.
import * as THREE from "three";
import type { Kind } from "../site";
import { buildPiece } from "./piece";
import type { Look } from "./watch";
import { buildShop } from "./shop";
import { START } from "./start";

export type { Look };
export { START };

export type Model = {
  kind: Kind;
  group: THREE.Group;
  /** Size, centre and the angle the camera looks from. */
  radius: number;
  target: THREE.Vector3;
  azimuth: number;
  elevation: number;
  /** True while something moves by itself, so frames keep being drawn. */
  readonly animated: boolean;
  /** How bright the room is, 1 or less. */
  mood: number;
  /** 0 to 1: how dark the room has gone, so the lume shows. Only the watch has one. */
  night?: number;
  /** `time` in seconds. At time 0 everything snaps to rest. */
  update: (time: number, look: Look) => void;
  /** A tap on the picture: returns true when it did something. */
  poke?: (ray: THREE.Raycaster, time: number) => boolean;
  dispose: () => void;
};


export function buildModel(kind: Kind, look: Look = START): Model {
  return kind === "shop" ? buildShop() : buildPiece(look);
}
