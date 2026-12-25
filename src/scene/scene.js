import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { carGeometry, cloudMaterial, ringGeometry, roadGeometry, ROAD_LENGTH } from "./cloud";
import { createEngine } from "./engine";

const BAY = [-1.36, 0.42, 0];
// Camera for each section. shift moves the subject to the right, as a share of the width.
const SHOTS = {
  hero: { from: [-5.1, 1.75, 5.0], at: [0, 0.62, 0], shift: 0.25, body: 1, explode: 0 },
  engine: { from: [-2.35, 1.12, 1.45], at: [-1.36, 0.74, 0], shift: 0.21, body: 0, explode: 0 },
  parts: { from: [-0.35, 0.95, 1.95], at: [-1.36, 0.72, 0], shift: 0.23, body: 0, explode: 1 },
  road: { from: [1.6, 1.35, 7.6], at: [0.1, 0.8, 0], shift: 0.235, body: 1, explode: 0 },
  leave: { from: [5.9, 1.9, 4.6], at: [0, 0.6, 0], shift: 0.25, body: 1, explode: 0 },
};
const SLOWDOWN = 60;

export function startScene(canvas, state) {
  const small = window.matchMedia("(max-width: 56rem)");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  let ratio = Math.min(window.devicePixelRatio, small.matches ? 1.5 : 1.75);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#05080b");
  const room = new THREE.PMREMGenerator(renderer);
  scene.environment = room.fromScene(new RoomEnvironment(), 0.04).texture;
  room.dispose();
  const key = new THREE.DirectionalLight("#cfeaff", 1.1);
  key.position.set(-3, 4, 3);
  scene.add(key);

  const camera = new THREE.PerspectiveCamera(36, 1, 0.05, 60);
  const density = small.matches ? 0.6 : 1;
  const clouds = [];
  const cloud = (geometry, gain, wrap = 0) => {
    const points = new THREE.Points(geometry, cloudMaterial());
    points.material.uniforms.uGain.value = gain;
    points.material.uniforms.uWrap.value = wrap;
    points.frustumCulled = false;
    scene.add(points);
    clouds.push(points.material.uniforms);
    return points;
  };
  const car = cloud(carGeometry(density), 0.5);
  const rings = cloud(ringGeometry(density), 0.55);
  const road = cloud(roadGeometry(density), 0.6, ROAD_LENGTH);
  const other = carGeometry(0.42);
  const traffic = [[-12, -3.8, 0.4], [8, -3.8, 1.9]].slice(0, small.matches ? 1 : 2).map(([x, z, phase]) => {
    const group = new THREE.Group();
    const points = cloud(other, 0.6);
    scene.remove(points);
    const box = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(4.75, 1.5, 2.1)),
      new THREE.LineBasicMaterial({ color: "#ff7a2e", transparent: true, opacity: 0.8 }));
    box.position.y = 0.72;
    group.add(points, box);
    group.position.z = z;
    scene.add(group);
    return { group, points, box, x, phase };
  });
  const engine = createEngine();
  engine.root.position.set(...BAY);
  scene.add(engine.root);

  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }));
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.26, 0.5, 0.72);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  const now = { from: new THREE.Vector3(), at: new THREE.Vector3(), shift: 0, body: 0, explode: 0 };
  const goal = { from: new THREE.Vector3(), at: new THREE.Vector3(), shift: 0, body: 0, explode: 0 };
  let marks = [];
  let width = 1;
  let height = 1;

  const measure = () => {
    marks = [...document.querySelectorAll("[data-shot]")].map((element) => {
      const box = element.getBoundingClientRect();
      return { shot: SHOTS[element.dataset.shot], y: box.top + window.scrollY + Math.min(box.height, height) / 2 };
    });
  };
  const resize = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    composer.setPixelRatio(ratio);
    composer.setSize(width, height);
    camera.aspect = width / height;
    camera.fov = small.matches ? 50 : 36;
    clouds.forEach((u) => { u.uScale.value = (height * ratio * 0.021 * 36) / camera.fov; });
    measure();
  };

  const aim = () => {
    if (!marks.length) return;
    const y = window.scrollY + height / 2;
    let i = marks.findIndex((mark) => mark.y > y);
    if (i < 0) i = marks.length;
    const a = marks[Math.max(i - 1, 0)];
    const b = marks[Math.min(i, marks.length - 1)];
    const t = a === b ? 0 : THREE.MathUtils.smootherstep((y - a.y) / (b.y - a.y), 0, 1);
    goal.from.set(...a.shot.from).lerp(new THREE.Vector3(...b.shot.from), t);
    goal.at.set(...a.shot.at).lerp(new THREE.Vector3(...b.shot.at), t);
    for (const name of ["shift", "body", "explode"]) goal[name] = THREE.MathUtils.lerp(a.shot[name], b.shot[name], t);
  };

  let time = 0;
  let crank = 40;
  let travel = 0;
  let intro = state.still ? 1 : 0;
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };

  const draw = (dt) => {
    const move = !state.paused;
    if (move) {
      time += dt;
      crank += (state.rpm / 60 / SLOWDOWN) * 360 * dt;
      travel += (state.rpm / 1400) * 2.6 * dt;
      intro = Math.min(1, intro + dt / 2.4);
    }
    aim();
    const follow = state.still ? 1 : 1 - Math.exp(-dt * 4.5);
    now.from.lerp(goal.from, follow);
    now.at.lerp(goal.at, follow);
    for (const name of ["shift", "body", "explode"]) now[name] += (goal[name] - now[name]) * follow;
    pointer.sx += (pointer.x - pointer.sx) * follow;
    pointer.sy += (pointer.y - pointer.sy) * follow;

    const reach = now.from.distanceTo(now.at);
    camera.position.copy(now.from);
    if (small.matches) camera.position.sub(now.at).multiplyScalar(1.5).add(now.at);
    camera.position.x += Math.sin(time * 0.16) * 0.05 * reach;
    camera.position.z += pointer.sx * 0.1 * reach;
    camera.position.y += -pointer.sy * 0.06 * reach;
    camera.lookAt(now.at);
    if (small.matches) camera.setViewOffset(width, height, 0, height * 0.235, width, height);
    else camera.setViewOffset(width, height, -now.shift * width, 0, width, height);

    const eased = 1 - (1 - intro) ** 3;
    clouds.forEach((u) => { u.uTime.value = time; u.uTravel.value = travel; u.uShown.value = eased; });
    car.material.uniforms.uShown.value = eased * now.body;
    rings.material.uniforms.uGain.value = 0.14 + 0.41 * now.body;
    road.material.uniforms.uGain.value = 0.12 + 0.5 * now.body;
    traffic.forEach(({ group, points, box, x, phase }) => {
      group.position.x = x + Math.sin(time * 0.22 + phase) * 2.2;
      points.material.uniforms.uShown.value = eased * (0.25 + 0.75 * now.body);
      box.material.opacity = 0.85 * eased * now.body;
    });
    engine.update(crank, now.explode, THREE.MathUtils.smoothstep(1 - now.body, 0.25, 0.85));
    composer.render(dt);
  };

  let frame = 0;
  let last = performance.now();
  let slow = 0;
  const tick = (stamp) => {
    const dt = (stamp - last) / 1000;
    last = stamp;
    draw(Math.min(dt, 0.05));
    // Weak graphics hardware: fewer pixels first, then no glow.
    slow = dt > 0.034 && dt < 0.5 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 40) {
      slow = 0;
      if (ratio > 1) { ratio = 1; resize(); } else bloom.enabled = false;
    }
    frame = requestAnimationFrame(tick);
  };
  const onPointer = (event) => {
    if (event.pointerType !== "mouse" || state.paused) return;
    pointer.x = (event.clientX / width) * 2 - 1;
    pointer.y = (event.clientY / height) * 2 - 1;
  };
  const once = () => draw(0.016);

  resize();
  aim();
  now.from.copy(goal.from);
  now.at.copy(goal.at);
  Object.assign(now, { shift: goal.shift, body: goal.body, explode: goal.explode });
  const watcher = new ResizeObserver(() => { resize(); if (state.still) once(); });
  watcher.observe(document.body);
  window.addEventListener("resize", resize);
  if (state.still) {
    once();
    window.addEventListener("scroll", once, { passive: true });
  } else {
    window.addEventListener("pointermove", onPointer, { passive: true });
    frame = requestAnimationFrame(tick);
  }

  return () => {
    cancelAnimationFrame(frame);
    watcher.disconnect();
    window.removeEventListener("resize", resize);
    window.removeEventListener("scroll", once);
    window.removeEventListener("pointermove", onPointer);
    scene.traverse((item) => { item.geometry?.dispose(); item.material?.dispose?.(); });
    composer.dispose();
    renderer.dispose();
  };
}
