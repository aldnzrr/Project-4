// Content for the three cars in the Valcour collection.
export const BRAND = {
  name: 'Valcour',
  full: 'Valcour Automobiles',
  tagline: 'The quiet hum of an open road, without hurry or end',
  founded: 1931,
};

export const CARS = [
  {
    id: 'sirocco',
    name: 'The Sirocco',
    short: 'Sirocco',
    year: 1938,
    type: 'Grand Tourer',
    body: {
      style: 'tourer', paint: 0x5a1a1f, accent: 0x2a0c0e, leather: 0xc9a27a,
      length: 4.9, hood: 0.46, roof: true, fenders: 'flowing',
    },
    scene: {
      sky: ['#f3d9b6', '#d99a63'], ground: '#c98a55', fog: '#e8c39a',
      painting: 'desert', light: '#ffd9a8',
    },
    origin: [
      'Named after the <em>hot wind</em> that crosses the Sahara.',
      'The Sirocco was built for <em>the long crossing</em> between continents.',
      'Some roads are travelled once.<br/>Some are remembered forever.',
    ],
    details: [
      { at: [1.95, 0.62, 0], cam: [4.2, 1.0, 1.6], title: 'The waterfall grille', text: 'Forty-one hand-polished chrome vanes, each shaped and fitted by a single craftsman in the Lyon atelier.' },
      { at: [0.9, 0.3, 0.86], cam: [2.4, 0.6, 3.4], title: 'The wire wheels', text: 'Seventy-two spokes per wheel, laced and trued by hand, built to cross 4,000 kilometres of sand and stone.' },
      { at: [-0.35, 1.05, 0.3], cam: [-0.6, 2.6, 2.6], title: 'The cabin', text: 'Saddle leather tanned for eleven weeks, stitched with waxed linen at eight stitches per inch.' },
    ],
    about: [
      'The Sirocco was conceived in the winter of 1937, when Henri Valcour set out to build a car that could carry two travellers from Marseille to Timbuktu in comfort. Its long hood houses a straight-eight that breathes slowly, unhurried, like the desert wind it is named after.',
      'Only a handful survived the war. Each one was rebuilt in our atelier, panel by panel, with the original hammer forms that still hang on the workshop wall.',
    ],
    closing: 'And every crossing leaves a mark of its own.',
    specs: [
      ['Engine', '4.2 L straight-eight'], ['Power', '140 hp'], ['Top speed', '168 km/h'],
      ['Coachwork', 'Hand-formed aluminium'], ['Built', '1938 – 1940'], ['Surviving', '17 cars, numbered'],
    ],
    gallery: ['three-quarter', 'side', 'rear', 'top', 'front'],
  },
  {
    id: 'meridian',
    name: 'The Meridian',
    short: 'Meridian',
    year: 1954,
    type: 'Berlinetta',
    body: {
      style: 'coupe', paint: 0xe9e1cf, accent: 0x6b5a45, leather: 0x7a3b22,
      length: 4.5, hood: 0.4, roof: true, fenders: 'pontoon',
    },
    scene: {
      sky: ['#dfe9ee', '#a8c4d2'], ground: '#d9d0c0', fog: '#d6e2e7',
      painting: 'coast', light: '#fff4e0',
    },
    origin: [
      'Drawn along the <em>Riviera</em>, between Nice and Portofino.',
      'The Meridian traces <em>the line</em> where land meets the sea.',
      'Some days we chase the horizon.<br/>Other days, we simply follow the coast.',
    ],
    details: [
      { at: [1.85, 0.55, 0], cam: [4.0, 1.1, -1.4], title: 'The oval mouth', text: 'A single chrome surround, spun from one sheet of brass and plated three times for depth.' },
      { at: [-0.1, 1.25, 0], cam: [0.8, 3.2, 2.4], title: 'The glasshouse', text: 'Thin pillars and curved glass, so the coastline never leaves the passenger’s view.' },
      { at: [-1.9, 0.6, 0.55], cam: [-4.0, 1.0, 1.8], title: 'The tail', text: 'Twin round lamps set into a softly tapering tail, finished in eleven coats of hand-rubbed lacquer.' },
    ],
    about: [
      'The Meridian was penned in 1953 on the terrace of a hotel in Menton, sketched on the back of a menu. It became the first Valcour designed around a view: low, light and open to the sea.',
      'Its pale paint was mixed to match the limestone cliffs of the coast. Owners still call it “the colour of salt”.',
    ],
    closing: 'And every coastline tells a story of its own.',
    specs: [
      ['Engine', '3.0 L V12'], ['Power', '220 hp'], ['Top speed', '230 km/h'],
      ['Coachwork', 'Steel and aluminium'], ['Built', '1954 – 1958'], ['Surviving', '49 cars, numbered'],
    ],
    gallery: ['three-quarter', 'front', 'side', 'rear', 'top'],
  },
  {
    id: 'corsaire',
    name: 'The Corsaire',
    short: 'Corsaire',
    year: 1962,
    type: 'Roadster',
    body: {
      style: 'roadster', paint: 0x1f3a2e, accent: 0x0f1f18, leather: 0xb88a5a,
      length: 4.2, hood: 0.42, roof: false, fenders: 'pontoon',
    },
    scene: {
      sky: ['#e4e8e1', '#9fb2a4'], ground: '#a7a993', fog: '#cfd6cc',
      painting: 'alpine', light: '#fffaf0',
    },
    origin: [
      'Born on the mountain passes of the <em>Alps</em>.',
      'The Corsaire was made for <em>the climb</em>, and for the descent.',
      'Sometimes the road is gentle.<br/>Other times, it asks everything of us.',
    ],
    details: [
      { at: [-0.25, 0.95, 0.35], cam: [0.6, 2.8, 2.6], title: 'The open cockpit', text: 'A wood-rimmed wheel and five round dials. Nothing between the driver and the mountain air.' },
      { at: [1.0, 0.85, 0], cam: [2.6, 2.4, -1.6], title: 'The long bonnet', text: 'A single aluminium panel, wheeled for nine days until the reflection runs without a ripple.' },
      { at: [-1.3, 0.3, 0.8], cam: [-2.6, 0.6, 3.2], title: 'The knock-off hubs', text: 'Three-eared spinners in polished bronze, made to change a wheel at the summit in under a minute.' },
    ],
    about: [
      'The Corsaire was built for the Coupe des Alpes of 1962, a rally that crossed thirty mountain passes in four days. It finished second, with its doors held shut by leather straps.',
      'The road version kept the racer’s soul: light, low and quick, with a cockpit that smells of leather, petrol and pine.',
    ],
    closing: 'And every summit tells a story of its own.',
    specs: [
      ['Engine', '2.4 L inline-six'], ['Power', '185 hp'], ['Top speed', '215 km/h'],
      ['Coachwork', 'Aluminium on tubular frame'], ['Built', '1962 – 1966'], ['Surviving', '31 cars, numbered'],
    ],
    gallery: ['three-quarter', 'top', 'side', 'front', 'rear'],
  },
];

export const carById = (id) => CARS.find((c) => c.id === id) ?? CARS[1];
