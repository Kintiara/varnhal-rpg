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
    // Fixed, face-local typography axes. Cubes use the middle of an edge, not a corner.
    const tip=f===10?ids.find(i=>Math.abs(verts[i].y)>.9):ids[0];
    F.top=f===6?verts[ids[0]].clone().add(verts[ids[1]]).multiplyScalar(.5):verts[tip??ids[0]].clone();
    F.up=F.top.clone().sub(F.c).normalize();
    F.inradius=Math.min(...ids.map((i,j)=>{const a=verts[i],b=verts[ids[(j+1)%ids.length]];return F.c.clone().sub(a).cross(b.clone().sub(a)).length()/a.distanceTo(b)}));
  });
  // Fixed maps for Three r160 geometry. D20: Panda Game Manufacturing standard net v5.
  const maps={4:[1,2,3,4],6:[1,6,2,5,3,4],8:[1,2,6,5,7,8,4,3],10:[1,9,4,6,3,10,2,7,5,8],12:[1,11,3,6,2,8,9,10,12,7,4,5],20:[2,20,8,10,12,14,18,15,17,16,11,13,1,19,9,4,5,7,3,6]};
  const values=maps[f];if(faces.length!==f||new Set(values).size!==f)throw Error('Zar yüz haritası uyuşmuyor');
  faces.forEach((F,i)=>F.v=values[i]);
  if(f!==4)for(const F of faces){const opposite=faces.find(G=>G.n.dot(F.n)<-.985);if(!opposite||F.v+opposite.v!==f+1)throw Error('Karşı yüzler uyuşmuyor');}
  if(f===20){const F=faces.find(F=>F.v===20),adj=faces.filter(G=>G!==F&&G.ids.filter(i=>F.ids.includes(i)).length===2).map(G=>G.v).sort((a,b)=>a-b);if(adj.join(',')!=='2,8,14')throw Error('Z20 komşuluk hatası');}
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
 let dice=[],world,cam,w,h,k,scale,X,Z,busy=false,theme='burgundy',finished=false,finishEase=0,custom=['#722437','#fff2d9'],onImpact=null;
 const floor=new CANNON.Material('floor'),die=new CANNON.Material('die'),wall=new CANNON.Material('wall'),light=new T.Vector3(-.4,1,.55).normalize();
 function setup(n){w=host.clientWidth;h=host.clientHeight;if(w<80||h<80)throw Error('Zar tepsisi görünür değil');k=Math.min(2,devicePixelRatio||1);cv.width=w*k;cv.height=h*k;
 const a=w/h;Z=n>12?10:6.5;X=Math.max(3.8,Z*a*.86);if(n>12)X=Math.max(X,6.5);const v=Math.max(2*Z+4,(2*X+4)/a);cam=new T.OrthographicCamera(-v*a/2,v*a/2,v/2,-v/2,.1,100);cam.position.set(0,30,10);cam.lookAt(0,0,0);cam.updateMatrixWorld(true);
 world=new CANNON.World({gravity:new CANNON.Vec3(0,-45,0)});world.allowSleep=true;world.solver.iterations=28;
 for(const [m,f,r] of [[floor,.45,.32],[die,.3,.4],[wall,.2,.45]])world.addContactMaterial(new CANNON.ContactMaterial(die,m,{friction:f,restitution:r}));
 const p=(m,pos,e)=>{const b=new CANNON.Body({mass:0,material:m,shape:new CANNON.Plane()});b.position.set(...pos);b.quaternion.setFromEuler(...e);world.addBody(b)};
 p(floor,[0,0,0],[-Math.PI/2,0,0]);p(wall,[-X,0,0],[0,Math.PI/2,0]);p(wall,[X,0,0],[0,-Math.PI/2,0]);p(wall,[0,0,-Z],[0,0,0]);p(wall,[0,0,Z],[0,Math.PI,0]);scale=n>16?.66:n>8?.94:n>4?1.23:1.55;
 }
 const project=p=>{const q=p.clone().project(cam);return {x:(q.x+1)*w/2,y:(1-q.y)*h/2}};
 const colors=kind=>theme==='custom'?custom:theme==='emerald'?['#17604f','#fff2d9']:theme==='sapphire'?['#244d85','#f5ead5']:theme==='amethyst'?['#573779','#f5e4ff']:theme==='classic'?COLORS[kind]||COLORS[6]:theme==='bone'?['#d7c7a1','#332319']:theme==='obsidian'?['#41404b','#f0d18c']:theme==='gold'?['#b89147','#171009']:['#722437','#fff2d9'];
 function make(s,i,n){const kind=s.f,f=kind==='t'||kind==='u'?10:kind,S=shape(f),sh=new CANNON.ConvexPolyhedron({vertices:S.verts.map(v=>new CANNON.Vec3(v.x*scale,v.y*scale,v.z*scale)),faces:S.faces.map(F=>F.ids)}),b=new CANNON.Body({mass:1,material:die,shape:sh,linearDamping:f===10?.53:.39,angularDamping:f===10?.65:.48,sleepSpeedLimit:.2,sleepTimeLimit:.4});
 const cols=Math.max(1,Math.min(n,Math.floor((2*X-2)/(2.9*scale)))),row=Math.floor(i/cols),col=i%cols;b.position.set((col-(Math.min(cols,n-row*cols)-1)/2)*2.9*scale,3.4+row*1.8*scale+rnd(),Z-Math.max(1.7,1.4*scale+.15)-(row%3)*1.2*scale);b.velocity.set((rnd()-.5)*11,-2-rnd()*3,-12-rnd()*8);b.angularVelocity.set((rnd()-.5)*30,(rnd()-.5)*30,(rnd()-.5)*30);const u=rnd(),v=rnd()*Math.PI*2,z=rnd()*Math.PI*2;b.quaternion.set(Math.sqrt(1-u)*Math.sin(v),Math.sqrt(1-u)*Math.cos(v),Math.sqrt(u)*Math.sin(z),Math.sqrt(u)*Math.cos(z));
 // Dice-on-dice audio is unchanged. For the floor, a positive normal
 // approach and a fresh impact are required; resting/dragging contacts are silent.
 let lastFloor=-Infinity;
 b.addEventListener('collide',e=>{
  if(!onImpact||!e.contact)return;
  const normalSpeed=e.contact.getImpactVelocityAlongNormal(),speed=Math.abs(normalSpeed);
  if(e.body?.mass){if(speed>1.1)onImpact(speed,true);return}
  if(e.body?.material!==floor){if(speed>1.1)onImpact(speed,false,{surface:'wall',id:b.id});return}
  const t=world.time;
  if(normalSpeed<1.9||t-lastFloor<.075)return;
  // Reject weak contact chatter when the die is no longer meaningfully tumbling.
  if(normalSpeed<3.1&&Math.abs(b.velocity.y)<.8&&b.angularVelocity.length()<2.4)return;
  lastFloor=t;onImpact(normalSpeed,false,{surface:'floor',id:b.id});
 });
 world.addBody(b);return {kind,f,S,b,quiet:0,nudges:0};}
 const quat=b=>new T.Quaternion(b.quaternion.x,b.quaternion.y,b.quaternion.z,b.quaternion.w);
 function read(d){let best,max=-2;const q=quat(d.b);for(const F of d.S.faces){const v=F.n.clone().applyQuaternion(q).y*(d.f===4?-1:1);if(v>max){max=v;best=F}}return {value:d.kind==='t'?(best.v-1)*10:d.kind==='u'?best.v-1:best.v,flat:max>.97,face:best}}
 // After the physical result is known, rotate only the displayed die around
 // the vertical axis to make the winning inscription readable. Physics is untouched.
 function displayQuat(d){const q=quat(d.b);if(!finished||d.f===4)return q;const r=read(d);if(!r.flat)return q;const up=r.face.up.clone().applyQuaternion(q),angle=Math.atan2(up.x,-up.z);return new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),angle*finishEase).multiply(q)}
 function render(){
 ctx.setTransform(k,0,0,k,0,0);ctx.clearRect(0,0,w,h);const faces=[];
 for(const d of dice){
  const b=d.b,q=displayQuat(d),p=new T.Vector3(b.position.x,b.position.y,b.position.z),trans=v=>v.clone().multiplyScalar(scale).applyQuaternion(q).add(p),vs=d.S.verts.map(trans),[base,ink]=colors(d.kind);
  const sh=project(new T.Vector3(p.x,0,p.z)),edge=project(new T.Vector3(p.x+scale,0,p.z)),r=Math.max(3,Math.abs(edge.x-sh.x)),height=Math.max(0,p.y-scale),radius=r*(1.2+Math.min(.6,height*.08));
  ctx.save();ctx.translate(sh.x,sh.y);ctx.scale(1,.83);const shadow=ctx.createRadialGradient(0,0,0,0,0,radius);shadow.addColorStop(0,'rgba(0,0,0,'+(.46/(1+height*.18))+')');shadow.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=shadow;ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);ctx.fill();ctx.restore();
  const view=cam.position.clone().normalize();
  for(const F of d.S.faces){
   const normal=F.n.clone().applyQuaternion(q),c=trans(F.c);if(normal.dot(view)<=.015)continue;
   const pts=F.ids.map(i=>project(vs[i])),depth=c.clone().applyMatrix4(cam.matrixWorldInverse).z;
   const shine=Math.pow(Math.max(0,normal.dot(light.clone().add(view).normalize())),18),fill=new T.Color(base).multiplyScalar(.58+.42*Math.max(0,normal.dot(light))).lerp(new T.Color('#fff1d0'),shine*.11).getStyle();
   // Glyph coordinates belong to the actual rotating face, not the screen.
   function glyph(value,origin,towards,size){const up=towards.clone().sub(origin).normalize(),right=new T.Vector3().crossVectors(up,F.n).normalize();const p0=project(trans(origin)),px=project(trans(origin.clone().add(right))),py=project(trans(origin.clone().sub(up)));return {value,p:p0,x:{x:px.x-p0.x,y:px.y-p0.y},y:{x:py.x-p0.x,y:py.y-p0.y},size}}
   const labels=d.f===4?F.ids.map(vi=>{const vertex=d.S.verts[vi],origin=F.c.clone().lerp(vertex,.48);return glyph(String(d.S.faces.find(G=>!G.ids.includes(vi)).v),origin,vertex,F.r*.43)}):[glyph(String(d.kind==='t'?String((F.v-1)*10).padStart(2,'0'):d.kind==='u'?F.v-1:F.v),F.c,F.top,F.inradius*((d.kind==='t'||(d.kind!=='u'&&F.v>=10))?1.62:2.02))];
   faces.push({pts,depth,fill,labels,ink});
  }
 }
 faces.sort((a,b)=>a.depth-b.depth);
 for(const f of faces){
  ctx.beginPath();f.pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.fillStyle=f.fill;ctx.fill();ctx.strokeStyle='rgba(20,8,13,.84)';ctx.lineWidth=1.05;ctx.stroke();
  ctx.save();ctx.clip();const mid=f.pts.reduce((a,p)=>({x:a.x+p.x/f.pts.length,y:a.y+p.y/f.pts.length}),{x:0,y:0});ctx.beginPath();f.pts.forEach((p,i)=>{const x=p.x*.93+mid.x*.07,y=p.y*.93+mid.y*.07;i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.closePath();ctx.strokeStyle='rgba(255,220,184,.21)';ctx.lineWidth=.8;ctx.stroke();
  for(const l of f.labels){const det=l.x.x*l.y.y-l.x.y*l.y.x;if(det<8)continue;ctx.save();// Rasterize at a stable font size before mapping the glyph to the face.
 const em=l.size/100;ctx.transform(l.x.x*em,l.x.y*em,l.y.x*em,l.y.y*em,l.p.x,l.p.y);ctx.font='bold 100px Arial, Helvetica, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.strokeStyle='rgba(21,9,12,.6)';ctx.lineJoin='round';ctx.lineWidth=4;ctx.strokeText(l.value,0,0);ctx.fillStyle=f.ink;ctx.fillText(l.value,0,0);if(l.value==='6'||l.value==='9')ctx.fillRect(-17,42,34,4);ctx.restore();}ctx.restore();
 }
 if(finished)for(const d of dice){const p=project(new T.Vector3(d.b.position.x,d.b.position.y,d.b.position.z)),r=read(d);if(!r.flat)continue;const val=d.kind==='t'?String(r.value).padStart(2,'0'):String(r.value);ctx.font='bold 16px system-ui,sans-serif';const bw=Math.max(30,ctx.measureText(val).width+16),x=Math.max(bw/2+3,Math.min(w-bw/2-3,p.x)),y=Math.min(h-15,p.y+scale*h/(cam.top-cam.bottom)*1.6+13);ctx.fillStyle='#101512e8';ctx.fillRect(x-bw/2,y-12,bw,24);ctx.strokeStyle='#c0a16a';ctx.lineWidth=1;ctx.strokeRect(x-bw/2,y-12,bw,24);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#f8e2ae';ctx.fillText(val,x,y);}
 }
 let active=null;
 function cancel(){
  if(!active)return;
  const {reject}=active;
  active=null;busy=false;finished=false;dice=[];
  ctx.clearRect(0,0,cv.width,cv.height);
  reject(Error('Atış iptal edildi'))
 }
 function roll(specs){if(busy)return Promise.reject(Error('Atış sürüyor'));if(!Array.isArray(specs)||!specs.length||specs.length>40||specs.some(s=>![4,6,8,10,12,20,'t','u'].includes(s.f)))return Promise.reject(Error('Geçersiz zar isteği'));busy=true;finished=false;finishEase=0;try{setup(specs.length);dice=specs.map((s,i)=>make(s,i,specs.length));render()}catch(e){busy=false;return Promise.reject(e)}
 return new Promise((accept,fail)=>{
 const run=active={reject:fail};
 const settle=(callback,value)=>{if(active!==run)return;active=null;busy=false;callback(value)};
 const resolve=v=>settle(accept,v),reject=e=>settle(fail,e);
 const dt=1/120,start=performance.now();
 let last=start,stable=0,steps=0,remaining=0;
 const stopped=d=>d.b.sleepState===CANNON.Body.SLEEPING||(d.b.velocity.length()<.24&&d.b.angularVelocity.length()<.32);
 function tick(now){
  if(active!==run)return;
  try{
   // Advance in fixed physics steps. Limit catch-up after background pauses
   // and yield on slow devices without counting skipped steps as rest time.
   remaining=Math.min(.5,remaining+Math.min(.25,Math.max(0,(now-last)/1000)));
   last=Math.max(last,now);
   const deadline=performance.now()+12;
   let result;
   for(let i=0;i<30&&remaining+1e-10>=dt;i++){
    world.step(dt);remaining-=dt;steps++;
    let still=true;
    for(const d of dice){
     if(!stopped(d)){d.quiet=0;still=false;continue}
     d.quiet+=dt;
     if(d.quiet>.42&&d.nudges<8&&!read(d).flat){
      d.nudges++;d.quiet=0;still=false;d.b.wakeUp();
      d.b.velocity.set((rnd()-.5)*3,4.2,(rnd()-.5)*3);
      d.b.angularVelocity.set((rnd()-.5)*12,(rnd()-.5)*12,(rnd()-.5)*12)
     }
    }
    stable=still?stable+dt:0;
    if(stable>.35){
     const faces=dice.map(read);
     if(faces.every(x=>x.flat)){result=faces.map(x=>x.value);break}
    }
    if(steps>=24*120||performance.now()>=deadline)break
   }
   render();
   if(result){finished=true;finishEase=0;const begin=now;
 function reveal(t){if(active!==run)return;try{const progress=Math.min(1,Math.max(0,(t-begin)/220));finishEase=1-Math.pow(1-progress,3);render();if(progress<1)requestAnimationFrame(reveal);else{busy=false;resolve(result)}}catch(e){busy=false;reject(e)}}requestAnimationFrame(reveal);return}
   if(steps>=24*120||now-start>45000){reject(Error('Zar düz yüz üzerinde durmadı'));return}
   requestAnimationFrame(tick)}catch(e){busy=false;reject(e)}}requestAnimationFrame(tick)});}
 return {roll,cancel,setTheme(t,body,ink){theme=t;if(/^#[0-9a-f]{6}$/i.test(body)&&/^#[0-9a-f]{6}$/i.test(ink))custom=[body,ink];if(finished)render()},setImpactListener(fn){onImpact=typeof fn==='function'?fn:null},ok:true,renderer:'canvas-physics',inspect(){return dice.map(d=>({kind:d.kind,value:read(d).value,flat:read(d).flat,faces:d.S.faces.length,position:[d.b.position.x,d.b.position.y,d.b.position.z],speed:d.b.velocity.length(),spin:d.b.angularVelocity.length()}))},clear(){if(!busy){dice=[];finished=false;ctx.clearRect(0,0,cv.width,cv.height)}}};
}

// Read-only diagnostics: actual edge neighbors and opposite face values.
export function inspectFaceLayout(f){const faces=shape(f).faces;return faces.map(F=>({value:F.v,neighbors:faces.filter(G=>G!==F&&G.ids.filter(i=>F.ids.includes(i)).length===2).map(G=>G.v).sort((a,b)=>a-b),opposite:faces.find(G=>G.n.dot(F.n)<-.985)?.v??null})).sort((a,b)=>a.value-b.value)}
