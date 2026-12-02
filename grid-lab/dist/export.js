/* Static CFF export: remove overlapping contours, preserve cubic curves. */
(function(){
const scope=new paper.PaperScope();scope.setup(new scope.Size(1,1));
function cleanPath(path){
 if(!path.commands.length)return path;
 const source=new scope.CompoundPath({pathData:GridEngine.pathData(path),insert:false});
 let result;
 try{
  // Union simple components in turn. Self-union of an already overlapping
  // CompoundPath can misclassify coincident module edges as holes.
  for(const child of source.children){
   // Resolve exact tangencies before the boolean union. At font-unit scale
   // this one-part-per-million overlap is below .001 units, well below
   // the final integer quantization step. Without it, touching circular runs
   // can leave reversed internal contours (notably Ultra Round '&' and 'X').
   child.scale(1.000001,child.bounds.center);
   if(!result){result=child.clone({insert:false});continue;}
   const next=result.unite(child,{insert:false});result.remove();result=next;
  }
  const out=new opentype.Path();
  const contours=result.children||[result];
  for(const contour of contours){
   if(!contour.segments.length)continue;
   out.moveTo(contour.firstSegment.point.x,contour.firstSegment.point.y);
   for(const curve of contour.curves){
    const v=curve.values;
    if(curve.isStraight())out.lineTo(v[6],v[7]);
    else out.curveTo(v[2],v[3],v[4],v[5],v[6],v[7]);
   }
   out.close();
  }
  // Quantize absolute coordinates once. CFF stores integer relative deltas;
  // independently rounded fractional deltas otherwise accumulate drift.
  for(const command of out.commands)for(const key of ['x','y','x1','y1','x2','y2'])if(key in command)command[key]=Math.round(command[key]);
  return out;
 }finally{source.remove();if(result)result.remove();}
}
function font(state,glyphs,family,style='Regular',weight=400){
 const linked=style==='Regular'||style==='Bold';
 const legacyFamily=linked?family:family+' '+style;
 const f=GridEngine.font(state,glyphs,legacyFamily,{cleanPath,styleName:style==='Bold'?'Bold':'Regular',weightClass:weight});
 // Legacy four-style families coexist with the full typographic family.
 f.weightClass=style==='Bold'?700:400;
 f.tables.os2.usWeightClass=weight;
 f.tables.os2.fsSelection=style==='Bold'?32:64;
 for(const names of Object.values(f.names)){
  names.preferredFamily={en:family};names.preferredSubfamily={en:style};
  names.fullName={en:family+' '+style};
  names.postScriptName={en:(family.replace(/[^A-Za-z0-9]/g,'').slice(0,45)||'BYX')+'-'+style};
 }
 return f;
}
function variants(state){
 if(state.weight>1.52)throw Error('4종 굵기를 구분하려면 기준 굵기를 1.52 이하로 조절해주세요.');
 return [['Regular',400,0],['Bold',700,1/3],['ExtraBold',800,2/3],['Heavy',900,1]].map(([style,weight,t])=>{
  const s={...state,weight:Number((state.weight+(1.55-state.weight)*t).toFixed(3))};
  // Preserve at least the Regular's ink gap as the modules grow.
  s.tracking=Number((state.tracking+state.size*(s.weight-state.weight)).toFixed(3));
  return {style,weight,state:s};
 });
}
function bundle(state,glyphs,family){
 const files={},manifest={family,base:state,variants:[]};
 for(const v of variants(state)){
  const filename=family.replace(/[^A-Za-z0-9-]/g,'')+'-'+v.style+'.otf';
  files[filename]=new Uint8Array(font(v.state,glyphs,family,v.style,v.weight).toArrayBuffer());
  manifest.variants.push({...v,filename});
 }
 files['font-settings.json']=fflate.strToU8(JSON.stringify({...manifest,glyphs},null,2));
 return fflate.zipSync(files);
}
window.GridExport={cleanPath,font,variants,bundle};
})();
