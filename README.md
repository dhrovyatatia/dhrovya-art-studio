# DHROVYA — An Independent Art Studio

My portfolio website for original drawings, commissions and workshops.

**Live site:** https://dhrovyatatia.github.io/dhrovya-art-studio/

## Pages
- **Home** — framed gallery wall with a hand-drawn signature reveal, my story, and an ink-wash landscape footer
- **The Gallery** — a 3D gallery room; click a drawing to walk up to it and watch it appear as running ink
- **The Atelier** — commissions, workshops and original artwork, with ink-splash buttons
- **The Artist** — an open-sketchbook "about" page
- **Correspondence** — commission form with reference uploads and a drawing canvas

## Project structure
```
index.html              page structure for every section (hash-routed: #gallery, #atelier, #artist, #correspondence)
css/
  base.css              colours, variables, shared typography
  nav.css               logo and frosted-glass menu
  hero.css              home: framed wall and signature
  introduction.css      home: quotes and charcoal story
  pages.css             page switching
  gallery.css           3D gallery room and artwork pop-up
  atelier.css           commissions / workshops page and ink-splash buttons
  artist.css            sketchbook "about" spread
  correspondence.css    contact form, moodboard, sketch canvas, links
  footer.css            ink-wash landscape footer
  lightbox.css          home-page artwork viewer
  music.css             floating umbrella figure and music player
js/
  main.js               hero wall, glass menu and page routing
  introduction.js       scroll-driven charcoal writing and ink-spill quotes
  gallery.js            room layout, camera walk-in, glass and ink reveal
  atelier.js            reveals, parallax, drawing board, enquiry context
  atelier-ink-buttons.js  ink splash on hover
  artist.js             opens the sketchbook spread
  correspondence.js     form validation, uploads, canvas tools, sending
  footer.js             footer entrance and ink-bird flock
  music.js              drifting figure, song dialogue, audio fades
art/ artist/ atelier/ gallery/ corr/   artwork, textures and ink illustrations
fonts/                  self-hosted web fonts
music/                  background music
```

## Built with
- HTML5, CSS3 (3D transforms, backdrop filters, container queries)
- Vanilla JavaScript (no frameworks or libraries)
- SVG and Canvas for illustrations and animations

## Run locally
Open `index.html` in a browser, or serve the folder:

    python -m http.server

## Contact form
To receive enquiries on the hosted site, set `CORRESPONDENCE_ENDPOINT` at the top of `js/correspondence.js` to a form-service endpoint (e.g. Formspree). Until then the form offers to send the enquiry by email instead.

## Credits
Artwork © Dhrovya Tatia. All rights reserved.
Background music: "Memories of You -Reload-" (Instrumental), ATLUS Sound Team, used for non-commercial educational purposes.
