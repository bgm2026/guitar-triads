import * as E from '../src/engine.js'; import assert from 'node:assert';
const eq=(c,g,fr)=>{const s=fr.map(f=>f.join('-'));const got=[0,1,2].map(i=>E.voicings(E.ch(c),g).filter(v=>v.inv===i).map(v=>E.fstr(v).replace(/‑/g,'-')));s.forEach((x,i)=>assert(got[i].includes(x),c+g+' '+x+' got '+got[i]))};
eq('C',3,[[5,5,3],[9,8,8],[12,13,12]]);eq('Cm',3,[[5,4,3],[8,8,8],[12,13,11]]);eq('C',2,[[10,9,8],[2,0,1],[5,5,5]]);eq('C',1,[[3,2,0],[7,5,5],[10,10,9]]);eq('C',0,[[8,7,5],[12,10,10],[3,3,2]]);
let n=0;
for(const q of E.TRI)for(let r=0;r<12;r++){const c=E.chord(r,q);assert.equal(E.parseNote(c.names[0]).pc,r);c.names.forEach((x,i)=>{const p=E.parseNote(x.replace('𝄪','##'));assert.equal(p.pc,c.pcs[i],x)});
 for(let g=0;g<4;g++){const vs=E.voicings(c,g);
  // independent brute force of every close triad
  let bf=new Set();for(let a=0;a<25;a++)for(let b=0;b<25;b++)for(let d=0;d<25;d++){const m=[E.TUNING[g]+a,E.TUNING[g+1]+b,E.TUNING[g+2]+d];if(m[0]<m[1]&&m[1]<m[2]&&m[2]-m[0]<12&&new Set(m.map(x=>x%12)).size===3&&m.every(x=>c.pcs.includes(x%12)))bf.add([a,b,d].join('-'))}
  assert.deepEqual([...bf].sort(),vs.map(v=>E.fstr(v).replace(/‑/g,'-')).sort());
  for(const v of vs){n++;assert(v.close&&v.span<=4,v.id);assert.equal(v.inv,c.pcs.indexOf(Math.min(...v.notes.map(x=>x.m))%12));assert.equal(v.group,g);
   if(v.hi<=12)assert(vs.some(w=>w.frets.every((f,i)=>f===v.frets[i]+12)));}}}
for(const f in E.CAGED)for(const q of['maj','min'])for(let r=0;r<12;r++){const x=E.caged(f,E.chord(r,q));assert(x.notes.every(n=>n.tone>=0),f+q);assert.equal(new Set(x.notes.map(n=>n.tone)).size,3);if(!r)console.log(f,q,x.notes.map(n=>n.f).join(','),x.inside.map(v=>v.group+':'+v.inv).join(' '))}
for(const m of['maj','min'])console.log([...Array(12).keys()].map(p=>E.keyOf(p,m)).map(k=>k.chords.map(c=>c.name).join(' ')).join('\n'));
for(const q of E.TRI)console.log(q,[...Array(12).keys()].map(p=>E.chord(p,q).names.join('')).join(' '));
for(const p of['C G Am F','G D Em C','Am F C G','Dm G C','A D E','Em C G D'])for(const g of[0,1,2,3])for(const lo of[0,5,9]){const cs=p.split(' ').map(E.ch);const a=E.lead(cs,{group:g,lo,hi:lo+6}),b=E.lead(cs,{group:g,lo,hi:lo+6,fixed:true,start:0});if(g==3)console.log(p,g,lo,a.map(v=>E.fstr(v).replace(/‑/g,'-')).join(' '),E.total(a),'vs',E.total(b));
 // brute-force optimality with the region ignored
 const u=E.lead(cs,{group:g,lo:0,hi:24});const best=(i,prev)=>i===cs.length?0:Math.min(...E.voicings(cs[i],g).map(v=>(prev?E.dist(prev,v):0)+best(i+1,v)));assert.equal(E.total(u),best(0,null));}
