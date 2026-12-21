'use strict';
// Single-class core advancement, 2024 SRD 5.2.1; advanced class effects are pending.
const Progression=(function buildProgression(){
 const thresholds=[0,300,900,2700,6500,14000,23000,34000,48000,64000,85000,100000,120000,140000,165000,195000,225000,265000,305000,355000];
 const paths={Barbarian:['Berserker','Çılgın savaşçı'],Bard:['College of Lore','Bilgi koleji'],Cleric:['Life Domain','Yaşam alanı'],Druid:['Circle of the Land','Toprak çemberi'],Fighter:['Champion','Şampiyon'],Monk:['Warrior of the Open Hand','Açık el savaşçısı'],Paladin:['Oath of Devotion','Adanmışlık yemini'],Ranger:['Hunter','Avcı'],Rogue:['Thief','Hırsız'],Sorcerer:['Draconic Sorcery','Ejderha büyücülüğü'],Warlock:['Fiend Patron','İblis hamisi'],Wizard:['Evoker','Çağrışım büyücüsü']};
 const level=c=>Number.isInteger(c?.level)&&c.level>=1&&c.level<=20?c.level:1;
 const prof=c=>2+Math.floor((level(c)-1)/4);
 const abilityMod=n=>Math.floor((n-10)/2);
 const xp=c=>Number.isSafeInteger(c.progression?.xp)&&c.progression.xp>=0?Math.min(c.progression.xp,355000):thresholds[level(c)-1];
 const mode=c=>c.progression?.mode==='milestone'?'milestone':'xp';
 const asi=(cl,n)=>[4,8,12,16].includes(n)||cl==='Fighter'&&[6,14].includes(n)||cl==='Rogue'&&n===10;
 function initialize(c){if(!c.progression)c.progression={xp:xp(c),mode:'xp',history:[],subclass:''};return c.progression}
 function addXP(c,n){if(!Number.isSafeInteger(n)||n<=0||n>355000)return false;const p=initialize(c);p.xp=Math.min(355000,xp(c)+n);return true}
 function setMode(c,m){if(!['xp','milestone'].includes(m))return false;initialize(c).mode=m;return true}
 function eligible(c,approved=false){return level(c)<20&&(mode(c)==='milestone'?approved===true:xp(c)>=thresholds[level(c)])}
 function hp(c,die,speciesBonus=0){let p=c.progression;if(Number.isSafeInteger(p?.hpMax)&&p.hpMax>=1)return p.hpMax;let con=abilityMod(c.scores[2]);return Math.max(1,die+con)+speciesBonus+(level(c)-1)*(Math.max(1,die/2+1+con)+speciesBonus)}
 function validASI(c,picks){return Array.isArray(picks)&&picks.length===2&&picks.every(i=>Number.isInteger(i)&&i>=0&&i<6)&&c.scores.every((n,i)=>n+picks.filter(x=>x===i).length<=20)}
 function validate(c,plan){const n=level(c)+1;if(!paths[c.class]||!plan||!eligible(c,plan.approved)||!['fixed','roll'].includes(plan.hpMode))return false;if(n===3&&!Subclasses.find(c.class,plan.subclass))return false;if(asi(c.class,n)&&!validASI(c,plan.asi))return false;return true}
 function advance(c,plan,die,speciesBonus=0,rng){if(!validate(c,plan)||![6,8,10,12].includes(die))return {ok:false};const n=level(c)+1,oldCon=abilityMod(c.scores[2]),oldHP=hp(c,die,speciesBonus),raw=plan.hpMode==='fixed'?die/2+1:rng(die);if(!Number.isInteger(raw)||raw<1||raw>die)return {ok:false};let scores=[...c.scores];if(asi(c.class,n))for(const i of plan.asi)scores[i]++;if(n===20&&['Barbarian','Monk'].includes(c.class))for(const i of (c.class==='Barbarian'?[0,2]:[1,4]))scores[i]=Math.max(scores[i],Math.min(25,scores[i]+4));const newCon=abilityMod(scores[2]),gain=Math.max(1,raw+oldCon)+speciesBonus+(newCon-oldCon)*n,p=initialize(c);c.scores=scores;c.level=n;p.hpMax=oldHP+gain;if(n===3){p.subclass=plan.subclass;p.subclassData={};}if(mode(c)==='milestone')p.xp=Math.max(xp(c),thresholds[n-1]);p.history.push({level:n,raw,hpMode:plan.hpMode,hpGain:gain,asi:asi(c.class,n)?[...plan.asi]:[],subclass:n===3?plan.subclass:'',epicPending:n===19});return {ok:true,level:n,gain,raw}}
 return {thresholds,paths,level,prof,xp,mode,asi,addXP,setMode,eligible,hp,validASI,validate,advance};
})();
