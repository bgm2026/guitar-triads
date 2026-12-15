# Guitar triads

React app, bundled by `build.mjs` into one self-contained `index.html`. GitHub Pages serves it from the root of `main`: https://bgm2026.github.io/guitar-triads/

## Rules
- Never edit `index.html` by hand. Edit `src/`, run `npm test` and `npm run build`, then commit both.
- Musical accuracy comes first. Compute fret positions with `src/engine.js`; do not type them in unchecked.
- Root is red, third is gold, fifth is blue, everywhere. No other color carries meaning.
- High E is at the top of horizontal boards. Frets are listed from the lowest string to the highest.
- No em dashes or emojis in any text.
- No backend and no API keys. The repo is public.

## Map
- `src/engine.js`: tuning, spelling, voicings, inversions, voice-leading search, keys, CAGED, tab helpers. String index 0 is low E.
- `src/examples.js`: original tab examples. Throws on an invalid voicing.
- `src/audio.js`: plucked-string synth, delay, reverb, playback.
- `src/store.js`: progress in localStorage (`triads-progress-v1`; keep the key and shape compatible). The `window.claude` code syncs the claude.ai copy and does nothing on Pages.
- `src/ui.jsx`: fretboard, chord box, tab, voice diagram, quiz. `src/widgets.jsx`: triad lesson tools.
- `src/w-neck.jsx` (note map, note trainer, scales, CAGED), `src/w-harm.jsx` (circle, sus, sevenths, shells, slash, borrowed, modes, triad pairs), `src/w-ear.jsx` (ear trainer): tools for the later modules.
- `src/course.jsx`: the module list. Triad lessons keep ids `1` to `12` so saved progress stays valid; later lessons use ids like `cg-2`. Lesson content lives in `src/lessons.jsx`, `src/course-a.jsx` and `src/course-b.jsx`.
- `src/tools.jsx`, `src/practice.jsx`, `src/progress.jsx`, `src/main.jsx`: sections, start page and routing (`#lesson-<id>`).
- Gray dots are chord tones other than root, third and fifth (sevenths, added notes) or scale notes. They carry no meaning beyond "not R, 3 or 5".

Fret numbers in prose use non-breaking hyphens (U+2011) so 5‑5‑3 stays on one line.

The claude.ai artifact is a separate copy and does not update from this repo.
