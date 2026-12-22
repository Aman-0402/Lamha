// A wristwatch built from curves and canvas drawings: case, bezel, dial, hands, crystal, crown, lugs and a closed strap.
import * as THREE from "three";
import { CASES, SIZES, type CaseId, type DialId, type MetalId, type MoveId, type SizeId, type StrapId } from "../site";
import { handTurns } from "../logic.js";
import { makeKit, type Kit } from "./kit";

export type Look = {
  shape: CaseId;
  metal: MetalId;
  dial: DialId;
  strap: StrapId;
  size: SizeId;
  move: MoveId;
  /** Minutes past twelve the hands are held at, or null to show the real time. */
  time: number | null;
  /** Engraving on the back, up to two lines. */
  text: string;
  /** Show the back of the case. */
  back: boolean;
};

const TAU = Math.PI * 2;
const V2 = THREE.Vector2;
const V3 = THREE.Vector3;
const clamp = THREE.MathUtils.clamp;
const lerp = THREE.MathUtils.lerp;

const METAL: Record<MetalId, { color: string; rough: number; metal: number; light: string }> = {
  steel: { color: "#c9ccd2", rough: 0.26, metal: 1, light: "#e8eaee" },
  gold: { color: "#d8b25c", rough: 0.24, metal: 1, light: "#f0d08a" },
  rose: { color: "#d6a183", rough: 0.24, metal: 1, light: "#f2c3a8" },
  black: { color: "#454850", rough: 0.3, metal: 0.9, light: "#e4e6ea" },
};

type DialSkin = { base: string; deep: string; ink: string; style: "numerals" | "batons"; burst: boolean; hands: string; brushed?: boolean };
const DIAL: Record<DialId, DialSkin> = {
  ivory: { base: "#efe6d1", deep: "#d9ccb0", ink: "#2b2117", style: "numerals", burst: false, hands: "#1f2f55" },
  midnight: { base: "#1d3470", deep: "#0a1430", ink: "#e9edf5", style: "batons", burst: true, hands: "" },
  forest: { base: "#1f5a43", deep: "#0b2a1e", ink: "#e8efe9", style: "batons", burst: true, hands: "" },
  black: { base: "#17181b", deep: "#050506", ink: "#e9eaee", style: "batons", burst: false, hands: "" },
  salmon: { base: "#edbca9", deep: "#d59c88", ink: "#3a2018", style: "numerals", burst: false, hands: "#3a2018", brushed: true },
};

const STRAP_COLOR: Partial<Record<StrapId, string>> = { tan: "#7d4a28", black: "#1b1b1e", olive: "#4e5a2f", nylon: "#1b2d57" };

/** Points of a case outline, counter-clockwise, in units where the case is `r` from the centre to the edge of a flat. */
export function outline(shape: CaseId, r: number, n = 128): THREE.Vector2[] {
  const pts: THREE.Vector2[] = [];
  const sup = (e: number, a: number, b: number, pinch = 0) => {
    for (let i = 0; i < n; i++) {
      const t = (i / n) * TAU;
      const c = Math.cos(t);
      const s = Math.sin(t);
      const x = a * Math.sign(c) * Math.abs(c) ** (2 / e) * (1 - pinch * s * s);
      const y = b * Math.sign(s) * Math.abs(s) ** (2 / e);
      pts.push(new V2(x, y));
    }
  };
  const across = CASES.find((c) => c.id === shape)!.across;
  if (shape === "round") sup(2, r, r);
  else if (shape === "cushion") sup(3.4, r * 0.98, r * 0.98);
  else if (shape === "tank") sup(9, r * across, r);
  else if (shape === "tonneau") sup(2.7, r * across * 1.04, r * 1.04, 0.2);
  else {
    // Octagon: flats on top, bottom and both sides.
    const rc = r / Math.cos(Math.PI / 8);
    for (let i = 0; i < 8; i++) {
      const t = Math.PI / 8 + (i * Math.PI) / 4;
      pts.push(new V2(Math.cos(t) * rc, Math.sin(t) * rc));
    }
  }
  return pts;
}

