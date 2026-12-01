const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
global.window=global;global.opentype=require('opentype.js');
for(const f of ['glyphs','symbols','grids','fillet','engine','model'])vm.runInThisContext(fs.readFileSync('dist/'+f+'.js','utf8'));
const E=GridEngine,G=GridSets,F=GridFillet,M=GridModel;
assert(Object.keys(BASE_GLYPHS).length>=150);
for(let i=32;i<=126;i++)assert(BASE_GLYPHS[String.fromCharCode(i)],'Missing ASCII '+i);
let combinations=0;
const narrow=Array(9).fill('00100'),wide=Array(9).fill('11111'),blank=Array(9).fill('00000');
assert.deepEqual(E.inkMetrics(narrow),{left:2,width:1});
assert.deepEqual(E.inkMetrics(wide),{left:0,width:5});
assert(E.inkMetrics(blank).width>0);
const spacingGlyphs=G.generate('5x7');spacingGlyphs.i=narrow;spacingGlyphs.W=wide;
const spacingFont=opentype.parse(E.font(E.defaults,spacingGlyphs).toArrayBuffer());
assert.equal(spacingFont.charToGlyph('W').advanceWidth-spacingFont.charToGlyph('i').advanceWidth,400);
assert(Math.abs(E.specimen('WW',E.defaults,spacingGlyphs).width-E.specimen('ii',E.defaults,spacingGlyphs).width-8)<1e-9);
assert.equal(spacingFont.charToGlyph('i').getBoundingBox().x1,spacingFont.charToGlyph('W').getBoundingBox().x1);
for(const grid of G.options){const g=G.generate(grid),m=G.metrics(grid);assert(G.valid(g,grid));for(const rows of Object.values(g)){assert.equal(rows.length,m.h+m.d);assert(rows.every(r=>r.length===m.w));}
for(const shape of ['square','round','circle'])for(const join of ['none','fillet','chamfer']){const s=E.clean({grid,shape,join});const f=E.font(s,g),parsed=opentype.parse(f.toArrayBuffer());assert.equal(parsed.numGlyphs,Object.keys(g).length+1);for(const c of 'AgQ09€₩↗★~|')assert(parsed.charToGlyph(c).path.commands.length>0);assert(!/NaN|Infinity/.test(E.svg('Ag?\n₩↗',s,g)));combinations++;}}
const sq=F.joint({...E.defaults,bridge:.22});assert(sq.connected);assert.equal(sq.tangencies.length,2);
for(const t of sq.tangencies){assert(Math.abs(Math.hypot(t.c[0]-t.a[0],t.c[1]-t.a[1])-.22)<1e-6);assert(Math.abs(Math.hypot(t.c[0]-t.b[0],t.c[1]-t.b[1])-.22)<1e-6);}
assert(sq.tangencies.some(t=>Math.abs(t.c[0]-.72)<1e-6&&Math.abs(t.c[1]-.28)<1e-6));
for(const shape of ['square','round','circle'])for(const weight of [.55,1,1.55])for(const size of [.4,.75,1,1.35])for(const bridge of [.05,.22,.5,1]){const s={...E.defaults,shape,weight,size,bridge};const j=F.joint(s);for(const t of j.tangencies)assert(t.error<1e-5);const p=E.geometry(['10','01'],s);assert(!/NaN|Infinity/.test(E.pathData(p)));assert(!/NaN/.test(E.pathData(E.geometry(['01','10'],s))));}
assert(!F.joint({...E.defaults,size:.4,bridge:.05}).connected);
assert(F.joint({...E.defaults,shape:'circle',bridge:.4}).connected);
const packed={format:'BYX-Grid-Lab',version:2,current:M.initial(),saved:[]};packed.current.banks['3x4']=G.generate('3x4');packed.current.banks['3x4'].A[0]='111';packed.current.state.grid='3x4';packed.current.text='TEST ↗';const unpacked=M.decode(JSON.parse(JSON.stringify(packed)));assert.equal(unpacked.current.banks['3x4'].A[0],'111');assert.equal(unpacked.current.text,'TEST ↗');
assert.throws(()=>M.decode({...packed,current:{...packed.current,banks:{'3x4':{A:['bad']}}}}));
const old=M.decode({format:'BYX-Grid-Lab',version:1,state:E.defaults,glyphs:{A:['11111','10001','10001','11111','10001','10001','10001']},saved:[]});assert(G.valid(old.current.banks['5x7'],'5x7'));assert.equal(old.current.banks['5x7'].A[0],'11111');
console.log(combinations+' grid/shape/join OTF round trips, 144 tangency combinations, all ASCII, save/import/migration passed.');
// Render a geometry contact sheet for visual inspection, without browser automation.
const {createCanvas,Path2D}=require('@napi-rs/canvas');const canvas=createCanvas(1400,1000),ctx=canvas.getContext('2d');ctx.fillStyle='#f4f5f0';ctx.fillRect(0,0,1400,1000);
const configs=[{shape:'square',size:1},{shape:'round',round:.22,size:1},{shape:'circle',size:1,bridge:.4},{shape:'square',size:.75,bridge:.4}];
configs.forEach((config,col)=>{['none','fillet','chamfer'].forEach((join,row)=>{const s={...E.defaults,...config,join};ctx.save();ctx.translate(col*350+30,row*250+35);ctx.fillStyle='#20241f';ctx.font='16px sans-serif';ctx.fillText(config.shape+' S'+s.size+' '+join,0,0);ctx.translate(80,70);ctx.scale(75,75);ctx.fill(new Path2D(E.pathData(E.geometry(['10','01'],s))));ctx.restore();});});
G.options.forEach((grid,i)=>{const s={...E.defaults,grid},g=G.generate(grid);ctx.save();ctx.translate(i*195+15,800);ctx.fillStyle='#20241f';ctx.font='16px sans-serif';ctx.fillText(grid,0,0);ctx.translate(0,20);ctx.scale(8,8);ctx.fill(new Path2D(E.pathData(E.specimen('Ag',s,g).path)));ctx.restore();});
fs.mkdirSync('.local',{recursive:true});fs.writeFileSync('.local/geometry-review.png',canvas.toBuffer('image/png'));

