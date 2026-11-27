// The Rotunda: a round gallery hall with three doorways, one room per car.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import './style.css';
import { CARS } from './data.js';
import { buildCar } from './car-model.js';
import { painting, foliage, plaster } from './art.js';
import { header, loader } from './ui.js';

const ARROW = '<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M1 7h12M8 2l5 5-5 5"/></svg>';

const ld = loader();
const { el: headerEl } = header({ light: true });
document.fonts.ready.then(() => ld.set(30));

// ------------------------------------------------------------------ renderer
const stage = document.createElement('div');
stage.className = 'stage';
document.body.appendChild(stage);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.95;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
stage.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color('#e9e2d8');
scene.fog = new THREE.Fog('#e9e2d8', 22, 48);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.55;

const camera = new THREE.PerspectiveCamera(52, innerWidth / innerHeight, 0.05, 120);

// ------------------------------------------------------------------ rotunda
const R = 9, H = 6.4;
const DOOR_W = 3.2, DOOR_SPRING = 2.7, DOOR_R = DOOR_W / 2;
const ANGLES = [-55, 0, 55].map((a) => THREE.MathUtils.degToRad(a));
const dirOf = (a) => new THREE.Vector3(Math.cos(a), 0, Math.sin(a));

const tex = (canvas, repeat = 1) => {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat, repeat);
  t.anisotropy = 8;
  return t;
};
const wallMat = new THREE.MeshStandardMaterial({ map: tex(plaster('#e9e0d3'), 3), roughness: 0.95, side: THREE.DoubleSide });
const floorMat = new THREE.MeshStandardMaterial({ map: tex(plaster('#d9c2b2', 512, true), 4), roughness: 0.55 });

function archY(u) {
  // height of the bottom edge of the wall above a doorway at tangential offset u
  if (Math.abs(u) >= DOOR_R) return 0;
  return DOOR_SPRING + Math.sqrt(DOOR_R * DOOR_R - u * u);
}

{ // curved wall with three arched openings, built as vertical strips
  const N = 900;
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI * 2 - Math.PI;
    let y0 = 0;
    for (const da of ANGLES) {
      let d = a - da;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      y0 = Math.max(y0, archY(d * R));
    }
    const x = Math.cos(a) * R, z = Math.sin(a) * R;
    pos.push(x, y0, z, x, H, z);
    const u = (i / N) * 12;
    uv.push(u, y0 / H, u, 1);
    if (i < N) {
      const k = i * 2;
      idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  const wall = new THREE.Mesh(g, wallMat);
  wall.receiveShadow = true;
  scene.add(wall);
}

const floor = new THREE.Mesh(new THREE.CircleGeometry(R + 0.4, 96), floorMat);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);
const ceil = new THREE.Mesh(new THREE.RingGeometry(2.6, R + 0.4, 96), new THREE.MeshStandardMaterial({ color: '#efe8de', roughness: 1, side: THREE.DoubleSide }));
ceil.rotation.x = Math.PI / 2;
ceil.position.y = H;
scene.add(ceil);
const oculus = new THREE.Mesh(new THREE.CircleGeometry(2.6, 64), new THREE.MeshBasicMaterial({ color: '#fffaf0' }));
oculus.rotation.x = Math.PI / 2;
oculus.position.y = H + 0.3;
scene.add(oculus);

// skirting ring
const skirting = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.02, R - 0.02, 0.12, 128, 1, true), new THREE.MeshStandardMaterial({ color: '#cdbba6', side: THREE.BackSide, roughness: 0.8 }));
skirting.position.y = 0.06;
scene.add(skirting);

// ------------------------------------------------------------------ lights
scene.add(new THREE.HemisphereLight('#fff6ea', '#c9a88f', 0.85));
const sun = new THREE.DirectionalLight('#ffe9cf', 1.2);
sun.position.set(-4, 12, 3);
scene.add(sun);
const cookie = tex(foliage());
cookie.wrapS = cookie.wrapT = THREE.ClampToEdgeWrapping;
[[-30, -0.6], [28, 0.9], [150, 0.2]].forEach(([deg, tilt]) => {
  const s = new THREE.SpotLight('#fff1dc', 140, 40, 0.42, 0.6, 1.4);
  const a = THREE.MathUtils.degToRad(deg);
  s.position.set(Math.cos(a) * -3, H + 2.5, Math.sin(a) * -3 + tilt);
  s.target.position.set(Math.cos(a) * R, 1.2, Math.sin(a) * R);
  s.map = cookie;
  s.castShadow = true;
  s.shadow.mapSize.set(512, 512);
  s.shadow.bias = -0.0005;
  scene.add(s, s.target);
});

