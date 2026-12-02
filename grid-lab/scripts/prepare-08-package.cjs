// Usage from repo root: node grid-lab/scripts/prepare-08-package.cjs <export.json>
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {GridExport:X,GridModel:M}=require('./export-runtime.cjs');
const source=process.argv[2];
if(!source)throw Error('Provide the exported JSON containing saved setting 08.');
const original=fs.readFileSync(source),data=M.decode(JSON.parse(original));
const matches=data.saved.filter(s=>/^(?:세팅|setting)?\s*0?8$/iu.test(s.name.trim()));
assert.equal(matches.length,1,'Exactly one saved setting 08 is required; do not substitute the current state.');
const setting=matches[0],base=setting.state;
const out=path.resolve('font-releases/BYX-08-KR-21');
fs.mkdirSync(path.join(out,'sources'),{recursive:true});
fs.writeFileSync(path.join(out,'sources/setting-08.json'),JSON.stringify({format:'BYX-Grid-Lab',version:2,current:setting,saved:[setting]},null,2));
const corners=[{corner:'Regular',family:'BYX 08 KR Regular',prefix:'BYX08KRRegular',shape:'square',round:0},
 {corner:'Round',family:'BYX 08 KR Round',prefix:'BYX08KRRound',shape:'round',round:.2},
 {corner:'Ultra Round',family:'BYX 08 KR Ultra Round',prefix:'BYX08KRUltraRound',shape:'round',round:.5}];
const weights=[['ExtraLight',200,.6,0],['Light',300,.75,.65],['Regular',400,1,.5],['Medium',500,1.0875,.45],['Bold',700,1.175,.4],['ExtraBold',800,1.2625,.35],['Heavy',900,1.35,.3]],families=[];
for(const corner of corners){
 const folder=corner.corner.replace(/ /g,'-'),dir=path.join(out,folder);fs.mkdirSync(path.join(dir,'sources'),{recursive:true});
 const variants=weights.map(([style,weight,size,bridge])=>{
  const state={...base,shape:corner.shape,round:corner.round,weight:1,size,bridge,join:style==='ExtraLight'?'none':'fillet',straight:style==='ExtraLight'?false:base.straight};
  state.tracking=Number((base.tracking+size-1).toFixed(4));
  return {style,weight,state,koreanStyle:weight<=300?'Thin':weight<=500?'Regular':'Bold'};
 });
 assert.equal(new Set(variants.map(v=>v.state.size)).size,7);
 for(const v of variants){
  const f=X.font(v.state,setting.banks[base.grid],corner.family+' Latin',v.style,v.weight);
  fs.writeFileSync(path.join(dir,'sources/BYX-Latin-'+v.style+'.otf'),Buffer.from(f.toArrayBuffer()));
 }
 fs.writeFileSync(path.join(dir,'sources/variants.json'),JSON.stringify(variants,null,2));
 families.push({...corner,folder,variants});
}
const manifest={settingName:setting.name,settingId:setting.id,sourceSHA256:crypto.createHash('sha256').update(original).digest('hex'),base,families};
fs.writeFileSync(path.join(out,'build-plan.json'),JSON.stringify(manifest,null,2));
console.log(JSON.stringify(manifest,null,2));
