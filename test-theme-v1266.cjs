'use strict';
// Landing and library navigation smoke test.
// This exercises actual page script/handlers, not browser layout or 3D physics.
const fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script(?: src="([^"]+)")?>([\s\S]*?)<\/script>/g)].map(m=>m[1]?fs.readFileSync(path.join(__dirname,m[1].split('?')[0]),'utf8'):m[2].replace(/installMulticlassUI\(\);\s*if\(location.hash[\s\S]*$/,''));
let markup='',elements=[];
function element(attrs=''){const el={dataset:{},style:{},value:'',checked:/\bchecked\b/.test(attrs),disabled:/\bdisabled\b/.test(attrs),addEventListener(name,fn){this['on'+name]=fn},classList:{add(){},remove(){},toggle(){}}};for(const m of attrs.matchAll(/([\w-]+)="([^"]*)"/g)){const [,k,v]=m;if(k.startsWith('data-'))el.dataset[k.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]=v;else el[k]=v}return el}
const app={get innerHTML(){return markup},set innerHTML(v){markup=v;elements=[...v.matchAll(/<(?:button|input|select|textarea|div|section|p)\b([^>]*)>/g)].map(m=>element(m[1]))},querySelectorAll(sel){const m=sel.match(/\[data-([\w-]+)\]/);if(!m)return [];const key=m[1].replace(/-([a-z])/g,(_,c)=>c.toUpperCase());return elements.filter(e=>Object.hasOwn(e.dataset,key))}};
const staticEls={};const document={querySelector(s){return s==='#app'?app:staticEls[s]??=element()},querySelectorAll(){return []},getElementById(id){return elements.find(e=>e.id===id)||null},addEventListener(){}};
const localStorage={getItem(){return null},setItem(){}};const confirm=()=>true;

const assert=require('node:assert/strict');
const api=new Function('document','localStorage','window',scripts.join('\n')+'\ninstallMulticlassUI();return {home,library,db,saves,setup};')(document,localStorage,{addEventListener(){},scrollTo(){}});
api.home();
for(const id of ['new','continue','make','campaign-table','campaign','example','spell-example','magic-sheet-example','equipment-example','progression-example','subclass-catalog','all-path-demo','class-action-example','roll-sheet-example']){
 assert.equal(elements.filter(el=>el.id===id).length,1,id);
 assert.equal(typeof document.getElementById(id).onclick,'function',id);
}
assert(markup.includes('href="zar-3d.html"'));
document.getElementById('new').onclick();
assert(document.getElementById('newchar'));
api.library();
assert(document.getElementById('add')&&markup.includes('Henüz karakterin yok'));
api.db.characters.push({name:'<Eliar>',class:'Fighter',species:'İnsan',id:'a',background:'Asker',level:7,progression:{subclass:'Champion'},scores:[16,14,14,10,12,10],sheetPortrait:'javascript:bad'});
api.library(true);
assert(!markup.includes('javascript:bad')&&!markup.includes('<Eliar>')&&markup.includes('&lt;Eliar&gt;'));
for(const k of ['character','lab','inventory','progression','subclass','class-action','roll-sheet']){
 const buttons=app.querySelectorAll('[data-'+k+']');
 assert.equal(buttons.length,1,k);assert.equal(typeof buttons[0].onclick,'function');
}
api.db.characters[0].sheetPortrait='data:image/png;base64,AAAA';api.library();
assert(markup.includes('<img alt="" src="data:image/png;base64,AAAA">'));
console.log('Home, archive, portrait and 21 navigation controls passed');
