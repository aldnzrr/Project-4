// Procedural classic-car builder. Everything is generated from simple shapes,
// so the site needs no external 3D assets.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const EXTRUDE = (shape, depth, bt, bs, segs = 6) => {
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth, bevelEnabled: true, bevelThickness: bt, bevelSize: bs,
    bevelSegments: segs, curveSegments: 40,
  });
  geo.translate(0, 0, -depth / 2);
  geo.computeVertexNormals();
  return geo;
};

function materials(spec) {
  const m = {
    paint: new THREE.MeshPhysicalMaterial({
      color: spec.paint, metalness: 0.25, roughness: 0.3,
      clearcoat: 1, clearcoatRoughness: 0.05,
    }),
    accent: new THREE.MeshStandardMaterial({ color: spec.accent, roughness: 0.45, metalness: 0.2 }),
    chrome: new THREE.MeshStandardMaterial({ color: 0xf0efe9, metalness: 1, roughness: 0.1 }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0x1b2328, metalness: 0.5, roughness: 0.04, clearcoat: 1,
      transparent: true, opacity: 0.86, side: THREE.DoubleSide,
    }),
    glassBack: null,
    leather: new THREE.MeshStandardMaterial({ color: spec.leather, roughness: 0.6 }),
    tire: new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.88 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x0d0d0d, roughness: 0.6 }),
    lamp: new THREE.MeshPhysicalMaterial({ color: 0xfff6e0, emissive: 0xfff1cc, emissiveIntensity: 0.08, metalness: 0.4, roughness: 0.05, clearcoat: 1 }),
    tail: new THREE.MeshStandardMaterial({ color: 0x8a1010, emissive: 0x500000, roughness: 0.2 }),
    wood: new THREE.MeshStandardMaterial({ color: 0x6b3d1e, roughness: 0.4 }),
  };
  m.glassBack = m.glass;
  m.clear = new THREE.MeshPhysicalMaterial({ color: 0xe6eef0, transparent: true, opacity: 0.22, roughness: 0, side: THREE.DoubleSide, depthWrite: false });
  m.liner = new THREE.MeshStandardMaterial({ color: 0x0b0b0b, roughness: 0.9, side: THREE.DoubleSide });
  return m;
}

function cylinderBetween(a, b, radius, mat) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, 6), mat);
  m.position.copy(a).addScaledVector(dir, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return m;
}

function buildWheel(r, M, wire, side) {
  const w = new THREE.Group();
  const tireTube = r * 0.27;
  const tire = new THREE.Mesh(new THREE.TorusGeometry(r - tireTube, tireTube, 20, 48), M.tire);
  tire.scale.z = 1.35;
  w.add(tire);
  const rimR = r - tireTube * 1.7;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(rimR, 0.018, 8, 48), M.chrome);
  w.add(rim);
  const hubLen = 0.16;
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, hubLen, 20), M.chrome);
  hub.rotation.x = Math.PI / 2;
  hub.position.z = side * 0.03;
  w.add(hub);
  if (wire) {
    const n = 28;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const outer = new THREE.Vector3(Math.cos(a) * rimR, Math.sin(a) * rimR, 0);
      const off = (i % 2 ? 1 : -1) * 0.06;
      const inner = new THREE.Vector3(Math.cos(a + 0.5) * 0.05, Math.sin(a + 0.5) * 0.05, off);
      w.add(cylinderBetween(inner, outer, 0.0055, M.chrome));
    }
    // Three-eared knock-off spinner
    const spinner = new THREE.Group();
    for (let i = 0; i < 3; i++) {
      const ear = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.022, 0.025), M.chrome);
      ear.rotation.z = (i / 3) * Math.PI * 2;
      ear.position.set(Math.cos(ear.rotation.z) * 0.04, Math.sin(ear.rotation.z) * 0.04, 0);
      spinner.add(ear);
    }
    spinner.position.z = side * 0.08;
    w.add(spinner);
  } else {
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(rimR, rimR, 0.02, 40), M.chrome);
    disc.rotation.x = Math.PI / 2;
    w.add(disc);
  }
  // inner dark disc so the wheel never looks hollow
  const back = new THREE.Mesh(new THREE.CircleGeometry(rimR, 32), M.dark);
  back.position.z = -side * 0.05;
  back.rotation.y = side < 0 ? 0 : Math.PI;
  w.add(back);
  return w;
}

function shadowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(128, 128, 10, 128, 128, 128);
  grad.addColorStop(0, 'rgba(0,0,0,0.55)');
  grad.addColorStop(0.55, 'rgba(0,0,0,0.25)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

function seats(g, M, x, y, halfW) {
  for (const z of [-halfW * 0.24, halfW * 0.24]) {
    const sw = Math.min(0.46, halfW * 0.4);
    const cushion = new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.14, sw, 3, 0.05), M.leather);
    cushion.position.set(x, y, z);
    const back = new THREE.Mesh(new RoundedBoxGeometry(0.14, 0.5, sw, 3, 0.06), M.leather);
    back.position.set(x - 0.28, y + 0.27, z);
    back.rotation.z = 0.18;
    g.add(cushion, back);
  }
}

function steeringWheel(g, M, x, y, z) {
  const sw = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.016, 8, 32), M.wood);
  sw.position.set(x, y, z);
  sw.rotation.y = Math.PI / 2;
  sw.rotation.x = 0.55;
  g.add(sw);
}


// Closed cabin: painted shell with dark glass panels laid on its faces.
function cabin(g, M, { xf, xr, top, h, cw, front, rear, mat }) {
  const base = top - 0.06;
  const pts = [[xf, base], [xf - front, top + h], [xr + rear, top + h], [xr, base]];
  const c = new THREE.Shape();
  c.moveTo(...pts[0]);
  c.lineTo(...pts[1]);
  c.quadraticCurveTo((pts[1][0] + pts[2][0]) / 2, top + h + 0.05, ...pts[2]);
  c.lineTo(...pts[3]);
  c.lineTo(...pts[0]);
  const bt = 0.08;
  g.add(new THREE.Mesh(EXTRUDE(c, cw - 2 * bt, bt, 0.05, 5), mat));
  // windscreen + rear window as planes along the sloped faces
  const pane = (a, b, w, out) => {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const len = Math.hypot(dx, dy);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(len * 0.86, w), M.glass);
    const nx = dy / len * out, ny = -dx / len * out;
    m.position.set((a[0] + b[0]) / 2 + nx * 0.055, (a[1] + b[1]) / 2 + ny * 0.055, 0);
    m.rotation.order = 'ZXY';
    m.rotation.set(Math.PI / 2, 0, Math.atan2(dy, dx));
    g.add(m);
  };
  pane(pts[0], pts[1], cw - 0.32, 1);
  pane(pts[3], pts[2], cw - 0.36, -1);
  // side windows (inset outline of the profile)
  const ins = 0.08;
  const sw = new THREE.Shape();
  sw.moveTo(xf - ins * 2.2, base + ins * 1.4);
  sw.lineTo(xf - front + ins * 0.6, top + h - ins);
  sw.lineTo(xr + rear - ins * 0.3, top + h - ins);
  sw.lineTo(xr + ins * 2.4, base + ins * 1.4);
  sw.lineTo(xf - ins * 2.2, base + ins * 1.4);
  const geo = new THREE.ShapeGeometry(sw);
  for (const sz of [1, -1]) {
    const m = new THREE.Mesh(geo, M.glass);
    m.position.z = sz * (cw / 2 + 0.004);
    if (sz < 0) { m.scale.z = -1; m.material = M.glassBack; }
    g.add(m);
    // B-pillar
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.07, h - ins, 0.01), mat);
    pillar.position.set((xf - front + xr + rear) / 2 + 0.1, base + (h + 0.06) / 2 + 0.02, sz * (cw / 2 + 0.008));
    g.add(pillar);
  }
}

// ---------------------------------------------------------------- body styles

