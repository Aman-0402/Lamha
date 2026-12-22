// The watch as a model for the page: any case, metal, dial and strap, with hands that keep real time, a turn to the back and the opening film.
import * as THREE from "three";
import type { Model } from "./build";
import { makeKit } from "./kit";
import { makeWatch, watchKey, type Look, type Watch } from "./watch";

const clamp = THREE.MathUtils.clamp;
const lerp = THREE.MathUtils.lerp;
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from), 0, 1);
const easeOut = (k: number) => 1 - (1 - k) ** 3;
const easeInOut = (k: number) => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2);
const back = (k: number) => 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2;

export function buildPiece(start: Look): Model {
  const kit = makeKit();
  const group = new THREE.Group();
  const float = new THREE.Group();
  group.add(float);

  // The shadow the watch throws on the table it floats over.
  const floor = new THREE.Mesh(kit.geo(new THREE.PlaneGeometry(60, 60)), kit.own(new THREE.ShadowMaterial({ opacity: 0.3 })));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  let watch: Watch | null = null;
  let born = -10;
  let filming = false;

  function build(look: Look) {
    if (watch) {
      float.remove(watch.group);
      watch.dispose();
    }
    watch = makeWatch(look);
    float.add(watch.group);
    floor.position.y = -watch.radius * 0.92;
    model.radius = watch.radius;
  }

  const model: Model = {
    kind: "watch",
    group,
    radius: 5.5,
    target: new THREE.Vector3(-0.7, 0, 0),
    azimuth: 1.25,
    elevation: 0.1,
    // The second hand always moves.
    animated: true,
    mood: 1,
    update(time, look) {
      const snap = time === 0;
      if (!watch || watch.key !== watchKey(look)) {
        build(look);
        born = snap ? -10 : time;
      }
      if (filming) return;
      watch!.show(time, look);
      const age = time - born;
      float.scale.setScalar(age < 0.5 ? 1 - 0.1 * Math.exp(-age * 9) * (1 - age * 2) : 1);
    },
    film(t) {
      if (!watch) build(start);
      filming = true;
      const w = watch!;
      w.show(0, { ...start, time: null });
      // The strap grows into its ring, the head drops into it, the hands wind round to ten past ten and a streak of light crosses the glass.
      const ring = back(span(t, 0.2, 1.5));
      w.strap.scale.setScalar(Math.max(0.001, ring));
      w.strap.visible = t > 0.2;
      const drop = back(span(t, 0.5, 1.7));
      w.head.position.y = lerp(6.5, 0, drop);
      w.head.visible = t > 0.5;
      const wind = easeInOut(span(t, 1.9, 3.7));
      const mins = (10 * 60 + 10) * wind;
      w.hands.hour.rotation.z = -((mins % 720) / 720) * Math.PI * 2;
      w.hands.minute.rotation.z = -((mins % 60) / 60) * Math.PI * 2;
      w.hands.second.rotation.z = -(35 / 60) * Math.PI * 2 * wind;
      const g = span(t, 3.9, 4.8);
      w.glint.position.x = lerp(-1.5, 1.5, easeInOut(g));
      (w.glint.material as THREE.MeshBasicMaterial).opacity = Math.sin(g * Math.PI) * 0.9;
      float.rotation.y = lerp(-0.8, 0, easeOut(span(t, 0.2, 4.8)));
      float.position.y = Math.sin(t * 2.2) * 0.1 * (1 - span(t, 3.8, 4.8));
      float.scale.setScalar(1);
    },
    dispose() {
      watch?.dispose();
      kit.dispose();
    },
  };
  return model;
}
