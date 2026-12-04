// ---- Yumuşak sayfa geçişleri
(function(){
  var st=document.createElement('style');
  st.textContent='#mndr{transition:transform .72s cubic-bezier(.2,.7,.2,1)!important}#mnov.on{animation:ppfade .65s ease both}@keyframes ppfade{from{opacity:0}to{opacity:1}}'
   +'.btn,.hcard,.rank,.chip{transition:transform .12s ease,background-color .18s ease,border-color .18s ease,opacity .18s ease}.btn:active,.hcard:active{transform:scale(.97)}'
   +'@media(prefers-reduced-motion:reduce){#mndr{transition:none!important}#mnov.on{animation:none}.btn,.hcard,.rank,.chip{transition:none}.btn:active,.hcard:active{transform:none}}';
  document.head.appendChild(st);
})();
var _rdAn=render,_anKey='';
function anKey(){try{return ROLE==='athlete'?('a:'+meSec):('c:'+view+':'+(selA||'')+':'+loadMode+':'+gpsMode);}catch(e){return '';}}
render=function(){
  var k=anKey(),chg=k!==_anKey&&_anKey!=='';_anKey=k;
  var back=typeof NAVIN!=='undefined'&&NAVIN>0;
  _rdAn.apply(this,arguments);
  if(!chg)return;
  try{
    if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    var app=document.getElementById('app');if(!app||!app.children||!app.children[0]||!app.children[0].animate)return;
    var kids=app.children,n=Math.min(kids.length,14),dx=back?-18:18;
    for(var i=0;i<n;i++){
      kids[i].animate([{opacity:0,transform:'translate('+dx+'px,6px)'},{opacity:1,transform:'none'}],{duration:1000,delay:Math.min(i*85,680),easing:'cubic-bezier(.2,.7,.2,1)',fill:'backwards'});
    }
  }catch(e){}
};
