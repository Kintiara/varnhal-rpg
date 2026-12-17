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
  function advance(c,k,{strict=false,subclass='',catalog,raw,hpMode='fixed',speciesBonus=0,asiPicks=[]}={}){
    const p=preview(c,k,strict);if(!p)return null;
    if(!Array.isArray(c.scores)||c.scores.length!==6||!c.scores.every(Number.isInteger)||!Number.isInteger(speciesBonus)||speciesBonus<0)return null;
    if(p.subclassDue&&(!Array.isArray(catalog)||!catalog.some(x=>x.cl===k&&x.id===subclass&&!x.locked)))return null;
    if(!p.subclassDue&&subclass)return null;
    if(!['fixed','roll'].includes(hpMode))return null;
    const roll=hpMode==='fixed'?p.die/2+1:raw;if(!Number.isInteger(roll)||roll<1||roll>p.die)return null;
    if(!Array.isArray(asiPicks)||p.asi&&(asiPicks.length!==2||asiPicks.some(i=>!Number.isInteger(i)||i<0||i>5))||!p.asi&&asiPicks.length)return null;
    const scores=c.scores.map((v,i)=>v+asiPicks.filter(j=>i===j).length);if(scores.some((v,i)=>v>20&&v!==c.scores[i]))return null;
    const oldCon=Math.floor((c.scores[2]-10)/2),newCon=Math.floor((scores[2]-10)/2);
    const levels=read(c);
    let oldHP=c.progression?.hpMax;
    if(!Number.isSafeInteger(oldHP)||oldHP<1){oldHP=Object.entries(levels).reduce((n,[cl,v])=>n+v.level*(Math.max(1,rules[cl].die/2+1+oldCon)+speciesBonus),0)+Math.max(1,rules[c.class].die+oldCon)-Math.max(1,rules[c.class].die/2+1+oldCon)}
    const gain=Math.max(1,roll+oldCon)+speciesBonus+(newCon-oldCon)*p.total;
    levels[k]={level:p.next,subclass:p.subclassDue?subclass:levels[k]?.subclass||''};
    const progression={...c.progression,classLevels:levels,hpMax:oldHP+gain,subclass:levels[c.class].subclass,history:[...(c.progression?.history||[]),{level:p.total,class:k,classLevel:p.next,raw:roll,hpMode,hpGain:gain,asi:[...asiPicks],subclass:p.subclassDue?subclass:'',epicPending:p.epic}]};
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
  return {rules,read,choices,preview,advance,classLevel,casting,attacks,hitDice,proficiency:c=>2+Math.floor((c.level-1)/4)};
})();
if(typeof module!=='undefined')module.exports=Multiclass;
