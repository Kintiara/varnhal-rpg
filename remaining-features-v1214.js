'use strict';
// Campaign-neutral initial automation for remaining seven classes. Original paths are prototypes.
const buildRemaining=function buildRemaining(M,B,S){
 const defs={
 Rogue:[
 ['Thief','Hırsız',3,'Hızlı Eller','hands','Bonus eylemle ZE onaylı eşya etkileşimi.'],
 ['v-assassin','Sessiz Mühür',3,'Pusu Vuruşu','assassin','İlk turda ZE onaylı pusu isabetine bir ek Z6; turda bir kez.'],
 ['Arcane Trickster','Sis Hırsızı',3,'Sis Perdesi','mist','Bonus eylemle bir sonraki uygun saldırıya avantaj; kısa dinlenme başına bir kez.'],
 ['v-duelist','İnce Çelik',3,'Düello Adımı','duel','ZE onaylı teke tek yakın dövüşte isabet sonrası bir ek Z4; turda bir kez.']],
 Monk:[
 ['Warrior of the Open Hand','Açık El Savaşçısı',3,'Açık El Tekniği','open','Odak harcayarak bonus eylemle silahsız iki vuruş; ilk isabette Kuvvet kurtulması veya yere düşme.'],
 ['v-shadow','Gece Adımı',3,'Gölge Geçidi','step','1 odak; ZE onaylı gölgeler arasında 15 ft geçiş ve sonraki saldırıya avantaj.'],
 ['v-elements','Dört Akım',3,'Akım Vuruşu','element','1 odak; eylemle element hasarı ve başarısız kurtulmada yavaşlama.'],
 ['v-drunken','Kırık Adım',3,'Yalpalayan Savunma','drunk','1 odak; bonus eylemle sıradaki saldırı hasarını dövüş sanatı zarı kadar azalt.']],
 Ranger:[
 ['Hunter','Avcı',3,'Yaralı Av','hunter','Yaralı hedefe isabette tur başına bir Z8 ek hasar; seçili Avcı seçeneği.'],
 ['v-companion','Yaban Bağı',3,'Yoldaş Komutu','companion','Bonus eylemle yoldaşın bağımsız saldırı zarı; ZE uygun konumu onaylar.'],
 ['v-gloom','Alacakaranlık İzi',3,'Alacakaranlık Pususu','gloom','İlk tur isabetine bir ek Z8; savaş başına bir kez.'],
 ['v-swarm','Bin Kanat',3,'Sürü Dalgası','swarm','İsabette tur başına bir Z6 ek hasar veya kurtulmayla itme.']],
 Druid:[
 ['Circle of the Land','Toprak Çemberi',3,'Toprağın Yardımı','land','Vahşi şekil hakkı ile eylem: hedefe nekrotik hasar veya kendi canını iyileştir; tek hedefli uyarlama.'],
 ['v-moon','Gümüş Pençe',2,'Ay Biçimi','moon','Vahşi şekil hakkı; seçilen profil ile geçici SP ve sınırlı doğal saldırı.'],
 ['v-spore','Küf Bahçesi',2,'Spor Zırhı','spore','Vahşi şekil hakkı; geçici SP ve etkin süre içinde tur başına nekrotik ek hasar.'],
 ['v-stars','Göğün Haritası',2,'Yıldız Biçimi','stars','Vahşi şekil hakkı; okçu, şifacı veya konsantrasyon profili.']],
 Bard:[
 ['College of Lore','Bilgi Koleji',3,'Keskin Sözler','lore','60 ft içinde görülen yaratığın başarılı saldırı/beceri kontrolünü veya hasar zarını azalt; reaksiyon ve bir İlham.'],
 ['v-banner','Sancak Ezgisi',3,'Sancak İlhamı','banner','Seçilen müttefik İlham zarını geçici SP olarak alır; 60 ft görüş ve ayrı SP kaydı.'],
 ['v-blade','Çelik Nakarat',3,'Çelik Ezgi','blade','İsabet sonrası İlham zarı kadar ek hasar; siper, haritada 10 ft ek hareket ya da bitişik ikinci hedefe küçük hasar seç.'],
 ['v-glamour','Ay Sahnesi',3,'Ay Işığı Ezgisi','glamour','İlham ile kendine ve en çok iki uygun müttefike geçici SP; haritada Güvenli Adım alternatifini kullan.']],
 Sorcerer:[
 ['Draconic Sorcery','Ejderha Büyücülüğü',1,'Ejderha Dayanıklılığı','dragon','Mevcut azami SP özelliği; 6. seviyede seçilen elementle direnç ve büyü hasarına Karizma bonusu.'],
 ['v-wild','Çatlak Damar',1,'Dalgalanma','wild','1 büyücülük puanı (2. seviyeden itibaren); Z6 rastgele büyülü etki.'],
 ['v-storm','Fırtına Damarı',1,'Fırtına Adımı','storm','Yıldırım/gök gürültüsü büyüsüyle hasar verdikten sonra bonus eylemle 10 ft ZE onaylı hareket.'],
 ['v-shadowmagic','Tutulma Soyu',1,'Gölge İzi','shadow','Kısa dinlenme başına bir veya 1 büyücülük puanı; hedefe kısa süreli saldırı avantajı.']],
 Warlock:[
 ['Fiend Patron','İblis Hamisi',3,'Karanlık Lütuf','fiend','Düşmanı 0 SP’ye indirdiğinde Warlock seviyesi + Karizma kadar geçici SP.'],
 ['v-fey','Dikenli Saray',1,'Dikenli Geçit','fey','Kısa dinlenme başına bir, bonus eylemle ZE onaylı 15 ft geçiş ve tek isabet koruması.'],
 ['v-void','Uykusuz Ufuk',1,'Ufuk Fısıltısı','void','Kısa dinlenme başına bir, eylemle Bilgelik kurtulması; başarısızsa korku.'],
 ['v-hex','Yitik Kılıç',1,'Yitik Kılıç Laneti','hex','Kısa dinlenme başına bir, bonus eylemle hedefi lanetle; isabet başına yeterlilik kadar ek hasar.']]
 };
 const mod=x=>Math.floor((x-10)/2),clamp=(x,n)=>Number.isInteger(x)?Math.max(0,Math.min(n,x)):0;
 const rows=c=>Object.entries(M.read(c)).flatMap(([cl,r])=>(defs[cl]||[]).filter(d=>d[0]===r.subclass&&r.level>=d[2]).map(d=>({cl,id:d[0],name:d[1],min:d[2],title:d[3],kind:d[4],note:d[5],level:r.level,dc:8+M.proficiency(c)+mod(c.scores[['Rogue','Monk','Ranger','Druid','Bard','Sorcerer','Warlock'].includes(cl)?({Rogue:1,Monk:4,Ranger:4,Druid:4,Bard:5,Sorcerer:5,Warlock:5}[cl]):0])})));
 
 const passive=new Set(['assassin','duel','hunter','gloom','swarm','lore','blade','dragon','fiend']);
 const short=new Set(['mist','shadow','fey','void','hex']);
 const elements=['Asit','Ateş','Soğuk','Yıldırım','Zehir'];
 const inspiration=l=>l>=15?12:l>=10?10:l>=5?8:6,arts=l=>l>=17?12:l>=11?10:l>=5?8:6;
 function state(c,old){const paths={};for(const f of rows(c)){const o=old?.paths?.[f.kind]||{};paths[f.kind]={used:clamp(o.used,1),turn:!!o.turn,ready:!!o.ready,turns:clamp(o.turns,100),guard:clamp(o.guard,30),mode:typeof o.mode==='string'?o.mode.slice(0,30):'',element:elements.includes(o.element)?o.element:f.kind==='dragon'?({acid:'Asit',fire:'Ateş',cold:'Soğuk',lightning:'Yıldırım',poison:'Zehir'}[c.progression?.subclassData?.element]||''):'',temp:clamp(o.temp,100)}}
 return {paths,sneak:!!old?.sneak,sneakTurn:typeof old?.sneakTurn==='string'?old.sneakTurn.slice(0,80):'',supportTemp:clamp(old?.supportTemp,100),distance:clamp(old?.distance,999),mark:!!old?.mark,hidden:!!old?.hidden,rogueBonus:clamp(old?.rogueBonus,1),firstTurn:old?.firstTurn!==false,reaction:old?.reaction!==false}}
 const find=(c,k)=>rows(c).find(x=>x.kind===k);
 const node=(z,k)=>z.paths[k];
 const resource=(f)=>({open:'Monk:focus',step:'Monk:focus',element:'Monk:focus',drunk:'Monk:focus',land:'Druid:shape',moon:'Druid:shape',spore:'Druid:shape',stars:'Druid:shape',banner:'Bard:inspiration',glamour:'Bard:inspiration',wild:'Sorcerer:sorcery'}[f.kind]);
 const useAction=s=>B.useAction(s),useBonus=s=>{s.bonus=false;s.restOpen=false};
 async function take(roll,d,n,title){const a=await roll(d,n,title);return Array.isArray(a)&&a.length===n&&a.every(x=>Number.isInteger(x)&&x>=1&&x<=d)?a:null}
 const effect=(s,k,label,dc,note,turns=1)=>{s.target.effects=S.add(s.target.effects,{label,spell:'path-'+k,note,source:'self',turns,dc})};
 function can(c,s,z,k,ctx={}){const f=find(c,k),p=node(z,k);if(!f||!p||s.hp<=0)return false;if(k==='dragon')return f.level>=6&&!p.element&&elements.includes(ctx.element)&&ctx.approved===true;if(passive.has(k))return false;
 const res=resource(f);if(res&&B.left(c,s,res)<1)return false;
 if(short.has(k)&&p.used&&!(k==='shadow'&&B.left(c,s,'Sorcerer:sorcery')>0))return false;
 if(['hands','mist','step','open','drunk','companion','moon','stars','storm','fey','shadow','hex'].includes(k)&&!s.bonus&&!(k==='hands'&&z.rogueBonus))return false;
 if(['land','element','spore','void','banner','glamour','wild'].includes(k)&&!s.action&&!s.extra)return false;
 if(['step','companion','storm','fey','hands'].includes(k)&&!ctx.approved)return false;
 if(['step','storm','fey'].includes(k)&&ctx.mapMoveValid===false)return false;
 if(ctx.targetReach===false&&['open','element','void','shadow','hex','companion'].includes(k))return false;
 if(['banner','glamour'].includes(k)&&ctx.supportValid===false)return false;
 if(k==='storm'&&!p.ready)return false;if(k==='spore'&&(s.temp>2*f.level||s.temp>0&&p.turns))return false;
 if(['moon','spore','stars','hex'].includes(k)&&p.turns)return false;
 if(k==='moon'&&!['hunter','guard','scout'].includes(ctx.profile)||k==='stars'&&!['archer','chalice','dragon'].includes(ctx.profile))return false;
 if(['open','companion','element','void','shadow','hex'].includes(k)&&(s.target.hp<=0||s.target.effects.some(e=>e.label==='Sürgünde')))return false;
 return true}
 async function invoke(c,s,z,k,ctx,roll){if(!can(c,s,z,k,ctx))return null;const f=find(c,k),p=node(z,k),res=resource(f),dc=f.dc;let damage=0,heal=0,temp=0,guard=0,condition='',ready=false,turns=0,distance=0,log='',support=0,spendRes=res,push=0,openEffects=[];
 if(k==='dragon'){p.element=ctx.element;return f.title+' · '+p.element+' seçildi (ZE onaylı soy)'}
 if(k==='hands')log='ZE onaylı eşya etkileşimi';
 if(k==='mist'||k==='step'){ready=true;distance=k==='step'?15:0;log='Sonraki silah saldırısına avantaj'}
 if(k==='open'||k==='companion'){
  const count=k==='open'?(f.level>=10?3:2):1,die=k==='open'?arts(f.level):8,ability=k==='open'?Math.max(mod(c.scores[0]),mod(c.scores[1])):mod(c.scores[4]);let hits=0;
  for(let i=0;i<count;i++){const a=await take(roll,20,1,f.title+' · İsabet');if(!a)return null;if(a[0]===20||a[0]!==1&&a[0]+M.proficiency(c)+ability>=ctx.ac){hits++;const v=await take(roll,die,a[0]===20?2:1,f.title+' · Hasar');if(!v)return null;damage+=Math.max(0,v.reduce((a,b)=>a+b,0)+ability);
   if(k==='open'){const mode=ctx.openModes?.[i]||ctx.openMode||'topple';if(mode==='addle')openEffects.push('Fırsat saldırısı yok');else{const a=await take(roll,20,1,'Açık el · '+(mode==='push'?'Kuvvet':'Çeviklik')+' kurtulması');if(!a)return null;if(a[0]+ctx.saveBonus<dc){if(mode==='push')push+=15;else openEffects.push('Yere düşmüş')}}}
  }}
  log=hits+'/'+count+' isabet';if(k==='open'&&hits)ctx.onFlurryHit?.();
 }
 if(k==='element'||k==='void'||k==='land'&&ctx.profile!=='heal'){const a=await take(roll,20,1,f.title+' · Kurtulma');if(!a)return null;const fail=a[0]+ctx.saveBonus<dc;
 if(k!=='void'){const v=await take(roll,k==='land'?6:arts(f.level),k==='land'?(f.level>=14?4:f.level>=10?3:2):1,f.title+' · Hasar');if(!v)return null;const total=v.reduce((a,b)=>a+b,0);damage=fail?total:Math.floor(total/2)}
 if(fail)condition=k==='void'?'Korkmuş':k==='element'?'Hız azaldı':'';log=fail?'Kurtulma başarısız':'Kurtulma başarılı'}
 if(k==='land'&&ctx.profile==='heal'){const a=await take(roll,6,f.level>=14?4:f.level>=10?3:2,f.title+' · Şifa');if(!a)return null;heal=a.reduce((a,b)=>a+b,0)}
 if(k==='drunk'){const a=await take(roll,arts(f.level),1,f.title);if(!a)return null;guard=a[0]}
 if(k==='moon'){temp=ctx.profile==='guard'?3*f.level:2*f.level;turns=100;log='Profil: '+ctx.profile+'; '+(ctx.profile==='scout'?'+10 ft hareket (ZE)':'doğal saldırı açık')}
 if(k==='spore'){temp=2*f.level;turns=100;log='Spor biçimi etkin'}
 if(k==='stars'){turns=100;log='Yıldız biçimi: '+ctx.profile}
 if(k==='banner'||k==='glamour'){const a=await take(roll,inspiration(f.level),1,f.title);if(!a)return null;support=a[0]+(k==='glamour'?M.proficiency(c):0);if(k==='glamour')temp=support}
 if(k==='wild'){const a=await take(roll,6,1,f.title);if(!a)return null;ctx.onWild?.(a[0]);log='Z6: '+a[0];if(a[0]===1){damage=0;heal=-Math.min(2,s.hp-1)}if(a[0]===2)temp=4;if(a[0]===3)distance=10;if(a[0]===4)guard=4;if(a[0]===5&&s.target.hp>0&&ctx.targetReach!==false)damage=4;if(a[0]===6)heal=4}
 if(k==='storm'||k==='fey'){distance=k==='storm'?10:15;if(k==='fey')guard=M.proficiency(c)+2;p.ready=false}
 if(k==='shadow'){condition='Saldırı avantajı';if(p.used)spendRes='Sorcerer:sorcery'}
 if(k==='hex'){turns=10;condition='Lanetli'}
 if(spendRes&&!B.spend(c,s,spendRes))return null;
 if(['hands','mist','step','open','drunk','companion','moon','stars','storm','fey','shadow','hex'].includes(k)){if(k==='hands'&&z.rogueBonus)z.rogueBonus=0;else useBonus(s)}
 else useAction(s);
 if(short.has(k))p.used=1;if(ready)p.ready=true;if(turns){p.turns=turns;p.mode=ctx.profile||''}if(guard){p.guard=guard;p.turns=Math.max(p.turns,2)}
 if(temp){s.temp=Math.max(s.temp,temp);p.temp=temp}if(support)z.supportTemp=Math.max(z.supportTemp,support);
 if(support)ctx.onSupport?.(support);
 if(heal>0)B.heal(s,ctx.maxHP,heal);if(heal<0)B.damage(s,-heal);
 if(damage){if(k==='element')damage=ctx.damageAdjust?.(damage,ctx.element)??damage;s.target.hp=Math.max(0,s.target.hp-damage)}if(condition){if(k==='hex')for(const t of s.targets)t.effects=t.effects.filter(e=>e.spell!=='path-hex');effect(s,k,condition,dc,k==='hex'?'10 tur; tek hedef.':'Bir hedef turu; ZE uygun hedefi doğrular.',k==='hex'?10:1)}
 for(const label of [...new Set(openEffects)]){s.target.effects=S.add(s.target.effects,{label,spell:'path-open-'+label,note:'Sonraki hedef turuna kadar',source:'self',turns:1,dc})}
 if(push){const actual=ctx.onPush?ctx.onPush(push):push;log+=' · '+actual+' ft itme'}
 if(['step','storm','fey'].includes(k)&&ctx.onMove)ctx.onMove(k,distance);if(k==='drunk')ctx.onDrunk?.();
 if(distance)z.distance=Math.min(999,z.distance+distance);
 return f.title+' · '+[log,damage?damage+(k==='element'?' '+ctx.element:'')+' hasar':'',heal?heal+' SP':'',temp?temp+' geçici SP':'',support?support+' müttefik geçici SP':'',guard?guard+' koruma':'',distance?distance+' ft':'',condition].filter(Boolean).join(' · ');
 }
 function weaponContext(a,props){return {weapon:!!a,eligible:!!a&&(/[fr]/.test(props||'')),melee:!!a&&!String(props||'').includes('r')}}
 function advantage(c,z){return !!(z.hidden||node(z,'mist')?.ready||node(z,'step')?.ready)}
 const cunningDefs={trip:{min:5,cost:1,ability:1,label:'Yere Ser'},poison:{min:5,cost:1,ability:2,label:'Zehirli Darbe'},withdraw:{min:5,cost:1,label:'Güvenli Geri Çekil'},daze:{min:14,cost:2,ability:2,label:'Şaşırt'},knockout:{min:14,cost:6,ability:2,label:'Bayılt'},obscure:{min:14,cost:3,ability:1,label:'Görüşü Kapat'}};
 const cunningOptions=level=>[['','Kullanma'],...Object.entries(cunningDefs).filter(([,v])=>level>=v.min).map(([k,v])=>[k,v.label+' ('+v.cost+'Z6)'])];
 // Cunning Strike choices are declared before damage dice, validated once and staged until the hit commits.
 function cunningSelection(c,ctx={},stealth=false){
  const lvl=M.classLevel(c,'Rogue'),o=ctx.cunning||{},picks=(o.picks||[]).filter(Boolean);
  if(!picks.length)return {picks:[],cost:0,withdraw:null};
  const cost=picks.reduce((n,k)=>n+(cunningDefs[k]?.cost??100),0);
  if(lvl<5||new Set(picks).size!==picks.length||picks.length+Number(stealth)>(lvl>=11?2:1)||picks.some(k=>!cunningDefs[k]||lvl<cunningDefs[k].min)||picks.includes('poison')&&!o.kit||picks.includes('trip')&&!o.tripOK||picks.includes('withdraw')&&!o.withdrawPlan&&!o.manualWithdraw||cost+Number(stealth)>Math.ceil(lvl/2))return null;
  return {picks,cost,withdraw:picks.includes('withdraw')?(o.withdrawPlan||{manual:true}):null,initiative:!!ctx.turnKey,targetOwnTurn:!!ctx.turnKey&&!!ctx.targetKey&&ctx.turnKey.endsWith(':'+ctx.targetKey)};
 }
 async function rollCunning(c,target,selection,bonus,roll,skipStagger=false){
  const p={selection,checks:[],staggerUsed:false,notes:[]};if(!selection)return null;
  const dc=8+M.proficiency(c)+mod(c.scores[1]);for(const k of selection.picks){
   if(k==='withdraw'){p.notes.push('Kurnaz Darbe · Güvenli Geri Çekil');continue}
   const def=cunningDefs[k],sv=await AllyParty.enemySave(target,def.ability,dc,bonus,roll,'Kurnaz Darbe · '+def.label+' / '+(def.ability===1?'Çeviklik':'Dayanıklılık'),skipStagger||p.staggerUsed);
   if(!sv)return null;p.staggerUsed||=sv.staggerUsed;p.checks.push({kind:k,...sv});p.notes.push('Kurnaz Darbe · '+def.label+' · '+(sv.automatic?'Otomatik başarısız':sv.total+'/'+sv.dc)+(sv.failed?' · Etki uygulandı':' · Kurtuldu'));
  }return p;
 }
 function commitCunning(target,p,source='self',onWithdraw){
  if(!p)return;if(p.staggerUsed)S.consumeStagger(target);
  if(target.hp>0)for(const e of p.checks)if(e.failed){
   const k=e.kind,repeat=['poison','knockout'].includes(k),pending=k==='daze'&&p.selection.initiative,clock=k==='obscure'?{clock:'endTarget',ticks:p.selection.targetOwnTurn?2:1}:k==='daze'?(pending?{clock:'startTarget',ticks:1}:{clock:'endTarget',ticks:1}):{};
   const labels={poison:'Zehirlenmiş',trip:'Yere düşmüş',daze:'Şaşkın',knockout:'Bilinçsiz',obscure:'Kör'},notes={poison:'Her hedef turu sonunda Dayanıklılık kurtulması, en çok 1 dakika.',trip:'Ayağa kalkmak için hareket harca.',daze:pending?'Bir sonraki turunda yalnızca hareket veya eylem veya bonus eylem.':'Bu tur yalnızca hareket veya eylem veya bonus eylem.',knockout:'Her tur sonunda Dayanıklılık kurtulması; hasar alırsa veya 1 dakika sonunda uyanır.',obscure:'Hedefin sonraki turunun sonuna kadar kör.'};
   target.effects=S.add(target.effects,{spell:'rogue-cunning-'+k+(pending?'-wait':''),label:labels[k],source:source==='self'?'self':'ally',...(source==='self'?{}:{casterKey:source}),note:notes[k],turns:repeat?10:0,repeat,repeatSave:repeat?2:null,dc:e.dc,...clock});
  }
  if(p.selection.withdraw&&!p.selection.withdraw.manual)onWithdraw?.(p.selection.withdraw);
 }
 // Each initiative turn has a separate Sneak Attack allowance; manual mode conservatively shares one allowance.
 async function prepareSneak(c,s,z,ctx,out,roll){
  const p={damage:0,sneak:false,notes:[],keepHidden:false,turnKey:ctx.turnKey||'',ownTurn:ctx.ownTurn!==false};
  const level=M.classLevel(c,'Rogue'),adv=!!ctx.adv&&!ctx.dis,dis=!!ctx.dis&&!ctx.adv;
  if(!out.hit||!level||!ctx.eligible||dis||!(adv||ctx.ally||ctx.duel&&find(c,'duel')&&ctx.melee)||p.turnKey&&z.sneakTurn===p.turnKey||(!p.turnKey||p.ownTurn)&&z.sneak)return p;
  const stealth=!!(M.read(c).Rogue?.subclass==='Thief'&&level>=9&&z.hidden&&ctx.stealthCover),choice=cunningSelection(c,ctx,stealth);if(!choice)return null;const n=(Math.ceil(level/2)-Number(stealth)-choice.cost)*(out.critical?2:1),a=n?await take(roll,6,n,'Sinsi saldırı'):[];
  if(!a)return null;p.damage=a.reduce((sum,v)=>sum+v,0);p.sneak=true;p.keepHidden=stealth;p.notes.push('Sinsi saldırı '+p.damage);if(choice.cost){p.cunning=await rollCunning(c,s.target,choice,ctx.saveBonus||0,roll);if(!p.cunning)return null;p.notes.push(...p.cunning.notes);}if(stealth)p.notes.push('Üstün gizlilik · 1Z6 vazgeçildi; gizlilik korundu');return p;
 }
 function commitSneak(z,p){if(!p.keepHidden)z.hidden=false;for(const k of ['mist','step'])if(node(z,k))node(z,k).ready=false;if(p.sneak){if(p.ownTurn!==false||!p.turnKey)z.sneak=true;if(p.turnKey)z.sneakTurn=p.turnKey}}
 async function prepareAttack(c,s,z,ctx,out,roll){const p={damage:0,used:[],spend:[],effects:[],guard:0,notes:[],sneak:false};if(!out.hit)return p;
 const rogue=M.classLevel(c,'Rogue'),ranger=M.classLevel(c,'Ranger'),critical=out.critical?2:1;
 const add=async(k,d,n=1)=>{const a=await take(roll,d,n*critical,k);if(!a)return false;p.damage+=a.reduce((a,b)=>a+b,0);p.notes.push(k);return true};
 const sk=await prepareSneak(c,s,z,ctx,out,roll);if(!sk)return null;p.damage+=sk.damage;p.sneakDamage=sk.damage;p.cunning=sk.cunning;p.sneak=sk.sneak;p.keepHidden=sk.keepHidden;p.turnKey=sk.turnKey;p.ownTurn=sk.ownTurn;p.notes.push(...sk.notes);
 for(const f of rows(c)){const t=node(z,f.kind),k=f.kind;if(t.turn)continue;
 if(k==='assassin'&&z.firstTurn&&ctx.approved&&ctx.eligible){if(!await add(f.title,6))return null;p.used.push(k)}
 if(k==='duel'&&ctx.duel&&ctx.melee&&ctx.eligible){if(!await add(f.title,4))return null;p.used.push(k)}
 if(k==='hunter'&&ctx.hunterPrey!=='horde'&&ctx.weapon!==false&&s.target.hp<(s.target.max||30)){if(!await add(f.title,8))return null;p.used.push(k)}
 if(k==='gloom'&&z.firstTurn&&!t.used&&ctx.weapon!==false){if(!await add(f.title,8))return null;p.used.push(k)}
 if(k==='swarm'&&ctx.swarm){if(ctx.swarm==='push'){const a=await take(roll,20,1,f.title+' · Kuvvet kurtulması');if(!a)return null;if(a[0]+ctx.saveBonus<f.dc)p.effects.push([k,'İtildi',f.dc])}else if(!await add(f.title,6))return null;p.used.push(k)}
 if(k==='spore'&&t.turns&&!t.turn&&t.temp>0&&s.temp>0&&s.temp<=t.temp&&ctx.melee){if(!await add(f.title,6))return null;p.used.push(k)}
 if(k==='blade'&&ctx.blade&&B.left(c,s,'Bard:inspiration')>0){
  const a=await take(roll,inspiration(f.level),critical,f.title);if(!a)return null;const n=a.reduce((a,b)=>a+b,0);p.damage+=n;
  const opt=ctx.bladeOption||'guard';if(opt==='guard')p.guard=a[0];if(opt==='step')p.bladeStep=a[0];if(opt==='sweep'&&Number.isInteger(ctx.bladeTarget))p.bladeSweep={i:ctx.bladeTarget,damage:a[0]};
  p.spend.push('Bard:inspiration');p.used.push(k);p.notes.push(f.title)}
 if(k==='hex'&&t.turns&&s.target.effects.some(e=>e.spell==='path-hex')){p.damage+=M.proficiency(c);p.notes.push(f.title)}
 }
 if(ranger&&ctx.weapon!==false&&['Ranger:mark','Hunter’s Mark'].includes(s.conc)&&s.target.effects.some(e=>['ranger-mark','Hunter’s Mark'].includes(e.spell))){const before=p.damage;if(!await add('Av işareti',6))return null;p.markDamage=p.damage-before}
 return p}
 function commitAttack(c,s,z,p){commitSneak(z,p);for(const k of p.used){node(z,k).turn=true;if(k==='gloom')node(z,k).used=1}for(const k of p.spend)B.spend(c,s,k);if(p.guard&&node(z,'blade')){node(z,'blade').guard=p.guard;node(z,'blade').turns=2}for(const [k,l,dc] of p.effects)effect(s,k,l,dc,'Bir hedef turu; konum ZE kontrolünde.')}
 function kill(c,s,z,before){const f=find(c,'fiend');if(f&&before>0&&s.target.hp===0)s.temp=Math.max(s.temp,Math.max(1,f.level+mod(c.scores[5])))}
 function afterSpell(c,s,z,d,out,ctx){const dragon=find(c,'dragon'),p=node(z,'dragon');if(!ctx.integratedAffinity&&dragon?.level>=6&&ctx.classId==='Sorcerer'&&p.element&&d.damage===p.element&&out.damage>0)out.damage+=Math.max(0,mod(c.scores[5]));
 if(node(z,'hex')?.turns&&s.target.effects.some(e=>e.spell==='path-hex')&&!ctx.self&&out.hits>0)out.damage+=M.proficiency(c)*out.hits;
 if(find(c,'storm')&&ctx.classId==='Sorcerer'&&out.damage>0&&(['Yıldırım','Gök gürültüsü'].includes(d.damage)||out.parts?.some(x=>x.value>0&&['Yıldırım','Gök gürültüsü'].includes(x.type))))node(z,'storm').ready=true;
 const stars=node(z,'stars');if(!ctx.integratedHealing&&stars?.turns&&stars.mode==='chalice'&&out.heal>0&&d.level>0)B.heal(s,ctx.maxHP,Math.max(1,mod(c.scores[4])+4));}
 async function chalice(c,s,z,slot,healing,roll){const p=node(z,'stars');if(!p?.turns||p.mode!=='chalice'||!slot||!healing)return 0;const a=await take(roll,8,1,'Yıldız Biçimi · Kadeh şifası');return a?Math.max(0,a[0]+mod(c.scores[4])):null}
 function concentration(c,z,raw){const p=node(z,'stars');return p?.turns&&p.mode==='dragon'?Math.max(10,raw):raw}
 function resistance(c,z,n,type){const f=find(c,'dragon');return !!type&&f?.level>=6&&node(z,'dragon')?.element===type?Math.floor(n/2):n}
 // Cutting Words on a visible successful attack or ability check within 60 ft.
 const canCut=(c,s,ctx)=>!!find(c,'lore')&&s.hp>0&&s.reaction!==false&&B.left(c,s,'Bard:inspiration')>0&&ctx.visible===true&&ctx.distance>=0&&ctx.distance<=60&&ctx.total>=ctx.dc;
 async function cutting(c,s,z,ctx,roll){if(!canCut(c,s,ctx))return null;const f=find(c,'lore'),a=await take(roll,inspiration(f.level),1,'Keskin Sözler · İlham');if(!a)return null;if(!B.spend(c,s,'Bard:inspiration')||!B.useReaction(s))return null;z.reaction=false;return {die:a[0],total:ctx.total-a[0],success:ctx.total-a[0]>=ctx.dc}}
 async function incoming(c,s,z,n,ctx,roll){let val=n;const lore=find(c,'lore');if(lore&&ctx.lore&&s.reaction!==false&&B.left(c,s,'Bard:inspiration')>0&&n>0&&ctx.visible!==false&&(ctx.distance===undefined||ctx.distance<=60)){const a=await take(roll,inspiration(lore.level),1,'Keskin sözler · Hasar azalt');if(!a)return null;if(B.spend(c,s,'Bard:inspiration')){B.useReaction(s);z.reaction=false;val=Math.max(0,val-a[0]);ctx.onCut?.(a[0])}}
 if(ctx.attack)for(const k of ['drunk','blade','wild','fey']){const p=node(z,k);if(p?.guard&&val>0){val=Math.max(0,val-p.guard);p.guard=0}}
 return resistance(c,z,val,ctx.type)}
 function next(c,z){z.sneak=false;z.sneakTurn='';z.firstTurn=false;z.reaction=true;z.rogueBonus=0;for(const p of Object.values(z.paths)){p.turn=false;if(p.turns>0)p.turns--;if(!p.turns){p.guard=0;p.temp=0}}if(node(z,'storm'))node(z,'storm').ready=false}
 function rest(c,z,long){const fresh=state(c,null);for(const [k,p] of Object.entries(z.paths)){const el=p.element;Object.assign(p,fresh.paths[k]);if(k==='dragon')p.element=el}z.sneak=false;z.sneakTurn='';z.firstTurn=true;z.reaction=true;z.hidden=false;z.mark=false;z.distance=0;z.rogueBonus=0;if(long)z.supportTemp=0}
 function resetTarget(z){z.mark=false;for(const k of ['hex'])if(node(z,k))node(z,k).turns=0}
 function encounter(z){z.firstTurn=true;z.sneak=false;z.sneakTurn='';z.hidden=false;z.reaction=true;for(const p of Object.values(z.paths))p.turn=false;if(node(z,'gloom'))node(z,'gloom').used=0}
 // Cunning Action checks are prepared before spending the actor's bonus action.
 const rogueModes=['dash','disengage','hide'];
 const strokeReady=(c,s,enabled)=>enabled===true&&M.classLevel(c,'Rogue')>=20&&B.left(c,s,'Rogue:stroke')>0;
 function strokeResult(r,dc,enabled){if(!r||!enabled||!Number.isFinite(dc)||r.total>=dc||r.adjusted>=20)return r;const natural=20+r.bonus;return {...r,adjusted:20,natural,total:Math.max(r.total,natural),strokeUsed:true}}
 function strokeCheck(c,s,r,dc,enabled){const v=strokeResult(r,dc,strokeReady(c,s,enabled));if(v?.strokeUsed&&!B.spend(c,s,'Rogue:stroke'))return r;return v}

 function canAim(c,o,token,ctx){return M.classLevel(c,'Rogue')>=3&&o?.hp>0&&ctx.allowed&&ctx.turnOK&&ctx.bonus&&!!token&&!(token.moved>0||token.freeMoved)&&ctx.noMove===true&&!S.aimLocked(o)}
 function commitAim(o,k){const base={source:k==='self'?'self':k.startsWith('enemy')?'enemy':'ally',...(k==='self'?{}:k.startsWith('enemy')?{caster:Number(k.slice(5))}:{casterKey:k}),turns:0,dc:10,clock:'endCaster',ticks:1};o.effects=S.add(o.effects,{...base,spell:'rogue-aim-lock',label:'Sabit Nişan',note:'Kendi turunun sonuna kadar hız 0.'});o.effects=S.add(o.effects,{...base,spell:'rogue-aim-ready',label:'Nişan hazır',note:'Bu tur sıradaki saldırı atışında avantaj.'});return true}
 function aim(c,s,token,ctx){if(!canAim(c,s,token,{...ctx,bonus:s.bonus}))return false;useBonus(s);s.styleOpen=false;return commitAim(s,'self')}

 async function planHide(c,ctx,roll){if(!ctx.approved)return null;return M.skillCheck(c,{bonus:ctx.bonus,trained:ctx.trained===true,adv:ctx.adv===true,dis:ctx.dis===true},roll,'Gizlenme · Çeviklik (Gizlilik)')}
 function rogueEffect(o,k,mode,r){const spec=mode==='dash'?['ally-class-dash','Atılma','Tur sonuna kadar ek etkin hız kadar hareket.']:mode==='disengage'?['ally-class-disengage','Güvenli çekilme','Bu tur gönüllü hareket fırsat saldırısını tetiklemez.']:['rogue-hidden','Görünmez','Gizlilik · Algı ZD '+r.total+'; ses, tespit veya saldırıyla sona erer.'];o.effects=S.add(o.effects,{spell:spec[0],label:spec[1],note:spec[2],source:k==='self'?'self':k.startsWith('enemy')?'enemy':'ally',...(k==='self'?{}:k.startsWith('enemy')?{caster:Number(k.slice(5))}:{casterKey:k}),turns:0,dc:mode==='hide'?Math.min(40,r.total):10,...(mode==='hide'?{value:r.total}:{clock:'endCaster',ticks:1})})}
 async function rogueAction(c,s,z,mode,ctx,roll){if(M.classLevel(c,'Rogue')<2||!ctx.turnOK||!ctx.allowed||!s.bonus||s.hp<=0||!rogueModes.includes(mode))return null;let r=mode==='hide'?await planHide(c,ctx,roll):null;if(mode==='hide'&&!r)return null;if(r)r=strokeCheck(c,s,r,15,ctx.stroke);useBonus(s);s.styleOpen=false;if(mode==='hide'){z.hidden=r.total>=15;if(z.hidden)rogueEffect(s,'self',mode,r);else S.endHide(s,null,'self')}else rogueEffect(s,'self',mode);return {mode,...(r?{...r,pass:r.total>=15}:{pass:true})}}
 const basicModes=['dash','disengage','dodge','hide'];
 function basicReady(s,mode,ctx){return !!s&&s.hp>0&&!s.relentlessPending&&ctx.allowed===true&&ctx.turnOK===true&&!!(s.action||s.extra)&&basicModes.includes(mode)&&(mode!=='hide'||ctx.approved===true)&&(mode!=='dash'||['ground','climb','fly'].includes(ctx.dashMode)&&(ctx.dashMode==='ground'||ctx.dashModes?.includes(ctx.dashMode)))}
 function basicEffect(o,k,mode,ctx,r){if(mode==='hide'||mode==='disengage')return rogueEffect(o,k,mode,r);const id=mode==='dash'?'ally-class-basic-dash-'+ctx.dashMode:'ally-class-dodge',value=mode==='dash'?(o.effects.find(e=>e.spell===id)?.value||0)+1:0;const note=mode==='dash'?'Tur sonuna kadar ek hareket · '+({ground:'Yer',climb:'Tırmanma',fly:'Uçuş'}[ctx.dashMode])+' × '+value:'Görülebilen saldırgan dezavantajlı; Çeviklik kurtulması avantajlı.';o.effects=S.add(o.effects,{spell:id,label:mode==='dash'?'Atılma':'Sıyrılma',note,source:k==='self'?'self':k.startsWith('enemy')?'enemy':'ally',...(k==='self'?{}:k.startsWith('enemy')?{caster:Number(k.slice(5))}:{casterKey:k}),turns:0,dc:10,clock:mode==='dash'?'endCaster':'startTarget',ticks:1,...(mode==='dash'?{value}:{})})}
 async function basicAction(c,s,z,mode,ctx,roll){if(!basicReady(s,mode,ctx))return null;let r=mode==='hide'?await planHide(c,ctx,roll):null;if(mode==='hide'&&!r||!B.useAction(s))return null;if(r)r=strokeCheck(c,s,r,15,ctx.stroke);if(mode==='hide'){z.hidden=r.total>=15;if(z.hidden)basicEffect(s,'self',mode,ctx,r);else S.endHide(s,null,'self')}else basicEffect(s,'self',mode,ctx);return {mode,...(r?{...r,pass:r.total>=15}:{pass:true})}}
 function hide(c,s,z,approved){if(M.classLevel(c,'Rogue')<2||!s.bonus||!approved||s.hp<=0)return false;useBonus(s);z.hidden=true;return true}
 function mark(c,s,z){if(s.conc==='Ranger:mark'||M.classLevel(c,'Ranger')<1||!s.bonus||s.hp<=0||(s.target.hp<=0||s.target.effects.some(e=>e.label==='Sürgünde'))||!B.spend(c,s,'Ranger:mark'))return false;B.drop(s);s.conc='Ranger:mark';z.mark=true;useBonus(s);s.target.effects=S.add(s.target.effects,{label:'İşaretli',spell:'ranger-mark',note:'Konsantrasyon; isabet başına Z6.',source:'self',conc:true,turns:0,dc:13});return true}
 async function formAttack(c,s,z,ctx,roll){const moon=node(z,'moon'),stars=node(z,'stars');const k=moon?.turns?'moon':stars?.turns&&stars.mode==='archer'?'stars':'';if(k==='stars'&&(ctx.distance>60||ctx.visible===false))return null;if(!k||s.hp<=0||(s.target.hp<=0||s.target.effects.some(e=>e.label==='Sürgünde'))||k==='moon'&&!s.action&&!s.extra||k==='stars'&&!s.bonus)return null;const a=await take(roll,20,ctx.dodgeDis?2:1,'Biçim · İsabet');if(!a)return null;if(ctx.dodgeDis)a[0]=Math.min(...a);const hit=a[0]===20||a[0]!==1&&a[0]+M.proficiency(c)+mod(c.scores[4])>=ctx.ac;let dmg=0;if(hit){const v=await take(roll,8,a[0]===20?2:1,'Biçim · Hasar');if(!v)return null;dmg=Math.max(0,v.reduce((a,b)=>a+b,0)+mod(c.scores[4]))}
 if(k==='moon')useAction(s);else useBonus(s);const before=s.target.hp;s.target.hp=Math.max(0,before-dmg);kill(c,s,z,before);return hit?'Biçim saldırısı · '+dmg+' hasar':'Biçim saldırısı · Iska'}
 function cunning(c,s,approved){const l=M.classLevel(c,'Warlock'),cap=M.casting(c).pact.count;if(l<2||!approved||s.hp<=0||!s.pact||!B.spend(c,s,'Warlock:cunning'))return 0;const n=Math.min(s.pact,Math.ceil(cap/2));s.pact-=n;return n}
 async function luckAfter(c,s,z,base,roll){const f=find(c,'fiend');if(!f||f.level<6||!B.left(c,s,'Warlock:luck')||!Number.isInteger(base))return null;const r=await take(roll,10,1,'Karanlık Talih · Z10');if(!r||!B.spend(c,s,'Warlock:luck'))return null;return {total:base+r[0],used:true}}
 async function luck(c,s,z,ctx,roll){const f=find(c,'fiend');if(!f||f.level<6||!B.left(c,s,'Warlock:luck')||!Number.isInteger(ctx.bonus)||!Number.isInteger(ctx.dc))return null;const a=await take(roll,20,1,'Karanlık talih · Kontrol');if(!a)return null;const base=a[0]+ctx.bonus;if(base>=ctx.dc)return {total:base,used:false};const d=await take(roll,10,1,'Karanlık talih · Z10');if(!d||!B.spend(c,s,'Warlock:luck'))return null;return {total:base+d[0],used:true}}
 return {basicModes,basicReady,basicEffect,basicAction,strokeReady,strokeResult,strokeCheck,canAim,commitAim,aim,rogueModes,planHide,rogueEffect,rogueAction,luckAfter,chalice,canCut,cutting,defs,rows,find,state,can,invoke,passive,short,elements,weaponContext,advantage,cunningOptions,cunningSelection,rollCunning,commitCunning,prepareSneak,commitSneak,prepareAttack,commitAttack,kill,afterSpell,concentration,resistance,incoming,next,rest,resetTarget,encounter,hide,mark,formAttack,cunning,luck};
};
const RemainingRules=typeof Multiclass!=='undefined'?buildRemaining(Multiclass,MixedCombat,SpellCombat):null;
if(typeof module!=='undefined')module.exports=buildRemaining;