// dust motes
const dust = (() => {
  const n = 420, p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const r = Math.sqrt(Math.random()) * R, a = Math.random() * Math.PI * 2;
    p.set([Math.cos(a) * r, Math.random() * H, Math.sin(a) * r], i * 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = new THREE.Points(g, new THREE.PointsMaterial({ color: '#fffdf5', size: 0.035, transparent: true, opacity: 0.75, depthWrite: false }));
  scene.add(m);
  return m;
})();

// ------------------------------------------------------------------ doorways + rooms
const ROOM_W = 8.5, ROOM_D = 10, ROOM_H = 5.8, WALL_T = 0.7;
const roomTints = { sirocco: '#e6cfb6', meridian: '#e7e3da', corsaire: '#dfe0d6' };
const doors = [];

function archShape(halfW, spring, radius) {
  const s = new THREE.Shape();
  s.moveTo(-halfW, 0);
  s.lineTo(halfW, 0);
  s.lineTo(halfW, spring);
  s.absarc(0, spring, radius, 0, Math.PI, false);
  s.lineTo(-halfW, 0);
  return s;
}

CARS.forEach((car, i) => {
  const a = ANGLES[i];
  const d = dirOf(a);
  const g = new THREE.Group();
  g.position.copy(d).multiplyScalar(R);
  g.rotation.y = Math.PI / 2 - a; // local +z points outward, local +x tangential
  scene.add(g);

  // arch frame (wall reveal)
  const outer = archShape(DOOR_R + 0.32, DOOR_SPRING, DOOR_R + 0.32);
  outer.holes.push(archShape(DOOR_R, DOOR_SPRING, DOOR_R));
  const frameGeo = new THREE.ExtrudeGeometry(outer, { depth: WALL_T, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3, curveSegments: 48 });
  const frame = new THREE.Mesh(frameGeo, new THREE.MeshStandardMaterial({ color: '#ecdfcd', roughness: 0.85 }));
  frame.position.z = -0.22;
  frame.castShadow = frame.receiveShadow = true;
  g.add(frame);

  // room shell
  const tint = roomTints[car.id];
  const roomMat = new THREE.MeshStandardMaterial({ map: tex(plaster(tint), 2), roughness: 0.95, side: THREE.DoubleSide });
  const z0 = WALL_T - 0.22, zc = z0 + ROOM_D / 2;
  const plane = (w, h, x, y, z, ry = 0, rx = 0, mat = roomMat) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, 0);
    m.receiveShadow = true;
    g.add(m);
    return m;
  };
  plane(ROOM_W, ROOM_D, 0, 0.001, zc, 0, -Math.PI / 2, new THREE.MeshStandardMaterial({ map: tex(plaster('#d6c0ae', 512, true), 3), roughness: 0.5 }));
  plane(ROOM_W, ROOM_D, 0, ROOM_H, zc, 0, Math.PI / 2);
  plane(ROOM_D, ROOM_H, -ROOM_W / 2, ROOM_H / 2, zc, Math.PI / 2);
  plane(ROOM_D, ROOM_H, ROOM_W / 2, ROOM_H / 2, zc, -Math.PI / 2);
  plane(ROOM_W, ROOM_H, 0, ROOM_H / 2, z0 + ROOM_D, Math.PI);
  const front = new THREE.Shape();
  front.moveTo(-ROOM_W / 2, 0); front.lineTo(ROOM_W / 2, 0); front.lineTo(ROOM_W / 2, ROOM_H); front.lineTo(-ROOM_W / 2, ROOM_H);
  front.holes.push(archShape(DOOR_R, DOOR_SPRING, DOOR_R));
  const fw = new THREE.Mesh(new THREE.ShapeGeometry(front, 32), roomMat);
  fw.position.z = z0;
  g.add(fw);
  // skylight
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), new THREE.MeshBasicMaterial({ color: '#fffbf2' }));
  sky.rotation.x = Math.PI / 2;
  sky.position.set(0, ROOM_H - 0.01, zc);
  g.add(sky);
  const key = new THREE.SpotLight('#fff4e4', 90, 14, 0.7, 0.8, 1.2);
  key.position.set(0, ROOM_H - 0.2, zc - 0.6);
  key.target.position.set(0, 0, zc);
  g.add(key, key.target);
  const fill = new THREE.PointLight(car.scene.light, 12, 12, 1.5);
  fill.position.set(0, 2.5, z0 + 1.5);
  g.add(fill);

  // painting on the back wall
  const pt = tex(painting(car.scene.painting));
  pt.wrapS = pt.wrapT = THREE.ClampToEdgeWrapping;
  const pw = 4.4, ph = pw / 1.5;
  const frameBox = new THREE.Mesh(new THREE.BoxGeometry(pw + 0.18, ph + 0.18, 0.08), new THREE.MeshStandardMaterial({ color: '#b9ab95', roughness: 0.6 }));
  frameBox.position.set(0, 2.9, z0 + ROOM_D - 0.05);
  const art = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), new THREE.MeshStandardMaterial({ map: pt, roughness: 0.9 }));
  art.rotation.y = Math.PI;
  art.position.set(0, 2.9, z0 + ROOM_D - 0.1);
  g.add(frameBox, art);

  // plinth + car
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(3, 3.05, 0.36, 96), new THREE.MeshStandardMaterial({ color: '#ede6da', roughness: 0.7 }));
  plinth.position.set(0, 0.18, zc);
  plinth.receiveShadow = plinth.castShadow = true;
  g.add(plinth);
  const turntable = new THREE.Group();
  turntable.position.set(0, 0.36, zc);
  const model = buildCar(car.body);
  model.rotation.y = -Math.PI * 0.8;
  turntable.add(model);
  g.add(turntable);

  // invisible hit plane in the doorway
  const hit = new THREE.Mesh(new THREE.PlaneGeometry(DOOR_W, DOOR_SPRING + DOOR_R), new THREE.MeshBasicMaterial({ visible: false }));
  hit.position.set(0, (DOOR_SPRING + DOOR_R) / 2, 0);
  hit.userData.index = i;
  g.add(hit);

  const doorTop = d.clone().multiplyScalar(R).setY(DOOR_SPRING + DOOR_R + 0.55);
  doors.push({
    car, d, turntable, hit, model,
    center: d.clone().multiplyScalar(R).setY(2.5),
    labelAnchor: doorTop,
    roomCam: d.clone().multiplyScalar(R + 0.2).setY(2.0),
    roomTarget: d.clone().multiplyScalar(R + z0 + ROOM_D / 2 + 0.6).setY(1.15),
  });
});
ld.set(70);

