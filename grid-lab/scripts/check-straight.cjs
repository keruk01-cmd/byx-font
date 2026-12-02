const fs=require('node:fs'),assert=require('node:assert/strict');
const {GridEngine:E,GridExport:X,GridSets:G,GridModel:M,opentype}=require('./export-runtime.cjs');
const {createCanvas,Path2D,GlobalFonts}=require('@napi-rs/canvas');
const canvas=createCanvas(1200,1050),ctx=canvas.getContext('2d');
ctx.fillStyle='#f4f5f0';ctx.fillRect(0,0,1200,1050);
const g=G.generate('5x7'),subset=Object.fromEntries([... 'quic018'].map(c=>[c,g[c]]));
assert.equal(E.clean({}).straight,false);
assert.equal(E.clean({straight:'false'}).straight,false);
const saved=M.initial();saved.state.straight=true;
assert.equal(M.decode({format:'BYX-Grid-Lab',version:2,current:saved,saved:[]}).current.state.straight,true);
let comparisons=0;
for(const shape of ['square','round','circle'])for(const size of [.4,1,1.35])for(const weight of [1,1.55]){
 const s={...E.defaults,shape,round:.3,size,weight,straight:true};
 const r=size*weight/2;
 for(const rows of [['1111'],['1','1','1','1']]){
  const p=new Path2D(E.pathData(E.geometry(rows,s))),horizontal=rows.length===1;
  for(let a=.01;a<3;a+=.03){
   assert(ctx.isPointInPath(p,horizontal?a:0,horizontal?0:a),'continuous centerline');
   assert(ctx.isPointInPath(p,horizontal?a:r-.001,horizontal?r-.001:a),'flat side');
   assert(!ctx.isPointInPath(p,horizontal?a:r+.001,horizontal?r+.001:a),'unchanged stroke thickness');
  }
  if(shape!=='square')assert(!ctx.isPointInPath(p,-r+.001,-r+.001),'rounded terminal');
 }
 assert.equal(E.pathData(E.geometry(['101'],s)),E.pathData(E.geometry(['101'],{...s,straight:false})),'do not bridge missing points');
 for(const straight of [false,true]){
  const settings={...s,straight},raw=E.font(settings,subset),bytes=X.font(settings,subset,'Straight QA').toArrayBuffer(),font=opentype.parse(bytes);
  for(const char of Object.keys(subset)){
   const raster=(path,rule)=>{const c=createCanvas(200,230),x=c.getContext('2d');x.translate(20,175);x.scale(.2,-.2);x.fill(new Path2D(E.pathData(path)),rule);return x.getImageData(0,0,200,230).data;};
   const a=raster(raw.charToGlyph(char).path,'nonzero'),b=raster(font.charToGlyph(char).path,'evenodd');let ink=0,diff=0;
   for(let i=3;i<a.length;i+=4){if(a[i]>127||b[i]>127)ink++;if((a[i]>127)!==(b[i]>127))diff++;}
   assert(diff/Math.max(ink,1)<.035,`${shape} ${size} ${weight} ${straight} ${char}: ${diff/ink}`);comparisons++;
  }
  if(size===1.35&&weight===1.55){
   const row=['square','round','circle'].indexOf(shape),col=straight?1:0,name='StraightReview'+row+col;
   assert(GlobalFonts.register(Buffer.from(bytes),name));
   ctx.fillStyle='#60665b';ctx.font='18px sans-serif';ctx.fillText(`${shape} / straight ${straight} / max size & weight`,col*600+20,row*350+35);
   ctx.font=`100px ${name}`;ctx.fillText('quic08',col*600+20,row*350+160);
   ctx.font=`36px ${name}`;ctx.fillText('quic08',col*600+20,row*350+245);
  }
 }
}
// Check the actual serialized CFF, not only the pre-union geometry. Previously
// 0 lost its lower-left straight side at intermediate sizes; 1 could lose one
// side of its stem. Whole-glyph raster tolerance can hide these local defects.
let stems=0;
for(let n=100;n<=135;n++)for(const weight of [1,1.1,1.55]){
 const s={...E.defaults,shape:'circle',size:n/100,weight,straight:true};
 const bytes=X.font(s,{'0':g['0'],'1':g['1']},'Stem QA').toArrayBuffer(),font=opentype.parse(bytes);
 const radius=s.size*s.weight/2;
 for(const [char,center,from,to]of [['0',0,1,5],['1',2,0,6]]){
  const path=new Path2D(E.pathData(font.charToGlyph(char).path)),left=E.inkMetrics(g[char]).left;
  for(const side of [-1,1])for(let y=from+.05;y<to;y+=.1){
   const x=(center+.8-left+side*(radius-.02))*100;
   assert(ctx.isPointInPath(path,x,650-y*100),`${char}: missing stem edge at size=${s.size}, weight=${weight}, side=${side}, y=${y}`);
  }
  stems++;
 }
}
fs.mkdirSync('.local',{recursive:true});fs.writeFileSync('.local/straight-review.png',canvas.toBuffer('image/png'));
console.log(`${stems} serialized 0/1 glyphs: both stem edges remain straight across intermediate sizes.`);
console.log(`${comparisons} glyph comparisons: straight edges, rounded terminals, gaps, max-size CFF overlaps and settings round trip passed.`);
