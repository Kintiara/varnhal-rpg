'use strict';
// Configurable campaign recharge for ZE-defined charged items, with event-bound claims.
const CampaignRecharge=(()=>{
 const policy=['none','dawn','rest','long'],dice=[4,6,8,10,12,20],stamp=g=>g.clock*60+(g.seconds||0);
 const items=c=>Array.isArray(c.mixedCombat?.completion?.items)?c.mixedCombat.completion.items.filter(i=>i&&typeof i.id==='string'&&/^item-[1-9][0-9]{0,9}$/.test(i.id)&&['charged','scroll'].includes(i.kind)&&typeof i.name==='string'&&typeof i.spell==='string'&&Number.isInteger(i.max)&&i.max>=1&&i.max<=99&&Number.isInteger(i.charges)&&i.charges>=0&&i.charges<=i.max):[];
 const item=(c,id)=>items(c).find(i=>i.id===id&&i.kind==='charged'&&Number.isInteger(i.max)&&i.max>=1&&i.max<=99&&Number.isInteger(i.charges)&&i.charges>=0&&i.charges<=i.max);
 const dawn=at=>Math.floor((at-21600)/86400); // Varnhal game clock: dawn at 06:00.
 const integer=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
 function rules(c){const out={};for(const [id,r] of Object.entries(c.campRecharge||{}))if(item(c,id)&&r&&policy.includes(r.policy)&&integer(r.count,0,6)&&dice.includes(r.die)&&integer(r.bonus,0,99)&&(r.policy==='none'||r.count+r.bonus>0))out[id]={policy:r.policy,count:r.count,die:r.die,bonus:r.bonus,pending:Number.isSafeInteger(r.pending)&&r.pending>=0?r.pending:null,last:Number.isSafeInteger(r.last)?r.last:null};return out}
 function grant(g,id,ctx,db){const m=!g.encounter&&!g.archived&&Campaign.getMember(g,id),c=m?.character;if(!c||!ctx?.approved||!Object.hasOwn(db,ctx.spell)||!integer(ctx.charges,1,99)||!integer(ctx.cost,1,ctx.charges)||!integer(ctx.dc,1,40)||!integer(ctx.bonus,-10,30)||!integer(ctx.mod,-5,10))return false;
  const old=c.mixedCombat?.completion||{},t={...old,items:items(c).map(x=>({...x})),itemSeq:Math.max(Number.isInteger(old.itemSeq)?old.itemSeq:0,...items(c).map(x=>/^item-\d+$/.test(x.id)?Number(x.id.slice(5)):0))};
  if(!Completion.addItem(c,t,db,{...ctx,kind:'charged'}))return false;c.mixedCombat??={};c.mixedCombat.completion=t;Campaign.log(g,'eşya',t.items.at(-1).name+' · ZE envantere ekledi',c.name);return true
 }
 function configure(g,id,key,r,approved){const m=!g.encounter&&!g.archived&&Campaign.getMember(g,id),c=m?.character;
  if(!c||!item(c,key)||!approved||!policy.includes(r?.policy)||!integer(r.count,0,6)||!dice.includes(r.die)||!integer(r.bonus,0,99)||r.policy!=='none'&&!r.count&&!r.bonus)return false;
  const rows=rules(c),previous=rows[key],same=previous&&['policy','count','die','bonus'].every(k=>previous[k]===r[k]);if(same)return true;
  rows[key]={policy:r.policy,count:r.count,die:r.die,bonus:r.bonus,pending:null,last:null};c.campRecharge=rows;
  Campaign.log(g,'eşya',item(c,key).name+' · ZE yenilenme kuralı ayarlandı',c.name);return true
 }
 // Each eligible game event opens at most one claim. A full item does not bank a charge roll.
 // If multiple dawns pass without claiming, only the latest eligible dawn remains actionable.
 function advance(g,c,oldStamp,rest=null){if(!c.campRecharge)return;const rows=rules(c),at=stamp(g);
  for(const [id,r] of Object.entries(rows)){const event=r.policy==='dawn'&&dawn(at)>dawn(oldStamp)?dawn(at)*86400+21600:r.policy==='rest'&&rest?at:r.policy==='long'&&rest==='long'?at:null;
   if(event===null||event===r.last)continue;const i=item(c,id);r.last=event;r.pending=i.charges<i.max?event:null;
  }c.campRecharge=rows
 }
 async function recover(g,id,key,approved,roll){const m=!g.archived&&!g.encounter&&Campaign.getMember(g,id),c=m?.character,i=c&&item(c,key),r=c&&rules(c)[key];if(!i||!r||r.pending===null||i.charges>=i.max||!approved)return {error:'Uygun şafak/dinlenme olayı ve ZE onayı gerekli.'};
  const snapshot=JSON.stringify([i,r,stamp(g)]),raw=r.count?await roll(r.die,r.count,i.name+' · Şarj yenileme'):[];if(!Array.isArray(raw)||raw.length!==r.count||raw.some(v=>!integer(v,1,r.die)))return {cancelled:true};
  if(g.archived||g.encounter||Campaign.getMember(g,id)?.character!==c||JSON.stringify([item(c,key),rules(c)[key],stamp(g)])!==snapshot)return {error:'Eşya veya kampanya değişti; yeniden dene.'};
  const amount=Math.min(i.max-i.charges,raw.reduce((a,b)=>a+b,r.bonus));i.charges+=amount;const next=rules(c);next[key].pending=null;c.campRecharge=next;Campaign.log(g,'eşya',i.name+' · '+(raw.length?'Z'+r.die+' ['+raw.join(', ')+'] + ':'')+r.bonus+' · +'+amount+' şarj · '+i.charges+'/'+i.max,c.name);return {ok:true,amount,raw}
 }
 function attune(g,id,key,approved){const m=!g.archived&&!g.encounter&&Campaign.getMember(g,id),c=m?.character,i=c&&item(c,key);if(!i?.requires||!approved||c.campRest?.lastRestStamp!==stamp(g)||c.mixedCombat?.hp<=0)return false;
  const cap=Multiclass.read(c).Rogue?.subclass==='Thief'&&Multiclass.classLevel(c,'Rogue')>=13?4:3;if(!i.attuned&&items(c).filter(x=>x.attuned).length>=cap)return false;
  i.attuned=!i.attuned;Campaign.log(g,'eşya',i.name+' · '+(i.attuned?'Uyumlandı':'Uyumlanma bırakıldı'),c.name);return true
 }
 return {policy,dice,stamp,items,item,rules,grant,configure,advance,recover,attune}
})();