// ------------------------------------------------------------------ UI layer
const ui = document.createElement('div');
ui.className = 'hall-ui';
ui.innerHTML = `
  <h1 class="world-title" aria-live="polite"></h1>
  <div class="door-labels">${CARS.map((c, i) => `<button class="door-label" data-i="${i}">${c.short}<small>${c.year}</small></button>`).join('')}</div>
  <nav class="hall-nav" aria-label="Rooms">${CARS.map((c, i) => `<button data-i="${i}" aria-label="${c.name}"></button>`).join('')}</nav>
  <div class="hall-actions"><a class="btn-dark discover" href="#"><span></span>${ARROW}</a></div>
  <button class="back-btn">Back</button>
  <div class="hall-foot"><span>© ${new Date().getFullYear()} Valcour Automobiles</span><span>•</span><a href="./heritage.html">Heritage</a><span>•</span><a href="./atelier.html">Atelier</a></div>
  <div class="hints">
    <div class="hints__grid">
      <span class="hints__key">Left click</span><span class="hints__txt">Enter a room</span>
      <span class="hints__key">Mouse drag</span><span class="hints__txt">Look around</span>
      <span class="hints__key">Scroll</span><span class="hints__txt">Visit every car</span>
      <span class="hints__dismiss">Click anywhere to dismiss</span>
    </div>
  </div>`;
document.body.appendChild(ui);
const fade = document.createElement('div');
fade.className = 'fade-cover';
document.body.appendChild(fade);

const $ = (s) => ui.querySelector(s);
const titleEl = $('.world-title');
const labels = [...ui.querySelectorAll('.door-label')];
const dots = [...ui.querySelectorAll('.hall-nav button')];
const actions = $('.hall-actions');
const discover = $('.discover');
const backBtn = $('.back-btn');
const hints = $('.hints');

