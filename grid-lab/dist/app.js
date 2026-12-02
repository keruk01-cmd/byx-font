const E=GridEngine,M=GridModel,$=id=>document.getElementById(id),clone=M.clone;
let current=M.initial(),saved=[],selected='A',category='영문',refFont=null,toastTimer,saveTimer,frame;
let liveFace=null,liveFontKey='',liveFontRevision=0;
function resizeSample(){const box=$('sample');box.style.height='auto';box.style.height=Math.max(260,box.scrollHeight+4)+'px';}
async function updateLiveFont(s,g){
const key=JSON.stringify([s,g]);if(key===liveFontKey)return;liveFontKey=key;
const revision=++liveFontRevision;
if(typeof FontFace==='undefined'||!document.fonts){$('live-font-status').textContent='이 브라우저는 실시간 폰트 로딩을 지원하지 않습니다. 최신 Chrome 또는 Edge에서 열어주세요.';return;}
$('live-font-status').textContent='폰트 갱신 중…';
try{
const family='BYXLive'+revision,buffer=GridExport.font(s,g,family).toArrayBuffer(),face=new FontFace(family,buffer);
await face.load();if(revision!==liveFontRevision)return;
document.fonts.add(face);$('sample').style.fontFamily='"'+family+'", sans-serif';
if(liveFace)document.fonts.delete(liveFace);liveFace=face;
$('live-font-status').textContent='현재 폰트로 직접 입력 · 자동 줄바꿈 · Enter로 줄바꿈';
resizeSample();
}catch(error){if(revision!==liveFontRevision)return;liveFontKey='';$('live-font-status').textContent='실시간 폰트 적용 실패: '+error.message;}
}
window.addEventListener('resize',resizeSample);
let recovery='',storageBlocked=false,storageBaseline=null;
try{const raw=localStorage.getItem('byx-grid-v2');storageBaseline=raw;if(raw){const d=M.decode(JSON.parse(raw));current=d.current;saved=d.saved;}else{const old=localStorage.getItem('byx-grid-v1');if(old){const d=M.decode({format:'BYX-Grid-Lab',version:1,...JSON.parse(old)});current=d.current;saved=d.saved;recovery='이전 세팅과 편집 글자를 가져왔습니다.';}}}catch{storageBlocked=true;recovery='기존 세팅을 읽지 못했습니다. 덮어쓰기를 차단했습니다. 현재 작업은 JSON 파일로 저장할 수 있습니다.';}
let recoveredMarker=null;
try{
const bundle=window.BYX_LOCAL_RECOVERY,marker='byx-restored-'+bundle?.id;
if(bundle&&!storageBlocked&&!localStorage.getItem(marker)){
const restored=M.decode(bundle.data),hadSaved=saved.length>0;
if(!hadSaved)current=restored.current;
for(const item of restored.saved){if(saved.length<24&&!saved.some(s=>s.id===item.id))saved.push(item);}
recoveredMarker=marker;recovery='복구한 세팅 3개를 자동으로 불러왔습니다.';
}
}catch{recovery='자동 복구 파일을 읽지 못했습니다. JSON 파일 불러오기를 이용해주세요.';}
const state=()=>current.state,glyphs=()=>current.banks[state().grid];
// Numeric entry and range controls share one value; unfinished typing is retained.
for(const k of ['weight','size','round','bridge','tracking','zoom']){
const range=$(k),old=$(k+'-out'),field=document.createElement('input');
field.id=k+'-out';field.type='number';field.className='number-value';field.min=range.min;field.max=range.max;field.step=range.step||'1';
field.setAttribute('aria-label',({weight:'굵기',size:'포인트 크기',round:'모서리 반경',bridge:'필렛 반경',tracking:'자간',zoom:'미리보기 크기'})[k]+' 숫자 입력');
field.title=range.min+' ~ '+range.max;old.replaceWith(field);
const commit=final=>{const n=field.valueAsNumber,min=+field.min,max=+field.max,step=+field.step;
if(!final&&(!Number.isFinite(n)||n<min||n>max)){field.setAttribute('aria-invalid','true');return;}
const previous=k==='zoom'?current.view.zoom:state()[k];
const value=Number((Math.round((Math.max(min,Math.min(max,Number.isFinite(n)?n:previous))-min)/step)*step+min).toFixed(4));
if(k==='zoom')current.view.zoom=value;else state()[k]=value;
field.removeAttribute('aria-invalid');if(final)field.value=value;
requestRender();persist();};
field.oninput=()=>commit(false);field.onblur=()=>commit(true);
field.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();field.blur();}};
}
function notify(t){$('toast').textContent=t;$('toast').style.display='block';clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').style.display='none',3500);}
function packageData(){return {format:'BYX-Grid-Lab',version:2,current,saved};}
function persist(immediate=false){clearTimeout(saveTimer);saveTimer=null;if(storageBlocked){$('save-status').textContent='기존 데이터 보호 중 — JSON 파일로 저장하세요.';return false;}const write=()=>{saveTimer=null;try{
const previous=localStorage.getItem('byx-grid-v2');if(previous!==storageBaseline){storageBlocked=true;$('save-status').textContent='다른 탭의 변경을 보호하기 위해 자동 저장을 멈췄습니다. 현재 작업을 JSON으로 저장하세요.';return false;}
const next=JSON.stringify(packageData());if(next===previous)return true;
if(previous){localStorage.setItem('byx-grid-v2-backup',previous);try{if(JSON.parse(previous).saved?.length)localStorage.setItem('byx-grid-v2-last-with-saved',previous);}catch{}}
localStorage.setItem('byx-grid-v2',next);storageBaseline=next;$('save-status').textContent='이 브라우저에 저장됨 · 이전 데이터 백업 유지';return true;
}catch{$('save-status').textContent='저장 실패 — JSON 파일로 저장하세요.';notify('저장 공간이 부족하거나 차단되었습니다. JSON 파일로 저장하세요.');return false;}};if(immediate)return write();else{$('save-status').textContent='저장 중…';saveTimer=setTimeout(write,250);}}
window.addEventListener('pagehide',()=>{if(saveTimer)persist(true);});
function download(data,name,type){const u=URL.createObjectURL(new Blob([data],{type}));const a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),10000);}
function summary(s){return s.grid.replace('x',' × ')+' / '+s.shape+' / W '+s.weight.toFixed(2)+' / S '+s.size.toFixed(2)+' / R '+s.bridge.toFixed(2);}
function apply(s){current.state=E.clean(s);if(!current.banks[state().grid])current.banks[state().grid]=GridSets.generate(state().grid);render();renderEditor();persist();}
function shortText(){return (current.text.split('\n').find(t=>t.trim())||'Aa Rg 09').slice(0,24);}
function requestRender(){cancelAnimationFrame(frame);frame=requestAnimationFrame(render);}
function render(){
const s=state(),g=glyphs();for(const k of ['weight','size','round','bridge','tracking']){$(k).value=s[k];if(document.activeElement!==$(k+'-out'))$(k+'-out').value=s[k].toFixed(2);}
$('round').disabled=$('round-out').disabled=s.shape!=='round';$('bridge').disabled=$('bridge-out').disabled=s.join==='none';$('grid-size').value=s.grid;
$('straight').checked=s.straight;
$('zoom').value=current.view.zoom;if(document.activeElement!==$('zoom-out'))$('zoom-out').value=current.view.zoom;$('grid').checked=current.view.grid;document.body.classList.toggle('dark',current.view.dark);
document.querySelectorAll('[data-shape]').forEach(b=>{b.classList.toggle('active',b.dataset.shape===s.shape);b.setAttribute('aria-pressed',b.dataset.shape===s.shape);});
document.querySelectorAll('[data-join]').forEach(b=>{b.classList.toggle('active',b.dataset.join===s.join);b.setAttribute('aria-pressed',b.dataset.join===s.join);});
$('sample').style.fontSize=(current.view.zoom/0.7)+'px';$('sample').classList.toggle('grid',current.view.grid);updateLiveFont(s,g);resizeSample();
const unsupported=[...new Set([...current.text].filter(c=>c!=='\n'&&!g[c]))];$('unsupported').textContent=unsupported.length?'미지원 문자: '+unsupported.join(' ')+' — 입력창에서는 기본 글꼴로 표시합니다. 한글 골격은 아직 포함하지 않습니다.':'';
$('summary').textContent=summary(s);$('char-count').textContent=current.text.length+' / 300';
const detail=E.geometry(['10','01'],s);$('detail').innerHTML='<svg viewBox="-1.2 -1 3.4 3" aria-label="대각선 필렛 확대"><path d="'+E.pathData(detail)+'"/></svg>';
$('join-status').textContent=s.join==='none'?'점의 원래 외곽만 표시합니다.':GridFillet.joint(s).connected?'두 점의 외곽에 접하는 '+(s.join==='fillet'?'원호':'직선')+'로 연결됩니다.':'이 간격에서는 반경이 작아 연결되지 않습니다. 필렛 반경이나 포인트 크기를 키워보세요.';
const {w,h,d}=GridSets.metrics(s.grid);$('grid-note').textContent=w+'열 × '+h+'행 + 디센더 '+d+'행. '+(h<=5?'작은 격자는 일부 글자가 비슷해질 수 있습니다. 골격을 직접 다듬어보세요.':'그리드마다 편집한 골격을 따로 보관합니다.');
$('sizes').innerHTML=[24,40,64].map(n=>'<div><span>'+n+'px</span>'+E.svg(shortText(),s,g,n)+'</div>').join('');
$('compare').replaceChildren();E.presets.slice(0,3).forEach(p=>{const next={...s,...p};const b=document.createElement('button');b.className='compare-card';b.innerHTML='<strong>'+p.name+'</strong>'+E.svg(shortText(),next,g,50)+'<p>모서리 '+Math.round(p.round*100)+'% · '+(p.join==='none'?'연결 없음':'필렛')+'</p>';b.onclick=()=>apply(next);$('compare').append(b);});
$('presets').querySelectorAll('button').forEach((b,i)=>{const p=E.clean({...E.defaults,...E.presets[i],grid:s.grid});b.classList.toggle('active',Object.keys(s).every(k=>s[k]===p[k]));});
renderEditor();
if(refFont)$('reference-preview').textContent=current.text;
}
for(const key of GridSets.options){const o=document.createElement('option');o.value=key;o.textContent=key.replace('x',' × ');$('grid-size').append(o);}
$('grid-size').onchange=()=>apply({...state(),grid:$('grid-size').value});
for(const p of E.presets){const b=document.createElement('button');b.textContent=p.name;b.onclick=()=>apply({...E.defaults,...p,grid:state().grid});$('presets').append(b);}
for(const k of ['weight','size','round','bridge','tracking'])$(k).oninput=()=>{state()[k]=+$(k).value;requestRender();persist();};
document.querySelectorAll('[data-shape]').forEach(b=>b.onclick=()=>apply({...state(),shape:b.dataset.shape}));
document.querySelectorAll('[data-join]').forEach(b=>b.onclick=()=>apply({...state(),join:b.dataset.join}));
$('sample').value=current.text;$('sample').oninput=()=>{current.text=$('sample').value;requestRender();persist();};
$('zoom').oninput=()=>{current.view.zoom=+$('zoom').value;requestRender();persist();};
$('grid').onchange=()=>{current.view.grid=$('grid').checked;render();persist();};
$('straight').onchange=()=>apply({...state(),straight:$('straight').checked});
$('reset').onclick=()=>apply({...E.defaults,grid:state().grid});
$('theme').onclick=()=>{current.view.dark=!current.view.dark;render();persist();};
for(const b of document.querySelectorAll('[data-sample]'))b.onclick=()=>{current.text=b.dataset.sample;$('sample').value=current.text;render();persist();};
function restore(c){current=M.normalize(c);$('sample').value=current.text;render();renderEditor();persist(true);notify(c.name+' 세팅을 불러왔습니다.');}
function renderSaved(){$('count').textContent=saved.length;$('saved').replaceChildren();if(!saved.length){$('saved').innerHTML='<div class="empty">세팅 이름을 입력하고 저장하세요. 그리드·편집 골격·입력 문장·표시 설정까지 함께 보관합니다.</div>';return;}
saved.forEach((c,i)=>{const card=document.createElement('div');card.className='saved-card';const input=document.createElement('input');input.value=c.name;input.maxLength=50;input.setAttribute('aria-label','저장 세팅 '+(i+1)+' 이름');input.onchange=()=>{c.name=input.value.trim()||'세팅 '+(i+1);input.value=c.name;persist(true);};card.append(input);const view=document.createElement('div');view.innerHTML=E.svg(c.text.split('\n')[0].slice(0,18),c.state,c.banks[c.state.grid],45);card.append(view);const desc=document.createElement('p');desc.className='hint';desc.textContent=summary(c.state);card.append(desc);const actions=document.createElement('div');actions.className='actions';for(const [label,fn]of [['불러오기',()=>restore(c)],['현재값으로 갱신',()=>{saved[i]={id:c.id,name:c.name,...clone(current)};persist(true);renderSaved();notify(c.name+'을 현재 세팅으로 갱신했습니다.');}],['삭제',()=>{const removed=saved.splice(i,1)[0];persist(true);renderSaved();showUndo(removed,i);}]]){const b=document.createElement('button');b.className='plain';b.textContent=label;b.onclick=fn;actions.append(b);}card.append(actions);$('saved').append(card);});}
function showUndo(c,i){$('undo').hidden=false;$('undo').textContent=c.name+' 삭제 취소';$('undo').onclick=()=>{if(saved.length>=24)return notify('저장 세팅이 24개입니다.');saved.splice(i,0,c);persist(true);renderSaved();$('undo').hidden=true;};}
$('save').onclick=()=>{if(saved.length>=24)return notify('세팅은 최대 24개입니다. 파일로 보관하거나 일부를 삭제하세요.');const name=$('setting-name').value.trim()||'세팅 '+String(saved.length+1).padStart(2,'0');saved.push({id:Date.now().toString(36),name,...clone(current)});const stored=persist(true);renderSaved();$('setting-name').value='';notify(stored?name+' 저장 완료':'브라우저 저장을 완료하지 못했습니다. 세팅을 JSON 파일로 저장하세요.');};
$('svg').onclick=()=>download(E.svg(current.text,state(),glyphs(),current.view.zoom).replace('fill="currentColor"','fill="#20241f"'),'BYX-'+state().grid+'-specimen.svg','image/svg+xml');
$('otf').onclick=()=>{try{const stamp=Date.now().toString(36),f=GridExport.font(state(),glyphs(),'BYX '+state().grid+' '+stamp);download(f.toArrayBuffer(),'BYX-'+state().grid+'-'+stamp+'.otf','font/otf');notify('겹친 윤곽을 정리한 OTF를 내보냈습니다.');}catch(e){notify('OTF 생성 오류: '+e.message);}};
$('otf-family').onclick=async()=>{const button=$('otf-family');button.disabled=true;button.textContent='4종 폰트 생성 중…';const s=clone(state()),g=clone(glyphs());try{await new Promise(r=>setTimeout(r,30));const name='BYX '+s.grid+' '+Date.now().toString(36);download(GridExport.bundle(s,g,name),name.replace(/ /g,'-')+'-family.zip','application/zip');notify('Regular · Bold · ExtraBold · Heavy 4종을 ZIP으로 내보냈습니다.');}catch(e){notify('폰트 패밀리 생성 오류: '+e.message);}finally{button.disabled=false;button.textContent='4종 굵기 OTF 다운로드 (ZIP)';}};
function exportJSON(){download(JSON.stringify(packageData(),null,2),'BYX-grid-settings.json','application/json');notify('현재 작업과 저장 세팅을 JSON 파일로 저장했습니다.');}
$('json').onclick=exportJSON;$('json-top').onclick=exportJSON;
$('import').onclick=()=>$('json-file').click();
$('json-file').onchange=async e=>{try{const f=e.target.files[0];if(!f)return;if(f.size>12000000)throw Error('12MB 이하의 세팅 파일을 선택하세요.');const d=M.decode(JSON.parse(await f.text()));current=d.current;saved=d.saved;$('sample').value=current.text;render();renderEditor();renderSaved();persist(true);notify('파일의 현재 작업과 저장 세팅을 불러왔습니다.');}catch(err){notify('불러오기 실패: '+err.message);}e.target.value='';};
for(const name of Object.keys(GLYPH_GROUPS)){const b=document.createElement('button');b.textContent=name;b.dataset.category=name;b.onclick=()=>{category=name;renderPicker();};$('glyph-categories').append(b);}
function renderPicker(){document.querySelectorAll('[data-category]').forEach(b=>b.classList.toggle('active',b.dataset.category===category));$('glyph-picker').replaceChildren();for(const c of GLYPH_GROUPS[category]){if(!BASE_GLYPHS[c])continue;const b=document.createElement('button');b.textContent=c;b.dataset.char=c;b.classList.toggle('active',c===selected);b.onclick=()=>{selected=c;renderEditor();};$('glyph-picker').append(b);}}
function renderEditor(){
document.querySelectorAll('[data-char]').forEach(b=>b.classList.toggle('active',b.dataset.char===selected));
$('glyph-name').textContent=selected;
const {w,h,d}=GridSets.metrics(state().grid),rows=glyphs()[selected],host=$('glyph-editor'),key=state().grid+':'+selected;
$('editor-note').textContent=w+' × '+h+' + 하단 '+d+'행 / 직접 클릭하여 편집';
host.style.width=(w+2)*24+'px';host.style.height=(h+d+2)*24+'px';
if(host.dataset.key!==key){
host.dataset.key=key;host.replaceChildren();
const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
svg.setAttribute('viewBox','-1.5 -1.5 '+(w+2)+' '+(h+d+2));svg.setAttribute('aria-hidden','true');svg.append(path);host.append(svg);
for(let y=0;y<h+d;y++)for(let x=0;x<w;x++){
const b=document.createElement('button');b.type='button';b.dataset.x=x;b.dataset.y=y;
b.style.left=(x+1)*24+'px';b.style.top=(y+1)*24+'px';b.className='point-hit'+(y>=h?' desc':'');
b.setAttribute('aria-label',selected+' '+(y+1)+'행 '+(x+1)+'열 포인트');
b.onclick=()=>{const r=[...glyphs()[selected][y]];r[x]=r[x]==='1'?'0':'1';glyphs()[selected][y]=r.join('');render();persist();};
host.append(b);
}}
host.querySelector('path').setAttribute('d',E.pathData(E.geometry(rows,state())));
host.querySelectorAll('button').forEach(b=>{const on=rows[+b.dataset.y][+b.dataset.x]==='1';b.setAttribute('aria-pressed',on);b.title=on?'포인트 제거':'포인트 추가';});
}
$('restore-glyph').onclick=()=>{glyphs()[selected]=GridSets.generate(state().grid)[selected];renderEditor();render();persist();};
$('reference-file').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>15000000)throw Error('15MB 이하 파일을 선택하세요.');const next=new FontFace('LocalReference'+Date.now(),await file.arrayBuffer());await next.load();if(refFont)document.fonts.delete(refFont);refFont=next;document.fonts.add(next);$('reference-preview').style.fontFamily='"'+next.family+'"';$('reference-status').textContent=file.name+' · 로컬에서 로드됨';render();}catch(err){$('reference-status').textContent='폰트를 열지 못했습니다: '+err.message;}};
$('glyph-total').textContent=Object.keys(BASE_GLYPHS).length+'자 지원 · 한글 미지원';
renderPicker();render();renderSaved();renderEditor();
if(recoveredMarker&&persist(true)){try{localStorage.setItem(recoveredMarker,'1');}catch{}}
if(recovery)notify(recovery);