console.log('voicings checked',n);
import {EX} from '../src/examples.js';
for(const[k,e]of Object.entries(EX)){const key=E.keyOf(E.parseNote(e.key).pc,'maj');assert(!/—/.test(e.title+e.note));
 const len=e.parts.map(p=>p.bars.reduce((t,b)=>t+b.n,0));assert(len.every(x=>x===len[0]),k);
 e.parts.forEach(p=>{const drone=/Drone/.test(p.name);p.bars.forEach((b,i)=>{let first=true;b.ev.forEach(([t,d,ns])=>{assert(t>=0&&t+d<=b.n,k+i);assert(ns.length);assert.equal(new Set(ns.map(n=>n[0])).size,ns.length);
  const fr=ns.map(n=>n[1]).filter(Boolean);assert(!fr.length||Math.max(...fr)-Math.min(...fr)<=4,k);
  ns.forEach(([st,f])=>{const pc=E.midi(6-st,f)%12;const ok=b.c.pcs.includes(pc);if(!ok&&!drone){assert(e.pass&&!first&&key.pcs.includes(pc),`${k} bar ${i} ${b.c.name} string ${st} fret ${f}`)}});first=false;});});
  if(p===e.parts[0])console.log(k,p.bars.map(b=>b.c.name).join(' '));});}
console.log(E.ascii(EX.e9c.parts[0].bars));console.log(E.ascii(EX.e11.parts[0].bars));console.log(E.ascii(EX.e12a.parts[0].bars));
// Extended course: seventh-chord voicings, shells, scales, CAGED, circle and harmony.
{const ok=(c,v)=>{v.notes.forEach(n=>assert.equal(E.midi(n.s,n.f)%12,c.pcs[n.tone],c.name));};
 for(const q of E.SEV)for(let r=0;r<12;r++){const c=E.chord(r,q);
  for(const kind of['drop2','drop3'])E.SETS[kind].forEach((st,j)=>{const vs=E.drops(c,kind,j);assert(vs.length>=4,c.name+kind+j);vs.forEach(v=>{ok(c,v);assert.equal(new Set(v.notes.map(n=>n.tone)).size,4);assert(v.hi-v.lo<=5,c.name+E.fstr(v));assert.deepEqual(v.set,st);});});
  if(q!=='dim7'&&q!=='hdim')assert(E.shells(c).length,c.name+' shells');E.shells(c).forEach(v=>{ok(c,v);assert.deepEqual(new Set(v.notes.map(n=>n.tone)),new Set([0,1,3]))});}
 assert.deepEqual(E.pickDrop(E.ch('Cmaj7'),'drop2',2,0).notes.map(n=>n.f),[10,12,12,12]);assert.deepEqual(E.pickDrop(E.ch('Cmaj7'),'drop3',0,0).notes.map(n=>n.f),[8,9,9,8]);
 for(let r=0;r<12;r++)for(const q of['maj','min']){const bx=E.pentaBoxes(r,q);assert.equal(bx.length,5);const iv=E.PENTA_IV[q].map(i=>(i+r)%12);
  bx.forEach(b=>{assert.equal(b.notes.length,12);b.notes.forEach(n=>assert(iv.includes(E.midi(n.s,n.f)%12)));for(let s=0;s<6;s++)assert.equal(b.notes.filter(n=>n.s===s).length,2);
   const p=b.notes.map(n=>E.midi(n.s,n.f));p.slice(1).forEach((x,i)=>assert(x>p[i],'ascending'));});
  E.scalePositions(r,q).forEach(b=>{const sc=(q==='maj'?E.MODES.ionian:E.MODES.aeolian).map(i=>(i+r)%12);assert(b.notes.length>=15&&b.notes.length<=18,b.notes.length);b.notes.forEach(n=>assert(sc.includes(E.midi(n.s,n.f)%12)));const p=b.notes.map(n=>E.midi(n.s,n.f));p.slice(1).forEach((x,i)=>assert(x>p[i]));assert(b.hi-b.lo<=5,'span');});
  E.threeNps(r,q==='maj'?E.MODES.ionian:E.MODES.aeolian).forEach(b=>{for(let s=0;s<6;s++)assert.equal(b.notes.filter(n=>n.s===s).length,3);});}
 const fm=x=>x.map(v=>v.form+v.shift).join(' ');assert.equal(fm(E.cagedChain(E.ch('C'))).startsWith('C0 A3 G5 E8 D10'),true);
 assert.deepEqual(E.CIRCLE.slice(0,3),[0,7,2]);const rm=n=>E.relMinor(E.keyOf(E.parseNote(n).pc,'maj')).notes[0];assert.equal(rm('E♭'),'C');assert.equal(rm('F♯'),'D♯');assert.equal(rm('A'),'F♯');
 assert.equal(E.secondary(E.keyOf(0,'maj'),1).name,'A');assert.equal(E.secondary(E.keyOf(0,'maj'),4).name,'D');
 assert.deepEqual(E.borrowed(0).map(x=>x.c.name),['E♭','Fm','A♭','B♭']);
 assert.deepEqual(E.modeOf(2,'dorian').notes,['D','E','F','G','A','B','C']);
 console.log('extended checks ok');}
