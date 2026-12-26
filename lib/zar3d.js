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
  const N = faces.length; if(N!==f) throw new Error('Geçersiz zar geometrisi: Z'+f+' / '+N+' yüz'); let next = 1;
  faces.forEach(F => { if (F.v) return; const o = faces.find(G => !G.v && G !== F && G.n.dot(F.n) < -.985);
    if (o && f !== 10) { F.v = next; o.v = N + 1 - next; next++; } else F.v = 0; });
  if (f === 10 || faces.some(F => !F.v)) faces.forEach((F,i) => F.v = i + 1);
  const cshape = new CANNON.ConvexPolyhedron({ vertices: verts.map(v => new CANNON.Vec3(v.x,v.y,v.z)), faces: faces.map(F => F.ids) });
  const geo = new T.BufferGeometry(), P = [];
  faces.forEach(F => { for (let k = 1; k < F.ids.length-1; k++) [F.ids[0],F.ids[k],F.ids[k+1]].forEach(i => P.push(verts[i].x,verts[i].y,verts[i].z)); });
  geo.setAttribute('position', new T.Float32BufferAttribute(P,3)); geo.computeVertexNormals();
  return shapes[f] = { verts, faces, cshape, geo };
}

const texC = {};
function tex(t, col) {
  const k = t + col; if (texC[k]) return texC[k];
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.font = '700 ' + (t.length > 2 ? 54 : t.length > 1 ? 66 : 80) + 'px Cinzel, Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.lineWidth = 8; x.strokeStyle = 'rgba(0,0,0,.55)'; x.strokeText(t, 64, 70); x.fillStyle = col; x.fillText(t, 64, 70);
  if (t === '6' || t === '9') x.fillRect(40, 108, 48, 7);
  const tx = new T.CanvasTexture(c); tx.anisotropy = 4; tx.colorSpace = T.SRGBColorSpace; return texC[k] = tx;
}
function label(grp, t, col, pos, n, upDir, size) {
  const m = new T.Mesh(new T.PlaneGeometry(size, size), new T.MeshBasicMaterial({ map: tex(t, col), transparent: true, depthWrite: false }));
  const z = n.clone(), y = upDir.clone().sub(z.clone().multiplyScalar(upDir.dot(z))).normalize(), x = new T.Vector3().crossVectors(y, z);
  m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z)); m.position.copy(pos).addScaledVector(n, .015); grp.add(m);
}
function faceText(kind, F) {
  if (kind === 't') return String((F.v % 10) * 10).padStart(2, '0');
  if (kind === 'u') return String(F.v % 10);
  return String(F.v);
}

