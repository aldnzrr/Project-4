// Car story page: a pinned 3D scene driven by scroll, followed by gallery,
// edition details and links to the other cars.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import './style.css';
import { CARS, carById } from './data.js';
import { buildCar } from './car-model.js';
import { painting, plaster } from './art.js';
import { header, loader, footer, reveals, splitLetters } from './ui.js';

const ARROW = '<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M1 7h12M8 2l5 5-5 5"/></svg>';
const DOWN = '<svg viewBox="0 0 14 18" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M7 1v15M2 11l5 5 5-5"/></svg>';

const car = carById(new URLSearchParams(location.search).get('id'));
document.title = `${car.name} — Valcour Automobiles`;
const ld = loader(car.origin[0].replace(/<[^>]+>/g, ''));
const { el: headerEl } = header({ light: true });
document.fonts.ready.then(() => ld.set(30));

// ------------------------------------------------------------------ DOM
const main = document.createElement('main');
main.innerHTML = `
<section class="journey" aria-label="${car.name}">
  <div class="journey__sticky">
    <div class="journey__shade"></div>
    <div class="story-title"><h1>${car.name}</h1><p>${car.year} · ${car.type} · Scroll to discover</p></div>
    <div class="quotes">${car.origin.map((q) => `<p class="quote">${q}</p>`).join('')}</div>
    ${car.details.map((d, i) => `
      <div class="hotspot" data-d="${i}"></div><div class="hotline" data-d="${i}"></div>
      <div class="detail" data-d="${i}"><span class="num">0${i + 1} / 0${car.details.length}</span><h2>${d.title}</h2><p>${d.text}</p></div>`).join('')}
    <ul class="chapters" aria-label="Jump to chapter">
      ${['Origin', 'Details', 'Gallery', 'Edition'].map((c) => `<li><button data-ch="${c.toLowerCase()}">${c}${ARROW}</button></li>`).join('')}
    </ul>
    <p class="story-copy">© ${new Date().getFullYear()} Valcour Automobiles</p>
    <div class="story-hints">
      <div class="hints__grid">
        <span class="hints__key">Scroll</span><span class="hints__txt">To experience the world</span>
        <span class="hints__key">Click</span><span class="hints__txt">A chapter bottom-left<br/>to jump ahead</span>
        <span class="begin">Scroll or click<br/>anywhere to begin${DOWN}</span>
      </div>
    </div>
  </div>
</section>

<section class="section painting-sec">
  <figure data-reveal><img alt="Painting of the ${car.scene.painting} roads ${car.name} was made for" /></figure>
  <div>
    <h2 class="split-h">Alongside the car, a series of paintings records the roads ${car.name} was made for.</h2>
    <div class="links-col">
      <a class="link-arrow" href="./heritage.html">${ARROW}<span>Explore our heritage</span></a>
      <a class="link-arrow" href="./atelier.html">${ARROW}<span>Visit the atelier</span></a>
    </div>
  </div>
</section>

<section class="gallery" id="gallery">
  <div class="gallery__head"><h2>Gallery</h2><p>Drag to explore · ${car.gallery.length} views</p></div>
  <div class="gallery__track">${car.gallery.map((g) => `<figure><img alt="${car.name}, ${g} view" /><figcaption>${g.replace('-', ' ')}</figcaption></figure>`).join('')}</div>
</section>

<section class="section about" id="edition">
  <h2 class="split-h" style="max-width:none;font-size:clamp(56px,7.5vw,112px);line-height:.95;letter-spacing:-.03em;margin-bottom:70px">About ${car.name}</h2>
  <div class="about__grid">
    <div class="about__text" data-reveal>
      ${car.about.map((p) => `<p>${p}</p>`).join('')}
      <p class="closing">${car.closing}</p>
    </div>
    <div data-reveal>
      <dl class="specs">${car.specs.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
      <button class="btn-dark open-modal"><span>Request a viewing</span>${ARROW}</button>
    </div>
  </div>
</section>

<section class="next-worlds">
  ${CARS.filter((c) => c.id !== car.id).map((c) => `<a class="next-card" data-reveal href="./car.html?id=${c.id}" data-id="${c.id}"><img alt="${c.name}" /><small>${c.year} · ${c.type}</small><span>${c.name}</span></a>`).join('')}
</section>`;
document.body.appendChild(main);
footer();

