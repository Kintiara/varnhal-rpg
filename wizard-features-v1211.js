'use strict';
// Campaign-neutral first-pass wizard specialization rules. Original mechanics outside SRD.
const buildWizardRules=function buildWizardRules(M,S){
 const paths={
 Evoker:{name:'Güçlü basit büyü',kind:'passive',min:3,note:'Hasar veren basit büyü ıskaladığında veya hedef kurtulduğunda yarım hasar; ek etki yok.'},
 'v-ward':{name:'Hisar Bariyeri',kind:'barrier',note:'Eylemle bariyer oluştur: 2 × Büyücü seviyesi + Zekâ değiştiricisi. Gelen hasarı önce bariyer karşılar.'},
 'v-conj':{name:'Eşik Adımı',kind:'step',note:'Bonus eylemle 15 ft görülen boş alana geçit aç. Konumu ZE yönetir; mesafe günlüğe yazılır.'},
 'v-divine':{name:'Kader İşareti',kind:'omen',note:'Z4 at; sıradaki düşman büyü kurtulmasının bonusundan düş. Kendi iki turun içinde sona erer.'},
 'v-enchant':{name:'İrade Düğümü',kind:'charm',note:'Eylem: Bilgelik kurtulması; başarısızsa hedef bir hedef turu büyülenir.'},
 'v-illusion':{name:'Ayna Sureti',kind:'image',note:'Eylem: sıradaki saldırı isabetinde Z6 at; 4–6 gelirse suret hasarı önler. İki kendi turu içinde sona erer.'},
 'v-necro':{name:'Kemik Yankısı',kind:'echo',note:'Nekrotik büyüyle hasar verdiğinde en fazla iki yankı biriktir. Bonus eylemle bir yankıyı harca: 1Z6 + Zekâ nekrotik hasar (Dayanıklılık kurtulması).'},
 'v-transmute':{name:'Madde Mührü',kind:'resist',note:'Uzun dinlenme başına bir element seç: asit, ateş, soğuk, yıldırım veya zehir. Sonraki uzun dinlenmeye kadar o tür hasara direnç.'},
 'v-bladechant':{name:'Rün Duruşu',kind:'stance',note:'Bonus eylemle üç tur boyunca Zekâ değiştiricisi kadar ZS ve konsantrasyon bonusu; hafif zırh veya zırhsız, kalkansız ve tek elli kullanım.'}
 };
 const elements=['Asit','Ateş','Soğuk','Yıldırım','Zehir'];
 const clamp=(v,n)=>Number.isInteger(v)?Math.max(0,Math.min(n,v)):0;
 const row=c=>M.read(c).Wizard;
 const int=c=>Math.floor((c.scores[3]-10)/2);
 function feature(c){const r=row(c),p=paths[r?.subclass];if(!p||r.level<(p.min||2))return null;return {...p,id:r.subclass,level:r.level,dc:8+M.proficiency(c)+int(c),max:p.kind==='passive'||p.kind==='echo'?0:p.kind==='omen'?2:p.kind==='stance'?Math.max(1,Math.min(3,M.proficiency(c))):1}}
 function state(c,old){const f=feature(c),same=!!old&&old.id===f?.id;const o=same?old:{};return {id:f?.id||'',used:clamp(o.used,f?.max||0),barrier:clamp(o.barrier,Math.max(1,2*(f?.level||0)+int(c))),omen:clamp(o.omen,4),omenTurns:clamp(o.omenTurns,2),image:clamp(o.image,2),echo:clamp(o.echo,2),resist:elements.includes(o.resist)?o.resist:'',stance:clamp(o.stance,3),distance:clamp(o.distance,999)}}
 const left=(c,w)=>Math.max(0,(feature(c)?.max||0)-w.used);
 function canUse(c,s,w,ctx={}){const f=feature(c);if(!f||s.hp<=0||f.kind==='passive')return false;
 if(f.kind==='echo')return w.echo>0&&s.bonus&&s.target.hp>0&&ctx.targetReach!==false;
 if(!left(c,w))return false;
 if(f.kind==='step')return s.bonus&&ctx.stepApproved===true&&ctx.mapMoveValid!==false;
 if(f.kind==='stance')return s.bonus&&!w.stance&&ctx.stanceEligible===true;
 if(f.kind==='resist')return !w.resist&&elements.includes(ctx.element)&&(s.styleOpen!==false||s.restOpen);
 if(f.kind==='omen')return !w.omen;
 if(!s.action&&!s.extra)return false;
 if(f.kind==='barrier')return !w.barrier;
 if(f.kind==='image')return !w.image;
 return s.target.hp>0&&ctx.targetReach!==false;
 }
 const consume=s=>{if(s.action)s.action=false;else s.extra=0;s.restOpen=false};
 const bonus=s=>{s.bonus=false;s.restOpen=false};
 async function die(roll,d,n,title){const a=await roll(d,n,title);return Array.isArray(a)&&a.length===n&&a.every(x=>Number.isInteger(x)&&x>=1&&x<=d)?a:null}
 async function invoke(c,s,w,ctx,roll){const f=feature(c);if(!canUse(c,s,w,ctx))return null;let message='';
 if(f.kind==='barrier'){w.barrier=Math.max(1,2*f.level+int(c));consume(s);message=w.barrier+' bariyer SP'}
 else if(f.kind==='step'){w.distance=Math.min(999,w.distance+15);bonus(s);ctx.onMove?.();message='15 ft geçit'}
 else if(f.kind==='omen'){const a=await die(roll,4,1,f.name);if(!a)return null;w.omen=a[0];w.omenTurns=2;message='Sıradaki düşman büyü kurtulmasına −'+w.omen}
 else if(f.kind==='charm'||f.kind==='echo'){if(!Number.isInteger(ctx.saveBonus))return null;const a=await die(roll,20,1,f.name+' · Hedef kurtulması');if(!a)return null;const fail=a[0]+ctx.saveBonus<f.dc;let dmg=0;
 if(f.kind==='echo'&&fail){const d=await die(roll,6,1,f.name+' · Hasar');if(!d)return null;dmg=Math.max(0,d[0]+int(c))}
 if(f.kind==='charm'){consume(s);if(fail)s.target.effects=S.add(s.target.effects,{label:'Büyülenmiş',spell:'wizard-ire',note:'Bir hedef turu; rol yapma etkisini ZE yönetir.',source:'self',turns:1,dc:f.dc})}
 else{bonus(s);w.echo--;dmg=ctx.damageAdjust?.(dmg,'Nekrotik')??dmg;s.target.hp=Math.max(0,s.target.hp-dmg)}
 message=(a[0]+ctx.saveBonus)+' / ZD '+f.dc+' · '+(fail?'Başarısız':'Başarılı')+(f.kind==='echo'?' · '+dmg+' nekrotik hasar':'')}
 else if(f.kind==='image'){consume(s);w.image=2;message='Ayna sureti hazır'}
 else if(f.kind==='resist'){w.resist=ctx.element;message=ctx.element+' direnci'}
 else if(f.kind==='stance'){bonus(s);w.stance=3;message='Rün duruşu: +'+Math.max(0,int(c))+' ZS ve konsantrasyon'}
 if(f.kind!=='echo')w.used++;return f.name+' · '+message;
 }
 function rest(c,w,long){if(long)Object.assign(w,state(c,null));else{w.omen=0;w.omenTurns=0;w.image=0;w.stance=0;w.distance=0}}
 function next(w){w.omenTurns=Math.max(0,w.omenTurns-1);if(!w.omenTurns)w.omen=0;w.image=Math.max(0,w.image-1);w.stance=Math.max(0,w.stance-1)}
 function afterSpell(c,w,d,out,usedOmen){if(usedOmen){w.omen=0;w.omenTurns=0}if(feature(c)?.kind==='barrier'&&w.used&&d.level>0&&['Shield','Mage Armor','Counterspell','Dispel Magic','Protection from Evil and Good','Absorb Elements','Alarm'].includes(d.id))w.barrier=Math.min(Math.max(1,2*feature(c).level+int(c)),w.barrier+2*d.level);if(feature(c)?.kind==='echo'&&out.damage>0&&(d.damage==='Nekrotik'||out.parts?.some(p=>p.type==='Nekrotik'&&p.value>0)))w.echo=Math.min(2,w.echo+1)}
 async function incoming(w,n,type,attack,roll){if(!Number.isInteger(n)||n<0)return null;let val=n,notes=[],prevented=false;
 if(n>0&&attack&&w.image){const a=await die(roll,6,1,'Ayna Sureti');if(!a)return null;w.image=0;if(a[0]>=4){val=0;prevented=true;notes.push('Ayna sureti isabeti önledi')}else notes.push('Ayna sureti dağıldı')}
 if(type&&type===w.resist){val=Math.floor(val/2);notes.push('Madde mührü direnci')}
 if(w.barrier&&val){const absorbed=Math.min(w.barrier,val);w.barrier-=absorbed;val-=absorbed;notes.push(absorbed+' bariyer emdi')}
 return {damage:val,notes,prevented};
 }
 const stanceBonus=(c,w)=>w.stance?Math.max(0,int(c)):0;
 const potent=c=>feature(c)?.kind==='passive';
 return {paths,elements,feature,state,left,canUse,invoke,rest,next,afterSpell,incoming,stanceBonus,potent};
};
const WizardRules=typeof Multiclass!=='undefined'?buildWizardRules(Multiclass,SpellCombat):null;
if(typeof module!=='undefined')module.exports=buildWizardRules;
