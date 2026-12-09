# LexiVela V3.1

Mobile-first Georgian German study website. No registration or server backend. The main app uses `data/words.json`, which remains unchanged until the real vocabulary is provided. Progress is stored locally in the browser. Serve with any static HTTP server. Vercel framework: Other.

## Design
16 individual transparent PNG files in `assets/` (six banner illustrations and ten UI icons). No low-resolution sprite is used. CSS animations include floating artwork, staggered entrance, progress bars and tap-scale; reduced-motion is respected. Vocabulary cards contain no word-specific images.

`preview.html` is the separately labeled 24-page visual prototype with sample content, for design inspection only. `index.html` is the real JSON-backed site. Sample content does not enter the real vocabulary database.
