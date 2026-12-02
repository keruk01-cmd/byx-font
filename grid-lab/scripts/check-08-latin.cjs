const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {GridEngine:E,GridModel:M,opentype}=require('./export-runtime.cjs');
const {createCanvas,Path2D}=require('@napi-rs/canvas');
const root=path.resolve('font-releases/BYX-08-KR-21');
const plan=JSON.parse(fs.readFileSync(path.join(root,'build-plan.json'),'utf8'));
const setting=M.decode(JSON.parse(fs.readFileSync(path.join(root,'sources/setting-08.json'),'utf8'))).current;
const glyphs=setting.banks[setting.state.grid];
function raster(p,rule){
 const c=createCanvas(660,900),ctx=c.getContext('2d');ctx.translate(45,540);ctx.scale(.75,-.75);
 ctx.fill(new Path2D(E.pathData(p)),rule);return ctx.getImageData(0,0,c.width,c.height).data;
}
let checked=0,worst=0,worstCase='';
for(const family of plan.families)for(const v of family.variants){
 const raw=E.font(v.state,glyphs),b=fs.readFileSync(path.join(root,family.folder,'sources/BYX-Latin-'+v.style+'.otf'));
 const out=opentype.parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength));
 for(const char of Object.keys(glyphs)){
  const a=raster(raw.charToGlyph(char).path,'nonzero'),b=raster(out.charToGlyph(char).path,'evenodd');let ink=0,diff=0;
  for(let i=3;i<a.length;i+=4){if(a[i]>127||b[i]>127)ink++;if((a[i]>127)!==(b[i]>127))diff++;}
  const ratio=diff/Math.max(ink,1),label=family.corner+' '+v.style+' '+char;
  if(ratio>worst){worst=ratio;worstCase=label;}
  assert(ratio<.035,label+': '+(ratio*100).toFixed(2)+'% silhouette mismatch');checked++;
 }
}
fs.writeFileSync(path.join(root,'latin-verification.json'),JSON.stringify({checked,worstPixelDifference:worst,worstCase},null,2));
console.log(`${checked} Latin glyph silhouettes passed; worst ${(worst*100).toFixed(2)}% (${worstCase}).`);
