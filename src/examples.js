import { ch, byFrets, lead, arp, hold, tabOf, pick, keyOf, drops, path, shells, stack, grip, cagedNear, atFrets } from './engine.js';
const V = (n, g, f) => { const v = byFrets(ch(n), g, f); if (!v) throw Error('bad voicing ' + n + f); return v; };
const L = (s, o) => lead(s.split(' ').map(ch), o);
const hit = (v, steps, n = 8) => ({ c: v.c, n, ev: steps.map(([t, d]) => [t, d, tabOf(v)]) });
const line = (c, ev, n = 8) => ({ c: ch(c), n, ev: ev.map(([t, d, ...ns]) => [t, d, ns]) });
const bass = (v, bs, pat) => { const b = arp(v, pat); return { ...b, ev: [[0, 4, [bs]], ...b.ev] }; };
const up = [0, 1, 2, 1, 0, 1, 2, 1];
const CGAF = [V('C', 3, [5, 5, 3]), V('G', 3, [4, 3, 3]), V('Am', 3, [5, 5, 5]), V('F', 3, [5, 6, 5])];
const D = [V('D', 3, [7, 7, 5]), V('A', 3, [6, 5, 5]), V('Bm', 3, [7, 7, 7]), V('G', 3, [7, 8, 7])];
const DL = L('D A Bm G', { group: 1, lo: 2, hi: 7 });
const one = (bars) => [{ name: 'Guitar', bars }];
// Any grip, low string first; null mutes a string. Throws if a note is outside the chord.
const G6 = (n, frets, nm) => { const c = ch(n), pos = frets.map((f, s) => f == null ? null : { s, f }).filter(Boolean), v = grip(c, pos); if (v.notes.some(x => x.tone < 0)) throw Error('bad grip ' + n + frets); return nm ? { ...v, nm } : v; };
const H = (v, n = 8) => ({ ...hold(v, n), nm: v.nm });
const DROP = (s, kind, set, lo, hi) => path(s.split(' ').map(ch).map(c => drops(c, kind, set)), { lo, hi });
const SHL = (s, lo, hi) => path(s.split(' ').map(ch).map(c => shells(c).filter(v => v.hi <= 15)), { lo, hi });
const GT = (s, lo, hi) => path(s.split(' ').map(ch).map(c => [[2, 3], [3, 4]].flatMap(st => [[1, 3], [3, 1]].flatMap(o => stack(c, st, o, 4))).filter(v => v.hi <= 15)), { lo, hi });
const CG = (s, key, lo) => s.split(' ').map(n => { const c = ch(n), x = cagedNear(c, lo, lo + 4); return grip(c, x.notes); });
const strum = v => hit(v, [[0, 2], [2, 1], [3, 2], [5, 1], [6, 2]]);
// key: allowed passing notes come from this scale. pass: example deliberately uses non-chord tones.
export const EX = {
  e1: { title: 'One note decides the mood', bpm: 84, key: 'C', note: 'Same grip, one finger moves. Only the B string changes.', parts: one([hold(V('C', 3, [5, 5, 3])), hold(V('Cm', 3, [5, 4, 3])), hold(V('C', 3, [5, 5, 3])), hold(V('Cm', 3, [5, 4, 3]))]) },
  e1b: { title: 'One chord, three floors', bpm: 92, key: 'C', note: 'C major three times. Listen to the top note rise while the harmony stays put.', parts: one([V('C', 3, [5, 5, 3]), V('C', 3, [9, 8, 8]), V('C', 3, [12, 13, 12])].map(v => arp(v, up))) },
  e2: { title: 'Climb and fall in C', bpm: 100, key: 'C', note: 'One bar per inversion, then back down. Say the root string out loud in each bar: G, high E, B.', parts: one([[5, 5, 3], [9, 8, 8], [12, 13, 12], [9, 8, 8]].map(f => arp(V('C', 3, f), up))) },
  e2b: { title: 'I, IV and V without leaving home', bpm: 96, key: 'C', note: 'Three major chords inside frets 3 to 8, one inversion each.', parts: one([V('C', 3, [5, 5, 3]), V('F', 3, [5, 6, 5]), V('G', 3, [7, 8, 7]), V('C', 3, [5, 5, 3])].map(v => hit(v, [[0, 3], [3, 1], [4, 4]]))) },
  e3: { title: 'The falling third', bpm: 76, key: 'C', note: 'F, F minor, C. The top line walks down A, A♭, G.', parts: one([V('F', 3, [5, 6, 5]), V('Fm', 3, [5, 6, 4]), V('C', 3, [5, 5, 3]), V('C', 3, [5, 5, 3])].map(v => arp(v, [0, 1, 2, 1, 2, 1, 0, 1]))) },
  e3b: { title: 'Minor loop, tiny moves', bpm: 104, key: 'C', note: 'Am, F, C, G. Never more than two semitones in any voice.', parts: one(L('Am F C G', { group: 3, lo: 3, hi: 8 }).map(v => hit(v, [[0, 2], [3, 1], [4, 2], [7, 1]]))) },
  e4: { title: 'Middle-string stabs', bpm: 108, key: 'C', note: 'Offbeat chops on D-G-B. Leave the beats to the drums.', parts: one(L('C Am Dm G', { group: 2, lo: 3, hi: 8 }).map(v => hit(v, [[1, 1], [3, 1], [5, 1], [7, 1]]))) },
  e5: { title: 'Low-mid engine', bpm: 112, key: 'C', note: 'Keep the low E muted with the tip of your fretting finger. This sits under a vocal without crowding it.', parts: one(L('Am F C G', { group: 1, lo: 2, hi: 8 }).map(v => hit(v, [[0, 2], [2, 1], [3, 2], [5, 1], [6, 2]]))) },
  e6: { title: 'Inverted riff in E minor', bpm: 120, key: 'G', note: 'Em to G moves one note. A power-chord version would jump the whole hand.', parts: one([V('Em', 0, [7, 7, 5]), V('G', 0, [7, 5, 5]), V('D', 0, [5, 5, 4]), V('Em', 0, [7, 7, 5])].map(v => hit(v, [[0, 1], [1, 1], [3, 1], [4, 1], [6, 2]]))) },
  e7: { title: 'Straight up the string sets', bpm: 96, key: 'C', note: 'One chord, four string groups, all inside frets 3 to 8. Each bar keeps two notes from the bar before.', parts: one([V('C', 0, [8, 7, 5]), V('C', 1, [7, 5, 5]), V('C', 2, [5, 5, 5]), V('C', 3, [5, 5, 3])].map(v => arp(v, up))) },
  e8a: { title: 'The same shape, moved around', bpm: 92, key: 'C', note: 'Every chord in root position. Correct, but the hand leaps and so does the ear.', parts: one(L('C G Am F', { group: 3, lo: 3, hi: 14, fixed: true, start: 0 }).map(v => hold(v))) },
  e8b: { title: 'The same chords, voice led', bpm: 92, key: 'C', note: 'Identical harmony, all between frets 3 and 6.', parts: one(CGAF.map(v => hold(v))) },
  e9a: { title: 'Arpeggio', bpm: 100, key: 'C', note: 'The four grips from lesson 8, one note at a time. Let notes ring into each other.', parts: one(CGAF.map(v => arp(v, [0, 1, 2, 1, 0, 2, 1, 2]))) },
  e9b: { title: 'Melodic motif', bpm: 96, key: 'C', note: 'One rhythmic cell, four chords. Repeating the rhythm is what makes it a hook.', parts: one(CGAF.map(v => arp(v, [0, null, 1, 2, null, null, 1, null]))) },
  e9c: { title: 'Lead phrase that follows the chords', bpm: 88, key: 'C', pass: true, note: 'Each bar lands on a chord tone. Smaller notes between are from C major.', parts: one([
    line('C', [[0, 2, [2, 5]], [2, 1, [1, 3]], [3, 1, [2, 5]], [4, 2, [2, 3]], [6, 2, [2, 5]]]),
    line('G', [[0, 3, [3, 4]], [3, 1, [3, 5]], [4, 4, [2, 3]]]),
    line('Am', [[0, 2, [3, 5]], [2, 2, [2, 5]], [4, 3, [1, 5]], [7, 1, [1, 3]]]),
    line('F', [[0, 4, [1, 5]], [4, 1, [1, 3]], [5, 3, [2, 6]]])]) },
  e9d: { title: 'Double stops', bpm: 92, key: 'C', pass: true, note: 'Two notes of each triad on the top strings, with one passing pair to connect them.', parts: one([
    line('C', [[0, 3, [2, 5], [1, 3]], [3, 1, [2, 6], [1, 5]], [4, 4, [2, 5], [1, 3]]]),
    line('G', [[0, 3, [2, 3], [1, 3]], [3, 1, [2, 6], [1, 5]], [4, 4, [2, 8], [1, 7]]]),
    line('Am', [[0, 4, [2, 5], [1, 5]], [4, 4, [2, 5], [1, 8]]]),
    line('F', [[0, 4, [2, 6], [1, 5]], [4, 4, [2, 6], [1, 8]]])]) },
  e9e: { title: 'Fingerpicking with a bass note', bpm: 92, key: 'C', note: 'Thumb takes the root on a low string, fingers take the triad.', parts: one([bass(CGAF[0], [5, 3], [null, 0, 1, 2, 0, 1, 2, 1]), bass(CGAF[1], [6, 3], [null, 0, 1, 2, 0, 1, 2, 1]), bass(CGAF[2], [6, 5], [null, 0, 1, 2, 0, 1, 2, 1]), bass(CGAF[3], [4, 3], [null, 0, 1, 2, 0, 1, 2, 1])]) },
  e9f: { title: 'Countermelody over held triads', bpm: 80, key: 'C', note: 'Guitar 2 plays the third of C, the fifth of G, then the thirds of Am and F: E, D, C, A.', parts: [
    { name: 'Guitar 1, held', bars: L('C G Am F', { group: 1, lo: 2, hi: 8 }).map(v => hold(v)) },
    { name: 'Guitar 2, line', bars: [line('C', [[0, 8, [1, 12]]]), line('G', [[0, 8, [1, 10]]]), line('Am', [[0, 8, [1, 8]]]), line('F', [[0, 4, [1, 5]], [4, 4, [1, 8]]])] }] },
  e10a: { title: 'Augmented as a step', bpm: 80, key: 'C', note: 'C, C augmented, F. The top voice climbs G, G♯, A.', parts: one([V('C', 3, [5, 5, 3]), V('C+', 3, [5, 5, 4]), V('F', 3, [5, 6, 5]), V('F', 3, [5, 6, 5])].map(v => arp(v, [0, 1, 2, 1, 0, 1, 2, 1]))) },
  e10b: { title: 'Diminished as a passing chord', bpm: 88, key: 'C', note: 'C, C♯ diminished, D minor, G. The lowest voice climbs C, C♯, D.', parts: one([V('C', 3, [5, 5, 3]), V('C#dim', 3, [6, 5, 3]), V('Dm', 3, [7, 6, 5]), V('G', 3, [7, 8, 7])].map(v => hit(v, [[0, 4], [4, 4]]))) },
  e10c: { title: 'Leading tone to home', bpm: 76, key: 'C', note: 'B diminished to C. The low voice moves B to C by one semitone.', parts: one([V('Bdim', 3, [4, 3, 1]), V('C', 3, [5, 5, 3])].map(v => hold(v))) },
  e11: { title: 'The harmonized scale on one string set', bpm: 100, key: 'C', note: 'C major, all root positions. Three shapes cover the whole key.', parts: one(keyOf(0, 'maj').chords.map((c, i) => hit(pick(c, 3, 0, [4, 6, 8, 9, 11, 13, 14.5][i]), [[0, 4]], 4))) },
  e11b: { title: 'A minor in one region', bpm: 88, key: 'C', note: 'i, VI, III, VII in A minor between frets 3 and 6, then home.', parts: one([...L('Am F C G', { group: 3, lo: 3, hi: 6 }), V('Am', 3, [5, 5, 5])].map(v => hit(v, [[0, 3], [3, 3], [6, 2]]))) },
  e12a: { title: 'Two complementary guitars', bpm: 92, key: 'D', fx: true, note: 'Guitar 1 holds low-mid triads. Guitar 2 picks the same chords one register higher. Mute either part to hear its job.', parts: [{ name: 'Guitar 1, sustained', bars: DL.map(v => hold(v)) }, { name: 'Guitar 2, arpeggio', bars: D.map(v => arp(v, [0, 1, 2, 1, 0, 1, 2, 1])) }] },
  e12b: { title: 'Melody on top of the chords', bpm: 80, key: 'D', fx: true, note: 'Inversions chosen for their top note: F♯, E, D, B.', parts: one([V('D', 3, [14, 15, 14]), V('A', 3, [14, 14, 12]), V('Bm', 3, [11, 12, 10]), V('G', 3, [7, 8, 7])].map(v => hold(v))) },
  e12c: { title: 'Movement over a static bass', bpm: 76, key: 'D', fx: true, pedal: true, note: 'The open D string rings throughout. D, A over D, B minor over D, G over D.', parts: [{ name: 'Drone, open D', bars: D.map(v => ({ c: v.c, n: 8, ev: [[0, 8, [[4, 0]]]] })) }, { name: 'Triads', bars: D.map(v => arp(v, [2, 1, 0, 1, 2, 1, 0, 1])) }] },
  e12d: { title: 'Leaving space', bpm: 92, key: 'D', fx: true, note: 'Two hits per bar. With delay on, the echoes fill the gaps for you.', parts: one(D.map(v => hit(v, [[0, 1], [3, 1]]))) },
  e12e: { title: 'Hook from chord tones', bpm: 100, key: 'D', fx: true, note: 'One rhythm, chord tones only. The third or the fifth starts most bars, which sounds less square than the root.', parts: [{ name: 'Hook', bars: [line('D', [[0, 3, [2, 7]], [3, 3, [1, 5]], [6, 2, [2, 7]]]), line('A', [[0, 3, [2, 5]], [3, 3, [1, 5]], [6, 2, [2, 5]]]), line('Bm', [[0, 3, [2, 7]], [3, 3, [1, 7]], [6, 2, [2, 7]]]), line('G', [[0, 3, [2, 8]], [3, 3, [1, 7]], [6, 2, [1, 10]]])] }, { name: 'Low triads', bars: DL.map(v => hold(v)) }] },
  cof: { title: 'Around the circle', bpm: 96, key: 'C', note: 'Em, Am, Dm, G, C. Every root moves up a fourth, one step counterclockwise, and each chord pulls toward the next.', parts: one([...L('Em Am Dm G C', { group: 3, lo: 3, hi: 9 })].map(v => hit(v, [[0, 3], [3, 3], [6, 2]]))) },
  cg: { title: 'Four chords in one position', bpm: 92, key: 'G', note: 'G, C, D and Em between frets 2 and 6. The hand never shifts; only the form changes.', parts: one(CG('G C D Em', 'G', 2).map(strum)) },
  pent: { title: 'A minor pentatonic lick', bpm: 88, key: 'C', pass: true, note: 'Box 1 at the fifth fret. Each bar starts on a note of A minor, and the line comes home to A.', parts: one([
    line('Am', [[0, 1, [1, 8]], [1, 1, [1, 5]], [2, 1, [2, 8]], [3, 1, [2, 5]], [4, 2, [3, 7]], [6, 2, [3, 5]]]),
    line('Am', [[0, 2, [4, 7]], [2, 1, [3, 5]], [3, 1, [4, 7]], [4, 1, [4, 5]], [5, 1, [5, 7]], [6, 2, [4, 7]]])]) },
  scale: { title: 'C major, one position, one octave and back', bpm: 96, key: 'C', pass: true, note: 'Up one octave and back down in the E-form position at fret 8. Say each note name as you play it.', parts: one([
    line('C', [[0, 1, [6, 8]], [1, 1, [6, 10]], [2, 1, [5, 7]], [3, 1, [5, 8]], [4, 1, [5, 10]], [5, 1, [4, 7]], [6, 1, [4, 9]], [7, 1, [4, 10]]]),
    line('C', [[0, 1, [4, 10]], [1, 1, [4, 9]], [2, 1, [4, 7]], [3, 1, [5, 10]], [4, 1, [5, 8]], [5, 1, [5, 7]], [6, 2, [6, 8]]])]) },
  sus: { title: 'Suspend and resolve', bpm: 84, key: 'D', note: 'D, Dsus4, D, Dsus2 on the top strings. Only the B string moves.', parts: one([V('D', 3, [7, 7, 5]), V('Dsus4', 3, [7, 8, 5]), V('D', 3, [7, 7, 5]), V('Dsus2', 3, [7, 5, 5])].map(v => arp(v, [0, 1, 2, 1, 0, 1, 2, 1]))) },
  emb: { title: 'Hammer-on embellishments', bpm: 76, key: 'D', pass: true, note: 'A and D triads with a neighbor note hammered into the third. Play each small note, then hammer onto the next.', parts: one([
    line('A', [[0, 2, [3, 6], [2, 5], [1, 5]], [2, 1, [3, 4]], [3, 1, [3, 6]], [4, 1, [2, 5]], [5, 1, [1, 5]], [6, 2, [2, 5]]]),
    line('D', [[0, 2, [3, 7], [2, 7], [1, 5]], [2, 1, [2, 8]], [3, 1, [2, 7]], [4, 1, [1, 5]], [5, 1, [2, 7]], [6, 2, [3, 7]]])]) },
  sev: { title: 'ii V I in drop 2', bpm: 80, key: 'C', note: 'Dm7, G7, Cmaj7 on strings 4‑3‑2‑1. Common tones stay; everything else moves a step.', parts: one(DROP('Dm7 G7 Cmaj7 Cmaj7', 'drop2', 2, 5, 10).map(v => H(v))) },
  sev3: { title: 'ii V I in drop 3', bpm: 80, key: 'C', note: 'The same changes in drop 3 on strings 6‑4‑3‑2, string 5 muted. G7 keeps its fifth in the bass so the hand stays put.', parts: one([...DROP('Dm7 G7 Cmaj7 Cmaj7', 'drop3', 0, 7, 11)].map(v => H(v))) },
  shell: { title: 'Twelve-bar blues in shells', bpm: 108, key: 'A', note: 'A7, D7 and E7 as root, third and seventh. Every change moves by a fret or two.', parts: one(SHL('A7 D7 A7 A7 D7 D7 A7 A7 E7 D7 A7 E7', 4, 7).map(v => hit(v, [[0, 2], [3, 1]], 4))) },
  guide: { title: 'Guide tones through ii V I', bpm: 76, key: 'C', note: 'Only the third and seventh. The seventh of each chord falls a semitone to the third of the next.', parts: one(GT('Dm7 G7 Cmaj7 Cmaj7', 5, 9).map(v => H(v))) },
  slash: { title: 'A walking bass under open chords', bpm: 84, key: 'C', note: 'C, G/B, Am, Am/G, Fmaj7, C/E, Dm, G. The lowest note walks down step by step from C to D, then G turns it around.', parts: one([G6('C', [null, 3, 2, 0, 1, 0]), G6('G', [null, 2, 0, 0, 0, 3], 'G/B'), G6('Am', [null, 0, 2, 2, 1, 0]), G6('Am7', [3, 0, 2, 2, 1, 0], 'Am/G'), G6('Fmaj7', [null, null, 3, 2, 1, 0]), G6('C', [0, 3, 2, 0, 1, 0], 'C/E'), G6('Dm', [null, null, 0, 2, 3, 1]), G6('G', [3, 2, 0, 0, 0, 3])].map(v => H(v, 4))) },
  bor: { title: 'The minor iv', bpm: 72, key: 'C', note: 'C, F, F minor, C. One note, A to A♭, borrowed from C minor.', parts: one(L('C F Fm C', { group: 3, lo: 3, hi: 9 }).map(v => arp(v, [0, 1, 2, 1, 0, 1, 2, 1]))) },
  bor7: { title: 'Flat seven, rock style', bpm: 104, key: 'D', note: 'D, C, G, D. The C chord comes from D minor and gives the progression its swagger.', parts: one(L('D C G D', { group: 2, lo: 3, hi: 9 }).map(strum)) },
  sec: { title: 'Secondary dominant into ii', bpm: 88, key: 'C', note: 'C, A, Dm, G. The A chord is V of Dm; its C♯ rises one fret to D.', parts: one(L('C A Dm G', { group: 3, lo: 3, hi: 9 }).map(v => hit(v, [[0, 3], [3, 3], [6, 2]]))) },
  sec2: { title: 'Secondary dominant into vi', bpm: 84, key: 'C', note: 'C, E, Am, F. E is V of Am; its G♯ leads up to A.', parts: one(L('C E Am F', { group: 3, lo: 3, hi: 9 }).map(v => arp(v, [0, 1, 2, 1, 0, 1, 2, 1]))) },
  dor: { title: 'Dorian vamp', bpm: 96, key: 'C', note: 'D minor to G major. The B in G is the natural 6 of D dorian.', parts: one(L('Dm G Dm G', { group: 3, lo: 4, hi: 9 }).map(strum)) },
  mix: { title: 'Mixolydian vamp', bpm: 100, key: 'C', note: 'G, F, C, G. The F chord holds the ♭7 of G mixolydian.', parts: one(L('G F C G', { group: 3, lo: 4, hi: 9 }).map(strum)) },
  lyd: { title: 'Lydian float', bpm: 80, key: 'C', note: 'F to G and back, with F as home. The B in G is the ♯4 of F lydian.', parts: one(L('F G F G', { group: 3, lo: 4, hi: 9 }).map(v => arp(v, [0, 1, 2, 1, 2, 1, 0, 1]))) },
  pair: { title: 'F and G triads over A minor', bpm: 92, key: 'C', pass: true, note: 'Up F, up G, then down G, down F. Six notes, no scale runs, and every bar starts on a note of A minor.', parts: one([
    line('Am', [[0, 1, [3, 5]], [1, 1, [2, 6]], [2, 1, [1, 5]], [3, 1, [3, 7]], [4, 1, [2, 8]], [5, 1, [1, 7]], [6, 2, [1, 8]]]),
    line('Am', [[0, 1, [1, 8]], [1, 1, [1, 7]], [2, 1, [2, 8]], [3, 1, [3, 7]], [4, 1, [1, 5]], [5, 1, [2, 6]], [6, 2, [3, 5]]])]) },
  e12f: { title: 'Full arrangement', bpm: 88, key: 'D', fx: true, pedal: true, note: 'Drone, low-mid bed, picked top and a sparse line. Bring parts in one at a time, as you would across a verse and chorus.', parts: [
    { name: 'Drone, open D', bars: D.map(v => ({ c: v.c, n: 8, ev: [[0, 8, [[4, 0]]]] })) },
    { name: 'Bed, A-D-G', bars: DL.map(v => hold(v)) },
    { name: 'Picked, G-B-E', bars: D.map(v => arp(v, [0, 1, 2, 1, 0, 1, 2, 1])) },
    { name: 'Line, high E', bars: [line('D', [[0, 8, [1, 14]]]), line('A', [[0, 8, [1, 12]]]), line('Bm', [[0, 8, [1, 10]]]), line('G', [[0, 4, [1, 10]], [4, 4, [1, 7]]])] }] },
};
