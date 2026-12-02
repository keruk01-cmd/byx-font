/* Shared geometry for previews and exports. */
(function(){
const defaults={grid:'5x7',shape:'square',weight:1,size:1,round:.18,join:'fillet',bridge:.22,tracking:1,straight:false};
const presets=[{name:'Regular',shape:'square',round:0,join:'none'},{name:'Round',shape:'round',round:.2,join:'fillet'},{name:'Ultra Round',shape:'round',round:.5,join:'fillet'},{name:'Dots',shape:'circle',size:.75,join:'none'},{name:'Light',weight:.65,size:.9,join:'fillet'},{name:'Bold',weight:1.4,join:'fillet'}];
const ranges={weight:[.55,1.55],size:[.4,1.35],round:[0,.5],bridge:[.05,1],tracking:[.3,3]};
function clean(s){s=s||{};const o={...defaults};for(const [k,[a,b]]of Object.entries(ranges))if(Number.isFinite(s[k]))o[k]=Math.max(a,Math.min(b,s[k]));if(['square','round','circle'].includes(s.shape))o.shape=s.shape;if(['none','fillet','chamfer'].includes(s.join))o.join=s.join;if(GridSets.options.includes(s.grid))o.grid=s.grid;o.straight=s.straight===true;return o;}
function geometry(rows,s){
const p=new opentype.Path(),{w,h,rx,ry}=GridFillet.shape(s);
function rect(cx,cy,width=w,height=h){const w=width,h=height,x=cx-w/2,y=cy-h/2,k=.5522847498;
p.moveTo(x+rx,y);p.lineTo(x+w-rx,y);p.curveTo(x+w-rx+k*rx,y,x+w,y+ry-k*ry,x+w,y+ry);p.lineTo(x+w,y+h-ry);p.curveTo(x+w,y+h-ry+k*ry,x+w-rx+k*rx,y+h,x+w-rx,y+h);p.lineTo(x+rx,y+h);p.curveTo(x+rx-k*rx,y+h,x,y+h-ry+k*ry,x,y+h-ry);p.lineTo(x,y+ry);p.curveTo(x,y+ry-k*ry,x+rx-k*rx,y,x+rx,y);p.close();}
const on=(x,y)=>rows[y]?.[x]==='1';
// Build each maximal straight run as one contour. Unioning individual circles
// with tangent bridge rectangles can drop coincident edges in the CFF cleanup.
for(let y=0;y<rows.length;y++)for(let x=0;x<rows[y].length;x++)if(on(x,y)){
if(!s.straight){rect(x,y);continue;}
const horizontal=on(x-1,y)||on(x+1,y),vertical=on(x,y-1)||on(x,y+1);
if(!horizontal&&!vertical)rect(x,y);
if(horizontal&&!on(x-1,y)){let end=x+1;while(on(end+1,y))end++;rect((x+end)/2,y,w+end-x,h);}
if(vertical&&!on(x,y-1)){let end=y+1;while(on(x,end+1))end++;rect(x,(y+end)/2,w,h+end-y);}
}
if(s.join!=='none'){const j=GridFillet.joint(s).path;for(let y=0;y<rows.length-1;y++)for(let x=0;x<rows[y].length;x++)if(on(x,y))for(const dx of [-1,1])if(on(x+dx,y+1)&&!on(x+dx,y)&&!on(x,y+1)){
const q=new opentype.Path();q.commands=j.commands.map(c=>{const o={type:c.type};for(const k of ['x','x1','x2'])if(k in c)o[k]=c[k]*dx+x;for(const k of ['y','y1','y2'])if(k in c)o[k]=c[k]+y;return o;});if(dx===-1)GridFillet.orient(q);p.extend(q);}}
return p;}
function transform(path,scale,ox,oy,flip=false){const q=new opentype.Path();q.commands=path.commands.map(c=>{const d={type:c.type};for(const k of ['x','x1','x2'])if(k in c)d[k]=c[k]*scale+ox;for(const k of ['y','y1','y2'])if(k in c)d[k]=(flip?-c[k]:c[k])*scale+oy;return d;});return q;}
function inkMetrics(rows){let min=rows[0].length,max=-1;for(const row of rows)for(let x=0;x<row.length;x++)if(row[x]==='1'){min=Math.min(min,x);max=Math.max(max,x);}return max<0?{left:0,width:Math.max(1,Math.round(rows[0].length*.45))}:{left:min,width:max-min+1};}
function specimen(text,s,g=GridSets.generate(s.grid),pixels=90){const {h,d}=GridSets.metrics(s.grid);let x=1.2,y=1.2,max=1;const p=new opentype.Path();for(const c of text){if(c==='\n'){max=Math.max(max,x);x=1.2;y+=h+d+2;continue;}const rows=g[c]||g['?'],ink=inkMetrics(rows);p.extend(transform(geometry(rows,s),1,x-ink.left,y));x+=ink.width+s.tracking;}max=Math.max(max,x);return {path:p,width:max+1.2,height:y+h+d+.8,scale:pixels/h};}
function svg(text,s,g,pixels=90){const r=specimen(text,s,g,pixels);return '<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="폰트 미리보기" viewBox="0 0 '+r.width+' '+r.height+'" width="'+r.width*r.scale+'" height="'+r.height*r.scale+'"><path fill="currentColor" fill-rule="nonzero" d="'+pathData(r.path)+'"/></svg>';}
function font(s,g,name='BYX Grid Study',options={}){
const {d,cell}=GridSets.metrics(s.grid),baseline=700-cell/2;
const outline=(rows,left=0)=>{const p=transform(geometry(rows,s),cell,cell*(.8-left),baseline,true);return options.cleanPath?options.cleanPath(p):p;};
const gs=[new opentype.Glyph({name:'.notdef',advanceWidth:700,path:outline(GridSets.generate(s.grid)['□'])})];
for(const [c,rows]of Object.entries(g)){const ink=inkMetrics(rows);gs.push(new opentype.Glyph({name:'uni'+c.codePointAt(0).toString(16).padStart(4,'0'),unicode:c.codePointAt(0),advanceWidth:Math.round((ink.width+s.tracking)*cell),path:outline(rows,ink.left)}));}
return new opentype.Font({familyName:name,styleName:options.styleName||'Regular',weightClass:options.weightClass||400,unitsPerEm:1000,ascender:950,descender:-Math.ceil((d+1)*cell),glyphs:gs});}
function pathData(p){return p.commands.map(c=>c.type+(['M','L'].includes(c.type)?[c.x,c.y]:c.type==='C'?[c.x1,c.y1,c.x2,c.y2,c.x,c.y]:c.type==='Q'?[c.x1,c.y1,c.x,c.y]:[]).map(n=>Number(n.toFixed(5))).join(' ')).join('');}
window.GridEngine={defaults,presets,clean,geometry,transform,specimen,svg,font,pathData,inkMetrics};
})();