// ------------------------------------------------------------------ camera states
const HALL_POS = new THREE.Vector3(-R * 0.72, 1.75, 0);
const state = { mode: 'hall', index: 1, busy: false };
const camPos = HALL_POS.clone();
const camTarget = doors[1].center.clone();
const look = { yaw: 0, pitch: 0, tyaw: 0, tpitch: 0 };

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
function tween(toPos, toTarget, ms = 1600) {
  const fromPos = camPos.clone(), fromTarget = camTarget.clone();
  const t0 = performance.now();
  look.tyaw = look.tpitch = 0;
  return new Promise((res) => {
    const step = (now) => {
      const t = Math.min(1, (now - t0) / ms), k = ease(t);
      camPos.lerpVectors(fromPos, toPos, k);
      camTarget.lerpVectors(fromTarget, toTarget, k);
      t < 1 ? requestAnimationFrame(step) : res();
    };
    requestAnimationFrame(step);
  });
}

function setUI() {
  const inRoom = state.mode === 'room';
  const car = doors[state.index].car;
  titleEl.classList.toggle('is-in', inRoom);
  if (inRoom) titleEl.innerHTML = `World of ${car.name}`;
  actions.classList.toggle('is-in', inRoom);
  discover.querySelector('span').textContent = `Discover ${car.name}`;
  discover.href = `./car.html?id=${car.id}`;
  backBtn.classList.toggle('is-in', inRoom);
  dots.forEach((b, i) => b.classList.toggle('is-active', i === state.index));
  labels.forEach((l) => (l.style.opacity = inRoom ? 0 : 1));
  history.replaceState(null, '', inRoom ? `#${car.id}` : location.pathname);
}

async function focusHall(i) {
  state.index = i;
  state.mode = 'hall';
  setUI();
  await tween(HALL_POS, doors[i].center, 1400);
}
async function enterRoom(i) {
  if (state.busy) return;
  state.busy = true;
  if (state.mode === 'room' && state.index !== i) {
    titleEl.classList.remove('is-in');
    actions.classList.remove('is-in');
    await tween(doors[state.index].d.clone().multiplyScalar(R - 3).setY(1.8), doors[i].center, 1500);
  }
  state.index = i;
  state.mode = 'room';
  labels.forEach((l) => (l.style.opacity = 0));
  await tween(doors[i].roomCam, doors[i].roomTarget, 1900);
  setUI();
  state.busy = false;
}
async function leaveRoom() {
  if (state.busy) return;
  state.busy = true;
  state.mode = 'hall';
  titleEl.classList.remove('is-in');
  actions.classList.remove('is-in');
  backBtn.classList.remove('is-in');
  await focusHall(state.index);
  state.busy = false;
}
async function step(dir) {
  if (state.busy) return;
  const next = (state.index + dir + doors.length) % doors.length;
  if (state.mode === 'room') return enterRoom(next);
  state.busy = true;
  await focusHall(next);
  state.busy = false;
}

// ------------------------------------------------------------------ input
let dismissed = false;
const dismiss = () => { if (!dismissed) { dismissed = true; hints.classList.add('is-gone'); } };
hints.addEventListener('click', dismiss);

let wheelLock = 0;
addEventListener('wheel', (e) => {
  dismiss();
  if (document.body.classList.contains('menu-open')) return;
  const now = performance.now();
  if (now < wheelLock || Math.abs(e.deltaY) < 8) return;
  wheelLock = now + 1300;
  step(e.deltaY > 0 ? 1 : -1);
}, { passive: true });
addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') step(1);
  if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') step(-1);
  if (e.key === 'Enter' && state.mode === 'hall') enterRoom(state.index);
  if (e.key === 'Escape' && state.mode === 'room') leaveRoom();
});