const extent = (pts: THREE.Vector2[]) => ({ a: Math.max(...pts.map((p) => Math.abs(p.x))), b: Math.max(...pts.map((p) => Math.abs(p.y))) });
const scaled = (pts: THREE.Vector2[], k: number) => pts.map((p) => p.clone().multiplyScalar(k));

/** Where a ray from the centre at clock position `k` (0 to 1 turn from twelve) meets the outline. */
function onOutline(pts: THREE.Vector2[], k: number, grow = 1): THREE.Vector2 {
  const ang = Math.PI / 2 - k * TAU;
  let best = pts[0];
  let gap = 9;
  for (const p of pts) {
    let d = Math.abs(Math.atan2(p.y, p.x) - ang) % TAU;
    d = Math.min(d, TAU - d);
    if (d < gap) {
      gap = d;
      best = p;
    }
  }
  const len = best.length();
  return new V2(Math.cos(ang) * len * grow, Math.sin(ang) * len * grow);
}

function drawDial(g: CanvasRenderingContext2D, S: number, E: number, pts: THREE.Vector2[], skin: DialSkin, metal: MetalId, move: MoveId, dial: DialId) {
  const k = S / 2 / E; // pixels per unit
  const px = (p: THREE.Vector2) => [S / 2 + p.x * k, S / 2 - p.y * k] as const;
  // Ground colour: a radial light, and a sunburst for the blue and green ones.
  const bg = g.createRadialGradient(S / 2, S * 0.42, S * 0.05, S / 2, S / 2, S * 0.7);
  bg.addColorStop(0, skin.base);
  bg.addColorStop(1, skin.deep);
  g.fillStyle = bg;
  g.fillRect(0, 0, S, S);
  if (skin.burst && "createConicGradient" in g) {
    const cg = g.createConicGradient(0.3, S / 2, S / 2);
    for (let i = 0; i <= 48; i++) cg.addColorStop(i / 48, i % 2 ? "rgba(255,255,255,0.10)" : "rgba(0,0,0,0.16)");
    g.fillStyle = cg;
    g.fillRect(0, 0, S, S);
  }
  if (skin.brushed) {
    for (let x = 0; x < S; x += 2) {
      g.fillStyle = `rgba(${(x * 7) % 5 > 2 ? "255,255,255" : "90,40,30"},0.05)`;
      g.fillRect(x, 0, 1, S);
    }
  }
  const metalLight = METAL[metal].light;
  const markColor = skin.style === "numerals" ? skin.ink : metalLight;

  // Minute track.
  g.fillStyle = skin.style === "numerals" ? skin.ink : "rgba(255,255,255,0.7)";
  for (let m = 0; m < 60; m++) {
    if (m % 5 === 0) continue;
    const [x, y] = px(onOutline(pts, m / 60, 0.855));
    g.beginPath();
    g.arc(x, y, 3.2, 0, TAU);
    g.fill();
  }
  // Hour marks.
  g.textAlign = "center";
  g.textBaseline = "middle";
  for (let h = 0; h < 12; h++) {
    const k12 = h / 12;
    const outer = onOutline(pts, k12, 0.85);
    const inner = onOutline(pts, k12, 0.69);
    if (skin.style === "numerals") {
      const [x, y] = px(onOutline(pts, k12, 0.72));
      g.fillStyle = skin.ink;
      g.font = `500 ${h === 0 ? 100 : 80}px "Bodoni Moda", serif`;
      g.fillText(String(h || 12), x, y + 4);
    } else {
      const [x1, y1] = px(inner);
      const [x2, y2] = px(outer);
      g.save();
      g.strokeStyle = markColor;
      g.lineCap = "butt";
      g.shadowColor = "rgba(0,0,0,0.5)";
      g.shadowBlur = 6;
      const q = Math.hypot(x2 - x1, y2 - y1);
      const nx = -(y2 - y1) / q;
      const ny = (x2 - x1) / q;
      const lines = h === 0 ? [-14, 14] : [0];
      g.lineWidth = h % 3 === 0 ? 24 : 15;
      if (h === 0) g.lineWidth = 15;
      for (const o of lines) {
        g.beginPath();
        g.moveTo(x1 + nx * o, y1 + ny * o);
        g.lineTo(x2 + nx * o, y2 + ny * o);
        g.stroke();
      }
      g.restore();
    }
  }
  // Words: the name under twelve, the movement above six.
  const top = px(onOutline(pts, 0, 0.5));
  const bottom = px(onOutline(pts, 0.5, 0.52));
  g.fillStyle = skin.ink;
  g.font = `500 ${S * 0.056}px "Bodoni Moda", serif`;
  g.fillText("LAMHA", top[0], top[1] + (skin.style === "numerals" ? S * 0.04 : S * 0.02));
  g.font = `700 ${S * 0.026}px "Manrope", sans-serif`;
  g.globalAlpha = 0.8;
  g.fillText(move === "automatic" ? "AUTOMATIC" : move === "solar" ? "SOLAR" : "QUARTZ", bottom[0], bottom[1]);
  g.globalAlpha = 1;
  void dial;
}

