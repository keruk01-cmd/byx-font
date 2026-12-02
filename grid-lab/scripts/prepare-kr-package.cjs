// Run from repository root. Private source settings and outputs stay local.
const fs=require('node:fs'),path=require('node:path');
const {GridExport:X,GridModel:M}=require('./export-runtime.cjs');
const source=process.argv[2]||'font-releases/BYX-V2-ROUND/setting-V2-ROUND.json';
const out=process.argv[3]||'font-releases/BYX-KR-Round';
const current=M.decode(JSON.parse(fs.readFileSync(source,'utf8'))).current;
current.state.straight=true;
fs.mkdirSync(path.join(out,'sources'),{recursive:true});
fs.writeFileSync(path.join(out,'sources/BYX-settings.json'),JSON.stringify({format:'BYX-Grid-Lab',version:2,current,saved:[]},null,2));
const variants=X.variants(current.state);
for(const v of variants){
 const f=X.font(v.state,current.banks[v.state.grid],'BYX KR Round Latin',v.style,v.weight);
 fs.writeFileSync(path.join(out,'sources/BYX-Latin-'+v.style+'.otf'),Buffer.from(f.toArrayBuffer()));
}
fs.writeFileSync(path.join(out,'sources/variants.json'),JSON.stringify(variants,null,2));
console.log('Prepared '+variants.length+' BYX variants with straight runs enabled.');
