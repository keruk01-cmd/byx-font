const fs=require('node:fs'),assert=require('node:assert/strict'),{JSDOM}=require('jsdom'),opentype=require('opentype.js');
const html=fs.readFileSync('dist/index.html','utf8').replace(/<script[^>]*>[\s\S]*?<\/script>/g,'');
function setup(storage){
const dom=new JSDOM(html,{url:'https://byx.local/',runScripts:'outside-only',pretendToBeVisual:true}),w=dom.window;
w.loadedFonts=[];w.FontFace=class{constructor(family,buffer){this.family=family;this.buffer=buffer;this.font=opentype.parse(buffer);}async load(){return this;}};
Object.defineProperty(w.document,'fonts',{value:{add:f=>w.loadedFonts.push(f),delete:f=>{w.loadedFonts=w.loadedFonts.filter(x=>x!==f);}}});
if(storage)w.localStorage.setItem('byx-grid-v2',storage);
w.paper=require('./export-runtime.cjs').paper;
for(const f of ['opentype.min','glyphs','symbols','grids','fillet','engine','fflate.min','export','model','app'])w.eval(fs.readFileSync('dist/'+f+'.js','utf8'));return dom;}
async function main(){
const dom=setup(),w=dom.window,d=w.document,$=id=>d.getElementById(id),change=id=>$(id).dispatchEvent(new w.Event('change')),input=id=>$(id).dispatchEvent(new w.Event('input')),points=()=>[...$('glyph-editor').querySelectorAll('button')];
await new Promise(r=>setTimeout(r,0));assert.equal(w.loadedFonts.length,1);assert($('sample').style.fontFamily.includes('BYXLive'));assert.equal($('preview'),null);assert.equal($('glyph-preview'),null);assert.equal($('sample').wrap,'soft');
$('sample').focus();$('sample').value='CUSTOM ↗ ₩\n0123';$('sample').setSelectionRange(5,5);input('sample');
$('grid-size').value='3x4';change('grid-size');assert.equal(points().length,18);assert.equal($('sample').selectionStart,5);assert.equal($('sample').selectionEnd,5);
const first=points()[0],before=first.getAttribute('aria-pressed'),path=$('glyph-editor').querySelector('path').getAttribute('d');first.focus();first.click();
assert.notEqual(points()[0].getAttribute('aria-pressed'),before);assert.notEqual($('glyph-editor').querySelector('path').getAttribute('d'),path);assert.equal(d.activeElement,first);
$('grid-size').value='6x9';change('grid-size');assert.equal(points().length,72);
$('grid-size').value='3x4';change('grid-size');assert.notEqual(points()[0].getAttribute('aria-pressed'),before);
$('straight').checked=true;change('straight');
$('setting-name').value='My 3x4';$('save').click();assert.equal($('count').textContent,'1');
const stored=w.localStorage.getItem('byx-grid-v2'),data=JSON.parse(stored);assert.equal(data.saved[0].text,'CUSTOM ↗ ₩\n0123');assert.equal(data.saved[0].state.grid,'3x4');
assert.equal(data.saved[0].state.straight,true);
$('grid-size').value='8x12';change('grid-size');$('saved').querySelector('button').click();assert.equal($('grid-size').value,'3x4');assert.equal($('sample').value,'CUSTOM ↗ ₩\n0123');
const fresh=setup(stored);assert.equal(fresh.window.document.getElementById('grid-size').value,'3x4');assert.equal(fresh.window.document.getElementById('sample').value,'CUSTOM ↗ ₩\n0123');
assert.equal(fresh.window.document.getElementById('straight').checked,true);
const st=d.createElement('style');st.textContent=fs.readFileSync('dist/style.css','utf8');d.head.append(st);
assert.equal(w.getComputedStyle(points()[0]).width,'24px');assert.equal(w.getComputedStyle(points()[0]).backgroundColor,'rgba(0, 0, 0, 0)');
assert.equal(w.getComputedStyle($('sample')).overflowWrap,'anywhere');assert.equal(w.getComputedStyle($('sample')).whiteSpace,'pre-wrap');
d.querySelector('[data-char="I"]').click();assert.equal(w.getComputedStyle(points()[0]).width,'24px');
$('saved').querySelectorAll('button')[2].click();assert.equal($('count').textContent,'0');$('undo').click();assert.equal($('count').textContent,'1');
for(const [key,value]of [['weight','1.25'],['size','0.75'],['tracking','1.7'],['zoom','120']]){const field=$(key+'-out');assert.equal(field.type,'number');field.value=value;input(key+'-out');field.dispatchEvent(new w.Event('blur'));assert.equal(field.valueAsNumber,Number(value));}
$('weight-out').value='99';input('weight-out');assert.equal($('weight-out').getAttribute('aria-invalid'),'true');$('weight-out').dispatchEvent(new w.Event('blur'));assert.equal($('weight-out').valueAsNumber,1.55);
$('weight-out').value='';$('weight-out').dispatchEvent(new w.Event('blur'));assert.equal($('weight-out').valueAsNumber,1.55);
const pointShape=w.GridFillet.shape({...w.GridEngine.defaults,weight:1.4});assert.equal(pointShape.w,pointShape.h);
await new Promise(r=>setTimeout(r,70));assert.equal(w.loadedFonts.length,1);assert($('sample').style.fontFamily.includes(w.loadedFonts[0].family));
const sample=d.getElementById('sample');sample.focus();sample.setSelectionRange(2,4);const face=w.loadedFonts[0];
sample.value='Other text';sample.setSelectionRange(2,4);input('sample');await new Promise(r=>setTimeout(r,70));
assert.equal(w.loadedFonts[0],face,'Typing alone must not rebuild the font');assert.equal(sample.selectionStart,2);assert.equal(sample.selectionEnd,4);
const invalid='{broken-json',broken=setup(invalid);broken.window.document.getElementById('sample').value='New work';broken.window.document.getElementById('sample').dispatchEvent(new broken.window.Event('input'));broken.window.dispatchEvent(new broken.window.Event('pagehide'));assert.equal(broken.window.localStorage.getItem('byx-grid-v2'),invalid,'Unreadable original must never be overwritten');await new Promise(r=>setTimeout(r,0));broken.window.close();
const backupBefore=w.localStorage.getItem('byx-grid-v2');$('setting-name').value='Backup check';$('save').click();assert.equal(w.localStorage.getItem('byx-grid-v2-backup'),backupBefore);assert(w.localStorage.getItem('byx-grid-v2-last-with-saved'));
const external=JSON.stringify({...JSON.parse(w.localStorage.getItem('byx-grid-v2')),externalMarker:'another tab'});w.localStorage.setItem('byx-grid-v2',external);$('sample').value='stale tab edit';input('sample');w.dispatchEvent(new w.Event('pagehide'));assert.equal(w.localStorage.getItem('byx-grid-v2'),external,'Stale tabs must not overwrite newer storage');
dom.window.close();fresh.window.close();
console.log('DOM: live generated font, native textarea caret/selection, wrapping CSS, direct point editing/focus, stale font replacement, saves and numeric inputs passed.');
}
main().catch(e=>{console.error(e);process.exitCode=1;});

