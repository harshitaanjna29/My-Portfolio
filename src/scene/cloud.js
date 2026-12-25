// Point clouds in the style of a LiDAR scan: the car, the road and the traffic around it. Units are metres; the car faces -x.
import * as THREE from "three";

const WHEELS = [-1.36, 1.34];
const WHEEL_R = 0.34;
const curve = (points) => {
  const spline = new THREE.CatmullRomCurve3(points.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, "centripetal");
  const table = spline.getSpacedPoints(400);
  return (x) => {
    let i = table.findIndex((p) => p.x >= x);
    if (i < 0) i = table.length - 1;
    if (i === 0) return table[0].y;
    const a = table[i - 1];
    const b = table[i];
    return a.y + ((b.y - a.y) * (x - a.x)) / Math.max(b.x - a.x, 1e-6);
  };
};

const roof = curve([[-2.25, 0.5], [-2.1, 0.68], [-1.5, 0.83], [-0.85, 0.93], [-0.2, 1.24], [0.35, 1.33], [0.95, 1.25], [1.6, 1.03], [2.1, 0.95], [2.25, 0.78]]);
const belt = curve([[-2.25, 0.48], [-2.1, 0.62], [-1.5, 0.76], [-0.85, 0.85], [0.3, 0.9], [1.5, 0.95], [2.1, 0.9], [2.25, 0.74]]);
const width = curve([[-2.25, 0.62], [-2.1, 0.78], [-1.6, 0.9], [-0.8, 0.91], [0.4, 0.91], [1.4, 0.95], [2.05, 0.86], [2.25, 0.7]]);
const floor = curve([[-2.25, 0.3], [-1.9, 0.2], [0, 0.18], [1.9, 0.22], [2.25, 0.36]]);

/** Half cross-section at x. t runs from the sill (0) over the shoulder (0.55) to the middle of the roof (1). */
function section(x, t) {
  const w = width(x);
  const low = floor(x);
  const shoulder = belt(x);
  const top = Math.max(roof(x), shoulder + 0.01);
  if (t < 0.55) {
    const s = t / 0.55;
    return [low + (shoulder - low) * s, w * (0.93 + 0.07 * Math.sin(Math.PI * Math.min(1, s * 1.15)))];
  }
  const s = (t - 0.55) / 0.45;
  const cabin = Math.min(1, (top - shoulder) / 0.3);
  const angle = (s * Math.PI) / 2;
  const boxy = 1 - 0.38 * cabin * Math.min(1, s * 2.2);
  return [shoulder + (top - shoulder) * Math.sin(angle) ** (1 - 0.35 * cabin), w * 0.95 * boxy * Math.cos(angle) ** 0.6];
}

const COOL = new THREE.Color("#1f8fd0");
const WARM = new THREE.Color("#bfe6f5");
const LAMP = new THREE.Color("#ffffff");
const TAIL = new THREE.Color("#ff2b1a");
const FIRE = new THREE.Color("#ff7a2e");

class Builder {
  position = [];
  color = [];
  size = [];
  add(x, y, z, color, size = 1) {
    this.position.push(x, y, z);
    this.color.push(color.r, color.g, color.b);
    this.size.push(size);
  }
  geometry() {
    const count = this.size.length;
    const drift = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const v = new THREE.Vector3().randomDirection().multiplyScalar(0.4 + Math.random() * 1.6);
      drift.set([v.x, Math.abs(v.y), v.z], i * 3);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(this.position, 3));
    geometry.setAttribute("tint", new THREE.Float32BufferAttribute(this.color, 3));
    geometry.setAttribute("size", new THREE.Float32BufferAttribute(this.size, 1));
    geometry.setAttribute("drift", new THREE.BufferAttribute(drift, 3));
    return geometry;
  }
}

