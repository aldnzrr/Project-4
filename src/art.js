// Procedural "paintings" and textures drawn on canvas.
let seed = 7;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

function grain(g, w, h, amt = 18) {
  const img = g.getImageData(0, 0, w, h);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (rand() - 0.5) * amt;
    d[i] += n; d[i + 1] += n; d[i + 2] += n;
  }
  g.putImageData(img, 0, 0);
}

function ridge(g, w, h, base, amp, freq, color, s0) {
  g.beginPath();
  g.moveTo(0, h);
  for (let x = 0; x <= w; x += 4) {
    const t = x / w;
    const y = base
      - Math.sin(t * freq + s0) * amp
      - Math.sin(t * freq * 2.3 + s0 * 1.7) * amp * 0.4
      - Math.abs(Math.sin(t * freq * 0.6 + s0)) * amp * 0.6;
    g.lineTo(x, y);
  }
  g.lineTo(w, h);
  g.closePath();
  g.fillStyle = color;
  g.fill();
}

/** Returns a canvas with a soft landscape painting. */
export function painting(kind, w = 1200, h = 800) {
  seed = kind.length * 977 + 13;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  const sky = g.createLinearGradient(0, 0, 0, h);
  if (kind === 'desert') {
    sky.addColorStop(0, '#e9ddd0'); sky.addColorStop(0.45, '#efd2ae'); sky.addColorStop(1, '#d58a4f');
    g.fillStyle = sky; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,240,215,0.85)';
    g.beginPath(); g.arc(w * 0.72, h * 0.3, h * 0.07, 0, Math.PI * 2); g.fill();
    ridge(g, w, h, h * 0.5, h * 0.04, 3, 'rgba(176,120,90,0.55)', 1);
    ridge(g, w, h, h * 0.6, h * 0.05, 2.2, '#d08a55', 2);
    ridge(g, w, h, h * 0.72, h * 0.06, 1.6, '#c27843', 4);
    ridge(g, w, h, h * 0.86, h * 0.05, 1.2, '#b86b39', 5);
  } else if (kind === 'coast') {
    sky.addColorStop(0, '#dfe8ec'); sky.addColorStop(0.5, '#eef0ea'); sky.addColorStop(1, '#f3eadb');
    g.fillStyle = sky; g.fillRect(0, 0, w, h);
    const sea = g.createLinearGradient(0, h * 0.55, 0, h);
    sea.addColorStop(0, '#7fa5b5'); sea.addColorStop(1, '#3f6f84');
    g.fillStyle = sea; g.fillRect(0, h * 0.55, w, h * 0.45);
    for (let i = 0; i < 70; i++) {
      g.fillStyle = `rgba(255,255,255,${0.1 + rand() * 0.2})`;
      g.fillRect(rand() * w, h * 0.57 + rand() * h * 0.4, 20 + rand() * 80, 1.5);
    }
    // cliffs on the left
    g.beginPath(); g.moveTo(0, h * 0.25);
    g.bezierCurveTo(w * 0.2, h * 0.28, w * 0.28, h * 0.45, w * 0.36, h * 0.62);
    g.lineTo(w * 0.36, h); g.lineTo(0, h); g.closePath();
    g.fillStyle = '#d9cbb1'; g.fill();
    g.beginPath(); g.moveTo(0, h * 0.4);
    g.bezierCurveTo(w * 0.15, h * 0.45, w * 0.22, h * 0.6, w * 0.3, h * 0.75);
    g.lineTo(w * 0.3, h); g.lineTo(0, h); g.closePath();
    g.fillStyle = '#c4b393'; g.fill();
    // cypress trees
    for (let i = 0; i < 4; i++) {
      const x = w * (0.04 + i * 0.05), y = h * (0.27 + i * 0.02);
      g.fillStyle = '#4c5a3d';
      g.beginPath(); g.ellipse(x, y, 10, 48, 0, 0, Math.PI * 2); g.fill();
    }
    // sail
    g.fillStyle = '#f7f4ee';
    g.beginPath(); g.moveTo(w * 0.7, h * 0.52); g.lineTo(w * 0.72, h * 0.42); g.lineTo(w * 0.73, h * 0.52); g.fill();
  } else {
    sky.addColorStop(0, '#dfe5e2'); sky.addColorStop(1, '#f1efe7');
    g.fillStyle = sky; g.fillRect(0, 0, w, h);
    ridge(g, w, h, h * 0.42, h * 0.16, 5, '#c9d1d0', 1);
    // snow caps
    g.save(); g.globalCompositeOperation = 'source-atop';
    g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillRect(0, 0, w, h * 0.3);
    g.restore();
    ridge(g, w, h, h * 0.55, h * 0.12, 3.4, '#8fa197', 2.4);
    ridge(g, w, h, h * 0.68, h * 0.08, 2.6, '#5f7666', 3.1);
    ridge(g, w, h, h * 0.82, h * 0.05, 1.7, '#3f5545', 0.6);
    // winding road
    g.strokeStyle = 'rgba(235,228,214,0.8)'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(w * 0.15, h);
    g.bezierCurveTo(w * 0.6, h * 0.95, w * 0.2, h * 0.85, w * 0.55, h * 0.8);
    g.bezierCurveTo(w * 0.75, h * 0.77, w * 0.6, h * 0.72, w * 0.7, h * 0.69);
    g.stroke();
  }
  grain(g, w, h, 14);
  return c;
}

/** Dappled foliage light pattern, used as a projected spot light map. */
export function foliage(size = 512) {
  seed = 99;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  g.fillStyle = '#fff';
  g.fillRect(0, 0, size, size);
  g.filter = 'blur(6px)';
  g.fillStyle = '#000';
  for (let i = 0; i < 70; i++) {
    const x = rand() * size, y = rand() * size;
    g.save();
    g.translate(x, y);
    g.rotate(rand() * Math.PI);
    g.beginPath();
    g.ellipse(0, 0, 10 + rand() * 40, 4 + rand() * 12, 0, 0, Math.PI * 2);
    g.globalAlpha = 0.5 + rand() * 0.5;
    g.fill();
    g.restore();
  }
  // window mullions
  g.globalAlpha = 0.8;
  g.fillRect(size * 0.49, 0, size * 0.02, size);
  g.fillRect(0, size * 0.49, size, size * 0.02);
  // soft circular falloff
  g.filter = 'none';
  g.globalAlpha = 1;
  const r = g.createRadialGradient(size / 2, size / 2, size * 0.3, size / 2, size / 2, size * 0.5);
  r.addColorStop(0, 'rgba(0,0,0,0)');
  r.addColorStop(1, 'rgba(0,0,0,1)');
  g.fillStyle = r;
  g.fillRect(0, 0, size, size);
  return c;
}

/** Subtle plaster / floor texture. */
export function plaster(base = '#e7dfd3', size = 512, streaks = false) {
  seed = 3;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  g.fillStyle = base;
  g.fillRect(0, 0, size, size);
  for (let i = 0; i < 600; i++) {
    g.fillStyle = `rgba(${rand() > 0.5 ? '255,255,255' : '80,60,40'},${rand() * 0.014})`;
    const s = 10 + rand() * 60;
    g.beginPath();
    g.arc(rand() * size, rand() * size, s, 0, Math.PI * 2);
    g.fill();
  }
  if (streaks) {
    for (let y = 0; y < size; y += 32) {
      g.fillStyle = 'rgba(60,40,30,0.05)';
      g.fillRect(0, y, size, 1);
    }
  }
  grain(g, size, size, 10);
  return c;
}