const ray = new THREE.Raycaster();
const ndc = new THREE.Vector2();
let drag = null;
const canvas = renderer.domElement;
canvas.addEventListener('pointerdown', (e) => {
  dismiss();
  drag = { x: e.clientX, y: e.clientY, yaw: look.tyaw, pitch: look.tpitch, moved: 0 };
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', (e) => {
  if (!drag) {
    ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hovering = state.mode === 'hall' ? ray.intersectObjects(doors.map((d) => d.hit)).length : ray.intersectObject(doors[state.index].model, true).length;
    canvas.style.cursor = hovering ? 'pointer' : '';
    return;
  }
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  drag.moved = Math.max(drag.moved, Math.abs(dx) + Math.abs(dy));
  look.tyaw = THREE.MathUtils.clamp(drag.yaw - dx * 0.0025, -0.7, 0.7);
  look.tpitch = THREE.MathUtils.clamp(drag.pitch + dy * 0.0018, -0.3, 0.3);
});
canvas.addEventListener('pointerup', (e) => {
  const wasClick = drag && drag.moved < 6;
  drag = null;
  if (!wasClick) return;
  ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  if (state.mode === 'hall') {
    const hit = ray.intersectObjects(doors.map((d) => d.hit))[0];
    if (hit) enterRoom(hit.object.userData.index);
  } else if (ray.intersectObject(doors[state.index].model, true).length) {
    go(doors[state.index].car.id);
  }
});
let touchY = null;
addEventListener('touchstart', (e) => (touchY = e.touches[0].clientY), { passive: true });
addEventListener('touchend', (e) => {
  if (touchY == null) return;
  const dy = touchY - e.changedTouches[0].clientY;
  if (Math.abs(dy) > 50) step(dy > 0 ? 1 : -1);
  touchY = null;
});

labels.forEach((l) => l.addEventListener('click', () => { dismiss(); enterRoom(+l.dataset.i); }));
dots.forEach((b) => b.addEventListener('click', () => (state.mode === 'room' ? enterRoom(+b.dataset.i) : step(+b.dataset.i - state.index))));
backBtn.addEventListener('click', leaveRoom);
function go(id) {
  fade.classList.add('is-on');
  setTimeout(() => (location.href = `./car.html?id=${id}`), 850);
}
discover.addEventListener('click', (e) => { e.preventDefault(); go(doors[state.index].car.id); });

// ------------------------------------------------------------------ loop
const tmp = new THREE.Vector3(), fwd = new THREE.Vector3();
const clock = { t0: performance.now() / 1000, last: performance.now() / 1000, elapsedTime: 0, getDelta() { const n = performance.now() / 1000; const d = n - this.last; this.last = n; this.elapsedTime = n - this.t0; return d; }, getElapsedTime() { this.getDelta(); return this.elapsedTime; } };
function frame() {
  const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
  look.yaw += (look.tyaw - look.yaw) * 0.08;
  look.pitch += (look.tpitch - look.pitch) * 0.08;
  // gentle idle sway
  const sway = Math.sin(t * 0.25) * 0.012;
  camera.position.copy(camPos);
  fwd.subVectors(camTarget, camPos);
  fwd.applyAxisAngle(new THREE.Vector3(0, 1, 0), look.yaw + sway);
  const right = tmp.crossVectors(fwd, camera.up).normalize();
  fwd.applyAxisAngle(right, -look.pitch);
  camera.lookAt(camPos.clone().add(fwd));

  doors.forEach((d, i) => { d.turntable.rotation.y += dt * (state.mode === 'room' && state.index === i ? 0.14 : 0.05); });
  dust.rotation.y += dt * 0.01;
  dust.position.y = Math.sin(t * 0.2) * 0.1;

  // door labels follow their doorways on screen
  doors.forEach((d, i) => {
    tmp.copy(d.labelAnchor).project(camera);
    const el = labels[i];
    const visible = tmp.z < 1 && Math.abs(tmp.x) < 1.1;
    el.style.left = ((tmp.x + 1) / 2) * innerWidth + 'px';
    el.style.top = ((1 - tmp.y) / 2) * innerHeight + 'px';
    el.style.visibility = visible ? 'visible' : 'hidden';
    el.style.fontStyle = i === state.index && state.mode === 'hall' ? 'italic' : '';
  });
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.fov = innerWidth < innerHeight ? 68 : 52;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
dispatchEvent(new Event('resize'));

// boot
const startId = location.hash.slice(1);
const startIndex = CARS.findIndex((c) => c.id === startId);
setUI();
requestAnimationFrame(() => {
  renderer.compile(scene, camera);
  frame();
  ld.set(100);
});
ld.finished.then(() => {
  headerEl.classList.add('is-light');
  if (startIndex >= 0) { dismiss(); enterRoom(startIndex); }
});