// ---------- sahne ----------
let ren, sc, cam, world, wrap, cv, canvasMode=false, dice = [], running = null, fadeT = null, bounds = null, matDie, matFloor, matWall;
// Canvas fallback: project the same convex bodies and face orientations used by Cannon.
// No independent random roll or predetermined animation is used.
function canvasRenderer(canvas){
 const ctx=canvas.getContext('2d');if(!ctx)throw Error('Canvas 2D kullanılamıyor');
 let w=1,h=1,ratio=1;
 return {setPixelRatio(n){ratio=n},setSize(x,y){w=x;h=y;canvas.width=Math.round(x*ratio);canvas.height=Math.round(y*ratio)},
 render(scene,camera){
 ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);camera.updateMatrixWorld(true);
 const project=p=>{const v=p.clone().project(camera);return {x:(v.x+1)*w/2,y:(1-v.y)*h/2,z:v.z}};
 const faces=[];const light=new T.Vector3(-.45,1,.55).normalize();
 for(const d of dice){
  const b=d.body,q=new T.Quaternion(b.quaternion.x,b.quaternion.y,b.quaternion.z,b.quaternion.w),pos=new T.Vector3(b.position.x,b.position.y,b.position.z),scale=d.mesh.scale.x;
  const worldPoint=p=>p.clone().multiplyScalar(scale).applyQuaternion(q).add(pos),verts=d.S.verts.map(worldPoint);
  const shadow=project(new T.Vector3(pos.x,0,pos.z)),edge=project(new T.Vector3(pos.x+scale,0,pos.z)),sr=Math.max(3,Math.abs(edge.x-shadow.x));
  ctx.fillStyle='rgba(0,0,0,.23)';ctx.beginPath();ctx.ellipse(shadow.x,shadow.y,sr*1.15,sr*.8,0,0,Math.PI*2);ctx.fill();
  for(const F of d.S.faces){
   const normal=F.n.clone().applyQuaternion(q),center=worldPoint(F.c),view=camera.position.clone().sub(center);
   if(normal.dot(view)<=0)continue;
   const pts=F.ids.map(i=>project(verts[i])),depth=center.clone().applyMatrix4(camera.matrixWorldInverse).z;
   const shade=.48+.52*Math.max(0,normal.dot(light)),color=d.mat.color.clone().multiplyScalar(shade).getStyle();
   const labels=[];
   if(d.f===4){for(const vi of F.ids){const v=d.S.verts[vi],opp=d.S.faces.find(G=>!G.ids.includes(vi));labels.push({value:String(opp.v),p:F.c.clone().lerp(v,.52),size:F.r*.62})}}
   else labels.push({value:faceText(d.kind,F),p:F.c,size:F.r*(d.f===6?1.1:1.2)});
   faces.push({pts,depth,color,labels,worldPoint,F,normal,num:COLORS[d.kind]?.[1]||'#f3e2bc'});
  }
 }
 faces.sort((a,b)=>a.depth-b.depth);
 for(const f of faces){
  ctx.beginPath();f.pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.fillStyle=f.color;ctx.fill();ctx.strokeStyle='rgba(15,13,10,.65)';ctx.lineWidth=1.15;ctx.stroke();
  ctx.save();ctx.clip();for(const l of f.labels){
   const p=project(f.worldPoint(l.p));
   const radius=Math.min(...f.pts.map(k=>Math.hypot(k.x-p.x,k.y-p.y)));
   const height=Math.max(...f.pts.map(k=>k.y))-Math.min(...f.pts.map(k=>k.y)),width=Math.max(...f.pts.map(k=>k.x))-Math.min(...f.pts.map(k=>k.x));
   const fs=Math.min(45,Math.max(7,Math.min(width,height)*.64),Math.max(8,radius*1.15));if(height<5||width<5)continue;
   ctx.font='bold '+fs+'px Georgia,serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=2;ctx.strokeStyle='rgba(0,0,0,.65)';ctx.strokeText(l.value,p.x,p.y);ctx.fillStyle=f.num;ctx.fillText(l.value,p.x,p.y);
  }ctx.restore();
 }
 }};
}