export function carGeometry(density = 1) {
  const b = new Builder();
  const mix = new THREE.Color();
  const stations = Math.round(250 * density);
  const rows = Math.round(46 * density);
  for (let r = 0; r <= rows; r++) {
    for (let i = 0; i <= stations; i++) {
      const x = -2.25 + (4.5 * (i + Math.random() * 0.5)) / stations;
      const t = r / rows;
      const [y, z] = section(Math.min(x, 2.25), t);
      if (WHEELS.some((wx) => Math.hypot(x - wx, y - WHEEL_R) < 0.42) && t < 0.55) continue;
      const glass = t > 0.6 && t < 0.84 && x > -0.75 && x < 1.5;
      if (glass && Math.random() < 0.72) continue;
      mix.copy(COOL).lerp(WARM, Math.max(0, Math.min(1, (y - 0.2) / 1.05)) ** 1.6);
      for (const side of [-1, 1]) b.add(x, y, z * side, mix, glass ? 0.7 : 1);
    }
  }
  // Nose and tail
  for (const x of [-2.25, 2.25]) {
    for (let i = 0; i < 420 * density; i++) {
      const [y, z] = section(x, Math.random() * 0.75);
      b.add(x, y, z * (Math.random() * 2 - 1), COOL, 0.8);
    }
  }
  const line = (points, color, size, step = 0.008) => {
    const path = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, "centripetal");
    const count = Math.round((path.getLength() / step) * density);
    for (let i = 0; i <= count; i++) {
      const p = path.getPointAt(i / count);
      for (const side of [-1, 1]) b.add(p.x, p.y, p.z * side, color, size);
    }
  };
  const along = (from, to, t, lift = 0) => Array.from({ length: 24 }, (_, i) => {
    const x = from + ((to - from) * i) / 23;
    const [y, z] = section(x, t);
    return [x, y + lift, z + 0.004];
  });
  line(along(-2.05, 2.1, 0.55), WARM, 1.25); // shoulder
  line(along(-0.75, 1.55, 0.83), WARM, 1.25); // roof rail
  line(along(-1.0, 1.0, 0.08), COOL, 1.3); // sill
  for (const x of [-0.72, 0.42, 1.3]) { // pillars
    line(Array.from({ length: 10 }, (_, i) => {
      const t = 0.55 + (0.28 * i) / 9;
      const px = x + (x < 0 ? 0.5 : x > 1 ? -0.35 : 0) * (i / 9);
      const [y, z] = section(px, t);
      return [px, y, z];
    }), WARM, 1.2);
  }
  for (let k = 0; k < 4; k++) {
    line([[-2.2 + k * 0.012, 0.6 - k * 0.018, 0.4], [-2.12, 0.63 - k * 0.018, 0.62], [-1.92, 0.66 - k * 0.018, 0.83]], LAMP, 1.9, 0.016);
    line([[2.24, 0.8 - k * 0.016, 0.02], [2.22, 0.81 - k * 0.016, 0.5], [2.08, 0.82 - k * 0.016, 0.84]], TAIL, 1.9, 0.014);
  }
  for (const wx of WHEELS) {
    for (let i = 0; i < 1500 * density; i++) {
      const a = Math.random() * Math.PI * 2;
      const spoke = Math.random() < 0.45;
      const radius = spoke ? 0.06 + Math.random() * 0.2 : [WHEEL_R, 0.31, 0.24][i % 3];
      const angle = spoke ? (Math.floor(Math.random() * 10) / 10) * Math.PI * 2 + (Math.random() - 0.5) * 0.12 : a;
      const depth = spoke ? 0.88 : 0.72 + Math.random() * 0.17;
      for (const side of [-1, 1]) {
        b.add(wx + Math.cos(angle) * radius, WHEEL_R + Math.sin(angle) * radius, depth * side, spoke || radius === 0.24 ? WARM : COOL, 0.9);
      }
    }
  }
  return b.geometry();
}

