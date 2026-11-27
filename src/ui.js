// Shared chrome: header, full-screen menu, loader and footer.
import { BRAND, CARS } from './data.js';

export function header({ light = false, blend = false } = {}) {
  const el = document.createElement('header');
  el.className = 'site-header' + (light ? ' is-light' : '') + (blend ? ' is-blend' : '');
  el.innerHTML = `
    <a class="logo" href="./" aria-label="${BRAND.full}, home">Valcour</a>
    <button class="menu-btn" aria-expanded="false" aria-controls="menu">
      <span class="menu-btn__label"><span>Menu</span><span>Close</span></span>
      <span class="menu-btn__dots" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
    </button>`;
  document.body.appendChild(el);

  const menu = document.createElement('div');
  menu.id = 'menu';
  menu.className = 'menu';
  menu.setAttribute('aria-hidden', 'true');
  menu.innerHTML = `
    <div class="menu__inner">
      <nav class="menu__primary">
        <p class="eyebrow">The Collection</p>
        ${CARS.map((c, i) => `<a href="./car.html?id=${c.id}" style="--i:${i}"><span>${c.name}</span><small>${c.year} · ${c.type}</small></a>`).join('')}
      </nav>
      <nav class="menu__secondary">
        <p class="eyebrow">The House</p>
        <a href="./">The Rotunda</a>
        <a href="./heritage.html">Heritage</a>
        <a href="./atelier.html">Atelier</a>
        <a href="./car.html?id=meridian#edition">Request a viewing</a>
      </nav>
      <p class="menu__note">${BRAND.full} — coachbuilders since ${BRAND.founded}.<br/>Lyon · Menton · Geneva</p>
    </div>`;
  document.body.appendChild(menu);

  const btn = el.querySelector('.menu-btn');
  const toggle = (open) => {
    const isOpen = open ?? !document.body.classList.contains('menu-open');
    document.body.classList.toggle('menu-open', isOpen);
    btn.setAttribute('aria-expanded', String(isOpen));
    menu.setAttribute('aria-hidden', String(!isOpen));
  };
  btn.addEventListener('click', () => toggle());
  addEventListener('keydown', (e) => e.key === 'Escape' && toggle(false));
  return { el, toggle };
}

export function loader(text = BRAND.tagline) {
  const el = document.createElement('div');
  el.className = 'loader';
  el.innerHTML = `
    <div class="loader__text"><p class="loader__brand">${BRAND.full}</p><p class="loader__line">${text}</p></div>
    <div class="loader__bar"><span class="loader__pct">0%</span><div class="loader__track"><i></i></div></div>`;
  document.body.appendChild(el);
  const pct = el.querySelector('.loader__pct');
  const bar = el.querySelector('.loader__track i');
  let value = 0, target = 0, done = false, resolveDone;
  const finished = new Promise((r) => (resolveDone = r));
  const tick = () => {
    value += (target - value) * 0.08 + 0.15;
    if (value > target) value = target;
    pct.textContent = Math.floor(value) + '%';
    bar.style.transform = `scaleX(${value / 100})`;
    if (value >= 100 && !done) {
      done = true;
      setTimeout(() => {
        el.classList.add('is-done');
        setTimeout(() => { el.remove(); resolveDone(); }, 1100);
      }, 350);
    }
    if (!done) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  return { set: (v) => (target = Math.max(target, Math.min(100, v))), finished };
}

export function footer() {
  const el = document.createElement('footer');
  el.className = 'site-footer';
  el.innerHTML = `
    <div class="site-footer__top">
      <p class="site-footer__statement">Valcour builds the cars that carry the stories we keep, and the roads that connect them.</p>
      <div class="site-footer__cols">
        <div><a href="./">The Collection</a><a href="./heritage.html">Heritage</a><a href="./atelier.html">Atelier</a></div>
        <div>${CARS.map((c) => `<a href="./car.html?id=${c.id}">${c.name}</a>`).join('')}</div>
        <div><a href="mailto:atelier@valcour.example">Contact</a><a href="./car.html?id=meridian#edition">Viewings</a><a href="#">Privacy policy</a></div>
      </div>
    </div>
    <div class="site-footer__word" aria-hidden="true">Valcour</div>
    <p class="site-footer__copy">© ${new Date().getFullYear()} ${BRAND.full} · Coachbuilders since ${BRAND.founded}</p>`;
  document.body.appendChild(el);
  return el;
}

/** Reveal elements with [data-reveal] when they scroll into view. */
export function reveals(root = document) {
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }
  }, { threshold: 0.18 });
  root.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));
}

/** Split a heading into per-letter spans for staggered reveal. */
export function splitLetters(el) {
  const words = el.textContent.trim().split(/\s+/);
  el.setAttribute('aria-label', el.textContent.trim());
  let k = 0;
  el.innerHTML = words.map((w) =>
    `<span class="w" aria-hidden="true">${[...w].map((ch) => `<span class="l" style="--k:${k++}">${ch}</span>`).join('')}</span>`,
  ).join(' ');
}
