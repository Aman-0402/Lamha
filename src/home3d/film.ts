// Dev only. The opening film: the strap closes into a ring, the case drops into it, the hands wind round to ten past ten
// and a streak of light crosses the glass. Frames are saved and encoded into public/intro.mp4 (see Agent.md).
// The last frame is the watch on the home page, at the page's own camera. The name settles in over the video (Intro.tsx).
import * as THREE from "three";
import { buildPiece } from "./piece";
import { START } from "./build";
import { fontReady } from "./kit";
import { makeStudio } from "./studio";

export const LENGTH = 5.8;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = THREE.MathUtils.lerp;
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from));
const easeOut = (k: number) => 1 - (1 - k) ** 3;

/** The backdrop: the page's own `--stage`, a little lower so the watch sits above the name. */
const SKY = ["#1a2c5c", "#0a1430"];

export async function mountFilm(width = 960, scale = 1.5) {
  await fontReady();
  const height = Math.round((width * 3) / 4);
  const studio = makeStudio(true);
  const { renderer, scene, camera } = studio;
  renderer.setPixelRatio(scale);
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  const model = buildPiece(START);
  scene.add(model.group);

  function pose(t: number) {
    model.update(0, START);
    model.film!(t);
    // The camera starts wide and a little to the side, and settles where the home page looks from.
    const settle = easeOut(span(t, 0, 5));
    const f = studio.fit(model.radius);
    studio.look(f * lerp(1.12, 1, settle), model.target.clone().add(new THREE.Vector3(0, lerp(0.6, 0, settle), 0)), lerp(model.azimuth + 0.5, model.azimuth, settle), lerp(model.elevation + 0.12, model.elevation, settle));
  }

  const pw = Math.round(width * scale);
  const ph = Math.round(height * scale);
  const canvas = (w: number, h: number) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  };
  const one = canvas(pw, ph);
  const sum = canvas(pw, ph);
  const out = canvas(width, height);
  const g = one.getContext("2d")!;
  const a = sum.getContext("2d")!;
  const o = out.getContext("2d")!;
  o.imageSmoothingQuality = "high";

  /** One frame: the backdrop, then the pair over it. Two samples a little apart give fast moves a soft blur. */
  function frame(t: number, samples = 2) {
    for (let i = 0; i < samples; i++) {
      pose(t + (i / samples) * (0.4 / 30));
      renderer.shadowMap.needsUpdate = true;
      renderer.render(scene, camera);
      const grad = g.createLinearGradient(0, 0, 0, ph);
      grad.addColorStop(0, SKY[0]);
      grad.addColorStop(1, SKY[1]);
      g.fillStyle = grad;
      g.fillRect(0, 0, pw, ph);
      g.drawImage(renderer.domElement, 0, 0, pw, ph);
      a.globalAlpha = 1 / (i + 1);
      a.drawImage(one, 0, 0);
    }
    o.drawImage(sum, 0, 0, width, height);
    return out.toDataURL("image/jpeg", 0.93);
  }

  return { frame };
}