const modal = document.createElement('div');
modal.className = 'modal';
modal.innerHTML = `
  <form class="modal__box">
    <h3>Request a viewing</h3>
    <p>${car.name} can be seen by appointment in our Lyon atelier.</p>
    <label>Name<input required name="name" autocomplete="name" /></label>
    <label>Email<input required type="email" name="email" autocomplete="email" /></label>
    <label>Message<textarea rows="2" name="msg">I would like to see ${car.name}.</textarea></label>
    <div class="modal__actions"><button type="button" class="modal__close">Cancel</button><button class="btn-dark" type="submit"><span>Send request</span>${ARROW}</button></div>
  </form>`;
document.body.appendChild(modal);
const form = modal.querySelector('form');
document.querySelector('.open-modal').addEventListener('click', () => modal.classList.add('is-open'));
modal.querySelector('.modal__close').addEventListener('click', () => modal.classList.remove('is-open'));
modal.addEventListener('click', (e) => e.target === modal && modal.classList.remove('is-open'));
form.addEventListener('submit', (e) => {
  e.preventDefault();
  form.innerHTML = `<h3>Thank you.</h3><p>Our atelier will write to you within two days to arrange your visit to ${car.name}.</p><button type="button" class="btn-dark"><span>Close</span>${ARROW}</button>`;
  form.querySelector('button').addEventListener('click', () => modal.classList.remove('is-open'));
});

document.querySelectorAll('.split-h').forEach((h) => { splitLetters(h); h.setAttribute('data-reveal-letters', ''); });
const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add('is-in')), { threshold: 0.3 });
document.querySelectorAll('.split-h').forEach((h) => io.observe(h));
reveals();

// ------------------------------------------------------------------ 3D scene
const sticky = document.querySelector('.journey__sticky');
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: false });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
sticky.prepend(renderer.domElement);

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.7;
const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 400);

const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { top: { value: new THREE.Color() }, bottom: { value: new THREE.Color() } },
  vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
  fragmentShader: 'uniform vec3 top; uniform vec3 bottom; varying vec3 vP; void main(){ float h = clamp(vP.y*2.2+0.05,0.,1.); gl_FragColor = vec4(mix(bottom, top, pow(h,0.8)),1.);' + String.fromCharCode(10) + '#include <tonemapping_fragment>' + String.fromCharCode(10) + '#include <colorspace_fragment>' + String.fromCharCode(10) + '}',
});
const sky = new THREE.Mesh(new THREE.SphereGeometry(150, 32, 16), skyMat);
scene.add(sky);
const groundTex = new THREE.CanvasTexture(plaster('#ffffff', 512, true));
groundTex.wrapS = groundTex.wrapT = THREE.RepeatWrapping;
groundTex.repeat.set(30, 30);
groundTex.colorSpace = THREE.SRGBColorSpace;
const ground = new THREE.Mesh(new THREE.CircleGeometry(140, 64), new THREE.MeshStandardMaterial({ map: groundTex, roughness: 0.95 }));
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);
scene.fog = new THREE.Fog('#ffffff', 9, 42);

scene.add(new THREE.HemisphereLight('#ffffff', '#b8a48f', 0.9));
const sun = new THREE.DirectionalLight('#ffffff', 2.4);
sun.position.set(6, 9, 5);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 30 });
sun.shadow.bias = -0.0004;
sun.shadow.radius = 6;
scene.add(sun);

function setLook(c) {
  skyMat.uniforms.top.value.set(c.scene.sky[0]);
  skyMat.uniforms.bottom.value.set(c.scene.fog);
  scene.fog.color.set(c.scene.fog);
  ground.material.color.set(c.scene.ground);
  sun.color.set(c.scene.light);
}

let model = buildCar(car.body);
scene.add(model);
setLook(car);
ld.set(65);

