'use strict';
// Draft rules core, not yet wired to live character sheet. SRD 5.2.1 mechanics adapted; BG3-style selection levels.
const Multiclass=(function buildMulticlass(){
  const rules={
    Barbarian:{die:12,req:[[0]],pick:3,train:['shield','simple','martial']},
    Bard:{die:8,req:[[5]],pick:3,caster:'full',train:['light','skill:1','instrument:1']},
    Cleric:{die:8,req:[[4]],pick:1,caster:'full',train:['light','medium','shield']},
    Druid:{die:8,req:[[4]],pick:2,caster:'full',train:['light','shield']},
    Fighter:{die:10,req:[[0,1]],pick:3,train:['light','medium','shield','simple','martial']},
    Monk:{die:8,req:[[1],[4]],pick:3,train:['simple']},
    Paladin:{die:10,req:[[0],[5]],pick:1,caster:'half',train:['light','medium','shield','martial']},
    Ranger:{die:10,req:[[1],[4]],pick:3,caster:'half',train:['light','medium','shield','martial','skill:1']},
    Rogue:{die:8,req:[[1]],pick:3,train:['light','skill:1','thieves-tools']},
    Sorcerer:{die:6,req:[[5]],pick:1,caster:'full',train:[]},
    Warlock:{die:8,req:[[5]],pick:1,caster:'pact',train:['light','simple']},
    Wizard:{die:6,req:[[3]],pick:2,caster:'full',train:[]}
  };
  const slots=[[],[2],[3],[4,2],[4,3],[4,3,2],[4,3,3],[4,3,3,1],[4,3,3,2],[4,3,3,3,1],[4,3,3,3,2],[4,3,3,3,2,1],[4,3,3,3,2,1],[4,3,3,3,2,1,1],[4,3,3,3,2,1,1],[4,3,3,3,2,1,1,1],[4,3,3,3,2,1,1,1],[4,3,3,3,2,1,1,1,1],[4,3,3,3,3,1,1,1,1],[4,3,3,3,3,2,1,1,1],[4,3,3,3,3,2,2,1,1]];
  const owns=k=>Object.prototype.hasOwnProperty.call(rules,k);
  function read(c){
    if(!owns(c?.class)||!Number.isInteger(c.level)||c.level<1||c.level>20)throw Error('Invalid character');
    const src=c.progression?.classLevels;
    if(src===undefined)return {[c.class]:{level:c.level,subclass:c.progression?.subclass||''}};
    if(!src||Array.isArray(src)||typeof src!=='object')throw Error('Invalid class levels');
    const rows=Object.entries(src);
    if(!Object.prototype.hasOwnProperty.call(src,c.class)||rows.some(([k,v])=>!owns(k)||!v||!Number.isInteger(v.level)||v.level<1||v.level>20||typeof v.subclass!=='string')||rows.reduce((sum,[,v])=>sum+v.level,0)!==c.level)throw Error('Invalid class levels');
    return Object.fromEntries(rows.map(([k,v])=>[k,{level:v.level,subclass:v.subclass}]));
  }
  const qualifies=(c,k)=>rules[k].req.every(group=>group.some(i=>Number.isFinite(c.scores?.[i])&&c.scores[i]>=13));
  function choices(c,strict=false){
    const levels=read(c);
    return Object.keys(rules).map(k=>({class:k,level:levels[k]?.level||0,next:(levels[k]?.level||0)+1,die:rules[k].die,allowed:c.level<20&&(!strict||!!levels[k]||(qualifies(c,k)&&Object.keys(levels).every(x=>qualifies(c,x))))}));
  }
  const asi=(k,l)=>[4,8,12,16].includes(l)||(k==='Fighter'&&[6,14].includes(l))||(k==='Rogue'&&l===10);
  function preview(c,k,strict=false){
    const option=choices(c,strict).find(x=>x.class===k);
    if(!option?.allowed)return null;
    return {...option,total:c.level+1,subclassDue:option.next===rules[k].pick,asi:asi(k,option.next),epic:option.next===19,newClass:!option.level,training:option.level?[]:[...rules[k].train]};
  }
  // Class-local starting decisions, including secondary class choices.
  const classChoices=(c,k)=>k===c.class?(c.classChoices||{}):(c.progression?.mixedClassChoices?.[k]||{});
  const choiceRows=c=>{try{return Object.keys(read(c)).map(k=>classChoices(c,k))}catch{return [c.classChoices||{}]}};
  function baseHP(c,speciesBonus=0){
    if(Number.isSafeInteger(c.progression?.hpMax)&&c.progression.hpMax>=1)return c.progression.hpMax;
    const con=Math.floor((c.scores[2]-10)/2),levels=read({...c,level:Number.isInteger(c.level)?c.level:1}),first=rules[c.class].die;
    return Object.entries(levels).reduce((n,[cl,v])=>n+v.level*(Math.max(1,rules[cl].die/2+1+con)+speciesBonus),0)+Math.max(1,first+con)-Math.max(1,first/2+1+con)
  }
  function advance(c,k,{strict=false,subclass='',catalog,raw,hpMode='fixed',speciesBonus=0,asiPicks=[],manualFeat=null}={}){
    const p=preview(c,k,strict);if(!p)return null;
    if(!Array.isArray(c.scores)||c.scores.length!==6||!c.scores.every(Number.isInteger)||!Number.isInteger(speciesBonus)||speciesBonus<0)return null;
    if(p.subclassDue&&(!Array.isArray(catalog)||!catalog.some(x=>x.cl===k&&x.id===subclass&&!x.locked)))return null;
    if(!p.subclassDue&&subclass)return null;
    if(!['fixed','roll'].includes(hpMode))return null;
    const roll=hpMode==='fixed'?p.die/2+1:raw;if(!Number.isInteger(roll)||roll<1||roll>p.die)return null;
    if(!Array.isArray(asiPicks))return null;
    const feat=manualFeat&&typeof manualFeat==='object'?manualFeat:null,featAllowed=feat&&(p.asi||p.epic)&&typeof feat.name==='string'&&feat.name.trim().length>0&&feat.name.trim().length<=80&&['general','epic'].includes(feat.kind)&&(feat.kind!=='epic'||p.epic)&&Number.isInteger(feat.increase)&&feat.increase>=-1&&feat.increase<=5;
    if(manualFeat&&!featAllowed||featAllowed&&asiPicks.length||!featAllowed&&(p.asi&&(asiPicks.length!==2||asiPicks.some(i=>!Number.isInteger(i)||i<0||i>5))||!p.asi&&asiPicks.length))return null;
    const picks=featAllowed?(feat.increase===-1?[]:[feat.increase]):asiPicks,cap=featAllowed&&feat.kind==='epic'?30:20;
    const scores=c.scores.map((v,i)=>v+picks.filter(j=>i===j).length);if(scores.some((v,i)=>v>cap&&v!==c.scores[i]))return null;
    if(p.next===20&&['Barbarian','Monk'].includes(k)){for(const i of (k==='Barbarian'?[0,2]:[1,4]))scores[i]=Math.max(scores[i],Math.min(25,scores[i]+4))}
    const oldCon=Math.floor((c.scores[2]-10)/2),newCon=Math.floor((scores[2]-10)/2);
    const levels=read(c);
    const oldHP=baseHP(c,speciesBonus);
    const gain=Math.max(1,roll+oldCon)+speciesBonus+(newCon-oldCon)*p.total;
    levels[k]={level:p.next,subclass:p.subclassDue?subclass:levels[k]?.subclass||''};
    const progression={...c.progression,classLevels:levels,hpMax:oldHP+gain,subclass:levels[c.class].subclass,history:[...(Array.isArray(c.progression?.history)?c.progression.history:[]),{level:p.total,class:k,classLevel:p.next,raw:roll,hpMode,hpGain:gain,asi:[...asiPicks],subclass:p.subclassDue?subclass:'',epicPending:p.epic&&!featAllowed,...(k==='Barbarian'&&p.next===20?{primalChampion:[scores[0]-c.scores[0],scores[2]-c.scores[2]]}:{}),...(k==='Monk'&&p.next===20?{bodyAndMind:[scores[1]-c.scores[1],scores[4]-c.scores[4]]}:{}),...(featAllowed?{feat:{name:feat.name.trim(),kind:feat.kind,increase:feat.increase,manual:true}}:{})}]};
    return {...c,level:p.total,scores,progression};
  }
  const classLevel=(c,k)=>read(c)[k]?.level||0;
  function casting(c){
    let effective=0,pact={level:0,count:0},knownMax={},casters=0,soloThird=null;
    for(const [k,v] of Object.entries(read(c))){
      let n=0;const type=rules[k].caster,l=v.level;const third=(k==='Fighter'&&v.subclass==='Eldritch Knight'||k==='Rogue'&&v.subclass==='Arcane Trickster')&&l>=3;
      if(type==='full')n=l;
      else if(type==='half')n=Math.ceil(l/2);
      else if(third)n=Math.floor(l/3);
      if(type==='pact'){pact={level:Math.min(5,Math.ceil(l/2)),count:l>=17?4:l>=11?3:l>=2?2:1};knownMax[k]=pact.level}
      else if(n){effective+=n;casters++;if(third){soloThird=l===3?[2]:l<7?[3]:l<10?[4,2]:l<13?[4,3]:l<16?[4,3,2]:l<19?[4,3,3]:[4,3,3,1];knownMax[k]=soloThird.length}else knownMax[k]=slots[n].length}
    }
    return {effective,regular:Array.from({length:9},(_,i)=>(casters===1&&soloThird?soloThird:slots[effective])[i]||0),pact,knownMax};
  }
  function attacks(c){return Math.max(1,...Object.entries(read(c)).map(([k,v])=>k==='Fighter'?(v.level>=20?4:v.level>=11?3:v.level>=5?2:1):['Barbarian','Monk','Paladin','Ranger'].includes(k)&&v.level>=5?2:1))}
  function hitDice(c){const counts={};for(const [k,v] of Object.entries(read(c))){const d=rules[k].die;counts[d]=(counts[d]||0)+v.level}return counts}
  const extraSaveProficiency=(c,i)=>classLevel(c,'Monk')>=14||classLevel(c,'Rogue')>=15&&[4,5].includes(i);
  const elusive=(c,incapacitated)=>classLevel(c,'Rogue')>=18&&!incapacitated;
  const reliableTalent=(c,trained)=>trained===true&&classLevel(c,'Rogue')>=7;
  const reliableD20=(c,raw,trained)=>Number.isInteger(raw)&&raw>=1&&raw<=20&&reliableTalent(c,trained)?Math.max(10,raw):raw;
  async function skillCheck(c,{bonus,trained=false,adv=false,dis=false,totalFloor=0},roll,label='Beceri kontrolü'){
    if(!Number.isFinite(bonus))return null;const n=!!adv!==!!dis?2:1,a=await roll(20,n,label);if(!Array.isArray(a)||a.length!==n||a.some(v=>!Number.isInteger(v)||v<1||v>20))return null;
    const raw=adv&&!dis?Math.max(...a):dis&&!adv?Math.min(...a):a[0],adjusted=reliableD20(c,raw,trained),natural=adjusted+bonus;return {dice:a,raw,adjusted,bonus,natural,total:totalFloor?Math.max(natural,totalFloor):natural};
  }
  return {rules,read,choices,preview,advance,classChoices,choiceRows,baseHP,classLevel,casting,attacks,hitDice,extraSaveProficiency,elusive,reliableTalent,reliableD20,skillCheck,proficiency:c=>2+Math.floor((c.level-1)/4)};
})();
if(typeof module!=='undefined')module.exports=Multiclass;
