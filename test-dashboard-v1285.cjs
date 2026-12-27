'use strict';
// DOM wiring smoke test: substitutes deterministic dice and a minimal DOM.
// This exercises actual page script/handlers, not browser layout or 3D physics.
const fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script(?: src="([^"]+)")?>([\s\S]*?)<\/script>/g)].map(m=>m[1]?fs.readFileSync(path.join(__dirname,m[1].split('?')[0]),'utf8'):m[2].replace(/installMulticlassUI\(\);\s*if\(location.hash[\s\S]*$/,''));
let markup='',elements=[];
function element(attrs=''){const el={dataset:{},style:{},value:'',checked:/\bchecked\b/.test(attrs),disabled:/\bdisabled\b/.test(attrs),addEventListener(name,fn){this['on'+name]=fn},classList:{add(){},remove(){},toggle(){}}};for(const m of attrs.matchAll(/([\w-]+)="([^"]*)"/g)){const [,k,v]=m;if(k.startsWith('data-'))el.dataset[k.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]=v;else el[k]=v}return el}
const app={insertAdjacentHTML(_,v){markup+=v;elements.push(...[...v.matchAll(/<dialog\b([^>]*)>/g)].map(m=>element(m[1])))},get innerHTML(){return markup},set innerHTML(v){markup=v;elements=[...v.matchAll(/<(?:button|input|select|textarea|div|section|p|b)\b([^>]*)>/g)].map(m=>element(m[1]))},querySelectorAll(sel){const m=sel.match(/\[data-([\w-]+)\]/);if(!m)return [];const key=m[1].replace(/-([a-z])/g,(_,c)=>c.toUpperCase());return elements.filter(e=>Object.hasOwn(e.dataset,key))}};
const staticEls={};const document={querySelector(s){return s==='#app'?app:staticEls[s]??=element()},querySelectorAll(){return []},getElementById(id){return elements.find(e=>e.id===id)||null},addEventListener(){}};
const localStorage={getItem(){return null},setItem(){}};const confirm=()=>true;
const assert=require('node:assert/strict');
const api=new Function('document','localStorage','confirm','window',scripts.join('\n')+'\nreturn {ui:installMulticlassUI(),B:MixedCombat,hp,abilities};')(document,localStorage,confirm,{addEventListener(){}});
const make=(k,l)=>({name:'Test',class:'Wizard',level:l+3,scores:[12,12,12,12,12,12],species:'İnsan',background:'Bilge',progression:{classLevels:{Wizard:{level:3,subclass:'Evoker'},[k]:{level:l,subclass:''}}}});
const hero=make('Warlock',2);
const state=hero.mixedCombat=api.B.state(hero,api.hp(hero));
state.hp=7;state.temp=3;state.hit[6]=2;state.hit[8]=1;state.regular[0]=1;state.pact=1;
const before=JSON.stringify(hero);
api.ui.dashboard(hero);
assert.equal(JSON.stringify(hero),before);
for(const s of ['7/'+api.hp(hero),'Geçici SP</small><strong>3','Z6 · 1/3','Z8 · 1/2','1. derece · 3/4','Antlaşma (1. derece) · 1/2'])assert(markup.includes(s),s);
state.spent['Wizard:recovery']=1;
api.B.rest(hero,state,api.hp(hero),false);api.ui.dashboard(hero);
for(const s of ['Z6 · 1/3','Z8 · 1/2','1. derece · 3/4','Antlaşma (1. derece) · 2/2','Büyü geri kazanımı 0/1'])assert(markup.includes(s),s);
api.B.rest(hero,state,api.hp(hero),true);api.ui.dashboard(hero);
for(const s of ['Z6 · 3/3','Z8 · 2/2','1. derece · 4/4','Antlaşma (1. derece) · 2/2'])assert(markup.includes(s),s);
for(const [k,l,indices] of [['Monk',14,[0,1,2,3,4,5]],['Rogue',15,[3,4,5]],['Rogue',14,[3,4]]]){
 const c=make(k,l);api.ui.dashboard(c);
 const saves=markup.split('Kurtulma atışları</h3><p>')[1].split('</p>')[0];
 api.abilities.forEach((a,i)=>assert(saves.includes(a+(indices.includes(i)?' +7':' +1')),saves));
}
console.log('Dashboard health, dice, slots, rest and saving throws passed');
