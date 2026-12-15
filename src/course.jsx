// The course map: every module and lesson, in learning order.
// Triad lessons keep ids '1' to '12' so saved progress stays valid.
import { LESSONS } from './lessons.jsx';
import { FRETBOARD, CIRCLE_L, CAGED_L, SCALES_L } from './course-a.jsx';
import { SUS_L, SEV_L, GUIDE_L, SLASH_L, BORROW_L, MODES_L, PAIRS_L, EAR_L } from './course-b.jsx';
export const MODULES = [
  { id: 'triads', t: 'Triads', s: 'Three notes, three inversions, four string groups. The foundation for everything after.', lessons: LESSONS.map((L, i) => ({ ...L, id: String(i + 1) })) },
  { id: 'fretboard', t: 'Fretboard memory', s: 'Name any note fast, using landmarks and shapes you already know.', lessons: FRETBOARD },
  { id: 'circle', t: 'Circle of fifths', s: 'How keys relate, and how to find any chord of a key on the neck.', lessons: CIRCLE_L },
  { id: 'caged', t: 'CAGED system', s: 'Five chord forms that cover the neck, used for rhythm and for soloing.', lessons: CAGED_L },
  { id: 'scales', t: 'Scales up the neck', s: 'Pentatonic, major and natural minor in positions and three per string.', lessons: SCALES_L },
  { id: 'sus', t: 'Sus, add9 and embellishments', s: 'Small changes to the triad that add motion and color.', lessons: SUS_L },
  { id: 'sevenths', t: 'Seventh chords', s: 'Five qualities in drop 2 and drop 3 voicings.', lessons: SEV_L },
  { id: 'guide', t: 'Shells and guide tones', s: 'Root, third and seventh, and the lines they make through changes.', lessons: GUIDE_L },
  { id: 'slash', t: 'Slash chords and upper structures', s: 'Triads over a bass note, from walking bass lines to extended chords.', lessons: SLASH_L },
  { id: 'borrow', t: 'Borrowed chords and secondary dominants', s: 'Chords from outside the key that make progressions sound like songs.', lessons: BORROW_L },
  { id: 'modes', t: 'Modes as chord colors', s: 'Seven modes heard through the chords that define them.', lessons: MODES_L },
  { id: 'pairs', t: 'Triad pairs', s: 'Two triads, six notes, and lines that leap instead of run.', lessons: PAIRS_L },
  { id: 'ear', t: 'Ear training', s: 'Hear chord qualities and progressions. Use it alongside any module.', lessons: EAR_L },
];
export const ALL = MODULES.flatMap((m, mi) => m.lessons.map((L, k) => ({ ...L, m, mi, k })));
export const byId = id => ALL.find(L => L.id === id);
export const isDone = (s, id) => !!s.done[id]?.v;
