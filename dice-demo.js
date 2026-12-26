import './lib/zar3d.js?v=1277';
const $=id=>document.getElementById(id), engine=window.Zar3D;
engine.init($('tray'));
$('status').textContent=engine.ok?'Fizik motoru hazır · '+engine.renderer:'Fizik motoru başlatılamadı: '+engine.error;
const recent=[];
const pairs=$('pairs');
function readRoll(f,n,faces){
  const percentile=f===100;
  if(!Array.isArray(faces)||faces.length!==n*(percentile?2:1))throw Error('Eksik veya fazla zar');
  const results=[],details=[];
  for(let i=0;i<n;i++){
    if(percentile){
      const tens=faces[2*i], units=faces[2*i+1];
      if(!Number.isInteger(tens)||tens<0||tens>90||tens%10||
         !Number.isInteger(units)||units<0||units>9)throw Error('Geçersiz Z100 yüzü');
      const value=tens===0&&units===0?100:tens+units;
      results.push(value);
      details.push(String(tens).padStart(2,'0')+' + '+units+' → '+value);
    }else{
      const v=faces[i];
      if(!Number.isInteger(v)||v<1||v>f)throw Error('Geçersiz zar yüzü');
      results.push(v);
    }
  }
  return {results,details};
}
let busy=false, previous;
function controls(){
  $('throw').disabled=busy||!engine.ok;
  $('cancel').hidden=!busy;
  $('skin').disabled=$('drop').disabled=busy;
  $('die').disabled=$('count').disabled=busy||$('drop').checked;
}
$('drop').onchange=()=>{
  if($('drop').checked){
    previous=[$('die').value,$('count').value];
    $('die').value='6';
    $('count').value='4';
  }else if(previous){
    [$('die').value,$('count').value]=previous;
    previous=null;
  }
  controls();
};
if($('drop').checked)$('drop').onchange();
else controls();
$('cancel').onclick=()=>engine.cancel();
document.addEventListener('keydown',event=>{
  if(busy&&event.key==='Escape')engine.cancel();
});
$('throw').onclick=async()=>{
  if(busy||!engine.ok)return;
  busy=true;
  controls();
  const f=+$('die').value,n=+$('count').value,drop=$('drop').checked;
  if(pairs)pairs.textContent='';
  $('result').textContent='Zarlar yuvarlanıyor…';
  $('status').textContent='Fizik hesaplanıyor';
  try{
    engine.setTheme($('skin').value);
    const specs=Array.from({length:n},()=>f===100?[{f:'t'},{f:'u'}]:[{f}]).flat();
    const values=await engine.roll(specs);
    const {results:r,details}=readRoll(f,n,values);
    const kept=r.slice();
    let excluded='';
    if(drop){
      const i=r.indexOf(Math.min(...r));
      kept.splice(i,1);
      engine.mark(i,'drop');
      excluded=' · Çıkarılan: '+r[i];
    }
    if(f===20&&n===1){
      if(r[0]===20)engine.mark(0,'crit');
      if(r[0]===1)engine.mark(0,'fail');
    }
    const total=kept.reduce((a,b)=>a+b,0);
    if(pairs)pairs.textContent=details.join('  ·  ');
    $('result').textContent=f===100&&n===1?'Z100 → '+total:kept.join(' + ')+'  →  '+total+excluded;
    recent.unshift(`${n}Z${f}: ${r.join(', ')} → ${total}${excluded}`);
    if(recent.length>8)recent.pop();
    $('log').textContent=recent.join('\n');
    $('status').textContent='Zarlar durdu.';
  }catch(e){
    if(e.name==='AbortError'){
      $('result').textContent='—';
      $('status').textContent='Atış iptal edildi.';
    }else{
      $('result').textContent='Geçerli yüz okunamadı.';
      $('status').textContent='Atış tamamlanamadı. Yeniden dene.';
      console.warn(e);
    }
  }finally{
    busy=false;
    controls();
  }
};
