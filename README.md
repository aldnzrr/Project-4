# Valcour Automobiles

**Live website:** https://aldnzrr.github.io/Project-4/

A website for a fictional classic-car coachbuilder (history, craftsmanship and the collection).
It takes its visual style from an editorial 3D gallery site.

- `index.html`: the Rotunda, a 3D round gallery hall. Each doorway leads into a room with one car.
- `car.html?id=sirocco|meridian|corsaire`: a scroll-driven story for each car (origin, details, gallery, edition).
- `heritage.html`: the brand's history as a timeline.
- `atelier.html`: craftsmanship.

Every car, room and painting is generated in code with Three.js and canvas, so there are no external image or 3D assets.
Fonts: Instrument Serif and Inter Tight, from Google Fonts.

```bash
npm install
npm run dev      # http://localhost:5173 (or the next free port)
npm run build    # static output in dist/
```

The site deploys to GitHub Pages automatically on every push to `main` (see `.github/workflows/deploy.yml`).
