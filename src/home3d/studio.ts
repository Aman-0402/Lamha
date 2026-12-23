// The renderer, lights and camera shared by the page, the pictures.
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export function makeStudio(preserve = false) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: preserve });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.debug.checkShaderErrors = !import.meta.env.PROD; // the check stalls the page
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.8;
  room.dispose();
  pmrem.dispose();

  // Soft daylight from a window: blue from above, warm from the floor, and one lamp that casts the shadows.
  const hemi = new THREE.HemisphereLight("#e6f3ff", "#f3d9a8", 0.85);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight("#fff3df", 2.3);
  sun.position.set(5, 13, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1536, 1536);
  sun.shadow.camera.left = sun.shadow.camera.bottom = -8;
  sun.shadow.camera.right = sun.shadow.camera.top = 8;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 40;
  sun.shadow.radius = 4;
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.03;
  scene.add(sun);

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
  scene.add(camera);

  /** 1 is a bright room; less is a dimmed one. `night` goes from 0 to 1 as the lights go out. */
  function setMood(k: number, night = 0) {
    hemi.intensity = 0.85 * (0.4 + 0.6 * k) * (1 - 0.92 * night);
    sun.intensity = 2.3 * (0.25 + 0.75 * k) * (1 - 0.95 * night);
    scene.environmentIntensity = 0.8 * (1 - 0.9 * night);
    renderer.toneMappingExposure = 0.95 * (0.82 + 0.18 * k) * (1 + 0.35 * night);
  }

  const look = (distance: number, target: THREE.Vector3, azimuth: number, elevation: number) => {
    camera.position.set(
      target.x + Math.cos(elevation) * Math.cos(azimuth) * distance,
      target.y + Math.sin(elevation) * distance,
      target.z + Math.cos(elevation) * Math.sin(azimuth) * distance,
    );
    camera.lookAt(target);
  };
  const fit = (radius: number) => radius / Math.tan((camera.fov * Math.PI) / 360) / Math.min(1, camera.aspect) + radius * 0.3;

  return {
    renderer,
    scene,
    camera,
    sun,
    look,
    fit,
    setMood,
    dispose() {
      environment.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}