function init(host) {
  wrap = host; cv = document.createElement('canvas'); cv.id = 'zar3d';
  cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:14;opacity:0;transition:opacity .5s';
  host.appendChild(cv);
  try {ren = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;}
  catch(e){console.warn('WebGL yok; fiziksel Canvas 3B çizimi kullanılıyor.',e);const old=cv;cv=document.createElement('canvas');cv.id=old.id;cv.style.cssText=old.style.cssText;old.replaceWith(cv);ren=canvasRenderer(cv);canvasMode=true;}
  ren.setPixelRatio(Math.min(2,devicePixelRatio||1));
  sc = new T.Scene(); cam = new T.PerspectiveCamera(32, 1, .1, 200); cam.position.set(0, 30, 5); cam.lookAt(0, 0, 0);
  sc.add(new T.HemisphereLight(0xfff1dc, 0x2a1a12, 1.1));
  const L = new T.DirectionalLight(0xffffff, 2.2); L.position.set(-8, 24, 10); L.castShadow = true; L.shadow.mapSize.set(1024, 1024);
  Object.assign(L.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 70 }); sc.add(L);
  const fl = new T.Mesh(new T.PlaneGeometry(200, 200), new T.ShadowMaterial({ opacity: .45 })); fl.rotation.x = -Math.PI/2; fl.receiveShadow = true; sc.add(fl);
  world = new CANNON.World({ gravity: new CANNON.Vec3(0, -60, 0) }); world.allowSleep = true;
  world.broadphase = new CANNON.NaiveBroadphase(); world.solver.iterations = 14;
  matDie = new CANNON.Material('die'); matFloor = new CANNON.Material('floor'); matWall = new CANNON.Material('wall');
  world.addContactMaterial(new CANNON.ContactMaterial(matDie, matFloor, { friction: .32, restitution: .38 }));
  world.addContactMaterial(new CANNON.ContactMaterial(matDie, matDie, { friction: .18, restitution: .55 }));
  world.addContactMaterial(new CANNON.ContactMaterial(matDie, matWall, { friction: .05, restitution: .7 }));
  const floor = new CANNON.Body({ mass: 0, material: matFloor, shape: new CANNON.Plane() }); floor.quaternion.setFromEuler(-Math.PI/2, 0, 0); world.addBody(floor);
  new ResizeObserver(size).observe(host); size();
}
function drawDice(){
  dice.forEach(d=>{d.mesh.position.copy(d.body.position);d.mesh.quaternion.copy(d.body.quaternion)});
  ren.render(sc,cam)
}
let walls = [];
function size() {
  const w = wrap.clientWidth, h = wrap.clientHeight; if (!w || !h) return;
  ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
  const ray = new T.Raycaster(), pl = new T.Plane(new T.Vector3(0,1,0), 0), p = new T.Vector3(), pts = [];
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([x,y]) => { ray.setFromCamera({ x: x*.96, y: y*.94 }, cam); ray.ray.intersectPlane(pl, p); pts.push(p.clone()); });
  // kenarlar: en dar genişlik ve derinlik
  bounds = { X: Math.min(...pts.map(q => Math.abs(q.x))) , Zmin: Math.max(pts[2].z, pts[3].z), Zmax: Math.min(pts[0].z, pts[1].z) };
  walls.forEach(b => world.removeBody(b)); walls = [];
  const add = (pos, eu) => { const b = new CANNON.Body({ mass: 0, material: matWall, shape: new CANNON.Plane() }); b.position.set(...pos); b.quaternion.setFromEuler(...eu); world.addBody(b); walls.push(b); };
  add([-bounds.X,0,0],[0, Math.PI/2,0]); add([bounds.X,0,0],[0,-Math.PI/2,0]); add([0,0,bounds.Zmin],[0,0,0]); add([0,0,bounds.Zmax],[0,Math.PI,0]);
  add([0,14,0],[Math.PI/2,0,0]);if(dice.length)drawDice(); // tavan, zar ekrandan çıkmasın
}

