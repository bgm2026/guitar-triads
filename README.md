# Guitar triads, mapped

An interactive guitar course that starts with triads and builds out to the whole neck: 13 modules and 39 lessons covering triads, fretboard memory, the circle of fifths, CAGED, scales, sus and add9 chords, seventh chords, shells and guide tones, slash chords, borrowed chords, modes, triad pairs and ear training. It also has a 24-fret explorer, a shape library, a voice-leading progression builder, note and ear trainers, scored exercises and a six-week plan.

Play it: https://bgm2026.github.io/guitar-triads/

## Work on it

    npm install
    npm run dev       # http://localhost:5173, rebuilds on refresh
    npm test          # music engine, tab examples, practice logic
    npm run test:ui   # real browser; first run: npx playwright install chromium
    npm run build     # writes index.html

GitHub Pages serves `index.html` from the root of `main`. Run the build and commit `index.html` with every change.

Progress is stored in each visitor's browser and does not sync between devices.