function pontoonBody(spec, M, g) {
  const L = spec.length;
  const roadster = spec.style === 'roadster';
  const W = roadster ? 1.6 : 1.7;
  const wr = 0.34;
  const fx = L / 2 - 0.82, rx = -L / 2 + 0.82;
  const yb = 0.24, belt = roadster ? 0.78 : 0.84, nose = 0.6;
  const ar = wr + 0.14;
  const hoodX = L / 2 - L * spec.hood;

  const s = new THREE.Shape();
  s.moveTo(-L / 2 + 0.22, yb + 0.03);
  s.lineTo(rx - ar, yb);
  s.lineTo(rx - ar, wr);
  s.absarc(rx, wr, ar, Math.PI, 0, true);
  s.lineTo(rx + ar, yb);
  s.lineTo(fx - ar, yb);
  s.lineTo(fx - ar, wr);
  s.absarc(fx, wr, ar, Math.PI, 0, true);
  s.lineTo(fx + ar, yb);
  s.lineTo(L / 2 - 0.2, yb + 0.03);
  s.quadraticCurveTo(L / 2 + 0.02, yb + 0.08, L / 2, nose - 0.06);
  s.quadraticCurveTo(L / 2 - 0.04, nose + 0.08, L / 2 - 0.42, nose + 0.12);
  s.bezierCurveTo(L / 2 - 1.0, nose + 0.2, hoodX + 0.4, belt - 0.02, hoodX, belt);
  s.lineTo(-L / 2 + 1.0, belt);
  s.bezierCurveTo(-L / 2 + 0.45, belt, -L / 2 + 0.02, belt - 0.08, -L / 2, belt - 0.26);
  s.quadraticCurveTo(-L / 2 - 0.02, yb + 0.1, -L / 2 + 0.22, yb + 0.03);

  const bt = 0.2, bs = 0.1;
  const body = new THREE.Mesh(EXTRUDE(s, W - 2 * bt, bt, bs, 8), M.paint);
  g.add(body);
  const top = belt + bs;

  // cabin
  if (spec.roof) {
    const cw = W - 0.36;
    cabin(g, M, { xf: hoodX + 0.05, xr: hoodX - 2.05, top, h: 0.46, cw, front: 0.55, rear: 0.85, mat: M.paint });
    seats(g, M, hoodX - 0.85, top - 0.05, cw);
  } else {
    // open cockpit: leather tub + windscreen + seats
    const tub = new THREE.Shape();
    const x0 = hoodX - 0.05, x1 = hoodX - 1.25, hw = W / 2 - 0.22;
    tub.moveTo(x0, -hw);
    tub.lineTo(x0, hw);
    tub.quadraticCurveTo(x1, hw + 0.02, x1 - 0.12, 0);
    tub.quadraticCurveTo(x1, -hw - 0.02, x0, -hw);
    const tubMesh = new THREE.Mesh(new THREE.ShapeGeometry(tub, 24), M.dark);
    tubMesh.rotation.x = -Math.PI / 2;
    tubMesh.position.y = top + 0.004;
    g.add(tubMesh);
    seats(g, M, hoodX - 0.85, top - 0.3, W - 0.4);
    steeringWheel(g, M, hoodX - 0.42, top + 0.16, -0.36);
    const frame = new THREE.Mesh(new THREE.TorusGeometry(1, 0.012, 6, 40, Math.PI), M.chrome);
    frame.scale.set(1, 0.24, (W - 0.5) / 2);
    frame.rotation.y = Math.PI / 2;
    frame.position.set(hoodX, top, 0);
    frame.rotation.z = -0.35;
    const screen = new THREE.Mesh(new THREE.CircleGeometry(1, 40, 0, Math.PI), M.clear);
    screen.scale.set((W - 0.5) / 2, 0.24, 1);
    screen.rotation.y = Math.PI / 2;
    screen.position.set(hoodX, top, 0);
    screen.rotation.z = -0.35;
    g.add(frame, screen);
    // rally stripe-ish accent strap over bonnet
    for (const z of [-0.32, 0.32]) {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.02, 0.05), M.leather);
      strap.position.set(hoodX + 0.9, top + 0.01, z);
      g.add(strap);
    }
  }

  // oval grille
  const grille = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.025, 10, 48), M.chrome);
  ring.scale.set(1, 0.55, 1);
  const mouth = new THREE.Mesh(new THREE.CircleGeometry(0.26, 40), M.dark);
  mouth.scale.set(1, 0.55, 1);
  grille.add(ring, mouth);
  for (let i = -3; i <= 3; i++) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.46 * Math.sqrt(1 - (i / 4) ** 2), 0.008, 0.01), M.chrome);
    bar.position.set(0, i * 0.033, 0.01);
    grille.add(bar);
  }
  grille.rotation.y = Math.PI / 2;
  grille.position.set(L / 2 + 0.035, nose - 0.12, 0);
  g.add(grille);

  // headlamps
  for (const z of [-(W / 2 - 0.26), W / 2 - 0.26]) {
    const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.018, 8, 32), M.chrome);
    bezel.rotation.y = Math.PI / 2;
    bezel.position.set(L / 2 - 0.1, nose + 0.02, z);
    const lens = new THREE.Mesh(new THREE.SphereGeometry(0.1, 24, 16, 0, Math.PI), M.lamp);
    lens.rotation.y = Math.PI / 2;
    lens.scale.z = 0.4;
    lens.position.copy(bezel.position);
    g.add(bezel, lens);
    // tail lamps
    const tl = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 20), M.tail);
    tl.rotation.z = Math.PI / 2;
    tl.position.set(-L / 2 - 0.0, belt - 0.22, z * 0.95);
    g.add(tl);
  }

  // bumpers
  const bump = (sx) => {
    const pts = [
      [L / 2 - 0.45, -W / 2 - 0.02], [L / 2 - 0.02, -W / 2 + 0.18], [L / 2 + 0.07, 0],
      [L / 2 - 0.02, W / 2 - 0.18], [L / 2 - 0.45, W / 2 + 0.02],
    ].map(([x, z]) => new THREE.Vector3(x * sx, yb + 0.16, z));
    return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.035, 10), M.chrome);
  };
  g.add(bump(1), bump(-1));

  // side chrome spear
  const spear = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, L * 0.36, 6), M.chrome);
  spear.rotation.z = Math.PI / 2;
  for (const z of [-(W / 2 + 0.005), W / 2 + 0.005]) {
    const sp = spear.clone();
    sp.position.set(-0.1, 0.56, z * 1.0);
    g.add(sp);
  }

  // dark arch liners so the wheel wells read as openings
  for (const x of [fx, rx]) {
    const liner = new THREE.Mesh(new THREE.CylinderGeometry(ar - 0.08, ar - 0.08, W - 0.1, 32, 1, true, Math.PI / 2, Math.PI), M.dark);
    liner.material = M.liner;
    liner.rotation.x = Math.PI / 2;
    liner.position.set(x, wr, 0);
    g.add(liner);
  }
  // wheels
  for (const [x, z] of [[fx, 1], [fx, -1], [rx, 1], [rx, -1]]) {
    const w = buildWheel(wr, M, true, z);
    w.position.set(x, wr, z * (W / 2 - 0.2));
    g.add(w);
  }
  return { length: L, width: W, height: spec.roof ? top + 0.5 : top + 0.3 };
}