/** Rings that a spinning scanner on the roof would draw on the road. */
export function ringGeometry(density = 1) {
  const b = new Builder();
  const color = new THREE.Color();
  for (let r = 0; r < 40; r++) {
    const radius = 2.7 + 0.32 * r + 0.028 * r * r;
    const count = Math.round((420 + r * 26) * density);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      color.set("#2a86b0").multiplyScalar(0.75 / (1 + r * 0.055));
      b.add(Math.cos(a) * radius, Math.random() * 0.012, Math.sin(a) * radius, color, 0.8);
    }
  }
  return b.geometry();
}

export const ROAD_LENGTH = 72;

/** Lane marks, posts and trees. The shader moves them past the car and wraps them around. */
export function roadGeometry(density = 1) {
  const b = new Builder();
  const color = new THREE.Color();
  const random = (from, to) => from + Math.random() * (to - from);
  for (let start = -36; start < 36; start += 6) {
    for (const z of [-1.9, 1.9]) {
      for (let i = 0; i < 260 * density; i++) b.add(start + random(0, 2.6), 0.01, z + random(-0.06, 0.06), WARM, 1);
    }
    for (const z of [-7.2, 7.2]) {
      for (let i = 0; i < 90 * density; i++) b.add(start, random(0, 1), z + random(-0.04, 0.04), COOL, 0.9);
      for (let i = 0; i < 260 * density; i++) b.add(start + random(0, 6), 0.72 + random(-0.05, 0.05), z, COOL, 0.8);
    }
  }
  for (let n = 0; n < 34; n++) {
    const x = random(-36, 36);
    const z = random(9, 22) * (n % 2 ? 1 : -1);
    const tall = random(3, 6.5);
    for (let i = 0; i < 520 * density; i++) {
      const trunk = i % 6 === 0;
      const p = new THREE.Vector3().randomDirection().multiplyScalar(trunk ? 0 : random(0.75, 1) * tall * 0.27);
      const y = trunk ? random(0, tall * 0.5) : tall * 0.7 + p.y * 1.25;
      color.set("#1f6f86").lerp(FIRE, trunk ? 0 : Math.max(0, y / 14 - 0.12));
      b.add(x + p.x, y, z + p.z, color, 1);
    }
  }
  return b.geometry();
}

export function cloudMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 }, uShown: { value: 0 }, uTravel: { value: 0 }, uWrap: { value: 0 }, uScale: { value: 1 }, uGain: { value: 1 },
    },
    vertexShader: `
      attribute vec3 tint; attribute vec3 drift; attribute float size;
      uniform float uTime, uShown, uTravel, uWrap, uScale;
      varying vec3 vTint; varying float vAlpha;
      void main() {
        vec3 p = position;
        if (uWrap > 0.0) p.x = mod(p.x + uTravel + uWrap * 0.5, uWrap) - uWrap * 0.5;
        float away = 1.0 - uShown;
        p += drift * away * (1.0 + 0.6 * away) + vec3(0.0, sin(uTime + p.x * 3.0) * 0.05 * away, 0.0);
        vec4 world = modelMatrix * vec4(p, 1.0);
        float sweep = fract((atan(world.z, world.x) / 6.28318 + 0.5) - uTime * 0.16);
        float lit = pow(sweep, 7.0);
        vec4 view = viewMatrix * world;
        gl_Position = projectionMatrix * view;
        gl_PointSize = clamp(size * uScale * (1.0 + lit * 0.7) / -view.z, 1.0, 9.0);
        vTint = tint * (0.62 + lit * 1.5);
        vAlpha = smoothstep(0.0, 0.7, uShown) * smoothstep(34.0, 12.0, -view.z) * smoothstep(0.15, 0.6, -view.z);
      }`,
    fragmentShader: `
      uniform float uGain; varying vec3 vTint; varying float vAlpha;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.15, d) * vAlpha * uGain;
        if (a < 0.01) discard;
        gl_FragColor = vec4(vTint, a);
      }`,
  });
}
