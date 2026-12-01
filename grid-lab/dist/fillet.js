// Rolling-circle fillets: the same radius circle is tangent to both module contours.
// Its two intersection positions define the two concave sides of the joint.
(function(){
const TAU=Math.PI*2, cache=new Map();
const norm=a=>{const l=Math.hypot(...a);return a.map(v=>v/l);};
function shape(s){const w=s.size*s.weight,h=s.size*s.weight,f=s.shape==='square'?0:s.shape==='circle'?.5:s.round;return {w,h,rx:w*f,ry:h*f};}
function outline(q,offset=0){const a=[];for(let corner=0;corner<4;corner++){const angle=corner*Math.PI/2;const sx=corner===0||corner===3?1:-1,sy=corner<2?1:-1;for(let i=0;i<=32;i++){const t=angle+i*Math.PI/64,c=Math.cos(t),s=Math.sin(t),n=q.rx>1e-9&&q.ry>1e-9?norm([c/q.rx,s/q.ry]):[c,s];a.push([sx*(q.w/2-q.rx)+q.rx*c+offset*n[0],sy*(q.h/2-q.ry)+q.ry*s+offset*n[1]]);}}return a;}
// Closest point on a convex rounded rectangle, including exact ellipse projection.
function closest(c,q){const sx=Math.sign(c[0])||1,sy=Math.sign(c[1])||1,x=Math.abs(c[0]),y=Math.abs(c[1]),ax=q.w/2-q.rx,ay=q.h/2-q.ry;
let p;if(q.rx<1e-9||q.ry<1e-9)p=[Math.min(x,q.w/2),Math.min(y,q.h/2)];
else if(x<=ax)p=[x,q.h/2];else if(y<=ay)p=[q.w/2,y];else{let lo=0,hi=Math.PI/2;const d=t=>(ax+q.rx*Math.cos(t)-x)**2+(ay+q.ry*Math.sin(t)-y)**2;for(let i=0;i<55;i++){const a=(2*lo+hi)/3,b=(lo+2*hi)/3;if(d(a)<d(b))hi=b;else lo=a;}const t=(lo+hi)/2;p=[ax+q.rx*Math.cos(t),ay+q.ry*Math.sin(t)];}
p=[p[0]*sx,p[1]*sy];const v=[c[0]-p[0],c[1]-p[1]],d=Math.hypot(...v);return {p,d,n:d>1e-10?v.map(v=>v/d):[0,0]};}
function cross(a,b){return a[0]*b[1]-a[1]*b[0];}
function intersect(a,b,c,d){const u=[b[0]-a[0],b[1]-a[1]],v=[d[0]-c[0],d[1]-c[1]],z=cross(u,v);if(Math.abs(z)<1e-12)return null;const w=[c[0]-a[0],c[1]-a[1]],t=cross(w,v)/z,k=cross(w,u)/z;return t>=-1e-9&&t<=1+1e-9&&k>=-1e-9&&k<=1+1e-9?[a[0]+t*u[0],a[1]+t*u[1]]:null;}
function joint(s){const key=JSON.stringify([s.shape,s.size,s.weight,s.round,s.bridge,s.join]);if(cache.has(key))return cache.get(key);
const q=shape(s),r=s.bridge,poly=outline(q,r),hits=[];
for(let i=0;i<poly.length;i++)for(let j=0;j<poly.length;j++){const a=poly[i],b=poly[(i+1)%poly.length],c=poly[j].map(v=>v+1),d=poly[(j+1)%poly.length].map(v=>v+1);const h=intersect(a,b,c,d);if(h&&!hits.some(p=>Math.hypot(p[0]-h[0],p[1]-h[1])<1e-5))hits.push(h);}
const tangencies=hits.map(h=>{let c=h;for(let i=0;i<12;i++){const a=closest(c,q),b=closest(c.map(v=>v-1),q),f=a.d-r,g=b.d-r,det=cross(a.n,b.n);if(Math.abs(det)<1e-8)break;const dx=(f*b.n[1]-g*a.n[1])/det,dy=(a.n[0]*g-b.n[0]*f)/det;c=[c[0]-dx,c[1]-dy];if(Math.hypot(dx,dy)<1e-10)break;}const a=closest(c,q),b=closest(c.map(v=>v-1),q);return {c,a:a.p,b:b.p.map(v=>v+1),error:Math.max(Math.abs(a.d-r),Math.abs(b.d-r))};}).filter(t=>t.error<1e-5).sort((a,b)=>(a.c[0]-a.c[1])-(b.c[0]-b.c[1]));
const p=new opentype.Path();
if(tangencies.length>=2){const a=tangencies[0],b=tangencies[tangencies.length-1];
// Reject overlapping rolling circles: their arcs cross and create a pinched,
// disconnected sliver instead of a valid two-sided fillet.
const clearance=Math.hypot(a.c[0]-b.c[0],a.c[1]-b.c[1])-2*r;
if(s.join==='chamfer'||clearance>1e-5){p.moveTo(...a.a);arc(p,a.c,a.a,a.b,s.join);p.lineTo(...b.b);arc(p,b.c,b.b,b.a,s.join);p.close();orient(p);}}
const result={path:p,tangencies,q,r,connected:p.commands.length>0};if(cache.size>128)cache.clear();cache.set(key,result);return result;}
function arc(p,c,a,b,mode){if(mode==='chamfer'){p.lineTo(...b);return;}let t=Math.atan2(a[1]-c[1],a[0]-c[0]),end=Math.atan2(b[1]-c[1],b[0]-c[0]),delta=(end-t+3*Math.PI)%TAU-Math.PI;const n=Math.ceil(Math.abs(delta)/(Math.PI/2)),step=delta/n,r=Math.hypot(a[0]-c[0],a[1]-c[1]);for(let i=0;i<n;i++){const u=t+step,k=4/3*Math.tan(step/4);p.curveTo(c[0]+r*(Math.cos(t)-k*Math.sin(t)),c[1]+r*(Math.sin(t)+k*Math.cos(t)),c[0]+r*(Math.cos(u)+k*Math.sin(u)),c[1]+r*(Math.sin(u)-k*Math.cos(u)),c[0]+r*Math.cos(u),c[1]+r*Math.sin(u));t=u;}}
function orient(p){const ends=p.commands.filter(c=>'x'in c);let area=0;for(let i=0;i<ends.length;i++){const a=ends[i],b=ends[(i+1)%ends.length];area+=a.x*b.y-a.y*b.x;}if(area>=0)return p;const edges=[];let from=p.commands[0];for(const c of p.commands.slice(1,-1)){edges.push({from,c});from=c;}p.commands=[];p.moveTo(from.x,from.y);for(const {from,c}of edges.reverse()){if(c.type==='C')p.curveTo(c.x2,c.y2,c.x1,c.y1,from.x,from.y);else p.lineTo(from.x,from.y);}p.close();return p;}
window.GridFillet={joint,shape,closest,outline,orient};
})();
