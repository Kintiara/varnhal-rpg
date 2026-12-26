'use strict';
// Varnhal 2024 SRD resource ledger and isolated training mechanics.
const ClassActions=(function buildClassActions(){
const L=c=>Math.max(1,Math.min(20,Number.isInteger(c.level)?c.level:1)),M=n=>Math.floor((n-10)/2),sub=(c,id,n=3)=>L(c)>=n&&c.progression?.subclass===id;
const at=(l,steps)=>steps.reduce((v,[min,x])=>l>=min?x:v,0);
function resources(c){const l=L(c),cha=Math.max(1,M(c.scores[5])),wis=Math.max(1,M(c.scores[4])),r=[];const a=(id,name,max,short=0)=>{if(max>0)r.push({id,name,max,short})};
switch(c.class){
case 'Barbarian':a('rage','Öfke',at(l,[[1,2],[3,3],[6,4],[12,5],[17,6]]),1);break;
case 'Bard':a('inspiration','Ozan ilhamı',cha,l>=5?'all':0);break;
case 'Cleric':a('channel','İlahi kanal',l>=2?(l>=18?4:l>=6?3:2):0,1);a('intervention','İlahi müdahale',l>=10?1:0);break;
case 'Druid':a('shape','Vahşi şekil',l>=2?(l>=17?4:l>=6?3:2):0,1);if(sub(c,'Circle of the Land',6))a('recovery','Doğal yenilenme',1);break;
case 'Fighter':a('wind','İkinci nefes',l>=10?4:l>=4?3:2,1);a('surge','Eylem patlaması',l>=2?(l>=17?2:1):0,'all');a('indomitable','Yenilmez irade',l>=9?(l>=17?3:l>=13?2:1):0);break;
case 'Monk':a('focus','Odak puanı',l>=2?l:0,'all');a('metabolism','Olağanüstü metabolizma',l>=2?1:0);if(sub(c,'Warrior of the Open Hand',6))a('wholeness','Beden bütünlüğü',wis);break;
case 'Paladin':a('hands','El koyma havuzu',5*l);a('channel','İlahi kanal',l>=3?(l>=11?3:2):0,1);break;
case 'Rogue':a('stroke','Şans Vuruşu',l>=20?1:0,'all');break;
case 'Ranger':a('mark','Gözde düşman (ücretsiz işaret)',at(l,[[1,2],[5,3],[9,4],[13,5],[17,6]]));break;
case 'Sorcerer':a('innate','Doğuştan büyü',2);a('sorcery','Büyücülük puanı',l>=2?l:0);a('restoration','Büyü restorasyonu',l>=5?1:0);break;
case 'Warlock':a('cunning','Büyülü kurnazlık',l>=2?1:0);if(sub(c,'Fiend Patron',6))a('luck','Karanlık talih',cha);break;
case 'Wizard':a('recovery','Büyü geri kazanımı',1);break;
}return r}
const rageBonus=c=>at(L(c),[[1,2],[9,3],[16,4]]);
const arts=c=>at(L(c),[[1,6],[5,8],[11,10],[17,12]]);
const inspiration=c=>at(L(c),[[1,6],[5,8],[10,10],[15,12]]);
const sneak=c=>Math.ceil(L(c)/2);
function attacks(c){let l=L(c);return c.class==='Fighter'?(l>=20?4:l>=11?3:l>=5?2:1):['Barbarian','Monk','Ranger','Paladin'].includes(c.class)&&l>=5?2:1}
function state(c,maxHP){const old=c.actionState||{},spent={};for(const r of resources(c))spent[r.id]=Math.min(r.max,Math.max(0,Number.isInteger(old.spent?.[r.id])?old.spent[r.id]:0));return {spent,hp:Math.max(0,Math.min(maxHP,Number.isInteger(old.hp)?old.hp:maxHP)),temp:Math.max(0,Number.isInteger(old.temp)?old.temp:0),hitDiceSpent:Math.max(0,Math.min(L(c),Number.isInteger(old.hitDiceSpent)?old.hitDiceSpent:0)),restDiceOpen:old.restDiceOpen===true&&old.hp>0,log:Array.isArray(old.log)?old.log.slice(0,30):[]}}
function remaining(c,s,id){const r=resources(c).find(x=>x.id===id);return r?Math.max(0,r.max-(s.spent[id]||0)):0}
function spend(c,s,id,n=1){if(!Number.isInteger(n)||n<1||remaining(c,s,id)<n)return false;s.spent[id]=(s.spent[id]||0)+n;return true}
function rest(c,s,maxHP,long){for(const r of resources(c)){s.spent[r.id]=long||r.short==='all'?0:Math.max(0,(s.spent[r.id]||0)-r.short)}if(long){s.hp=maxHP;s.temp=0;s.hitDiceSpent=0;s.restDiceOpen=false}return s}
function heal(s,maxHP,n){if(!Number.isInteger(n)||n<0)return 0;const gain=Math.min(n,maxHP-s.hp);s.hp+=gain;return gain}
function damage(s,n,resist=false){if(!Number.isInteger(n)||n<0)return 0;if(resist)n=Math.floor(n/2);const t=Math.min(s.temp,n);s.temp-=t;const lost=Math.min(s.hp,n-t);s.hp-=lost;return lost}
function hitDice(c,s,maxHP,die,count,rng){
if(s.hp<=0||s.hp>=maxHP||!Number.isInteger(count)||count<1||count>L(c)-s.hitDiceSpent||![6,8,10,12].includes(die))return null;
const rolls=Array.from({length:count},()=>rng(die));
if(!rolls.every(r=>Number.isInteger(r)&&r>=1&&r<=die))return null;
const modifier=M(c.scores[2]),perDie=rolls.map(r=>Math.max(1,r+modifier)),total=perDie.reduce((a,b)=>a+b,0);
s.hitDiceSpent+=count;return {rolls,modifier,perDie,total,heal:heal(s,maxHP,total),count};
}
function hitDie(c,s,maxHP,die,rng){const a=hitDice(c,s,maxHP,die,1,rng);return a?{roll:a.rolls[0],modifier:a.modifier,total:a.total,heal:a.heal}:null}
function secondWind(c,s,maxHP,rng){if(c.class!=='Fighter'||s.hp===0||s.hp>=maxHP||remaining(c,s,'wind')<1)return null;const r=rng(10);if(r<1||r>10||!Number.isInteger(r))return null;spend(c,s,'wind');return {roll:r,heal:heal(s,maxHP,r+L(c))}}
function layHands(c,s,maxHP,n){if(c.class!=='Paladin'||s.hp===0||s.hp>=maxHP||!Number.isInteger(n)||n<1||n>maxHP-s.hp||!spend(c,s,'hands',n))return null;return heal(s,maxHP,n)}
function preserve(c,s,maxHP){if(!sub(c,'Life Domain')||s.hp>=Math.floor(maxHP/2)||!spend(c,s,'channel'))return null;return heal(s,maxHP,Math.min(5*L(c),Math.floor(maxHP/2)-s.hp))}
function wholeness(c,s,maxHP,rng){if(!sub(c,'Warrior of the Open Hand',6)||s.hp===0||s.hp>=maxHP||remaining(c,s,'wholeness')<1)return null;const r=rng(arts(c));if(!Number.isInteger(r)||r<1||r>arts(c))return null;spend(c,s,'wholeness');return {roll:r,heal:heal(s,maxHP,Math.max(1,r+M(c.scores[4])))}}
function attackMode(adv,dis){return Number(!!adv)-Number(!!dis)}
function sneakAllowed(adv,dis,ally){
 const mode=attackMode(adv,dis);
 return mode>0||mode===0&&!!ally
}
function attack(c,a,ac,opt,rng){
 const mode=attackMode(opt.adv,a.disadv),first=rng(20),second=mode?rng(20):first;
 const d=mode>0?Math.max(first,second):mode<0?Math.min(first,second):first,critical=d>=(opt.crit||20),total=d+a.bonus,hit=critical||d!==1&&total>=ac;
const sum=(n,s)=>Array.from({length:n},()=>rng(s)).reduce((t,x)=>t+x,0);
let raw=0,extra=0;if(hit){let ds=Array.from({length:a.count*(critical?2:1)},()=>rng(a.die));if(a.great)ds=ds.map(x=>Math.max(3,x));raw=a.count?ds.reduce((t,x)=>t+x,0):1; if(opt.sneak)extra+=sum(sneak(c)*(critical?2:1),6);if(opt.rage&&opt.strength)extra+=rageBonus(c);if(opt.frenzy&&opt.rage&&opt.strength)extra+=sum(rageBonus(c)*(critical?2:1),6);raw=Math.max(0,raw+a.ability+extra)}return {d,total,hit,critical,damage:raw,extra}}
return {resources,state,remaining,spend,rest,heal,damage,hitDice,hitDie,secondWind,layHands,preserve,wholeness,attacks,attack,attackMode,sneakAllowed,rageBonus,arts,inspiration,sneak,sub};
})();
