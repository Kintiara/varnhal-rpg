'use strict';
// Persistent modal: physical outcomes are authoritative. Numeric mode is opt-in.
const GameDice=(()=>{
 let dialog,host,status,result,retry,numeric,close,engine,ready=false,busy=false,pending=null,mode='physical';
 const groups=specs=>specs.map(s=>({f:s.f,n:s.n||1}));
 const valid=specs=>Array.isArray(specs)&&specs.length>0&&specs.every(s=>[4,6,8,10,12,20,100].includes(s.f)&&Number.isInteger(s.n)&&s.n>0)&&specs.reduce((a,s)=>a+s.n*(s.f===100?2:1),0)<=40;
 const format=specs=>specs.map(s=>s.n+'Z'+s.f).join(' + ');
 const random=f=>{const a=new Uint32Array(1),limit=Math.floor(4294967296/f)*f;do{crypto.getRandomValues(a)}while(a[0]>=limit);return a[0]%f+1};
 function build(){if(dialog)return;dialog=document.createElement('dialog');dialog.className='gd-dialog';dialog.innerHTML='<div class="gd-heading"><div><div class="eyebrow">Varnhal / Zar tepsisi</div><h2 id="gdTitle">Zar atışı</h2></div><button id="gdClose" type="button">İptal</button></div><p id="gdStatus" role="status" aria-live="polite"></p><div id="gdTray" class="gd-tray"></div><div id="gdResult" class="gd-result" aria-live="polite"></div><div class="actions"><button id="gdThrow" class="primary">Fiziksel zar at</button><button id="gdNumeric">Sayısal atış kullan</button></div><small>3B zar sonucu fizik motorundan okunur. Sayısal atış yalnızca açık seçiminle kullanılır.</small>';dialog.setAttribute('aria-labelledby','gdTitle');document.body.appendChild(dialog);host=dialog.querySelector('#gdTray');status=dialog.querySelector('#gdStatus');result=dialog.querySelector('#gdResult');retry=dialog.querySelector('#gdThrow');numeric=dialog.querySelector('#gdNumeric');close=dialog.querySelector('#gdClose');retry.onclick=()=>throwPhysical();numeric.onclick=()=>throwNumeric();close.onclick=()=>finish(null);dialog.addEventListener('cancel',e=>{e.preventDefault();if(!busy)finish(null)});}
 function finish(value){if(!pending||busy)return;const p=pending;pending=null;if(dialog.open)dialog.close();p.resolve(value)}
 function lock(v){busy=v;retry.disabled=v;numeric.disabled=v;close.disabled=v}
 function showValues(v,label){result.replaceChildren();for(let i=0;i<v.length;i++){const el=document.createElement('span');el.className='gd-value';el.textContent=String(v[i]);result.appendChild(el)}status.textContent=label+' · '+v.join(' + ')+' = '+v.reduce((a,b)=>a+b,0);retry.textContent='Sonucu uygula';retry.onclick=()=>finish(v);retry.disabled=false;numeric.disabled=true;close.disabled=false;close.textContent='İptal (uygulama)';}
 async function load(){if(!window.Zar3D)await import('./lib/zar3d.js');engine=window.Zar3D;if(!engine)throw Error('Fizik motoru yüklenemedi');if(!ready){engine.init(host);ready=engine.ok}if(!ready)throw Error('WebGL başlatılamadı');return engine;}
 function physicalSpecs(specs){return specs.flatMap(s=>Array.from({length:s.n},()=>s.f===100?[{f:'t'},{f:'u'}]:[{f:s.f}]).flat())}
 function unpack(specs,values){const out=[];let i=0;for(const s of specs)for(let n=0;n<s.n;n++){if(s.f===100){const a=values[i++],b=values[i++];if(!Number.isInteger(a)||a<0||a>90||a%10||!Number.isInteger(b)||b<0||b>9)throw Error('Z100 yüzü okunamadı');out.push(a+b||100)}else{const v=values[i++];if(!Number.isInteger(v)||v<1||v>s.f)throw Error('Geçersiz zar yüzü');out.push(v)}}if(i!==values.length)throw Error('Zar sayısı uyuşmuyor');return out;}
 async function throwPhysical(){if(!pending||busy)return;lock(true);result.replaceChildren();status.textContent='Zar motoru yükleniyor…';try{const e=await load();e.setTheme('gold');status.textContent='Zarlar yuvarlanıyor…';const values=unpack(pending.specs,await e.roll(physicalSpecs(pending.specs)));mode='physical';lock(false);showValues(values,'Fiziksel sonuç');}catch(err){lock(false);status.textContent='3B atış tamamlanamadı. Yeniden dene, sayısal atış seç veya iptal et. Hiçbir kaynak harcanmadı.';retry.textContent='Fiziksel atışı tekrar dene';console.warn(err)}}
 function throwNumeric(){if(!pending||busy)return;const values=pending.specs.flatMap(s=>Array.from({length:s.n},()=>random(s.f)));mode='numeric';host.style.visibility='hidden';showValues(values,'Sayısal sonuç');}
 function request(specs,title='Zar atışı'){const g=groups(specs);if(!valid(g)||pending)return Promise.resolve(null);build();result.replaceChildren();status.textContent=format(g)+' · Atışa hazır';host.style.visibility='visible';retry.onclick=()=>throwPhysical();retry.textContent='Fiziksel zar at';close.textContent='İptal';lock(false);dialog.querySelector('#gdTitle').textContent=title+' · '+format(g);return new Promise(resolve=>{pending={resolve,specs:g};dialog.showModal();requestAnimationFrame(()=>throwPhysical())})}
 const batch=(f,n,title)=>request([{f,n}],title);
 const lastMode=()=>mode;
 async function attack(c,a,ac,opt={},title='Silah saldırısı'){
 const n=opt.adv||a.disadv?2:1,v=await batch(20,n,title+' · İsabet');if(!v)return null;
 const d=opt.adv&&!a.disadv?Math.max(...v):a.disadv&&!opt.adv?Math.min(...v):v[0],critical=d>=(opt.crit||20),hit=critical||d!==1&&d+a.bonus>=ac,groups=[];
 if(hit){const mult=critical?2:1;if(a.count)groups.push({f:a.die,n:a.count*mult});if(opt.sneak)groups.push({f:6,n:ClassActions.sneak(c)*mult});if(opt.frenzy&&opt.rage&&opt.strength)groups.push({f:6,n:ClassActions.rageBonus(c)*mult});}
 const damage=groups.length?await request(groups,title+' · Hasar'):[];if(damage===null)return null;
 const queue=[...v,...damage];const outcome=ClassActions.attack(c,a,ac,opt,()=>queue.shift());if(queue.length)throw Error('Zar planı uyuşmadı');return {...outcome,attackRolls:v,damageRolls:damage};
 }
 return {request,batch,valid,unpack,lastMode,attack};
})();