function makeDie(spec, i, n) {
  const kind = spec.f === 'u' || spec.f === 't' ? spec.f : spec.f, f = kind === 't' || kind === 'u' ? 10 : kind;
  const S = shape(f), [col, num] = COLORS[kind] || COLORS[6];
  const mat = new T.MeshStandardMaterial({ color: col, roughness: .32, metalness: .08, flatShading: true });
  const grp = new T.Group(), m = new T.Mesh(S.geo, mat); m.castShadow = true; grp.add(m);
  grp.add(new T.LineSegments(new T.EdgesGeometry(S.geo, 20), new T.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: .35 })));
  if (f === 4) {
    S.faces.forEach(F => F.ids.forEach(vi => { const opp = S.faces.find(G => !G.ids.includes(vi)); const v = S.verts[vi];
      label(grp, String(opp.v), num, F.c.clone().lerp(v, .52), F.n, v.clone().sub(F.c), F.r * .62); }));
  } else {
    S.faces.forEach(F => { const v = S.verts[F.ids[0]], sz = F.r * (f === 6 ? 1.25 : f === 20 || f === 8 ? 1.15 : f === 10 ? 1.2 : 1.25);
      label(grp, faceText(kind, F), num, F.c, F.n, f === 10 ? new T.Vector3(0, Math.sign(F.n.y) || 1, 0) : v.clone().sub(F.c), sz); });
  }
  const sc0 = Math.min(n > 16 ? .59 : n > 8 ? .75 : n > 4 ? .88 : 1, Math.max(.45, Math.min(bounds.X*2,bounds.Zmax-bounds.Zmin)/9)); grp.scale.setScalar(sc0);
  const sh = sc0 === 1 ? S.cshape : new CANNON.ConvexPolyhedron({ vertices: S.verts.map(v => new CANNON.Vec3(v.x*sc0, v.y*sc0, v.z*sc0)), faces: S.faces.map(F => F.ids) });
  const body = new CANNON.Body({ mass: 1, material: matDie, shape: sh, linearDamping: .12, angularDamping: .12, sleepSpeedLimit: .25, sleepTimeLimit: .35 });
  // fırlatma: rastgele bir kenardan, masanın ortasına doğru
  const B = bounds, side = spec.side, cols=Math.min(n,Math.max(1,Math.floor((side===2?2*B.X:B.Zmax-B.Zmin-2)/(2.5*sc0)))), row=Math.floor(i/cols), column=i%cols, spread=(column-(Math.min(cols,n-row*cols)-1)/2)*2.5*sc0;
  let px, pz, vx, vz;
  if (side === 0) { px = -B.X + 1.8; pz = spread * .8; vx = 1; vz = 0; }
  else if (side === 1) { px = B.X - 1.8; pz = spread * .8; vx = -1; vz = 0; }
  else { px = spread; pz = B.Zmax - 1.8; vx = 0; vz = -1; }
  pz = Math.max(B.Zmin + 1.5, Math.min(B.Zmax - 1.5, pz)); px = Math.max(-B.X + 1.5, Math.min(B.X - 1.5, px));
  body.position.set(px, Math.min(12,4+row*2.5*sc0+rnd()*1.2), pz);
  const sp = 20 + rnd() * 12; body.velocity.set(vx * sp + (rnd() - .5) * 10, -4 - rnd() * 6, vz * sp + (rnd() - .5) * 10);
  body.angularVelocity.set((rnd() - .5) * 40, (rnd() - .5) * 40, (rnd() - .5) * 40);
  body.quaternion.setFromEuler(rnd() * 6.3, rnd() * 6.3, rnd() * 6.3);
  body.addEventListener('collide', e => { try { const die = !!(e.body && e.body.mass > 0), sp = body.velocity.length(); if (sp < (die ? 9 : 4) || !window.SND) return; window.SND.clack(Math.max(.2, Math.min(1, sp / (die ? 27 : 25))), die); } catch (_) {} });
  world.addBody(body); sc.add(grp);
  return { spec, kind, f, S, body, mesh: grp, mat };
}
function read(d) {
  const q = new T.Quaternion(d.body.quaternion.x, d.body.quaternion.y, d.body.quaternion.z, d.body.quaternion.w);
  const want = d.f === 4 ? -1 : 1; let best = null, bd = -2;
  d.S.faces.forEach(F => { const y = F.n.clone().applyQuaternion(q).y * want; if (y > bd) { bd = y; best = F; } });
  const v = d.kind === 't' ? (best.v % 10) * 10 : d.kind === 'u' ? best.v % 10 : best.v;
  return { v, flat: bd > .97 };
}
function clear() { dice.forEach(d => { world.removeBody(d.body); sc.remove(d.mesh); d.mesh.traverse(o=>{if(o.geometry&&o.geometry!==d.S.geo)o.geometry.dispose();if(o.material)o.material.dispose()}); }); dice = []; if(ren&&sc&&cam)ren.render(sc,cam); }

