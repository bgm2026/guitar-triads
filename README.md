# Guitar triads, mapped

An interactive course and fretboard reference for guitar triads: 12 lessons, a 24-fret explorer, a shape library, a voice-leading progression builder, seven scored exercises and a six-week plan.

Play it: https://bgm2026.github.io/guitar-triads/

## Work on it

    npm install
    npm run dev       # http://localhost:5173, rebuilds on refresh
    npm test          # music engine, tab examples, practice logic
    npm run test:ui   # real browser; first run: npx playwright install chromium
    npm run build     # writes index.html

GitHub Pages serves `index.html` from the root of `main`. Run the build and commit `index.html` with every change.

Progress is stored in each visitor's browser and does not sync between devices.
