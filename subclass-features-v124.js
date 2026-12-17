'use strict';
// User-authored local feature records; no redistribution of PHB rules.
const SubclassFeatures=(()=>{
const kinds=['pasif','eylem','bonus','reaksiyon','özel'],resets=['long','short','manual'];
const cap=(v,n)=>Math.max(0,Math.min(n,Math.trunc(Number(v)||0)));
function records(c,sub){const list=c.progression?.subclassData?.customFeatures;if(!Array.isArray(list))return [];return list.filter(x=>x&&x.subclass===sub.id&&sub.levels.includes(x.level)&&typeof x.id==='string').slice(0,60).map(x=>({id:x.id.slice(0,80),subclass:sub.id,level:x.level,name:String(x.name||'').slice(0,100),desc:String(x.desc||'').slice(0,2000),kind:kinds.includes(x.kind)?x.kind:'özel',max:cap(x.max,99),used:Math.min(cap(x.used,99),cap(x.max,99)),reset:resets.includes(x.reset)?x.reset:'manual',choice:String(x.choice||'').slice(0,200)}))}
function add(c,sub,row){const list=records(c,sub);if(!sub.levels.includes(row.level)||row.level>(c.level||1)||!String(row.name||'').trim()||list.length>=60)return null;const x={id:globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2),subclass:sub.id,level:row.level,name:String(row.name).trim().slice(0,100),desc:String(row.desc||'').slice(0,2000),kind:kinds.includes(row.kind)?row.kind:'özel',max:cap(row.max,99),used:0,reset:resets.includes(row.reset)?row.reset:'manual',choice:String(row.choice||'').slice(0,200)};return [...list,x]}
function spend(list,id,delta){const x=list.find(v=>v.id===id);if(!x||![-1,1].includes(delta)||x.used+delta<0||x.used+delta>x.max)return false;x.used+=delta;return true}
function rest(list,long){for(const f of list)if(f.reset==='short'||long&&f.reset==='long')f.used=0;return list}
return {kinds,resets,records,add,spend,rest};
})();