function drawBack(g: CanvasRenderingContext2D, S: number, metal: MetalId, text: string, move: MoveId) {
  const m = METAL[metal];
  const bg = g.createRadialGradient(S * 0.4, S * 0.35, S * 0.05, S / 2, S / 2, S * 0.7);
  bg.addColorStop(0, m.light);
  bg.addColorStop(1, m.color);
  g.fillStyle = bg;
  g.fillRect(0, 0, S, S);
  // Fine brushing.
  for (let y = 0; y < S; y += 2) {
    g.fillStyle = `rgba(${y % 6 < 3 ? "255,255,255" : "0,0,0"},0.035)`;
    g.fillRect(0, y, S, 1);
  }
  const c = S / 2;
  const dark = metal === "black" ? "#9a9da3" : "#4a4e55";
  const light = metal === "black" ? "#52555b" : "rgba(255,255,255,0.7)";
  g.lineWidth = 3;
  g.strokeStyle = dark;
  g.beginPath();
  g.arc(c, c, S * 0.47, 0, TAU);
  g.stroke();
  g.beginPath();
  g.arc(c, c, S * 0.33, 0, TAU);
  g.stroke();
  // Ring of small letters around the edge.
  const ring = `LAMHA  ·  ${move === "automatic" ? "AUTOMATIC" : move === "solar" ? "SOLAR" : "QUARTZ"}  ·  STAINLESS STEEL BACK  ·  SAMPLE WATCH  ·  `;
  g.font = `700 ${S * 0.034}px "Manrope", sans-serif`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  const step = TAU / ring.length;
  for (let i = 0; i < ring.length; i++) {
    g.save();
    g.translate(c, c);
    g.rotate(-Math.PI / 2 + i * step);
    g.translate(S * 0.4, 0);
    g.rotate(Math.PI / 2);
    g.fillStyle = light;
    g.fillText(ring[i], 1, 1.5);
    g.fillStyle = dark;
    g.fillText(ring[i], 0, 0);
    g.restore();
  }
  // The words the buyer chose, engraved: dark with a light edge below.
  const lines = text.split("\n").filter(Boolean);
  if (lines.length) {
    g.font = `500 ${S * (lines.length > 1 ? 0.068 : 0.08)}px "Bodoni Moda", serif`;
    lines.forEach((line, i) => {
      const y = c + (i - (lines.length - 1) / 2) * S * 0.1;
      let size = S * (lines.length > 1 ? 0.068 : 0.08);
      while (g.measureText(line).width > S * 0.52 && size > 12) {
        size -= 2;
        g.font = `500 ${size}px "Bodoni Moda", serif`;
      }
      g.fillStyle = light;
      g.fillText(line, c + 1.5, y + 2);
      g.fillStyle = dark;
      g.fillText(line, c, y);
      g.font = `500 ${S * (lines.length > 1 ? 0.068 : 0.08)}px "Bodoni Moda", serif`;
    });
  } else {
    g.font = `500 ${S * 0.07}px "Bodoni Moda", serif`;
    g.fillStyle = dark;
    g.globalAlpha = 0.55;
    g.fillText("your words here", c, c);
    g.globalAlpha = 1;
  }
}

