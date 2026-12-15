import {chromium} from 'playwright';import assert from 'node:assert';
const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const ctx=await b.newContext({viewport:{width:390,height:844}});const errs=[];
await ctx.exposeFunction('__save',d=>{globalThis.saved=d});await ctx.exposeFunction('__load',()=>globalThis.saved||null);
await ctx.addInitScript(()=>{let cb;window.claude={use:async n=>n==='user'?{id:async()=>'u1'}:n==='db'?{doc:p=>({set:async d=>{window.__p=p;await __save(d);cb&&cb({exists:true,data:()=>Object.freeze(d),metadata:{fromCache:false}})},onSnapshot:f=>{cb=f;__load().then(d=>f({exists:!!d,data:()=>d,metadata:{fromCache:false}}))}})}:null}});
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));const U=new URL('../index.html',import.meta.url).href;const go=async h=>{await p.evaluate(h=>location.hash=h,h);await p.waitForTimeout(150)};
await p.goto(U+'#explorer');const T=s=>p.locator('main').innerText().then(t=>assert(t.includes(s),s+' missing in '+t.slice(0,600)));
await p.getByRole('button',{name:'Minor',exact:true}).click();await T('C minor');await p.getByRole('button',{name:'All groups'}).click();await p.getByRole('button',{name:'0 to 24'}).click();await p.waitForTimeout(500);await p.locator('.board .dot').nth(20).click();console.log('explorer dots',await p.locator('.board .dot').count(),await p.locator('.detail h3').innerText());
await p.screenshot({path:'test-results/x1.png'});await p.getByRole('button',{name:'Strum'}).click();await p.waitForTimeout(300);
await go('practice');
for(const k of['recall','root','id','conv','place','vl','music']){await p.locator('main select').first().selectOption(k);await p.waitForTimeout(80);
 if(k==='recall'||k==='music'){await p.locator('.q button.pri').first().click();await p.getByRole('button',{name:k==='recall'?'Got it':'Played it cleanly'}).click()}
 else if(k==='root'||k==='conv')await p.locator('.board .dot').first().click();else if(k==='id')await p.locator('.opts button').first().click();
 else if(k==='vl')await p.locator('.chords button').first().click();
 else{for(const [s,f]of[[3,5],[2,5],[1,3]])await p.locator(`.cell[aria-label="String ${s}, fret ${f}"]`).click({force:true});await p.getByRole('button',{name:'Check'}).click()}
 console.log(k,(await p.locator('.fb').innerText()).slice(0,130));if(k==='place')await p.screenshot({path:'test-results/x2.png'});}
await go('lesson-1');await p.locator('.chk input').check();for(const f of await p.locator('.quiz fieldset').all())await f.locator('button').first().click();await T('of 4 correct');
await p.locator('.ex .pri').first().click();await p.waitForTimeout(900);assert.equal(await p.locator('.ex .cur').count()>0,true);assert.equal(await p.locator('.ex .pri').first().innerText(),'Stop');await p.locator('.ex .pri').first().click();
await go('lesson-12');await p.getByRole('button',{name:'Play',exact:true}).last().click();await p.waitForTimeout(500);await p.screenshot({path:'test-results/x3.png'});
await go('progressions');await p.getByRole('button',{name:'A D E'}).click();await p.locator('.chords select').nth(1).selectOption('0');await p.locator('.build select').first().selectOption('6');console.log('lab',(await p.locator('.lab .bar p').last().innerText()));await p.getByRole('button',{name:'Same for all'}).click();await T('semitones');
await go('progress');await p.waitForTimeout(1200);await T('1 of 39 lessons');await T('Claude account');console.log('saved keys',Object.keys(globalThis.saved.skills).length,await p.evaluate(()=>window.__p));await p.screenshot({path:'test-results/x4.png',fullPage:true});
await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(400);await T('1 of 39 lessons');
await p.getByRole('button',{name:'Reset progress'}).click();await p.getByRole('button',{name:'Erase everything'}).click();await p.waitForTimeout(1200);await T('0 of 39');assert.equal(Object.keys(globalThis.saved.skills).length,0);
// audio pitch check
console.log('errors',errs);await b.close();if(errs.length)process.exit(1);