function tourerBody(spec, M, g) {
  const L = spec.length;
  const W = 1.24;
  const wr = 0.4;
  const fx = L / 2 - 0.95, rx = -L / 2 + 0.95;
  const zF = W / 2 + 0.16;
  const hoodX = L / 2 - L * spec.hood;
  const belt = 1.04;

  // main body
  const s = new THREE.Shape();
  s.moveTo(-L / 2 + 0.45, 0.44);
  s.lineTo(L / 2 - 0.5, 0.44);
  s.lineTo(L / 2 - 0.42, belt - 0.06);
  s.quadraticCurveTo(L / 2 - 0.44, belt + 0.02, L / 2 - 0.62, belt + 0.02);
  s.lineTo(hoodX, belt + 0.03);
  s.lineTo(-L / 2 + 1.25, belt + 0.03);
  s.bezierCurveTo(-L / 2 + 0.55, belt + 0.02, -L / 2 + 0.12, belt - 0.22, -L / 2 + 0.18, 0.52);
  s.lineTo(-L / 2 + 0.45, 0.44);
  const bt = 0.12, bs = 0.06;
  g.add(new THREE.Mesh(EXTRUDE(s, W - 2 * bt, bt, bs, 6), M.paint));
  const top = belt + 0.03 + bs;

  // cabin: tall, upright, two-tone
  {
    const cw = W - 0.12;
    cabin(g, M, { xf: hoodX, xr: -L / 2 + 1.2, top, h: 0.5, cw, front: 0.16, rear: 0.55, mat: M.accent });
    seats(g, M, hoodX - 0.75, top - 0.06, cw);
    const div = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.5, 0.025), M.chrome);
    div.position.set(hoodX - 0.02, top + 0.22, 0);
    div.rotation.z = Math.atan2(0.16, 0.56);
    g.add(div);
  }

  // flowing fenders
  const front = new THREE.Shape();
  front.moveTo(fx + 0.62, wr + 0.02);
  front.quadraticCurveTo(fx + 0.5, wr + 0.5, fx + 0.02, wr + 0.5);
  front.bezierCurveTo(fx - 0.5, wr + 0.5, fx - 0.75, 0.6, fx - 1.0, 0.46);
  front.lineTo(fx - 1.0, 0.4);
  front.lineTo(fx - wr - 0.08, 0.4);
  front.lineTo(fx - wr - 0.08, wr);
  front.absarc(fx, wr, wr + 0.08, Math.PI, 0, true);
  front.lineTo(fx + 0.62, wr + 0.02);
  const rear = new THREE.Shape();
  rear.moveTo(rx + 0.8, 0.46);
  rear.bezierCurveTo(rx + 0.45, 0.6, rx + 0.3, wr + 0.48, rx - 0.05, wr + 0.48);
  rear.quadraticCurveTo(rx - 0.62, wr + 0.42, rx - 0.68, wr - 0.02);
  rear.lineTo(rx - wr - 0.08, wr - 0.02);
  rear.absarc(rx, wr, wr + 0.08, Math.PI, 0, true);
  rear.lineTo(rx + wr + 0.08, 0.4);
  rear.lineTo(rx + 0.8, 0.4);
  rear.lineTo(rx + 0.8, 0.46);
  for (const sz of [1, -1]) {
    const f = new THREE.Mesh(EXTRUDE(front, 0.22, 0.07, 0.05, 6), M.paint);
    f.position.z = sz * zF;
    const r = new THREE.Mesh(EXTRUDE(rear, 0.22, 0.07, 0.05, 6), M.paint);
    r.position.z = sz * zF;
    const board = new THREE.Mesh(new THREE.BoxGeometry(fx - 1.0 - (rx + 0.8) + 0.1, 0.04, 0.3), M.dark);
    board.position.set((fx - 1.0 + rx + 0.8) / 2, 0.42, sz * zF);
    g.add(f, r, board);
  }

  // waterfall grille
  const gr = new THREE.Group();
  const gh = belt - 0.46, gw = 0.66;
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.05, gh, gw), M.chrome);
  gr.add(frame);
  const inner = new THREE.Mesh(new THREE.BoxGeometry(0.052, gh - 0.06, gw - 0.06), M.dark);
  gr.add(inner);
  for (let i = 0; i < 15; i++) {
    const vane = new THREE.Mesh(new THREE.BoxGeometry(0.06, gh - 0.06, 0.012), M.chrome);
    vane.position.z = -gw / 2 + 0.05 + i * ((gw - 0.1) / 14);
    gr.add(vane);
  }
  gr.position.set(L / 2 - 0.44, 0.44 + gh / 2 + 0.03, 0);
  gr.rotation.z = 0.12;
  g.add(gr);

  // free-standing headlamps
  for (const z of [-0.52, 0.52]) {
    const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.15, 24, 16), M.chrome);
    bowl.scale.x = 0.75;
    bowl.position.set(L / 2 - 0.3, 0.98, z);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.135, 28), M.lamp);
    lens.rotation.y = Math.PI / 2;
    lens.position.set(L / 2 - 0.18, 0.98, z);
    const stalk = cylinderBetween(new THREE.Vector3(L / 2 - 0.34, 0.8, z * 0.9), new THREE.Vector3(L / 2 - 0.32, 0.9, z), 0.02, M.chrome);
    g.add(bowl, lens, stalk);
    const tl = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), M.tail);
    tl.position.set(rx - 0.55, wr + 0.32, z * 1.65);
    g.add(tl);
  }

  // bumpers
  for (const sx of [1, -1]) {
    const pts = [[-0.88, 0.0], [-0.5, 0.06], [0, 0.07], [0.5, 0.06], [0.88, 0]]
      .map(([z, dx]) => new THREE.Vector3(sx * (L / 2 + 0.02 + dx), 0.42, z));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.04, 10), M.chrome));
  }

  // spare wheel on the tail
  const spare = buildWheel(wr * 0.95, M, true, 1);
  spare.rotation.y = Math.PI / 2;
  spare.rotation.x = 0;
  spare.position.set(-L / 2 + 0.05, 0.78, 0);
  spare.rotation.z = -0.35;
  g.add(spare);

  for (const [x, z] of [[fx, 1], [fx, -1], [rx, 1], [rx, -1]]) {
    const w = buildWheel(wr, M, true, z);
    w.position.set(x, wr, z * zF);
    g.add(w);
  }
  return { length: L + 0.2, width: W + 0.6, height: top + 0.55 };
}

/**
 * Build a car from a body spec (see data.js). Returns a THREE.Group sitting on
 * y = 0, centred on the origin, facing +x.
 */
export function buildCar(spec) {
  const M = materials(spec);
  const g = new THREE.Group();
  const dims = spec.style === 'tourer' ? tourerBody(spec, M, g) : pontoonBody(spec, M, g);
  g.traverse((o) => {
    if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; }
  });
  const sh = new THREE.Mesh(
    new THREE.PlaneGeometry(dims.length + 1.4, dims.width + 1.2),
    new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false }),
  );
  sh.rotation.x = -Math.PI / 2;
  sh.position.y = 0.005;
  sh.renderOrder = -1;
  g.add(sh);
  g.userData.dims = dims;
  return g;
}
