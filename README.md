# ratnesh.tech

Personal portfolio — React + Vite + Tailwind v4 + GSAP/ScrollTrigger + Lenis + Framer Motion.

## Run
```
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## Edit content
All text, projects, links and stats live in `src/data/profile.js`.

## Structure
- `src/pages` — Home, Work, ProjectDetail (`/work/:slug`), About, Contact
- `src/sections` — Home page sections
- `src/components` — shared UI (Character, CharacterBuddy, Cursor, Button, Marquee…)
- `public/images` — `ratnesh-portrait.webp` (background removed), `ratnesh-hero.webp` (cropped for the 3D hero) and the original photo

## Deploy
SPA routing: on Vercel/Netlify add a rewrite of all routes to `/index.html`.
On your own VPS with Nginx: `try_files $uri /index.html;`