function roll(specs) {
  return new Promise((res, reject) => {
    if(!Array.isArray(specs)||!specs.length||specs.length>40||specs.some(s=>![4,6,8,10,12,20,'t','u'].includes(s.f)))return reject(new Error('Geçersiz zar isteği')); if(running)return reject(new Error('Zarlar zaten hareket ediyor')); clearTimeout(fadeT); clear(); size(); cv.style.opacity = 1;
    const side = Math.floor(rnd() * 3); specs.forEach(s => s.side = side);
    try { for(let i=0;i<specs.length;i++)dice.push(makeDie(specs[i],i,specs.length)); } catch(e){clear();reject(e);return;} let frame;
    const cancel=()=>{
      running=null;
      reject(new DOMException('Atış iptal edildi','AbortError'));
      if(typeof cancelAnimationFrame==='function')cancelAnimationFrame(frame);
      clear();
    };
    running=cancel;
    const start=performance.now(),dt=1/120;
    let last=start,remaining=0,still=0,steps=0,nudges=0;
    const tick=now=>{
     if(running!==cancel)return;
     try{
      remaining=Math.min(.5,remaining+Math.min(.25,Math.max(0,(now-last)/1000)));
      last=Math.max(last,now);
      const deadline=performance.now()+12;
      for(let i=0;i<30&&remaining+1e-10>=dt;i++){
       world.step(dt);remaining-=dt;steps++;
       const moving=dice.some(d=>d.body.sleepState!==CANNON.Body.SLEEPING&&(d.body.velocity.length()>.12||d.body.angularVelocity.length()>.2));
       still=moving?0:still+dt;
       if(still>.25){
        const faces=dice.map(read),cocked=dice.filter((d,j)=>!faces[j].flat);
        if(!cocked.length){drawDice();running=null;res(faces.map(x=>x.v));return}
        if(++nudges>3)throw Error('Zar henüz düz durmuyor');
        still=0;
        for(const d of cocked){
         d.body.wakeUp();d.body.velocity.set((rnd()-.5)*4,6,(rnd()-.5)*4);
         d.body.angularVelocity.set((rnd()-.5)*12,(rnd()-.5)*12,(rnd()-.5)*12)
        }
       }
       if(steps>=15*120)throw Error('Zar henüz düz durmuyor');
       if(performance.now()>=deadline)break
      }
      if(now-start>45000)throw Error('Atış zaman aşımına uğradı');
      drawDice();frame=requestAnimationFrame(tick)
     }catch(err){running=null;reject(err)}
    };
    try{frame=requestAnimationFrame(tick)}catch(err){running=null;reject(err)}
  });
}
function mark(i, how) { const d = dice[i]; if (!d) return;
  if (how === 'drop') { d.mat.color.set('#6d655c'); d.mat.opacity = .55; d.mat.transparent = true; }
  if (how === 'crit') { d.mat.emissive = new T.Color('#ffb300'); d.mat.emissiveIntensity = .55; }
  if (how === 'fail') { d.mat.color.set('#3a0d0a'); } drawDice() }
function screenPos(i) { const d = dice[i]; if (!d) return null; const v = d.mesh.position.clone().project(cam);
  return { x: (v.x + 1) / 2 * wrap.clientWidth, y: (1 - v.y) / 2 * wrap.clientHeight }; }
function linger(ms) { clearTimeout(fadeT); fadeT = setTimeout(() => { cv.style.opacity = 0; setTimeout(() => { if (cv.style.opacity === '0') clear(); }, 600); }, ms); }

const originalColors=Object.fromEntries(Object.entries(COLORS).map(([k,v])=>[k,[...v]]));
function setTheme(theme){const palette={obsidian:['#17171e','#efcf7f'],gold:['#b38a32','#19140a'],bone:['#e3d7b7','#3f2c18']}[theme];for(const k of Object.keys(COLORS))COLORS[k]=palette?[...palette]:[...originalColors[k]];}
window.Zar3D = { cancel(){running?.()}, setTheme, ok: false, renderer:'none', error:'', init(host) { if(this.ok)return;try { init(host); this.ok = true;this.renderer=canvasMode?'canvas-physics':'webgl';this.error=''; } catch (e) { this.error=String(e?.message||e);console.warn('3B zar açılamadı', e); } }, roll, mark, linger, screenPos,
  supports: f => [4,6,8,10,12,20,100].includes(f) };
window.dispatchEvent(new Event('zar3d-ready'));
