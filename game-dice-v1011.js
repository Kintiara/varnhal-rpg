'use strict';
// Persistent modal: physical outcomes are authoritative. Numeric mode is opt-in.
const GameDice=(()=>{
 let dialog,host,status,result,retry,numeric,close,engine,ready=false,busy=false,pending=null,mode='physical';
 const presets={burgundy:'Bordo / Fildişi',obsidian:'Obsidyen / Altın',sapphire:'Safir / Fildişi',emerald:'Zümrüt / Fildişi',amethyst:'Ametist / Açık lila',bone:'Kemik / Koyu kahve',gold:'Altın / Siyah',classic:'Klasik çok renkli',custom:'Kendi renklerim'};
 const defaults={theme:'burgundy',body:'#722437',ink:'#fff2d9',sound:false,volume:.45};
 const clean=p=>({theme:Object.hasOwn(presets,p?.theme)?p.theme:defaults.theme,body:/^#[0-9a-f]{6}$/i.test(p?.body)?p.body:defaults.body,ink:/^#[0-9a-f]{6}$/i.test(p?.ink)?p.ink:defaults.ink,sound:p?.sound===true,volume:Number.isFinite(p?.volume)?Math.max(0,Math.min(1,p.volume)):defaults.volume});
 let pref=defaults;try{pref=clean(JSON.parse(localStorage.getItem('varnhal.dice.preferences.v1')))}catch{}
 let audio=null,master=null,loading=null,banks=[[],[]],lastImpact=[-1,-1],previous=[-1,-1],voices=0,floorVoices=0,lastFloorSound=-Infinity;
 // Cut the real sample at separated transient peaks, not at arbitrary noise grains.
 function sliceImpacts(buffer){
  const sr=buffer.sampleRate,window=Math.max(1,Math.round(sr*.004)),data=buffer.getChannelData(0),env=[];
  for(let i=0;i<data.length;i+=window){let peak=0;for(let j=i;j<Math.min(i+window,data.length);j++)peak=Math.max(peak,Math.abs(data[j]));env.push(peak)}
  const strongest=Math.max(...env),peaks=[];for(let i=1;i<env.length-1;i++)if(env[i]>=env[i-1]&&env[i]>env[i+1]&&env[i]>strongest*.14)peaks.push(i);
  const chosen=[];for(const i of peaks.sort((a,b)=>env[b]-env[a]))if(chosen.every(j=>Math.abs(j-i)>=17)&&chosen.length<8)chosen.push(i);
  return chosen.map(i=>{let start=Math.max(0,i*window-Math.round(sr*.012));const limit=Math.max(start,i*window-Math.round(sr*.035));while(start>limit&&Math.abs(data[start])>strongest*.035)start--;
  let end=Math.min(data.length,start+Math.round(sr*.075));const next=chosen.filter(j=>j>i).sort((a,b)=>a-b)[0];if(next!==undefined)end=Math.min(end,next*window-Math.round(sr*.008));if(end-start<sr*.015)return null;
  const out=audio.createBuffer(1,end-start,sr),dst=out.getChannelData(0),fade=Math.max(1,Math.round(sr*.003)),tail=Math.max(1,Math.round(sr*.012));let peak=0;for(let j=start;j<end;j++)peak=Math.max(peak,Math.abs(data[j]));if(!peak)return null;
  for(let j=0;j<dst.length;j++)dst[j]=data[start+j]*(.78/peak)*Math.min(1,j/fade,(dst.length-1-j)/tail);return out}).filter(Boolean)
 }
 // C++ audition: same plastic impact samples and preparation as the approved palette.
 function prepareResin(buffer){
  const sr=buffer.sampleRate,data=buffer.getChannelData(0);let peak=0;
  for(const v of data)peak=Math.max(peak,Math.abs(v));if(peak<.00001)return null;
  let start=0,end=data.length;while(start<end&&Math.abs(data[start])<peak*.025)start++;
  start=Math.max(0,start-Math.round(sr*.003));while(end>start&&Math.abs(data[end-1])<peak*.018)end--;
  end=Math.min(data.length,end+Math.round(sr*.008),start+Math.round(sr*.15));
  if(end-start<sr*.008)return null;
  const out=audio.createBuffer(1,end-start,sr),dst=out.getChannelData(0),fade=Math.max(1,Math.round(sr*.005));
  for(let i=0;i<dst.length;i++)dst[i]=data[start+i]*(.82/peak)*Math.min(1,i/Math.max(1,sr*.0007),(dst.length-1-i)/fade);
  return out;
 }
 async function decodeSample(encoded){const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));return audio.decodeAudioData(bytes.buffer)}
 function floorImpact(speed,meta){
  if(speed<1.9||floorVoices>=4||!banks[0].length)return;
  const t=audio.currentTime;if(t-lastFloorSound<.030)return;lastFloorSound=t;
  const bank=banks[0];let i=Math.floor(Math.random()*bank.length);if(bank.length>1&&i===previous[0])i=(i+1)%bank.length;previous[0]=i;
  const source=audio.createBufferSource(),mid=audio.createBiquadFilter(),body=audio.createBiquadFilter(),high=audio.createBiquadFilter(),gain=audio.createGain();source.buffer=bank[i];
  // Match the selected C++ audition exactly; no random pitch shift.
  source.playbackRate.value=.67;mid.type='peaking';mid.frequency.value=650;mid.Q.value=.85;mid.gain.value=4.5;
  body.type='peaking';body.frequency.value=300;body.Q.value=.85;body.gain.value=5.5;
  high.type='highshelf';high.frequency.value=4200;high.gain.value=-4.5;
  gain.gain.value=Math.min(.72,Math.pow(speed/15,.78)*.62)*pref.volume*(meta?.surface==='wall'?.72:1);
  source.connect(mid);mid.connect(body);body.connect(high);high.connect(gain);gain.connect(master);floorVoices++;
  source.onended=()=>{floorVoices=Math.max(0,floorVoices-1);source.disconnect();mid.disconnect();body.disconnect();high.disconnect();gain.disconnect()};source.start(t)
 }
 function unlockAudio(){if(!pref.sound)return;try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;if(!audio){audio=new AC();master=audio.createDynamicsCompressor();master.threshold.value=-16;master.knee.value=12;master.ratio.value=4;master.attack.value=.003;master.release.value=.09;master.connect(audio.destination)}if(audio.state==='suspended')audio.resume().catch(()=>{});if(!loading){loading=Promise.all([Promise.allSettled(Object.values(DiceResinSamples).map(async sample=>prepareResin(await decodeSample(sample)))).then(all=>all.filter(x=>x.status==='fulfilled'&&x.value).map(x=>x.value)),decodeSample(DiceAudioSamples['reroll.ogg']).then(sliceImpacts)]).then(v=>{banks=v;if(!v[0].length)console.warn('C++ zar ses bankası çözülemedi')}).catch(err=>{loading=null;console.warn('Zar ses örneği yüklenemedi',err)})}}catch(err){console.warn(err)}}
 function impact(speed,otherDie,meta){try{if(!pref.sound||!audio||audio.state!=='running'||pref.volume===0||!Number.isFinite(speed)||speed<.85)return;if(!otherDie){floorImpact(speed,meta);return}if(voices>=6)return;const kind=1,bank=banks[kind];if(!bank.length)return;const t=audio.currentTime;if(t-lastImpact[kind]<(otherDie?.038:.052))return;lastImpact[kind]=t;let i=Math.floor(Math.random()*bank.length);if(bank.length>1&&i===previous[kind])i=(i+1)%bank.length;previous[kind]=i;const source=audio.createBufferSource(),gain=audio.createGain(),filter=audio.createBiquadFilter();source.buffer=bank[i];source.playbackRate.value=.94+Math.random()*.12;filter.type='lowpass';filter.frequency.value=otherDie?10000:4300+Math.min(speed,16)*180;gain.gain.value=Math.min(.48,Math.pow(speed/18,.72)*.37)*pref.volume*(otherDie?.78:1);source.connect(filter);filter.connect(gain);gain.connect(master);voices++;source.onended=()=>{voices=Math.max(0,voices-1);source.disconnect();filter.disconnect();gain.disconnect()};source.start(t)}catch(err){console.warn(err)}}
 function setPreferences(p){pref=clean({...pref,...p});try{localStorage.setItem('varnhal.dice.preferences.v1',JSON.stringify(pref))}catch{}if(engine)engine.setTheme(pref.theme,pref.body,pref.ink);syncPrefs();return {...pref}}
 function syncPrefs(){if(!dialog)return;dialog.querySelector('#gdTheme').value=pref.theme;dialog.querySelector('#gdBody').value=pref.body;dialog.querySelector('#gdInk').value=pref.ink;dialog.querySelector('#gdSound').checked=pref.sound;dialog.querySelector('#gdVolume').value=Math.round(pref.volume*100);dialog.querySelector('#gdCustom').hidden=pref.theme!=='custom';}
 const groups=specs=>Array.isArray(specs)?specs.map(s=>({f:s?.f,n:s?.n??1})):[];
 const valid=specs=>Array.isArray(specs)&&specs.length>0&&specs.length<=40&&Array.from(specs).every(s=>s&&[4,6,8,10,12,20,100].includes(s.f)&&Number.isInteger(s.n)&&s.n>0)&&specs.reduce((a,s)=>a+s.n*(s.f===100?2:1),0)<=40;
 const format=specs=>specs.map(s=>s.n+'Z'+s.f).join(' + ');
 const random=f=>{const a=new Uint32Array(1),limit=Math.floor(4294967296/f)*f;do{crypto.getRandomValues(a)}while(a[0]>=limit);return a[0]%f+1};
 function build(){if(dialog)return;dialog=document.createElement('dialog');dialog.className='gd-dialog';dialog.innerHTML='<div class="gd-heading"><div><div class="eyebrow">Varnhal / Zar tepsisi</div><h2 id="gdTitle">Zar atışı</h2></div><button id="gdClose" type="button">İptal</button></div><details class="gd-settings" style="margin:10px 0;padding:10px;border:1px solid #716044;border-radius:8px"><summary style="cursor:pointer">Zar seti ve ses ayarları</summary><div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center;margin-top:10px"><label>Zar seti <select id="gdTheme" aria-label="Zar seti"></select></label><span id="gdCustom" hidden><label>Gövde <input type="color" id="gdBody" aria-label="Zar gövde rengi"></label> <label>Rakam <input type="color" id="gdInk" aria-label="Zar rakam rengi"></label></span><label><input type="checkbox" id="gdSound"> Çarpışma sesi (C++)</label><label>Ses <input type="range" id="gdVolume" min="0" max="100" aria-label="Zar sesi seviyesi" style="width:100px"></label></div><small>Tercihler bu tarayıcıda saklanır. Özel renkler için kontrastı yüksek tut.</small></details><p id="gdStatus" role="status" aria-live="polite"></p><div id="gdTray" class="gd-tray"></div><div id="gdResult" class="gd-result" aria-live="polite"></div><div class="actions"><button id="gdThrow" class="primary">Fiziksel zar at</button><button id="gdNumeric">Sayısal atış kullan</button></div><small>3B zar sonucu fizik motorundan okunur. Sayısal atış yalnızca açık seçiminle kullanılır.</small>';dialog.setAttribute('aria-labelledby','gdTitle');document.body.appendChild(dialog);host=dialog.querySelector('#gdTray');status=dialog.querySelector('#gdStatus');result=dialog.querySelector('#gdResult');retry=dialog.querySelector('#gdThrow');numeric=dialog.querySelector('#gdNumeric');close=dialog.querySelector('#gdClose');const select=dialog.querySelector('#gdTheme');for(const [id,name] of Object.entries(presets)){const option=document.createElement('option');option.value=id;option.textContent=name;select.appendChild(option)}select.onchange=()=>setPreferences({theme:select.value});dialog.querySelector('#gdBody').oninput=e=>setPreferences({body:e.target.value});dialog.querySelector('#gdInk').oninput=e=>setPreferences({ink:e.target.value});dialog.querySelector('#gdSound').onchange=e=>{setPreferences({sound:e.target.checked});unlockAudio()};dialog.querySelector('#gdVolume').oninput=e=>setPreferences({volume:Number(e.target.value)/100});syncPrefs();retry.onclick=()=>throwPhysical();numeric.onclick=()=>throwNumeric();close.onclick=()=>finish(null);dialog.addEventListener('cancel',e=>{e.preventDefault();finish(null)});}
 function finish(value){
  if(!pending||busy&&value!==null)return;
  const p=pending;pending=null;
  if(busy){engine?.cancel?.();lock(false)}
  if(dialog.open)dialog.close();p.resolve(value)}
 function lock(v){busy=v;retry.disabled=v;numeric.disabled=v;close.disabled=false}
 function showValues(v,label){const current=pending;current.phase='result';result.replaceChildren();for(let i=0;i<v.length;i++){const el=document.createElement('span');el.className='gd-value';el.textContent=String(v[i]);result.appendChild(el)}status.textContent=label+' · '+v.join(' + ')+' = '+v.reduce((a,b)=>a+b,0);retry.textContent='Sonucu uygula';retry.onclick=()=>{if(pending===current)finish(v)};retry.disabled=false;numeric.disabled=true;close.disabled=false;close.textContent='İptal (uygulama)';}
 async function load(){if(!engine){const mod=await import('./lib/physical-dice-v1011.js?v=1276');engine??=mod.createPhysicalDice(host);engine.setImpactListener(impact);ready=engine.ok}if(!ready)throw Error('Fizik motoru başlatılamadı');return engine;}
 function physicalSpecs(specs){return specs.flatMap(s=>Array.from({length:s.n},()=>s.f===100?[{f:'t'},{f:'u'}]:[{f:s.f}]).flat())}
 function unpack(specs,values){const out=[];let i=0;for(const s of specs)for(let n=0;n<s.n;n++){if(s.f===100){const a=values[i++],b=values[i++];if(!Number.isInteger(a)||a<0||a>90||a%10||!Number.isInteger(b)||b<0||b>9)throw Error('Z100 yüzü okunamadı');out.push(a+b||100)}else{const v=values[i++];if(!Number.isInteger(v)||v<1||v>s.f)throw Error('Geçersiz zar yüzü');out.push(v)}}if(i!==values.length)throw Error('Zar sayısı uyuşmuyor');return out;}
 async function throwPhysical(){
  if(!pending||busy||pending.phase==='result')return;
  const requestAtStart=pending;
  requestAtStart.phase='rolling';
  lock(true);result.replaceChildren();host.style.visibility='visible';status.textContent='Zar motoru yükleniyor…';try{const e=await load();
  if(pending!==requestAtStart)return;
  if(pref.sound&&loading)await loading;
  if(pending!==requestAtStart)return;
  lastFloorSound=-Infinity;lastImpact=[-1,-1];e.setTheme(pref.theme,pref.body,pref.ink);status.textContent='Dev.10.11 · Zarlar yuvarlanıyor… (Canvas 3B fizik)';const faces=await e.roll(physicalSpecs(requestAtStart.specs));
  if(pending!==requestAtStart)return;
  const values=unpack(requestAtStart.specs,faces);mode='physical';lock(false);showValues(values,e.renderer==='canvas-physics'?'Fiziksel sonuç · Canvas 3B':'Fiziksel sonuç · WebGL');}catch(err){if(pending!==requestAtStart)return;requestAtStart.phase='retry';lock(false);status.textContent='Dev.10.11 · Fiziksel atış hatası: '+String(err?.message||err)+'. Yeniden dene veya iptal et. Hiçbir kaynak harcanmadı.';retry.textContent='Fiziksel atışı tekrar dene';console.warn(err)}}
 function throwNumeric(){if(!pending||busy||pending.phase==='result')return;const values=pending.specs.flatMap(s=>Array.from({length:s.n},()=>random(s.f)));mode='numeric';host.style.visibility='hidden';showValues(values,'Sayısal sonuç');}
 function request(specs,title='Zar atışı'){
  const g=groups(specs);
  if(!valid(g)||pending)return Promise.resolve(null);
  build();unlockAudio();syncPrefs();result.replaceChildren();
  status.textContent=format(g)+' · Atışa hazır';
  host.style.visibility='hidden';
  if(engine)engine.clear();
  retry.textContent='Fiziksel zar at';close.textContent='İptal';lock(false);
  dialog.querySelector('#gdTitle').textContent=title+' · '+format(g);
  return new Promise(resolve=>{
   const current=pending={resolve,specs:g,phase:'ready'};
   retry.onclick=()=>{if(pending===current)return throwPhysical()};
   try{dialog.showModal()}catch(err){finish(null);console.warn(err);return}
   requestAnimationFrame(()=>requestAnimationFrame(()=>{
    if(pending===current&&current.phase==='ready')throwPhysical()
   }))
  })
 }
 const batch=(f,n,title)=>request([{f,n}],title);
 const lastMode=()=>mode;
 async function attack(c,a,ac,opt={},title='Silah saldırısı'){
 const mode=ClassActions.attackMode(opt.adv,a.disadv);
 const take=async(f,n,label)=>{
  const values=await (opt.roll||batch)(f,n,title+' · '+label);
  if(!Array.isArray(values)||values.length!==n)return null;
  const copy=Array.from(values);
  return copy.every(v=>Number.isInteger(v)&&v>=1&&v<=f)?copy:null
 };
 const v=await take(20,mode?2:1,'İsabet');
 if(!v)return null;
 const raw=mode>0?Math.max(...v):mode<0?Math.min(...v):v[0],initialHit=raw>=(opt.crit||20)||raw!==1&&raw+a.bonus>=ac,strokeUsed=opt.stroke===true&&typeof Multiclass!=='undefined'&&Multiclass.classLevel(c,'Rogue')>=20&&!initialHit&&raw<20,d=strokeUsed?20:raw,critical=d>=(opt.crit||20),hit=critical||d!==1&&d+a.bonus>=ac,groups=[];
 if(hit){const mult=critical?2:1;if(a.count)groups.push({f:a.die,n:a.count*mult});if(opt.sneak)groups.push({f:6,n:ClassActions.sneak(c)*mult});if(opt.frenzy&&opt.rage&&opt.strength)groups.push({f:6,n:ClassActions.rageBonus(c)*mult});}
 const damage=groups.length?(opt.roll?await (async()=>{const out=[];for(const g of groups){const r=await take(g.f,g.n,'Hasar');if(!r)return null;out.push(...r)}return out})():await request(groups,title+' · Hasar')):[];if(damage===null)return null;
 const queue=[...(strokeUsed?[20]:v),...damage];const outcome=ClassActions.attack(c,strokeUsed?{...a,disadv:false}:a,ac,strokeUsed?{...opt,adv:false}:opt,()=>queue.shift());if(queue.length)throw Error('Zar planı uyuşmadı');return {...outcome,attackRolls:v,damageRolls:damage,...(strokeUsed?{strokeUsed:true,strokeRaw:raw}:{})};
 }
 return {request,batch,valid,unpack,lastMode,attack,setPreferences,preferences:()=>({...pref})};
})();
