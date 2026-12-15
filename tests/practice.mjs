import {build} from 'esbuild';import assert from 'node:assert';import fs from 'node:fs';
fs.writeFileSync('src/_t.js',`export * from './practice.jsx';export {PLAN,recs} from './progress.jsx';export {LESSONS} from './lessons.jsx';export {ALL,MODULES} from './course.jsx';export {EX} from './examples.js';export * as E from './engine.js';export {merge,blank} from './store.js';`);
await build({entryPoints:['src/_t.js'],bundle:true,outfile:'test-results/t.mjs',format:'esm',platform:'node',packages:'external',logLevel:'error'});fs.unlinkSync('src/_t.js');
const {make,judgePlace,SKILLS,PLAN,LESSONS,ALL,MODULES,EX,E,merge,blank}=await import('../test-results/t.mjs');
for(const k in SKILLS)for(const d of[0,1,2])for(const g of[-1,0,1,2,3])for(let i=0;i<400;i++){const Q=make(k,d,g);assert(Q);if(g>=0&&Q.g!=null)assert.equal(Q.g,g);
 if(Q.v){assert(Q.v.close&&Q.v.span<=4);if(d==0)assert(!Q.v.open)}
 if(k=='id')assert.equal(Q.opts.filter(o=>o[0]===Q.ans).length,1);
 if(k=='conv'){const diff=Q.v.notes.map((n,j)=>Q.v2.notes[j].f-n.f).filter(Boolean);assert.deepEqual(diff.map(Math.abs),[1]);assert.equal(Q.v2.inv,Q.v.inv)}
 if(k=='vl'){assert(Q.opts.some(o=>E.dist(Q.from,o)===Q.best));assert.equal(new Set(Q.opts.map(o=>o.id)).size,Q.opts.length)}
 if(k=='music')assert(Q.sol.every(v=>E.inRange(v,Q.lo,Q.hi)));
 if(k=='place'){const v=E.pick(Q.c,Q.g??3,Q.inv??0);assert.equal(judgePlace(Q,v.notes).p,1);}}
const Q={c:E.ch('C'),g:3,inv:0};
for(const s of[[[3,5],[4,5],[5,3]],[[3,9],[4,8],[5,8]],[[1,3],[2,5],[4,5]],[[3,5],[4,5],[5,8]],[[3,5],[4,4],[5,3]]]){console.log(judgePlace(Q,s.map(([s,f])=>({s,f}))))}
PLAN.forEach((w,i)=>{assert.equal(w[1].length,6);w[1].forEach(([t,to,...ts])=>{const m=ts.reduce((a,b)=>a+b[0],0);assert(m>=10&&m<=15,t+m)})});
ALL.forEach((L,i)=>{const m=L.exs.reduce((a,b)=>a+parseInt(b[0]),0);assert(m>=10&&m<=15,L.id+' '+m);L.ex.forEach(e=>assert(EX[e]));assert(L.quiz.length===4&&L.goals&&L.pat)});
console.log('unused ex',Object.keys(EX).filter(k=>!ALL.some(L=>L.ex.includes(k))));
assert.equal(new Set(ALL.map(L=>L.id)).size,ALL.length,'duplicate lesson id');ALL.slice(0,12).forEach((L,i)=>assert.equal(L.id,String(i+1)));
const txt=JSON.stringify(ALL.map(L=>[L.t,L.s,L.goals,L.pat,L.exs,L.quiz]));assert(!/[\u2014]/.test(txt),'em dash');console.log('lessons',ALL.length,'modules',MODULES.length);
// claim: any ~6-fret window holds every chord of a key
let bad=0;for(const m of['maj','min'])for(let p=0;p<12;p++)for(let lo=0;lo<=12;lo++)for(const c of E.keyOf(p,m).chords)if(!E.allVoicings(c).some(v=>E.inRange(v,lo,lo+5)))bad++;console.log('six-fret windows missing a chord',bad);
const a=blank(),b=blank();a.done[1]={v:true,t:5};b.done[2]={v:true,t:6};b.done[1]={v:false,t:9};const m=merge(a,b);assert(m.done[2].v&&!m.done[1].v);assert.deepEqual(merge(a,b),merge(b,a));b.epoch=7;assert.equal(merge(a,b).done[1].v,false);
