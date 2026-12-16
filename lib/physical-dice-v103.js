// Varnhal savaş masası: haritanın üstüne atılan 3B, fizikli zarlar.
// Sonuç fizikten gelir: zar durduğunda üstte kalan yüz (d4'te alttaki yüz) okunur.
import * as THREE from './three.module.min.js';
import * as CANNON from './cannon-es.js';

const T = THREE;
const COLORS = {4:['#1f7a4d','#f3f0e6'],6:['#1f4fb3','#f3f0e6'],8:['#c9621a','#fff4e0'],10:['#6b35a8','#f6ecff'],
  t:['#3f2470','#f6ecff'],u:['#6b35a8','#f6ecff'],12:['#13808e','#eafcff'],20:['#a3201a','#ffd86b']};
const rnd = () => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] / 4294967296; };

// ---------- geometri ----------
function d10geo() {
  const h = 1, r = 1; let e = .1;
  const up = k => new T.Vector3(r*Math.cos(k*Math.PI*2/5), e, r*Math.sin(k*Math.PI*2/5));
  const lo = k => new T.Vector3(r*Math.cos((k+.5)*Math.PI*2/5), -e, r*Math.sin((k+.5)*Math.PI*2/5));
  let a = 0, b = .5;
  for (let i = 0; i < 50; i++) { e = (a+b)/2; const A = new T.Vector3(0,h,0), B = up(0), C = lo(0), D = up(1);
    const n = new T.Vector3().subVectors(B,A).cross(new T.Vector3().subVectors(D,A)); const d = n.dot(new T.Vector3().subVectors(C,A)); if (d > 0) b = e; else a = e; }
  const A = new T.Vector3(0,h,0), Z = new T.Vector3(0,-h,0), P = [];
  const tri = (p,q,s) => P.push(p.x,p.y,p.z,q.x,q.y,q.z,s.x,s.y,s.z);
  for (let k = 0; k < 5; k++) { const U0 = up(k), U1 = up(k+1), L0 = lo(k), L1 = lo(k+1); tri(A,U1,L0); tri(A,L0,U0); tri(Z,L0,U1); tri(Z,U1,L1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P,3)); g.scale(1.05,1.05,1.05); return g;
}
const GEO = {4:()=>new T.TetrahedronGeometry(1.35), 6:()=>new T.BoxGeometry(1.4,1.4,1.4), 8:()=>new T.OctahedronGeometry(1.2),
  10:d10geo, 12:()=>new T.DodecahedronGeometry(1.2), 20:()=>new T.IcosahedronGeometry(1.25)};

const shapes = {};
function shape(f) {
  if (shapes[f]) return shapes[f];
  let g = GEO[f](); if (g.index) g = g.toNonIndexed();
  const p = g.attributes.position, verts = [], vid = v => { let i = verts.findIndex(w => w.distanceTo(v) < 1e-4); if (i < 0) { verts.push(v.clone()); i = verts.length-1; } return i; };
  const faces = [];
  for (let i = 0; i < p.count; i += 3) {
    const a = new T.Vector3().fromBufferAttribute(p,i), b = new T.Vector3().fromBufferAttribute(p,i+1), c = new T.Vector3().fromBufferAttribute(p,i+2);
    const n = new T.Vector3().subVectors(b,a).cross(new T.Vector3().subVectors(c,a)).normalize();
    const cen = a.clone().add(b).add(c).divideScalar(3); if (n.dot(cen) < 0) n.negate();
    let F = faces.find(x => x.n.dot(n) > .985); if (!F) { F = {n, ids:new Set()}; faces.push(F); }
    [a,b,c].forEach(v => F.ids.add(vid(v)));
  }
  faces.forEach(F => {
    const ids = [...F.ids]; F.c = ids.reduce((s,i) => s.add(verts[i]), new T.Vector3()).divideScalar(ids.length);
    const u = new T.Vector3().subVectors(verts[ids[0]], F.c).normalize(), w = new T.Vector3().crossVectors(F.n, u);
    ids.sort((i,j) => { const vi = verts[i].clone().sub(F.c), vj = verts[j].clone().sub(F.c); return Math.atan2(vi.dot(w), vi.dot(u)) - Math.atan2(vj.dot(w), vj.dot(u)); });
    F.ids = ids; F.r = Math.min(...ids.map(i => verts[i].distanceTo(F.c)));
  });
  // değerler: karşılıklı yüzlerin toplamı n+1 olsun (gerçek zarlardaki gibi)
  const N = faces.length; if(N!==f) throw Error("Invalid face count "+f); let next = 1;
  faces.forEach(F => { if (F.v) return; const o = faces.find(G => !G.v && G !== F && G.n.dot(F.n) < -.985);
    if (o && f !== 10) { F.v = next; o.v = N + 1 - next; next++; } else F.v = 0; });
  if (f === 10 || faces.some(F => !F.v)) faces.forEach((F,i) => F.v = i + 1);
  const cshape = new CANNON.ConvexPolyhedron({ vertices: verts.map(v => new CANNON.Vec3(v.x,v.y,v.z)), faces: faces.map(F => F.ids) });
  const geo = new T.BufferGeometry(), P = [];
  faces.forEach(F => { for (let k = 1; k < F.ids.length-1; k++) [F.ids[0],F.ids[k],F.ids[k+1]].forEach(i => P.push(verts[i].x,verts[i].y,verts[i].z)); });
  geo.setAttribute('position', new T.Float32BufferAttribute(P,3)); geo.computeVertexNormals();
  return shapes[f] = { verts, faces, cshape, geo };
}

