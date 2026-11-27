// Heritage + Atelier pages: editorial layouts with rendered stills.
import './style.css';
import { CARS, carById } from './data.js';
import { painting } from './art.js';
import { still } from './stills.js';
import { header, loader, footer, reveals } from './ui.js';

const page = document.body.dataset.page;
const ld = loader(page === 'heritage' ? 'Ninety-five years on the open road' : 'Two thousand hours, by hand');
header({ blend: true });
document.fonts.ready.then(() => ld.set(40));

const [sirocco, meridian, corsaire] = ['sirocco', 'meridian', 'corsaire'].map(carById);
const paint = (kind, w = 1200, h = 900) => painting(kind, w, h).toDataURL('image/jpeg', 0.85);

function heritage() {
  const years = [
    { y: 1931, t: 'A carriage-maker’s son', p: 'Henri Valcour opens a small coachworks on the banks of the Saône in Lyon, building bodies for other people’s engines. His first commission is a hearse; his second, a wedding car.', img: () => paint('alpine') },
    { y: 1938, t: 'The Sirocco', p: 'The first car to wear the Valcour name. A long-bonneted grand tourer built to cross the Sahara, it completes the Marseille–Timbuktu run in nineteen days.', img: () => still(sirocco, 1200, 900, [5.4, 1.2, 4.6], [0, 0.9, 0]) },
    { y: 1946, t: 'Rebuilding', p: 'The workshop survives the war with its hammer forms buried beneath the floor. Production restarts with eleven craftsmen and a borrowed lathe.', img: () => paint('desert') },
    { y: 1954, t: 'The Meridian', p: 'Sketched on the back of a hotel menu in Menton, the Meridian brings Valcour to the Riviera. Forty-nine are built, each painted “the colour of salt”.', img: () => still(meridian, 1200, 900, [0.3, 1.0, 7.4], [0, 0.8, 0]) },
    { y: 1962, t: 'The Corsaire', p: 'A light roadster for the Coupe des Alpes. It finishes second across thirty mountain passes, its doors held shut with leather straps.', img: () => still(corsaire, 1200, 900, [-5.4, 1.6, 4.6], [0, 0.7, 0]) },
    { y: 1979, t: 'The workshop is saved', p: 'When the family can no longer keep the doors open, the twenty-three craftsmen buy the atelier together. It has been owned by the people who work in it ever since.', img: () => paint('coast') },
    { y: 2026, t: 'Today', p: 'Valcour restores, maintains and occasionally completes the cars it began decades ago, using the original drawings, tools and hands that learned from hands before them.', img: () => still(meridian, 1200, 900, [6.8, 1.0, 1.4], [0, 0.85, 0]) },
  ];
  return { years };
}

function atelier() {
  const crafts = [
    { n: '01', t: 'Coachwork', p: 'Every panel begins as a flat sheet of aluminium. It is shaped over wooden bucks and the English wheel until the light runs across it without a ripple.', stat: [['2,400', 'hours per car'], ['9', 'days for a bonnet']], img: () => still(corsaire, 900, 1125, [4.2, 1.9, 2.8], [0.6, 0.65, 0], 34) },
    { n: '02', t: 'The grille', p: 'Each chrome vane is cut, filed and polished by one craftsman, who signs the back of the frame. A waterfall grille takes three weeks.', stat: [['41', 'hand-polished vanes'], ['3', 'chrome layers']], img: () => still(sirocco, 900, 1125, [3.6, 1.0, 1.2], [2.1, 0.75, 0], 32) },
    { n: '03', t: 'Wire wheels', p: 'Wheels are laced and trued by hand on a jig that has not changed since 1938, then balanced by ear as much as by instrument.', stat: [['72', 'spokes per wheel'], ['1', 'minute to change at the summit']], img: () => still(corsaire, 900, 1125, [-0.4, 0.55, 2.6], [-1.3, 0.35, 0.8], 34) },
    { n: '04', t: 'Leather & lacquer', p: 'Hides are tanned for eleven weeks and stitched with waxed linen. Paint is laid in eleven coats, each rubbed back by hand before the next.', stat: [['11', 'coats of lacquer'], ['8', 'stitches per inch']], img: () => still(meridian, 900, 1125, [2.8, 2.6, 2.4], [0, 0.9, 0], 36) },
  ];
  return {
    html: `
  <section class="page-hero">
    <h1 data-reveal>The <em>Atelier</em></h1>
    <div class="page-hero__foot" data-reveal><p>Twenty-three craftsmen in Lyon. No production line, no deadlines; only the time a thing takes to be done properly.</p><span class="scroll">Scroll to begin ↓</span></div>
  </section>
  <div class="banner"><img data-par alt="" data-hero /><span>The workshop on the Saône, Lyon</span></div>
  <section class="crafts">
    ${crafts.map((c, i) => `
      <article class="craft">
        <figure data-reveal><img alt="${c.t}" data-craft="${i}" /></figure>
        <div data-reveal>
          <span class="num">${c.n} / 04</span>
          <h2>${c.t}</h2>
          <p>${c.p}</p>
          <div class="stat">${c.stat.map(([b, s]) => `<div><b>${b}</b><span>${s}</span></div>`).join('')}</div>
        </div>
      </article>`).join('')}
  </section>
  <section class="quote-band"><p data-reveal>“A machine can make a thousand perfect panels. We make one, and it is ours.”</p><small>From the atelier wall</small></section>`,
    crafts,
  };
}