/** A band along a path of points: a flat ribbon of width `width` and thickness `thick`. */
function ribbon(path: THREE.Vector3[], width: number, thick: number, uvPerUnit: number) {
  const n = path.length;
  const lens = [0];
  for (let i = 1; i < n; i++) lens.push(lens[i - 1] + path[i].distanceTo(path[i - 1]));
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const corner = [[-1, 1], [1, 1], [1, -1], [-1, -1]];
  for (let f = 0; f < 4; f++) {
    const base = pos.length / 3;
    for (let i = 0; i < n; i++) {
      const t = path[Math.min(n - 1, i + 1)].clone().sub(path[Math.max(0, i - 1)]).normalize();
      const nrm = new V3(0, -t.z, t.y);
      for (let k = 0; k < 2; k++) {
        const c = corner[(f + k) % 4];
        pos.push(c[0] * (width / 2) + path[i].x, path[i].y + nrm.y * c[1] * (thick / 2), path[i].z + nrm.z * c[1] * (thick / 2));
        uv.push(k, lens[i] * uvPerUnit);
      }
    }
    for (let i = 0; i < n - 1; i++) {
      const a = base + i * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function hand(kit: Kit, len: number, wide: number, tail: number, mat: THREE.Material, z: number) {
  const pivot = new THREE.Group();
  const s = new THREE.Shape();
  s.moveTo(-wide, -tail);
  s.lineTo(-wide * 0.9, len * 0.18);
  s.lineTo(0, len);
  s.lineTo(wide * 0.9, len * 0.18);
  s.lineTo(wide, -tail);
  s.closePath();
  const g = kit.geo(new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: false }));
  const m = kit.put(pivot, g, mat, 0, 0, z, false);
  m.castShadow = true;
  return pivot;
}

export type Watch = {
  group: THREE.Group;
  /** Size of the whole thing, for the camera. */
  radius: number;
  /** Everything but the strap, for the opening film. */
  head: THREE.Group;
  strap: THREE.Group;
  hands: { hour: THREE.Group; minute: THREE.Group; second: THREE.Group };
  glint: THREE.Mesh;
  /** Shows the dynamic bits: hands, the back and its words. */
  show: (seconds: number, look: Look) => void;
  /** Reads the key that tells whether the shape changed. */
  key: string;
  dispose: () => void;
};

export const watchKey = (l: Look) => `${l.shape}|${l.size}|${l.strap}|${l.metal}|${l.dial}|${l.move}`;

export function makeWatch(look: Look): Watch {
  const kit = makeKit();
  const { m, put, geo } = kit;
  // group > spin (turns) > center (puts the middle of the strap's ring on the axis) > head and strap.
  const group = new THREE.Group();
  const spin = new THREE.Group();
  const center = new THREE.Group();
  const head = new THREE.Group();
  const strap = new THREE.Group();
  group.add(spin);
  spin.add(center);
  center.add(head, strap);

  const size = SIZES.find((s) => s.id === look.size)!;
  const kind = CASES.find((c) => c.id === look.shape)!;
  const R = size.mm / 20;
  const pts = outline(look.shape, R);
  const { a, b } = extent(pts);
  const depth = 0.92;
  const mp = METAL[look.metal];
  const skin = DIAL[look.dial];
  const metal = m(mp.color, { roughness: mp.rough, metalness: mp.metal, envMapIntensity: 2.6 });
  const satin = m(mp.color, { roughness: 0.42, metalness: mp.metal, envMapIntensity: 2.2 });

  // Case, bezel, lugs and crown.
  const toShape = (p: THREE.Vector2[], hole?: THREE.Vector2[]) => {
    const s = new THREE.Shape(p);
    if (hole) s.holes.push(new THREE.Path(hole));
    return s;
  };
  const bevel = { bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 3, curveSegments: 4, steps: 1 };
  put(head, geo(new THREE.ExtrudeGeometry(toShape(pts), { ...bevel, depth })), satin, 0, 0, -depth - 0.05);
  put(head, geo(new THREE.ExtrudeGeometry(toShape(scaled(pts, 1.02), scaled(pts, 0.9)), { ...bevel, depth: 0.14 })), metal, 0, 0, -0.04);

  // The dial: the outline as a flat plane that carries the drawing.
  const dialShape = geo(new THREE.ShapeGeometry(toShape(scaled(pts, 0.9))));
  const E = Math.max(a, b);
  const uvs = dialShape.getAttribute("uv");
  const dp = dialShape.getAttribute("position");
  for (let i = 0; i < uvs.count; i++) uvs.setXY(i, dp.getX(i) / (2 * E) + 0.5, dp.getY(i) / (2 * E) + 0.5);
  const dialTex = kit.canvasTex(1024, 1024, (g, S) => drawDial(g, S, E, scaled(pts, 1), skin, look.metal, look.move, look.dial));
  dialTex.anisotropy = 8;
  put(head, dialShape, m("#ffffff", { map: dialTex, roughness: 0.62, metalness: 0.05 }), 0, 0, 0.02, false);

  // Glass.
  const glassGeo = geo(new THREE.ShapeGeometry(toShape(scaled(pts, 0.9))));
  const glass = new THREE.Mesh(
    glassGeo,
    kit.own(new THREE.MeshPhysicalMaterial({ color: "#dff0ff", transparent: true, opacity: 0.16, roughness: 0.04, metalness: 0, clearcoat: 1, envMapIntensity: 1.8, depthWrite: false })),
  );
  glass.position.z = 0.13;
  glass.renderOrder = 3;
  head.add(glass);

  // A strip of light that crosses the glass (the opening film uses it).
  const glintTex = kit.canvasTex(128, 16, (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, "rgba(255,255,255,0)");
    grad.addColorStop(0.5, "rgba(255,255,255,1)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
  });
  const glint = new THREE.Mesh(
    geo(new THREE.PlaneGeometry(E * 0.45, E * 1.5)),
    kit.own(new THREE.MeshBasicMaterial({ map: glintTex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })),
  );
  glint.position.set(0, 0, 0.135);
  glint.rotation.z = 0.5;
  glint.renderOrder = 4;
  head.add(glint);

  // Hands.
  const handMat = m(skin.hands || mp.light, { roughness: 0.3, metalness: 0.9, envMapIntensity: 1.5 });
  const reach = Math.min(a, b) * 0.74;
  const hands = {
    hour: hand(kit, reach * 0.62, 0.075, 0.12, handMat, 0.055),
    minute: hand(kit, reach * 1.02, 0.055, 0.16, handMat, 0.08),
    second: hand(kit, reach * 1.08, 0.014, 0.34, m("#d8372b", { roughness: 0.4, metalness: 0.5 }), 0.105),
  };
  for (const h of [hands.hour, hands.minute, hands.second]) head.add(h);
  put(head, geo(new THREE.CylinderGeometry(0.085, 0.085, 0.07, 24)), m("#d8372b", { roughness: 0.35, metalness: 0.6 }), 0, 0, 0.105, false).rotation.x = Math.PI / 2;

  // Crown at three o'clock.
  const crown = put(head, geo(new THREE.CylinderGeometry(0.2, 0.2, 0.34, 28)), metal, a + 0.12, 0, -depth / 2 - 0.05, true);
  crown.rotation.z = Math.PI / 2;

  // Lugs and strap.
  const strapW = Math.min(size.mm * 0.052, 2 * a * 0.78);
  const lugHalf = (size.mm * kind.reach) / 20;
  const lugLen = lugHalf - b * 0.62;
  for (const sy of [1, -1]) {
    for (const sx of [1, -1]) {
      const lug = put(head, geo(new THREE.BoxGeometry(0.2, lugLen, 0.48)), metal, sx * (strapW / 2 + 0.11), sy * (b * 0.62 + lugLen / 2), -0.52, true);
      lug.rotation.x = -sy * 0.26;
      lug.position.z -= (lugLen / 2) * 0.1;
    }
  }

  const Ay = lugHalf * 1.5 + 0.2;
  const bz = Ay * 0.72;
  const phi0 = Math.asin(clamp((lugHalf - 0.1) / Ay, 0, 0.97));
  // The strap leaves the case between the lugs a little below their tips, then curves round behind.
  const zStart = -0.8;
  const zc = zStart - bz * Math.cos(phi0);
  const half = (sign: number) => {
    const out: THREE.Vector3[] = [];
    for (let i = 0; i < 4; i++) {
      const f = i / 4;
      out.push(new V3(0, sign * (b * 0.7 + (lugHalf - 0.1 - b * 0.7) * f), lerp(-0.55, zStart, f)));
    }
    const N = 44;
    for (let i = 0; i <= N; i++) {
      const phi = phi0 + ((Math.PI - phi0) * i) / N;
      out.push(new V3(0, sign * Ay * Math.sin(phi), zc + bz * Math.cos(phi)));
    }
    return out;
  };
  const sKey = look.strap;
  if (sKey === "bracelet") {
    const link = geo(new THREE.BoxGeometry(strapW * 0.96, 0.44, 0.2));
    const pin = geo(new THREE.CylinderGeometry(0.06, 0.06, strapW * 0.98, 10));
    for (const sign of [1, -1]) {
      const path = half(sign);
      const lens = [0];
      for (let i = 1; i < path.length; i++) lens.push(lens[i - 1] + path[i].distanceTo(path[i - 1]));
      const total = lens[lens.length - 1];
      const gap = 0.5;
      const count = Math.floor((total - 0.3) / gap);
      for (let k = 0; k < count; k++) {
        const at = 0.25 + k * gap + 0.22;
        let j = 1;
        while (j < lens.length - 1 && lens[j] < at) j++;
        const f = (at - lens[j - 1]) / (lens[j] - lens[j - 1] || 1);
        const p = path[j - 1].clone().lerp(path[j], f);
        const t = path[j].clone().sub(path[j - 1]).normalize();
        const nrm = new V3(0, -t.z, t.y);
        const mesh = new THREE.Mesh(link, k % 2 ? metal : satin);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.matrix.makeBasis(new V3(1, 0, 0), t, nrm).setPosition(p);
        mesh.matrixAutoUpdate = false;
        strap.add(mesh);
        const bar = new THREE.Mesh(pin, satin);
        bar.rotation.z = Math.PI / 2;
        bar.position.copy(p).addScaledVector(t, gap / 2 - 0.02);
        strap.add(bar);
      }
    }
  } else {
    const skinTex = kit.canvasTex(256, 512, (g, w, h) => {
      const base = STRAP_COLOR[sKey]!;
      g.fillStyle = base;
      g.fillRect(0, 0, w, h);
      const rnd = (i: number) => ((Math.sin(i * 127.1) * 43758.5453) % 1 + 1) % 1;
      if (sKey === "nylon") {
        for (let y = 0; y < h; y += 3) {
          g.fillStyle = `rgba(255,255,255,${0.04 + rnd(y) * 0.05})`;
          g.fillRect(0, y, w, 1);
        }
        g.fillStyle = "#c8312a";
        g.fillRect(w * 0.42, 0, 5, h);
        g.fillRect(w * 0.58, 0, 5, h);
        g.fillStyle = "#cdd3da";
        g.fillRect(w * 0.5 - 2, 0, 4, h);
      } else {
        for (let i = 0; i < 2600; i++) {
          g.fillStyle = `rgba(${rnd(i * 3) > 0.5 ? "255,255,255" : "0,0,0"},${rnd(i * 7) * 0.07})`;
          g.fillRect(rnd(i * 5) * w, rnd(i * 11) * h, 2, 2);
        }
        g.strokeStyle = "rgba(240,225,190,0.75)";
        g.lineWidth = 3;
        g.setLineDash([9, 8]);
        for (const x of [w * 0.07, w * 0.93]) {
          g.beginPath();
          g.moveTo(x, 0);
          g.lineTo(x, h);
          g.stroke();
        }
      }
    });
    skinTex.wrapT = THREE.RepeatWrapping;
    const strapMat = m("#ffffff", { map: skinTex, roughness: sKey === "nylon" ? 0.9 : 0.62, metalness: 0, side: THREE.DoubleSide });
    const thick = sKey === "nylon" ? 0.1 : 0.17;
    for (const sign of [1, -1]) put(strap, geo(ribbon(half(sign), strapW, thick, 1 / strapW / 1.7)), strapMat, 0, 0, 0, true);
  }
  // Buckle or clasp where the two halves meet.
  put(strap, geo(new THREE.BoxGeometry(strapW + 0.28, 0.36, 0.26)), metal, 0, 0, zc - bz - 0.02, true);
  put(strap, geo(new THREE.BoxGeometry(strapW * 0.8, 0.12, 0.34)), satin, 0, 0.34, zc - bz, true);

  // The back of the case.
  const back = new THREE.Mesh(
    geo(new THREE.CircleGeometry(Math.min(a, b) * 0.86, 64)),
    m("#ffffff", { map: kit.canvasTex(1024, 1024, () => {}), roughness: 0.4, metalness: 0.8, envMapIntensity: 1.3 }),
  );
  back.rotation.y = Math.PI;
  back.position.z = -depth - 0.14;
  head.add(back);
  const backTex = (back.material as THREE.MeshStandardMaterial).map as THREE.CanvasTexture;
  let drawnText = "\u0000";
  const paintBack = (text: string) => {
    drawnText = text;
    const c = backTex.image as HTMLCanvasElement;
    drawBack(c.getContext("2d")!, c.width, look.metal, text, look.move);
    backTex.needsUpdate = true;
  };

  center.position.z = -zc;

  const mix = { back: look.back ? 1 : 0, strap: 1 };

  function show(seconds: number, now: Look) {
    // Hands: the held moment, or the real time. At time 0 everything rests at ten past ten.
    let mins: number;
    let sec: number;
    if (seconds === 0) {
      mins = now.time ?? 10 * 60 + 10;
      sec = 35;
    } else if (now.time !== null) {
      mins = now.time;
      sec = (Date.now() / 1000) % 60;
    } else {
      const d = new Date();
      mins = (d.getHours() % 12) * 60 + d.getMinutes();
      sec = d.getSeconds() + d.getMilliseconds() / 1000;
    }
    const sweep = now.move === "automatic";
    const t = handTurns(mins, sweep ? sec : Math.floor(sec));
    hands.hour.rotation.z = -(now.time !== null || seconds === 0 ? mins % 720 : (mins % 720) + sec / 60) / 720 * TAU;
    hands.minute.rotation.z = -t.minute * TAU;
    hands.second.rotation.z = -t.second * TAU;

    // The turn to the back, and the strap going away while the back is shown.
    const goalBack = now.back ? 1 : 0;
    mix.back += (goalBack - mix.back) * 0.14;
    if (Math.abs(goalBack - mix.back) < 0.002) mix.back = goalBack;
    const eased = mix.back * mix.back * (3 - 2 * mix.back);
    spin.rotation.y = Math.PI * eased;
    const goalStrap = now.back ? 0 : 1;
    mix.strap += (goalStrap - mix.strap) * 0.18;
    if (Math.abs(goalStrap - mix.strap) < 0.002) mix.strap = goalStrap;
    strap.visible = mix.strap > 0.03;
    strap.scale.setScalar(Math.max(0.001, mix.strap));
    if (now.text !== drawnText) paintBack(now.text);
  }
  paintBack(look.text);

  return {
    group,
    radius: Math.max(Ay, bz + 0.6) * 1.22,
    head,
    strap,
    hands,
    glint,
    show,
    key: watchKey(look),
    dispose: () => kit.dispose(),
  };
}