// ------------------------------------------------------------------ camera path
const V = (a) => new THREE.Vector3(...a);
const K = [
  { p: 0.0, pos: [6.3, 0.9, 5.3], at: [0, 1.55, 0] },
  { p: 0.08, pos: [6.6, 1.2, 5.2], at: [0, 1.2, 0] },
  { p: 0.2, pos: [0.6, 1.1, 7.8], at: [0, 0.9, 0] },
  { p: 0.31, pos: [-5.8, 1.5, 5.0], at: [0, 0.8, 0] },
  { p: 0.42, pos: [-6.5, 3.6, -3.2], at: [0, 0.6, 0] },
];
car.details.forEach((d, i) => {
  const c = 0.53 + i * 0.145;
  K.push({ p: c - 0.035, pos: d.cam, at: d.at }, { p: c + 0.035, pos: d.cam, at: d.at });
});
K.push({ p: 1.0, pos: [7.5, 2.4, -5.8], at: [0, 0.7, 0] });
const keys = K.map((k) => ({ p: k.p, pos: V(k.pos), at: V(k.at) }));
const smooth = (t) => t * t * (3 - 2 * t);
function pose(p, outPos, outAt) {
  let i = 0;
  while (i < keys.length - 2 && p > keys[i + 1].p) i++;
  const a = keys[i], b = keys[i + 1];
  const t = smooth(THREE.MathUtils.clamp((p - a.p) / (b.p - a.p), 0, 1));
  outPos.lerpVectors(a.pos, b.pos, t);
  outAt.lerpVectors(a.at, b.at, t);
}

// ------------------------------------------------------------------ scroll state
const journey = document.querySelector('.journey');
const titleEl = document.querySelector('.story-title');
const quotes = [...document.querySelectorAll('.quote')];
const spots = [...document.querySelectorAll('.hotspot')];
const lines = [...document.querySelectorAll('.hotline')];
const panels = [...document.querySelectorAll('.detail')];
const chapterBtns = [...document.querySelectorAll('.chapters button')];
const hints = document.querySelector('.story-hints');
let target = 0, prog = 0;

const journeyProgress = () => {
  const r = journey.getBoundingClientRect();
  return THREE.MathUtils.clamp(-r.top / (r.height - innerHeight), 0, 1);
};
const dismiss = () => hints.classList.add('is-gone');
hints.addEventListener('click', () => { dismiss(); scrollToP(0.14); });
addEventListener('scroll', () => { if (scrollY > 10) dismiss(); }, { passive: true });

function scrollToP(p) {
  const top = journey.offsetTop + p * (journey.offsetHeight - innerHeight);
  scrollTo({ top, behavior: 'smooth' });
}
chapterBtns.forEach((b) => b.addEventListener('click', () => {
  dismiss();
  const ch = b.dataset.ch;
  if (ch === 'origin') scrollToP(0.15);
  else if (ch === 'details') scrollToP(0.53);
  else document.getElementById(ch === 'gallery' ? 'gallery' : 'edition').scrollIntoView({ behavior: 'smooth' });
}));

// drag-to-scroll gallery
const track = document.querySelector('.gallery__track');
{
  let sx = null, sl = 0;
  track.addEventListener('pointerdown', (e) => { sx = e.clientX; sl = track.scrollLeft; track.style.scrollSnapType = 'none'; });
  addEventListener('pointermove', (e) => { if (sx != null) track.scrollLeft = sl - (e.clientX - sx); });
  addEventListener('pointerup', () => { sx = null; track.style.scrollSnapType = ''; });
}

// ------------------------------------------------------------------ render loop
const camPos = new THREE.Vector3(), camAt = new THREE.Vector3(), tmp = new THREE.Vector3();
let mouseX = 0, mouseY = 0;
addEventListener('pointermove', (e) => { mouseX = e.clientX / innerWidth - 0.5; mouseY = e.clientY / innerHeight - 0.5; });

