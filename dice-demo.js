import './lib/zar3d.js?v=1277';
const $=id=>document.getElementById(id), engine=window.Zar3D;
engine.init($('tray'));
$('status').textContent=engine.ok?'Fizik motoru hazır · '+engine.renderer:'Fizik motoru başlatılamadı: '+engine.error;
const recent=[];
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
  $('result').textContent='Zarlar yuvarlanıyor…';
  $('status').textContent='Fizik hesaplanıyor';
  try{
    engine.setTheme($('skin').value);
    const specs=Array.from({length:n},()=>f===100?[{f:'t'},{f:'u'}]:[{f}]).flat();
    const values=await engine.roll(specs);
    const r=f===100?Array.from({length:n},(_,i)=>values[2*i]+values[2*i+1]||100):values;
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
    $('result').textContent=kept.join(' + ')+'  →  '+total+excluded;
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
