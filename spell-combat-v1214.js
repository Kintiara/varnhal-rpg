'use strict';
// Dev.12.1 single-target spell resolution. SRD 5.2.1, CC BY 4.0.
// https://www.dndbeyond.com/srd ; original Turkish summaries and UI icons.
const SpellCombat=(()=>{
const symbols={'Sabit Nişan':'target','Nişan hazır':'cross','Şaşkın':'stars','Rüzgârla taşınıyor':'stride','Üstün Savunma':'shield','Sarsılmış kurtulma':'stars','Açık savunma':'cross','Öfke':'bolt','Pervasız saldırı':'cross','Güvenli çekilme':'stride','Sıyrılma':'shield','Atılma':'stride','Rüzgâr sıçraması':'stride','Sürgünde':'portal','Titreşim':'pulse','Kör':'eye','Büyülenmiş':'heart','Sağır':'ear','Korkmuş':'fear','Yakalanmış':'chain','Etkisiz':'stop','Görünmez':'ghost','Felçli':'paralyze','Taşlaşmış':'stone','Zehirlenmiş':'poison','Yere düşmüş':'fall','Kısıtlanmış':'chain','Sersemlemiş':'stars','Bilinçsiz':'moon','Hız azaldı':'slow','Hız yarıya indi':'slow','Sersemletici açıklık':'cross','Saldırı dezavantajı':'sword','İyileşme engeli':'heartoff','Aydınlatılmış':'torch','Ustalık: Vex':'cross','Ustalık: Sap':'sword','Saldırı avantajı':'cross','İşaretli':'target','Lanetli':'skull','İtildi':'push','Emir altında':'voice','Kutsanmış':'sun','İnanç kalkanı':'shield','Büyü zırhı':'shield','Agathys zırhı':'shield','Kalkan':'shield','Uzun adım':'stride','Tüy düşüşü':'feather','Fırsat saldırısı yok':'stop','Görünmezlik engeli':'torch','Konsantrasyon':'focus','Uçuyor':'wing'};
const paths={eye:'M2 12Q12 2 22 12Q12 22 2 12 M3 3L21 21',heart:'M12 21L3 12Q0 4 7 4Q11 4 12 8Q13 4 17 4Q24 4 21 12Z',ear:'M7 16V8a5 5 0 0 1 10 0v3q0 3-4 5l-2 4H8 M3 3L21 21',fear:'M4 20L12 3L20 20Z M12 9v5 M12 17h.1',chain:'M9 7l3-3a4 4 0 0 1 6 6l-3 3 M15 17l-3 3a4 4 0 0 1-6-6l3-3 M9 15l6-6',stop:'M8 4h8l4 4v8l-4 4H8l-4-4V8Z M9 9v6 M15 9v6',ghost:'M5 20V9a7 7 0 0 1 14 0v11l-4-3-3 3-3-3Z M9 10h.1 M15 10h.1',bolt:'M13 2L4 13h7l-1 9 10-13h-7Z',stone:'M4 17L6 7l8-4 6 7-3 10H8Z M6 7l8 6 6-3',skull:'M6 17Q2 14 3 8Q4 3 12 3Q20 3 21 8Q22 14 18 17v4H6Z M8 10h.1 M16 10h.1 M10 17v4 M14 17v4',fall:'M3 20h18 M7 15l5-4 6 3 M12 11l-4-5 M15 7h.1',stars:'M12 2l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z M20 17v5 M17.5 19.5h5',moon:'M19 17A9 9 0 0 1 8 4a9 9 0 1 0 11 13Z',slow:'M3 6h18 M5 11h12 M8 16h6 M11 21h2',sword:'M4 20l5-5 M7 13l4 4 M10 14L20 4l-1 7-7 7 M3 3l18 18',heartoff:'M12 21L3 12Q0 4 7 4Q11 4 12 8Q13 4 17 4Q24 4 21 12Z M3 3l18 18',sun:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M12 2v3 M12 19v3 M2 12h3 M19 12h3 M5 5l2 2 M17 17l2 2 M19 5l-2 2 M7 17l-2 2',target:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18 M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8',voice:'M3 9h4l5-5v16l-5-5H3Z M16 8q6 4 0 8',shield:'M12 2l9 4v6q0 6-9 10Q3 18 3 12V6Z'};
Object.assign(paths,{
 portal:'M5 21V10a7 7 0 0 1 14 0v11M9 21V10a3 3 0 0 1 6 0v11M2 21h20M12 4v3',
 pulse:'M2 12h4l3-7 5 14 3-7h5M4 5l3 2M18 18l3 2',
 paralyze:'M12 3a2 2 0 1 0 0 4a2 2 0 0 0 0-4M12 7v6l-4 8M12 13l4 8M5 10l7 2 7-2M3 6v12M21 6v12',
 poison:'M9 3h6M10 3v6L5 18q-1 3 2 3h10q3 0 2-3l-5-9V3M7 16h10M10 13h.1M14 18h.1',
 torch:'M9 21l2-10h2l2 10M12 3c4 4 4 7 0 8-4-1-4-5 0-8M4 8l3 1M20 8l-3 1M12 1v1',
 cross:'M3 3l3 1 13 13-2 2L4 6ZM21 3l-3 1L5 17l2 2L20 6ZM3 21l4-4M21 21l-4-4',
 push:'M3 12h13M11 7l5 5-5 5M19 5v14M3 7h5M3 17h5',
 stride:'M4 4l3 11-2 3 2 3h13q2-3-1-4l-7-1-2-6M3 9h5M15 3h6M16 7h5',
 feather:'M4 20l13-13M7 16C5 9 13 2 21 3c0 8-6 16-13 14M11 11l4 1M15 7l3 1M3 21l3-3',
 wing:'M12 19L4 13 2 4q5 5 10 7Q17 9 22 4l-2 9-8 6ZM4 9l5 5M20 9l-5 5M12 11v8',
 focus:'M9 3H3v6M15 3h6v6M3 15v6h6M21 15v6h-6M12 7a5 5 0 1 0 0 10a5 5 0 0 0 0-10M12 12h.1'
});
function icon(label){const p=paths[symbols[label]]||paths.target;return '<svg class="condition-icon condition-'+(symbols[label]||'target')+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+p+'"/></svg>'}
const rules={
 'Shocking Grasp':{effect:'Fırsat saldırısı yok',note:'Hedefin sonraki turunun başlangıcına kadar',clock:'startTarget',ticks:1},
 'Ray of Sickness':{effect:'Zehirlenmiş',note:'Büyücünün sonraki turunun sonuna kadar',clock:'endCaster',ticks:2},
 'Starry Wisp':{effect:'Görünmezlik engeli',note:'Soluk ışık 10 ft; görünmezlik yararı yok; büyücünün sonraki turunun sonuna kadar',clock:'endCaster',ticks:2},
 'Color Spray':{effect:'Kör',note:'Büyücünün sonraki turunun sonuna kadar',clock:'endCaster',ticks:2},
 'Invisibility':{effect:'Görünmez',note:'Saldırı, hasar verme veya büyü kullanma ile sona erer',benefit:true,conc:true,turns:600},

 'Ray of Frost':{effect:'Hız azaldı',note:'−10 ft; büyücünün sonraki turunun başlangıcına kadar',clock:'startCaster',ticks:1},
 'Vicious Mockery':{effect:'Saldırı dezavantajı',note:'Sonraki saldırı; hedefin sonraki turunun sonuna kadar',turns:1},
 'Chill Touch':{effect:'İyileşme engeli',note:'Büyücünün sonraki turunun sonuna kadar',clock:'endCaster',ticks:2},
 'Guiding Bolt':{effect:'Saldırı avantajı',note:'Hedefe sonraki saldırı; büyücünün sonraki turunun sonuna kadar',turns:1},
 'Entangle':{save:0,effect:'Kısıtlanmış',note:'Konsantrasyon; kurtulma eylemi ZE onaylı',conc:true},
 'Faerie Fire':{save:1,effect:'Aydınlatılmış',note:'Görünmezlik yararı yok; görünür hedefe saldırı avantajı',conc:true},
 'Sleep':{save:4,effect:'Etkisiz',note:'İlk başarısız kurtulma; hedefin sonraki turunun sonunda tekrar kurtulma',conc:true,repeat:true},
 'Charm Person':{save:4,effect:'Büyülenmiş',note:'1 saat; uygun insansı hedef ve savaşta avantaj ZE kontrolünde'},
 'Animal Friendship':{save:4,effect:'Büyülenmiş',note:'24 saat; uygun hayvan'},
 'Command':{save:4,effect:'Emir altında',note:'Sonraki tur; emir ZE tarafından uygulanır',turns:1},
 'Thunderwave':{effect:'İtildi',note:'10 ft; konum ZE tarafından değiştirilir',turns:1},
 'Hunter’s Mark':{effect:'İşaretli',note:'Konsantrasyon; sonraki isabetlerde ek hasar',conc:true},
 'Hex':{effect:'Lanetli',note:'Konsantrasyon; seçilen kabiliyet kontrolü ve ek hasar ZE takibinde',conc:true},
 'Bless':{effect:'Kutsanmış',note:'Saldırı ve kurtulmalara Z4; konsantrasyon',conc:true,benefit:true,turns:10},
 'Shield of Faith':{effect:'İnanç kalkanı',note:'+2 ZS; konsantrasyon',conc:true,benefit:true},
 'Mage Armor':{effect:'Büyü zırhı',note:'8 saat; zırhsız hedef için 13 + Çeviklik',benefit:true,turns:4800},
 'Shield':{effect:'Kalkan',note:'+5 ZS; reaksiyon koşulu ZE onaylı',turns:1,benefit:true},
 'Longstrider':{effect:'Uzun adım',note:'+10 ft; 1 saat',benefit:true,turns:600},
 'Armor of Agathys':{effect:'Agathys zırhı',note:'Geçici SP ve yakın saldırı karşı hasarı',benefit:true,temp:true,turns:600}
};
const scalable={'Magic Missile':1,'Cure Wounds':2,'Healing Word':2,'Guiding Bolt':1,'Thunderwave':1,'Burning Hands':1,'Dissonant Whispers':1};
const bounded=(v,a,b,d)=>Number.isFinite(v)?Math.max(a,Math.min(b,Math.trunc(v))):d;
function effects(v){return Array.isArray(v)?v.filter(e=>e&&Object.hasOwn(symbols,e.label)&&typeof e.spell==='string').slice(0,40).map(e=>({label:e.label,spell:e.spell,note:String(e.note||'').slice(0,180),conc:e.conc===true,repeat:e.repeat===true,repeatSave:Number.isInteger(e.repeatSave)?e.repeatSave:null,dc:bounded(e.dc,1,40,13),source:['self','ally'].includes(e.source)?e.source:'enemy',...(['startTarget','endTarget','endCaster','startCaster'].includes(e.clock)&&Number.isInteger(e.ticks)&&e.ticks>0&&e.ticks<=(e.spell==='ally-class-superior-defense'&&e.clock==='startTarget'?10:2)?{clock:e.clock,ticks:e.ticks}:{}),...(/^ally[1-4]$/.test(e.casterKey)?{casterKey:e.casterKey}:{}),turns:bounded(e.turns,0,14400,0),...(Number.isInteger(e.caster)&&e.caster>=0&&e.caster<6?{caster:e.caster}:{}),...(Number.isInteger(e.value)&&e.value>=0&&e.value<=100?{value:e.value}:{}),...(Number.isSafeInteger(e.campEnd)&&e.campEnd>0?{campEnd:e.campEnd}:{})})):[]}
function slowPenalty(effects){const v=(effects||[]).filter(e=>e.label==='Hız azaldı');return 10*Number(v.some(e=>e.spell==='ally-mastery-slow'))+10*Number(v.some(e=>!['ally-mastery-slow','ally-class-hamstring'].includes(e.spell)))+15*Number(v.some(e=>e.spell==='ally-class-hamstring'))}
function effectiveSpeed(base,effects){const speed=Math.max(0,base-slowPenalty(effects));return (effects||[]).some(e=>e.spell==='ally-class-stun-speed')?Math.floor(speed/2):speed}
function target(old){const max=bounded(old?.max,1,500,30);return {hp:bounded(old?.hp,0,max,max),max,effects:effects(old?.effects)}}
function add(list,e){return [...list.filter(v=>v.spell!==e.spell||v.source!==e.source||v.caster!==e.caster||v.casterKey!==e.casterKey),e]}
const staggered=o=>!!o?.effects?.some(e=>e.spell==='ally-class-stagger-save');
function consumeStagger(o){if(staggered(o))o.effects=o.effects.filter(e=>e.spell!=='ally-class-stagger-save')}
const sunderEligible=(e,key)=>e.spell==='ally-class-sundering'&&casterKey(e)!==key;
const sunderBonus=(o,key)=>o?.effects?.some(e=>sunderEligible(e,key))?5:0;
function consumeSunder(o,key){if(sunderBonus(o,key))o.effects=o.effects.filter(e=>!sunderEligible(e,key))}
function clearConc(list){return list.filter(e=>!(e.conc&&e.source==='self'))}
function hostile(s){return !!(s.attack||s.save!==undefined||s.auto||rules[s.id]?.save!==undefined||rules[s.id]&&!rules[s.id].benefit||s.condition&&!s.benefit)}
async function resolve(s,ctx,roll){
 const rule=rules[s.id]||{},r={damage:0,hits:0,crits:0,parts:[],heal:0,temp:0,effect:null,logs:[],manual:false,cleanse:s.cleanse||[]};let success=true,crit=false,attackAC=ctx.ac,bonusUnused=Number.isInteger(ctx.damageBonus)?ctx.damageBonus:0,affinityUnused=Number.isInteger(ctx.affinityBonus)?ctx.affinityBonus:0;
 if((s.id==='Produce Flame'&&!ctx.hurlFlame)||s.id==='Divine Smite'){r.manual=true;return r}
 const save=s.save??rule.save,slot=Math.max(s.level,ctx.slot||0),extra=Math.max(0,slot-s.level),scale=s.level===0?1+Number(ctx.level>=5)+Number(ctx.level>=11)+Number(ctx.level>=17):1;
 const dice=s.dice?[s.dice[0]*(s.id==='Eldritch Blast'?1:scale)+(s.up??scalable[s.id]??0)*extra,s.dice[1]]:null;
 async function take(f,n,label){const v=await roll(f,n,s.tr+' · '+label);if(v===null||!Array.isArray(v)||v.length!==n||v.some(x=>!Number.isInteger(x)||x<1||x>f))throw Error('cancel');r.logs.push(label+' ['+v.join(', ')+']');return v}
 const sum=async(n,f,label)=>{const damage=label==='Hasar'||label==='Yarım hasar'||label.startsWith('Ek ');let raw;if(damage&&ctx.maxDamage){raw=n*f;r.logs.push(label+' · Azami '+raw)}else raw=(await take(f,n,label)).reduce((a,b)=>a+b,0);if(damage&&bonusUnused){r.logs.push('Zekâ hasar bonusu '+bonusUnused);raw=Math.max(0,raw+bonusUnused);bonusUnused=0}if(damage&&affinityUnused&&((label.startsWith('Ek ')?s.secondDamage:s.damage)===ctx.affinityType)){r.logs.push('Element yakınlığı '+affinityUnused);raw=Math.max(0,raw+affinityUnused);affinityUnused=0}return raw};
 try{
 if(s.attack){const shots=s.id==='Eldritch Blast'?scale:(s.rays||1)+(s.raysUp||0)*extra;success=false;for(let i=0;i<shots;i++){const aa=!!ctx.attackAdv||i===0&&!!ctx.firstAttackAdv,ad=!!ctx.attackDis||i===0&&!!ctx.firstAttackDis,ar=await take(20,aa!==ad?2:1,'Büyü saldırısı');let v=aa&&!ad?Math.max(...ar):ad&&!aa?Math.min(...ar):ar[0];crit=v===20;const add=ctx.attackExtra?await ctx.attackExtra():0;if(add===null)throw Error('cancel');const opening=i===0?(ctx.firstAttackBonus||0):0;if(opening)r.logs.push('Açık savunma +'+opening);let total=v+ctx.attack+add+opening,hit=crit||(v!==1&&total>=attackAC);
 if(!hit&&v<20&&ctx.attackStroke?.()){r.strokeUsed=true;r.logs.push('Şans Vuruşu · Z20 '+v+' → 20');v=20;crit=true;total=v+ctx.attack+add+opening;hit=true}
 if(!hit&&v!==1&&ctx.missAssist){const assist=await ctx.missAssist({d:v,total,ac:attackAC,hit});if(!assist)throw Error('cancel');if(Number.isInteger(assist.bonus)&&assist.bonus>0){total+=assist.bonus;r.logs.push('Eşsiz beceri +'+assist.bonus);hit=total>=attackAC}}
 if(ctx.hitCheck){const check=await ctx.hitCheck({d:v,total,hit,ac:attackAC,index:i});if(!check)throw Error('cancel');attackAC=check.ac;hit=check.hit}r.logs.push('İsabet '+total+' / ZS '+attackAC+' · '+(hit?(crit?'Kritik':'İsabet'):'Iska'));if(hit){success=true;r.hits++;if(crit)r.crits++;if(dice){const raw=await sum(dice[0]*(crit?2:1),dice[1],'Hasar');const reduced=ctx.attackHitDamage?await ctx.attackHitDamage(raw,i):raw;if(reduced===null)throw Error('cancel');r.damage+=reduced}}else if(ctx.potentCantrip&&s.level===0&&dice){r.damage+=Math.floor((await sum(...dice,'Yarım hasar'))/2)}}}
 else if(save!==undefined){r.savingThrow=true;const automatic=ctx.autoStrDexFail&&[0,1].includes(save);let v=0,bonus=ctx.saves[save]??0,a=[];const adv=!!ctx.saveAdv||!!ctx.saveAdvFor?.(save),dis=!!ctx.firstSaveDis||!!ctx.dexSaveDis&&save===1,floor=save===0?ctx.strengthSaveFloor:undefined;if(!automatic){a=await take(20,adv!==dis?2:1,'Hedef '+['KUV','ÇEV','DAY','ZEK','BİL','KAR'][save]+' kurtulması');v=adv&&!dis?Math.max(...a):dis&&!adv?Math.min(...a):a[0];if(ctx.saveExtra){const n=await ctx.saveExtra(save);if(n===null)throw Error('cancel');bonus+=n}}const natural=v+bonus;let total=!automatic&&Number.isFinite(floor)?Math.max(natural,floor):natural;if(total>natural)r.logs.push('Yılmaz Kuvvet · '+natural+' → '+total);if(!automatic&&total<ctx.dc&&ctx.saveRetry){const p=await ctx.saveRetry({dice:a,adv,dis,bonus,dc:ctx.dc,floor,label:s.tr},roll);if(!p)throw Error('cancel');if(p.used){r.logs.push((p.stroke?'Şans Vuruşu':'Disiplinli Hayatta Kalma')+' · Z20 '+p.old+' → '+p.rolled+' · '+total+' → '+p.total);total=p.total}}success=automatic||total<ctx.dc;r.logs.push(automatic?'Otomatik başarısız kurtulma':('Kurtulma '+total+' / ZD '+ctx.dc+' · '+(success?'Başarısız':'Başarılı')));const evasion=save===1&&s.half&&ctx.evasion===true&&!ctx.incapacitated;if(evasion&&!success)r.logs.push('Çevik kaçış · 0 hasar');else if(dice&&(success||s.half||(ctx.potentCantrip&&s.level===0))){const n=await sum(...dice,'Hasar')+(s.flat||0),full=success&&!evasion;r.damage=full?n:Math.floor(n/2);if(s.secondDice){const raw=await sum(s.secondDice[0]+(s.secondUp||0)*extra,s.secondDice[1],'Ek '+s.secondDamage+' hasarı');r.parts=[{type:s.damage,value:r.damage},{type:s.secondDamage,value:full?raw:Math.floor(raw/2)}];r.damage=r.parts.reduce((a,b)=>a+b.value,0)}if(evasion)r.logs.push('Çevik kaçış · yarım hasar')}}
 else if(s.auto&&dice){r.damage=await sum(...dice,'Hasar')+(s.id==='Magic Missile'?dice[0]:(s.flat||0))}
 else if(s.heal&&dice){const raw=ctx.maxHeal?dice[0]*dice[1]:await sum(...dice,'İyileştirme');r.heal=Math.max(0,raw+ctx.mod+(ctx.lifeBonus||0));if(ctx.maxHeal)r.logs.push('Üstün Şifa · zarlar azami: '+raw)}
 if(s.fixedHeal)r.heal=s.fixedHeal+(s.healUp||0)*extra+(ctx.lifeBonus||0);if(s.fullHeal)r.heal=ctx.maxTargetHP||30;if(r.damage&&!r.parts.length)r.parts=[{type:s.damage,value:r.damage}];if(rule.temp)r.temp=5*slot;
 if((rule.effect||s.condition)&&success)r.effect={label:rule.effect||s.condition,spell:s.id,note:rule.note||s.desc,conc:!!(rule.conc||s.conc),repeat:!!rule.repeat||Number.isInteger(s.repeatSave),repeatSave:Number.isInteger(s.repeatSave)?s.repeatSave:s.id==='Sleep'?4:null,dc:ctx.dc,source:ctx.source,turns:rule.turns||0,...(rule.clock?{clock:rule.clock,ticks:rule.ticks}:{}),...(rule.temp?{value:5*slot}:{})};
 if(!s.attack&&save===undefined&&!s.auto&&!s.heal&&!rule.effect&&!s.condition&&!s.fixedHeal&&!s.fullHeal&&!s.cleanse)r.manual=true;
 return r;
 }catch(e){if(e.message==='cancel')return null;throw e}
}
// End-of-turn repeated saves use the saved spell DC. Cancel leaves the whole batch unchanged.
async function endTurn(list,ctx,roll){
 const next=[],logs=[];let stagger=staggered({effects:list}),staggerUsed=false;
 for(const e of list){
  if(ctx.campaignClock&&CampaignEffects.timed(e)){next.push(e);continue}
  if(e.turns===1){logs.push(e.label+' sona erdi');continue}
  if(e.repeat&&Number.isInteger(e.repeatSave)){
   const i=e.repeatSave,automatic=ctx.autoStrDexFail&&[0,1].includes(i),dis=stagger||!!ctx.dexSaveDis&&i===1,adv=!!ctx.saveAdv||!!ctx.saveAdvFor?.(i),count=adv!==dis?2:1;let raw=0,a=[];if(stagger){stagger=false;staggerUsed=true;logs.push('Sarsılmış kurtulma · dezavantaj') }
   if(!automatic){a=await roll(20,count,e.spell+' · Tekrar kurtulma');if(!Array.isArray(a)||a.length!==count||a.some(x=>!Number.isInteger(x)||x<1||x>20))return null;raw=adv&&!dis?Math.max(...a):Math.min(...a)}
   const extra=!automatic&&ctx.saveExtra?await ctx.saveExtra(i):0;if(extra===null)return null;const bonus=(ctx.saves?.[i]??0)+extra,natural=raw+bonus,floor=i===0?ctx.strengthSaveFloor:undefined;let total=!automatic&&Number.isFinite(floor)?Math.max(natural,floor):natural;if(total>natural)logs.push('Yılmaz Kuvvet · '+natural+' → '+total);if(!automatic&&total<e.dc&&ctx.saveRetry){const p=await ctx.saveRetry({dice:a,adv,dis,bonus,dc:e.dc,floor,label:e.spell},roll);if(!p)return null;if(p.used){logs.push((p.stroke?'Şans Vuruşu':'Disiplinli Hayatta Kalma')+' · Z20 '+p.old+' → '+p.rolled+' · '+total+' → '+p.total);total=p.total}}if(!automatic&&total>=e.dc){logs.push(e.label+' sona erdi · '+total+'/'+e.dc);continue}
   logs.push(e.spell+' · Kurtulma başarısız'+(automatic?'':(' '+total+'/'+e.dc)));
   if(e.spell==='Sleep'&&e.label==='Etkisiz'){next.push({...e,label:'Bilinçsiz',note:'Uyku; büyü sona erene veya hedef uyandırılana kadar.',repeat:false,repeatSave:null});continue}
  }
  next.push(e.turns>1?{...e,turns:e.turns-1}:e);
 }
 return {effects:staggerUsed?next.filter(e=>e.spell!=='ally-class-stagger-save'):next,logs};
}
function actors(s,t){return [['self',s],...(s.targets||[]).map((o,i)=>['enemy'+i,o]),...Object.entries(t?.tokens||{}).filter(([k])=>/^ally[1-4]$/.test(k))]}
function casterKey(e){return e.source==='self'?'self':e.source==='ally'?e.casterKey:'enemy'+(e.caster??0)}
const dazed=o=>!!o?.effects?.some(e=>e.spell==='rogue-cunning-daze');
const sleepEffect=e=>e.label==='Bilinçsiz'&&['Sleep','rogue-cunning-knockout'].includes(e.spell);
function wakeOnDamage(o,previous=null){if(!o?.effects)return false;const n=o.effects.length;o.effects=o.effects.filter(e=>!sleepEffect(e)||previous&&!previous.has(e));return n!==o.effects.length}
function phase(s,t,key,edge){const ended=[];for(const [target,o] of actors(s,t))if(o?.effects)o.effects=o.effects.flatMap(e=>{if(e.spell==='rogue-cunning-daze-wait'&&edge==='start'&&target===key)return [{...e,spell:'rogue-cunning-daze',clock:'endTarget',ticks:1,note:'Bu tur yalnızca hareket veya eylem veya bonus eylem.'}];const hit=e.clock===edge+'Target'&&target===key||e.clock===edge+'Caster'&&casterKey(e)===key;if(!hit)return [e];if(e.ticks>1)return [{...e,ticks:e.ticks-1}];ended.push({target,spell:e.spell});return []});return ended}
const aimReady=o=>!!o?.effects?.some(e=>e.spell==='rogue-aim-ready');
const aimLocked=o=>!!o?.effects?.some(e=>e.spell==='rogue-aim-lock');
function consumeAim(o){if(!aimReady(o))return false;o.effects=o.effects.filter(e=>e.spell!=='rogue-aim-ready');return true}
const hideActor=(s,t,key)=>key==='self'?s:/^enemy[0-5]$/.test(key)?s.targets?.[Number(key.slice(5))]:/^ally[1-4]$/.test(key)?t?.tokens?.[key]:null;
function hiddenDC(s,t,key){const o=hideActor(s,t,key),e=o?.effects?.find(x=>x.spell==='rogue-hidden');const dc=e?.value??e?.dc;return Number.isInteger(dc)&&dc>=15&&dc<=100?dc:null}
function endHide(s,t,key){const who=hideActor(s,t,key);if(!who)return false;const was=!!who.effects?.some(e=>e.spell==='rogue-hidden')||key==='self'&&!!s.remaining?.hidden;who.effects=(who.effects||[]).filter(e=>e.spell!=='rogue-hidden');if(key==='self'&&s.remaining)s.remaining.hidden=false;return was}
function reveal(s,t,key,keepHide=false){const who=actors(s,t).find(x=>x[0]===key)?.[1];if(!who)return false;const hidden=keepHide?false:endHide(s,t,key),n=who.effects?.length||0;who.effects=(who.effects||[]).filter(e=>e.spell!=='Invisibility');return hidden||n!==who.effects.length}
function clearShort(s,t){for(const [,o] of actors(s,t))if(o?.effects)o.effects=o.effects.filter(e=>!e.clock)}
return {hiddenDC,aimReady,aimLocked,consumeAim,endHide,dazed,sleepEffect,wakeOnDamage,staggered,consumeStagger,sunderBonus,consumeSunder,phase,reveal,clearShort,casterKey,slowPenalty,effectiveSpeed,icon,rules,effects,target,add,clearConc,hostile,resolve,endTurn};
})();