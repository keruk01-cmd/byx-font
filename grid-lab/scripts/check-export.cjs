const fs=require('node:fs'),assert=require('node:assert/strict');
const {GridEngine:E,GridExport:X,GridSets:G,GridModel:M,opentype,fflate}=require('./export-runtime.cjs');
const {createCanvas,Path2D,GlobalFonts}=require('@napi-rs/canvas');
const source=process.argv[2]?M.decode(JSON.parse(fs.readFileSync(process.argv[2]))).current:{state:{...E.defaults,weight:1.1,bridge:.5,tracking:.3},banks:{'5x7':G.generate('5x7')}};
const s=source.state,g=source.banks[s.grid],family='BYX Export QA';
const files=fflate.unzipSync(X.bundle(s,g,family));
const sheet=createCanvas(1400,1000),ctx=sheet.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,1400,1000);ctx.fillStyle='#20241f';
let compared=0,worst=0;
function pixels(path,rule){const c=createCanvas(660,750),x=c.getContext('2d');x.translate(45,540);x.scale(.75,-.75);x.fill(new Path2D(E.pathData(path)),rule);return x.getImageData(0,0,660,750).data;}
for(const [i,v]of X.variants(s).entries()){
 const bytes=files['BYXExportQA-'+v.style+'.otf'],parsed=opentype.parse(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength));
 assert.equal(parsed.tables.os2.usWeightClass,v.weight);
 assert.equal(parsed.getEnglishName('preferredFamily'),family);
 assert.equal(parsed.getEnglishName('preferredSubfamily'),v.style);
 assert.equal(parsed.tables.os2.fsSelection,v.style==='Bold'?32:64);
 assert.equal(parsed.tables.head.macStyle,v.style==='Bold'?1:0);
 assert.equal(parsed.numGlyphs,Object.keys(g).length+1);
 const raw=E.font(v.state,g);
 for(const char of Object.keys(g)){
  const a=pixels(raw.charToGlyph(char).path,'nonzero'),b=pixels(parsed.charToGlyph(char).path,'evenodd');
  let mismatch=0,ink=0;
  for(let k=3;k<a.length;k+=4){if(a[k]>127||b[k]>127)ink++;if((a[k]>127)!==(b[k]>127))mismatch++;}
  const ratio=mismatch/Math.max(ink,1);worst=Math.max(worst,ratio);
  assert(ratio<.035,`${v.style} ${char}: outline changed ${(ratio*100).toFixed(2)}%`);compared++;
 }
 assert(GlobalFonts.register(Buffer.from(bytes),'QA'+i));
 ctx.font='18px sans-serif';ctx.fillText(v.style+' / '+v.weight+' / module '+v.state.weight,30,45+i*240);
 ctx.font='54px QA'+i;ctx.fillText('BYX Grid matters. Aa Bb Gg Qq 0123456789',30,115+i*240);
 ctx.font='28px QA'+i;ctx.fillText('The quick brown fox jumps over the lazy dog.',30,175+i*240);
}
// Curved outlines and reflected diagonal connectors retain their silhouette.
for(const shape of ['round','circle'])for(const join of ['fillet','chamfer']){
 const state={...s,shape,join,round:.3},p=E.transform(E.geometry(['101','010','101'],state),100,80,650,true);
 const a=pixels(p,'nonzero'),b=pixels(X.cleanPath(p),'evenodd');let mismatch=0,ink=0;
 for(let k=3;k<a.length;k+=4){if(a[k]>127||b[k]>127)ink++;if((a[k]>127)!==(b[k]>127))mismatch++;}
 assert(mismatch/ink<.035,shape+' '+join+' silhouette');
}
assert.throws(()=>X.variants({...s,weight:1.55}));
// Exact circle tangencies previously produced reversed internal contours in
// the merged CFF even though the nonzero SVG preview looked correct.
for(const char of ['&','X']){
 const state={...E.defaults,shape:'round',round:.5,size:1,weight:1,bridge:.5,straight:true};
 const raw=E.font(state,g),bytes=X.font(state,{[char]:g[char]},'Tangency QA').toArrayBuffer(),parsed=opentype.parse(bytes);
 const a=pixels(raw.charToGlyph(char).path,'nonzero'),b=pixels(parsed.charToGlyph(char).path,'evenodd');let mismatch=0,ink=0;
 for(let k=3;k<a.length;k+=4){if(a[k]>127||b[k]>127)ink++;if((a[k]>127)!==(b[k]>127))mismatch++;}
 assert(mismatch/ink<.01,`${char}: exact tangency changed the silhouette by ${100*mismatch/ink}%`);
}
fs.mkdirSync('.local',{recursive:true});fs.writeFileSync('.local/export-review.png',sheet.toBuffer('image/png'));
console.log(`${compared} exported glyphs: original nonzero vs cleaned CFF even-odd fill; max raster difference ${(worst*100).toFixed(2)}%. Names, weight classes, style linking and native font rendering passed.`);
