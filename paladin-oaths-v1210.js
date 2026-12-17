'use strict';
// Original Varnhal oath lifecycle; story decisions are explicitly GM approved.
const buildOaths=function buildOaths(M){
 const vows={
 'Oath of Devotion':{name:'Adanmışlık Yemini',rules:['Savunmasız kişiye bilerek zarar verme','Verilen kutsal sözü bilerek çiğneme','Kişisel çıkar için masumu aldatma']},
 'v-ancients':{name:'Kadimlerin Yemini (Yeşil Ant)',rules:['Yaşamı sırf çıkar için yok etme','Koruma sözü verilen doğal alanı bilerek tahrip etme','Kurtarılabilir masumu kasıtlı terk etme']},
 'v-vengeance':{name:'İntikam Yemini (Kızıl Hüküm)',rules:['Yemin hedefini çıkar karşılığı serbest bırakma','Suçsuz kişiyi intikam adına cezalandırma','Bilerek suç ortaklığı yapma']},
 'v-crown':{name:'Taç Yemini (Taş Taç)',rules:['Koruma yemini verilen kişiye ihanet etme','Sorumluluğu çıkar için terk etme','Haksız emirle masuma bilerek zarar verme']}
 };
 const breaker='v-oathbreaker';
 function read(c){const row=M.read(c).Paladin;if(!row)return null;const old=c.progression?.oath;const id=row.subclass;return {id,name:vows[id]?.name||(id===breaker?'Yeminbozan (Oathbreaker)':id),status:id===breaker?'fallen':old?.status==='broken'&&old.original===id?'broken':'intact',original:old?.original||id,channelLocked:old?.channelLocked===true&&old?.status==='broken'&&old?.original===id,history:Array.isArray(old?.history)?old.history.slice(-50):[]}}
 function write(c,sub,status,original,event,detail,channelLocked=false){const levels=M.read(c);levels.Paladin.subclass=sub;c.progression??={};c.progression.classLevels=levels;c.progression.subclass=levels[c.class].subclass;const old=c.progression.oath;c.progression.oath={status,original,channelLocked,history:[...(old?.history||[]),{event,detail,level:c.level}].slice(-50)};return true}
 function violate(c,reason,approved,lock=false){const o=read(c);if(!approved||!o||o.status!=='intact'||!vows[o.id]||typeof reason!=='string'||!reason.trim()||reason.length>500)return false;return write(c,o.id,'broken',o.id,'violation',reason.trim(),lock===true)}
 function fall(c,approved){const o=read(c);if(!approved||!o||o.status!=='broken'||M.classLevel(c,'Paladin')<3)return false;return write(c,breaker,'fallen',o.original,'fall','ZE onayıyla Yeminbozan yoluna geçildi')}
 function restore(c,quest,approved){const o=read(c);if(!approved||!o||!['broken','fallen'].includes(o.status)||!vows[o.original]||typeof quest!=='string'||!quest.trim()||quest.length>500)return false;return write(c,o.original,'intact',o.original,'atonement',quest.trim())}
 function change(c,id,approved){const o=read(c);if(!approved||!o||!['broken','fallen'].includes(o.status)||!vows[id]||id===o.original||M.classLevel(c,'Paladin')<3)return false;return write(c,id,'intact',id,'change','ZE onayıyla yeni yemin: '+vows[id].name)}
 const channelAllowed=c=>!read(c)?.channelLocked;
 return {vows,breaker,read,violate,fall,restore,change,channelAllowed};
};
const OathRules=typeof Multiclass!=='undefined'?buildOaths(Multiclass):null;
if(typeof module!=='undefined')module.exports=buildOaths;