const main = document.createElement('main');
document.body.appendChild(main);

if (page === 'heritage') {
  main.innerHTML = buildHeritageHTML(heritage().years);
} else {
  const a = atelier();
  main.innerHTML = a.html;
}
footer();

function buildHeritageHTML(years) {
  return `
  <section class="page-hero">
    <h1 data-reveal>Our <em>Heritage</em></h1>
    <div class="page-hero__foot" data-reveal><p>Since 1931, Valcour has built very few cars, slowly, by hand. This is the story of the people, places and roads behind them.</p><span class="scroll">Scroll to begin ↓</span></div>
  </section>
  <div class="banner"><img data-par alt="" data-hero /><span>Lyon · Menton · Geneva</span></div>
  <section class="timeline">
    <p class="timeline__intro" data-reveal>Every Valcour begins with a road someone wanted to travel. <em>The car comes second.</em></p>
    ${years.map((e, i) => `
      <article class="year" data-reveal>
        <div class="year__num">${e.y}</div>
        <div><h3>${e.t}</h3><p>${e.p}</p></div>
        <figure><img alt="${e.t}" data-year="${i}" /></figure>
      </article>`).join('')}
  </section>
  <section class="quote-band"><p data-reveal>“We do not build cars for the road ahead. We build them for the roads people remember.”</p><small>Henri Valcour, 1938</small></section>
  <section class="next-worlds" style="padding-top:140px">
    ${CARS.slice(0, 2).map((c) => `<a class="next-card" data-reveal href="./car.html?id=${c.id}"><img data-car="${c.id}" alt="${c.name}" /><small>Visit the collection</small><span>${c.name}</span></a>`).join('')}
  </section>`;
}

// fill images after first paint so the loader animates
requestAnimationFrame(() => setTimeout(() => {
  if (page === 'heritage') {
    const { years } = heritage();
    document.querySelectorAll('[data-year]').forEach((img) => (img.src = years[+img.dataset.year].img()));
    document.querySelector('[data-hero]').src = still(meridian, 1800, 1100, [6.5, 1.1, 5.2], [0, 1.3, 0], 34);
    document.querySelectorAll('[data-car]').forEach((img) => (img.src = still(carById(img.dataset.car), 1100, 756, [5.6, 1.2, 4.6], [0, 0.95, 0])));
  } else {
    const { crafts } = atelier();
    document.querySelectorAll('[data-craft]').forEach((img) => (img.src = crafts[+img.dataset.craft].img()));
    document.querySelector('[data-hero]').src = still(sirocco, 1800, 1100, [6.8, 1.3, -4.8], [0, 1.1, 0], 34);
  }
  ld.set(100);
}, 60));

reveals();

// light parallax on banners
const par = [...document.querySelectorAll('[data-par]')];
const loop = () => {
  par.forEach((img) => {
    const r = img.parentElement.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    img.style.transform = `translateY(${(r.top / innerHeight) * -12}%)`;
  });
  requestAnimationFrame(loop);
};
loop();
