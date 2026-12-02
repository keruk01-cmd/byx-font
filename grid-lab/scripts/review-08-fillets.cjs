const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {GridEngine:E,GridModel:M,GridExport:X,opentype,paper}=require('./export-runtime.cjs');
const {createCanvas,Path2D}=require('@napi-rs/canvas');
const root=path.resolve('font-releases/BYX-08-KR-21'),plan=JSON.parse(fs.readFileSync(path.join(root,'build-plan.json')));
const settings=M.decode(JSON.parse(fs.readFileSync(path.join(root,'sources/setting-08.json')))).current;
const g=settings.banks[settings.state.grid],canvas=createCanvas(2100,2600),ctx=canvas.getContext('2d');
ctx.fillStyle='white';ctx.fillRect(0,0,2100,2600);
const sharp=[];
plan.families.forEach((family,col)=>family.variants.forEach((v,row)=>{
 const x=col*700+25,y=row*360+50;
 ctx.fillStyle='#20241f';ctx.font='18px sans-serif';ctx.fillText(`${family.corner} ${v.style} / S ${v.state.size} / F ${v.state.bridge}`,x,y);
 const bytes=fs.readFileSync(path.join(root,family.folder,'sources/BYX-Latin-'+v.style+'.otf'));
 const f=opentype.parse(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength));
 ctx.fill(new Path2D(E.pathData(f.getPath('BXKM0',x,y+165,150))));
 for(const [i,rows]of [['010','101','010'],['101','010','101'],['100','010','001']].entries()){
  ctx.save();ctx.translate(x+35+i*205,y+220);ctx.scale(36,36);ctx.fill(new Path2D(E.pathData(E.geometry(rows,v.state))));ctx.restore();
 }
 const j=GridFillet.joint(v.state);
 if(v.style==='ExtraLight')assert.equal(v.state.join,'none');
 else if(j.connected){const a=j.tangencies[0].c,b=j.tangencies[j.tangencies.length-1].c;assert(Math.hypot(a[0]-b[0],a[1]-b[1])>2*v.state.bridge,'self-crossing fillet arcs');}
 const scope=new paper.PaperScope();scope.setup(new scope.Size(1,1));
 for(const char of Object.keys(g)){
  const compound=new scope.CompoundPath({pathData:E.pathData(f.charToGlyph(char).path),insert:false});
  for(const contour of compound.children){const curves=contour.curves;for(let i=0;i<curves.length;i++){
   const previous=curves[(i+curves.length-1)%curves.length];
   if(previous.length<1||curves[i].length<1)continue;
   const a=previous.getTangentAtTime(1),b=curves[i].getTangentAtTime(0);
   if(a.length&&b.length){const angle=Math.acos(Math.max(-1,Math.min(1,a.dot(b)/(a.length*b.length))))*180/Math.PI;
    if(angle>120)sharp.push({corner:family.corner,style:v.style,char,angle,x:curves[i].point1.x,y:curves[i].point1.y});
   }
  }}compound.remove();
 }
 scope.remove();
}));
fs.writeFileSync(path.join(root,'fillet-detail.png'),canvas.toBuffer('image/png'));
fs.writeFileSync(path.join(root,'fillet-verification.json'),JSON.stringify({variants:21,glyphs:21*Object.keys(g).length,minimumAdjacentCurveLengthFontUnits:1,sharpTurnsOver120Degrees:sharp.length,locations:sharp},null,2));
console.log(JSON.stringify({sharpTurns:sharp.length,first:sharp.slice(0,12)}));
assert.equal(sharp.length,0,'Inspect unexpected sharp contour junctions before packaging.');
