# taftaras.com

Taras's animated portfolio: a spy-film title sequence, projects presented as mission dossiers, and an explosion-walk finale.

- Stack: Vite, GSAP ScrollTrigger, Lenis smooth scroll. The soundtrack is synthesised live with the Web Audio API (`src/sound.js`).
- Content: edit `src/data.js` to add or change projects. Put images in `public/media/` and set `image: '/media/name.jpg'` on a mission.

## Develop

```bash
npm install
npm run dev      # local dev server
npm run build    # static site in dist/
```

## Deploy

`dist/` is a plain static site. Upload its contents to the Hostinger website's `public_html`.
