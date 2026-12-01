(function(){
const clone=x=>JSON.parse(JSON.stringify(x));
function initial(){return {state:{...GridEngine.defaults},banks:{'5x7':GridSets.generate('5x7')},text:'Grid matters.\nAa Bb 012345',view:{zoom:90,grid:true,dark:false}};}
function normalize(v,legacy=false){if(!v||typeof v!=='object')throw Error('설정 데이터가 없습니다.');const state=GridEngine.clean(v.state),banks={};if(legacy){state.grid='5x7';banks['5x7']=GridSets.migrate(v.glyphs);}else{if(!v.banks||typeof v.banks!=='object')throw Error('그리드 데이터가 없습니다.');for(const [key,g]of Object.entries(v.banks)){if(!GridSets.options.includes(key)||!GridSets.valid(g,key))throw Error('올바르지 않은 그리드 데이터: '+key);banks[key]=clone(g);}}
if(!banks[state.grid])banks[state.grid]=GridSets.generate(state.grid);
return {state,banks,text:typeof v.text==='string'?v.text.slice(0,300):'Grid matters.',view:{zoom:Math.max(30,Math.min(160,Number(v.view?.zoom)||90)),grid:v.view?.grid!==false,dark:!!v.view?.dark}};}
function decode(d){if(d.format!=='BYX-Grid-Lab'||![1,2].includes(d.version))throw Error('BYX 세팅 JSON 파일이 아닙니다.');const legacy=d.version===1;const current=normalize(legacy?d:d.current,legacy);if(!Array.isArray(d.saved)||d.saved.length>24)throw Error('저장 세팅은 최대 24개입니다.');const saved=d.saved.map((v,i)=>({id:String(v.id||'import-'+Date.now()+'-'+i),name:String(v.name||'세팅 '+(i+1)).slice(0,50),...normalize(v,legacy)}));return {current,saved};}
window.GridModel={initial,normalize,decode,clone};
})();