function resize() {
  const w = sticky.clientWidth, h = sticky.clientHeight;
  renderer.setSize(w, h);
  camera.aspect = w / h;
  camera.fov = w < h ? 58 : 40;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();

const clock = { t0: performance.now() / 1000, last: performance.now() / 1000, elapsedTime: 0, getDelta() { const n = performance.now() / 1000; const d = n - this.last; this.last = n; this.elapsedTime = n - this.t0; return d; }, getElapsedTime() { this.getDelta(); return this.elapsedTime; } };
let visible = true;
new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(sticky);

function frame() {
  requestAnimationFrame(frame);
  target = journeyProgress();
  prog += (target - prog) * 0.075;
  const p = prog, t = clock.getElapsedTime();

  // title: scales up and fades as we leave the hero, like a door opening
  const tp = THREE.MathUtils.clamp(p / 0.1, 0, 1);
  titleEl.style.opacity = String(1 - tp);
  titleEl.style.transform = `scale(${1 + tp * 1.4}) translateY(${-tp * 10}vh)`;

  quotes.forEach((q, i) => {
    const a = 0.12 + i * 0.105;
    q.classList.toggle('is-in', p > a && p < a + 0.095);
  });

  const W = innerWidth;
  car.details.forEach((d, i) => {
    const c = 0.53 + i * 0.145;
    const on = Math.abs(p - c) < 0.045;
    panels[i].classList.toggle('is-in', on);
    spots[i].classList.toggle('is-in', on);
    lines[i].classList.toggle('is-in', on && W > 860);
    if (on) {
      tmp.set(...d.at).project(camera);
      const sx = ((tmp.x + 1) / 2) * sticky.clientWidth, sy = ((1 - tmp.y) / 2) * sticky.clientHeight;
      spots[i].style.transform = `translate(${sx}px, ${sy}px)`;
      const pr = panels[i].getBoundingClientRect();
      const ex = pr.left - 24, ey = pr.top + 22;
      const dx = ex - sx - 17, dy = ey - sy;
      const len = Math.max(0, Math.hypot(dx, dy));
      lines[i].style.width = len + 'px';
      lines[i].style.transform = `translate(${sx + 17 * Math.cos(Math.atan2(dy, dx))}px, ${sy + 17 * Math.sin(Math.atan2(dy, dx))}px) rotate(${Math.atan2(dy, dx)}rad)`;
    }
  });

  const inJourney = journey.getBoundingClientRect().bottom > 80;
  headerEl.classList.toggle('is-light', inJourney);
  const galleryTop = document.getElementById('gallery').getBoundingClientRect().top;
  const editionTop = document.getElementById('edition').getBoundingClientRect().top;
  const active = editionTop < innerHeight * 0.5 ? 'edition' : galleryTop < innerHeight * 0.5 ? 'gallery' : p > 0.47 ? 'details' : p > 0.1 ? 'origin' : '';
  chapterBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.ch === active));

  if (!visible) return;
  pose(p, camPos, camAt);
  camPos.x += Math.sin(t * 0.3) * 0.06 + mouseX * 0.35;
  camPos.y += Math.cos(t * 0.25) * 0.04 - mouseY * 0.2;
  camera.position.copy(camPos);
  camera.lookAt(camAt);
  renderer.render(scene, camera);
}

// ------------------------------------------------------------------ offline renders for gallery + cards
const SHOTS = {
  'three-quarter': [[6.9, 1.6, 5.9], [0, 0.7, 0]],
  side: [[0.2, 1.2, 9.8], [0, 0.75, 0]],
  rear: [[-7.3, 1.9, -5.1], [0, 0.75, 0]],
  top: [[1.6, 10.8, 3.2], [0, 0.2, 0]],
  front: [[9.6, 1.2, 1.1], [0, 0.85, 0]],
};
function snapshot(w, h, pos, at) {
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = 38;
  camera.updateProjectionMatrix();
  camera.position.set(...pos);
  camera.lookAt(...at);
  renderer.render(scene, camera);
  return renderer.domElement.toDataURL('image/jpeg', 0.86);
}
function renderStills() {
  const imgs = track.querySelectorAll('img');
  car.gallery.forEach((g, i) => { imgs[i].src = snapshot(800, 1000, ...SHOTS[g]); });
  // the other cars, for the "next" cards
  scene.remove(model);
  document.querySelectorAll('.next-card').forEach((card) => {
    const other = CARS.find((c) => c.id === card.dataset.id);
    const m = buildCar(other.body);
    scene.add(m);
    setLook(other);
    card.querySelector('img').src = snapshot(1100, 756, [5.6, 1.2, 4.6], [0, 0.95, 0]);
    scene.remove(m);
  });
  scene.add(model);
  setLook(car);
  resize();
}

const art = document.querySelector('.painting-sec img');
art.src = painting(car.scene.painting, 862, 1120).toDataURL('image/jpeg', 0.85);

requestAnimationFrame(() => {
  renderStills();
  ld.set(100);
  frame();
});
