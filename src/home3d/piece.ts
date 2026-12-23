// The watch as a model for the page: any case, metal, dial and strap, with hands that keep real time and a turn to the back.
import * as THREE from "three";
import type { Model } from "./build";
import { makeKit } from "./kit";
import { makeWatch, watchKey, type Look, type Watch } from "./watch";


export function buildPiece(_start: Look): Model {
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
      watch!.show(time, look);
      model.night = watch!.night;
      const age = time - born;
      float.scale.setScalar(age < 0.5 ? 1 - 0.1 * Math.exp(-age * 9) * (1 - age * 2) : 1);
    },
    dispose() {
      watch?.dispose();
      kit.dispose();
    },
  };
  return model;
}