// Canvas projection of actual Cannon rigid bodies. No WebGL or predetermined result.
export function createPhysicalDice(host){
 const cv=document.createElement('canvas');cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none';host.replaceChildren(cv);
 const ctx=cv.getContext('2d');if(!ctx)throw Error('Canvas 2D açılamadı');
 let dice=[],world,cam,w,h,k,scale,X,Z,busy=false,theme='gold';
 const floor=new CANNON.Material('floor'),die=new CANNON.Material('die'),wall=new CANNON.Material('wall'),light=new T.Vector3(-.4,1,.55).normalize();
 function setup(n){w=host.clientWidth;h=host.clientHeight;if(w<80||h<80)throw Error('Zar tepsisi görünür değil');k=Math.min(2,devicePixelRatio||1);cv.width=w*k;cv.height=h*k;
 const a=w/h;Z=n>12?10:6.5;X=Math.max(3.8,Z*a*.86);if(n>12)X=Math.max(X,6.5);const v=Math.max(2*Z+4,(2*X+4)/a);cam=new T.OrthographicCamera(-v*a/2,v*a/2,v/2,-v/2,.1,100);cam.position.set(0,30,7.5);cam.lookAt(0,0,0);cam.updateMatrixWorld(true);
 world=new CANNON.World({gravity:new CANNON.Vec3(0,-45,0)});world.allowSleep=true;world.solver.iterations=20;
 for(const [m,f,r] of [[floor,.45,.32],[die,.3,.4],[wall,.2,.45]])world.addContactMaterial(new CANNON.ContactMaterial(die,m,{friction:f,restitution:r}));
 const p=(m,pos,e)=>{const b=new CANNON.Body({mass:0,material:m,shape:new CANNON.Plane()});b.position.set(...pos);b.quaternion.setFromEuler(...e);world.addBody(b)};
 p(floor,[0,0,0],[-Math.PI/2,0,0]);p(wall,[-X,0,0],[0,Math.PI/2,0]);p(wall,[X,0,0],[0,-Math.PI/2,0]);p(wall,[0,0,-Z],[0,0,0]);p(wall,[0,0,Z],[0,Math.PI,0]);scale=n>16?.66:n>8?.83:n>4?1:1.25;
 }
 const project=p=>{const q=p.clone().project(cam);return {x:(q.x+1)*w/2,y:(1-q.y)*h/2}};
 const colors=kind=>theme==='classic'?COLORS[kind]||COLORS[6]:theme==='bone'?['#d7c7a1','#332319']:theme==='obsidian'?['#41404b','#f0d18c']:['#b89147','#171009'];
 function make(s,i,n){const kind=s.f,f=kind==='t'||kind==='u'?10:kind,S=shape(f),sh=new CANNON.ConvexPolyhedron({vertices:S.verts.map(v=>new CANNON.Vec3(v.x*scale,v.y*scale,v.z*scale)),faces:S.faces.map(F=>F.ids)}),b=new CANNON.Body({mass:1,material:die,shape:sh,linearDamping:.32,angularDamping:.34,sleepSpeedLimit:.14,sleepTimeLimit:.35});
 const cols=Math.max(1,Math.min(n,Math.floor((2*X-2)/(2.6*scale)))),row=Math.floor(i/cols),col=i%cols;b.position.set((col-(Math.min(cols,n-row*cols)-1)/2)*2.6*scale,3.4+row*1.8*scale+rnd(),Z-1.7-(row%3)*1.2*scale);b.velocity.set((rnd()-.5)*11,-2-rnd()*3,-12-rnd()*8);b.angularVelocity.set((rnd()-.5)*30,(rnd()-.5)*30,(rnd()-.5)*30);b.quaternion.setFromEuler(rnd()*Math.PI*2,rnd()*Math.PI*2,rnd()*Math.PI*2);world.addBody(b);return {kind,f,S,b};}
 const quat=b=>new T.Quaternion(b.quaternion.x,b.quaternion.y,b.quaternion.z,b.quaternion.w);
 function read(d){let best,max=-2;const q=quat(d.b);for(const F of d.S.faces){const v=F.n.clone().applyQuaternion(q).y*(d.f===4?-1:1);if(v>max){max=v;best=F}}return {value:d.kind==='t'?best.v%10*10:d.kind==='u'?best.v%10:best.v,flat:max>.97}}
 function render(){ctx.setTransform(k,0,0,k,0,0);ctx.clearRect(0,0,w,h);const faces=[];for(const d of dice){const b=d.b,q=quat(b),p=new T.Vector3(b.position.x,b.position.y,b.position.z),trans=v=>v.clone().multiplyScalar(scale).applyQuaternion(q).add(p),vs=d.S.verts.map(trans),[base,ink]=colors(d.kind),sh=project(new T.Vector3(p.x,0,p.z)),edge=project(new T.Vector3(p.x+scale,0,p.z)),r=Math.max(3,Math.abs(edge.x-sh.x));ctx.beginPath();ctx.ellipse(sh.x,sh.y,r*1.1,r*.8,0,0,Math.PI*2);ctx.fillStyle='rgba(0,0,0,.28)';ctx.fill();
 for(const F of d.S.faces){const normal=F.n.clone().applyQuaternion(q),c=trans(F.c);if(normal.dot(cam.position.clone().sub(c))<=0)continue;const pts=F.ids.map(i=>project(vs[i])),depth=c.clone().applyMatrix4(cam.matrixWorldInverse).z,fill=new T.Color(base).multiplyScalar(.35+.65*Math.max(0,normal.dot(light))).getStyle();const labels=d.f===4?F.ids.map(vi=>({v:String(d.S.faces.find(G=>!G.ids.includes(vi)).v),p:project(trans(F.c.clone().lerp(d.S.verts[vi],.46)))})):[{v:String(d.kind==='t'?String(F.v%10*10).padStart(2,'0'):d.kind==='u'?F.v%10:F.v),p:project(c)}];faces.push({pts,depth,fill,labels,ink,f:d.f})}}
 faces.sort((a,b)=>a.depth-b.depth);for(const f of faces){ctx.beginPath();f.pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.fillStyle=f.fill;ctx.fill();ctx.strokeStyle='rgba(20,13,5,.8)';ctx.lineWidth=1.3;ctx.stroke();ctx.save();ctx.clip();const ww=Math.max(...f.pts.map(p=>p.x))-Math.min(...f.pts.map(p=>p.x)),hh=Math.max(...f.pts.map(p=>p.y))-Math.min(...f.pts.map(p=>p.y));if(ww>5&&hh>5)for(const l of f.labels){const size=Math.max(6,Math.min(35,Math.min(ww,hh)*(f.f===4?.24:.48)));ctx.font='bold '+size+'px Georgia,serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=f.ink;ctx.fillText(l.v,l.p.x,l.p.y);if(l.v==='6'||l.v==='9')ctx.fillRect(l.p.x-size*.18,l.p.y+size*.42,size*.36,1)}ctx.restore();}}
 function roll(specs){if(busy)return Promise.reject(Error('Atış sürüyor'));if(!Array.isArray(specs)||!specs.length||specs.length>40||specs.some(s=>![4,6,8,10,12,20,'t','u'].includes(s.f)))return Promise.reject(Error('Geçersiz zar isteği'));busy=true;try{setup(specs.length);dice=specs.map((s,i)=>make(s,i,specs.length));render()}catch(e){busy=false;return Promise.reject(e)}
 return new Promise((resolve,reject)=>{let last=performance.now(),start=last,stable=0,nudges=0;function tick(now){try{const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;world.step(1/120,dt,8);render();const stopped=dice.every(d=>d.b.sleepState===CANNON.Body.SLEEPING||d.b.velocity.length()<.12&&d.b.angularVelocity.length()<.16);stable=stopped?stable+dt:0;if(stable>.28){const r=dice.map(read);if(r.every(x=>x.flat)){busy=false;resolve(r.map(x=>x.value));return}if(nudges++<4){dice.forEach((d,i)=>{if(!r[i].flat){d.b.wakeUp();d.b.velocity.set((rnd()-.5)*4,4,(rnd()-.5)*4);d.b.angularVelocity.set((rnd()-.5)*9,(rnd()-.5)*9,(rnd()-.5)*9)}});stable=0}}if(now-start>20000){busy=false;reject(Error('Zar 20 saniyede düz yüz üzerinde durmadı'));return}requestAnimationFrame(tick)}catch(e){busy=false;reject(e)}}requestAnimationFrame(tick)});}
 return {roll,setTheme(t){theme=t},ok:true,renderer:'canvas-physics',clear(){if(!busy){dice=[];ctx.clearRect(0,0,cv.width,cv.height)}}};
}
