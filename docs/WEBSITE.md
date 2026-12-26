# Website and admin

## Architecture
- `api/` is one Express app (`src/app.js`), deployed to Vercel through `api/api/index.js`.
- `api/public/` holds plain HTML pages with no framework and no build step: `index.html` (`/`), `admin.html` (`/admin`), `downloadapp.html` (`/downloadapp`).
- `/admin` calls `/api/v1/admin/*`. The website calls no API.
- The brief mentioned Next.js and Framer Motion. Neither was in the project, so motion is CSS, canvas and the Web Animations API.

## Design system
Logo, name and tagline come from the mobile app (`assets/icon.png`, `AnimatedSplash.js`): the two-circle heart, **Lik**, *Find your love*.
Obsidian #100D10, burgundy #35121F, gold #C6A36B, ivory #F3EBDD, rose #A77A83. Bodoni Moda for headlines, Manrope for text.

## Adding real footage
Put licensed files in `api/public/media/` and set the paths in `MEDIA` at the top of the script in `index.html`
(e.g. `heroVideo: '/media/hero.mp4'`, `hero: '/media/hero.jpg'`). Keep the hero video under about 5 MB.
Video is skipped on small screens and with data saver on; set `hero` too so phones get the still.

## Not built
- Licensed footage and photography (the scenes are drawn in code)
- Live AI chat or voice on the web, web sign-in
- App store listings, iPhone download, deep links
- Scam detection, per-match privacy controls, compatibility explanations
- Install analytics needs Web Analytics enabled in Vercel
