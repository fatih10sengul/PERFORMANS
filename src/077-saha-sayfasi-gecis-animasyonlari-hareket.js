// ---- Saha sayfası geçiş animasyonları (hareket azaltma ayarında kapalı)
var SAN={},SAP=null,SAPT=0,SATD=0,SAMB='',SAOWN=false,SACAT={},sahaWas=false,sahaBusy=false,SART=0;
function sahaMo(){try{return !(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);}catch(e){return true;}}
var SAE='cubic-bezier(.22,.8,.25,1)';
function sahaEase(p){return 1-Math.pow(1-p,3);}
function sahaFmtN(v,dec){return dec?sahaD(Math.round(v*2)/2):Math.round(v).toLocaleString('tr');}
// Sayılar: önceki değerden yeniye sayarak
function sahaCount(root){
  (root||document).querySelectorAll('[data-cnt]').forEach(function(el){
    var to=+el.getAttribute('data-cnt'),k=el.getAttribute('data-k'),dec=el.hasAttribute('data-dec'),fr=SAN[k],fin=el.textContent;SAN[k]=to;
    if(!sahaMo()||!isFinite(to))return;
    if(fr==null)fr=dec?to*0.6:0;
    if(Math.abs(fr-to)<0.01)return;
    var t0=performance.now(),D=700;el.textContent=sahaFmtN(fr,dec);
    (function st(t){if(!el.isConnected)return;var p=Math.min(1,(t-t0)/D);if(p<1){el.textContent=sahaFmtN(fr+(to-fr)*sahaEase(p),dec);requestAnimationFrame(st);}else el.textContent=fin;})(t0);
    if(SAN['_'+k]){try{el.animate([{transform:'scale(1)'},{transform:'scale(1.12)',offset:.35},{transform:'scale(1)'}],{duration:520,easing:SAE});}catch(e){}}
    SAN['_'+k]=1;
  });
}
// Saha çizimi: ölçü değişince yumuşakça büyür/küçülür, oyuncular belirir
function sahaPitchTween(){
  var el=document.getElementById('sl-pt');if(!el)return;
  var L=+el.getAttribute('data-l'),W=+el.getAttribute('data-w'),c=sahaC,n=[c.a,c.b,c.j,c.gk].join('/'),pv=SAP,tok=++SAPT;SAP={L:L,W:W,n:n};
  if(!sahaMo())return;
  var pop=function(){el.querySelectorAll('.sl-dot').forEach(function(d,i){try{d.animate([{opacity:0,transform:'scale(.2)'},{opacity:1,transform:'scale(1)'}],{duration:420,delay:Math.min(i*28,400),easing:'cubic-bezier(.3,1.5,.5,1)',fill:'backwards'});}catch(e){}});};
  if(!pv){var s=el.firstChild;if(s&&s.animate)s.animate([{opacity:0,transform:'scale(.92)'},{opacity:1,transform:'none'}],{duration:520,easing:SAE});pop();return;}
  if(pv.L===L&&pv.W===W){if(pv.n!==n)pop();return;}
  var t0=performance.now(),D=520;
  (function st(t){if(tok!==SAPT||!el.isConnected)return;var p=Math.min(1,(t-t0)/D),e=sahaEase(p);
    if(p<1){el.innerHTML=sahaPitch(sahaR5(pv.L+(L-pv.L)*e),sahaR5(pv.W+(W-pv.W)*e));requestAnimationFrame(st);}
    else{el.innerHTML=sahaPitch(L,W);if(pv.n!==n)pop();}})(t0);
}
// Seçili düğmenin arkasında kayan vurgu
function sahaGlSnap(){var m={};document.querySelectorAll('.sl-seg,.sl-tabs').forEach(function(g){var b=g.querySelector('[aria-pressed="true"]');if(b)m[g.getAttribute('aria-label')]={x:b.offsetLeft,y:b.offsetTop,w:b.offsetWidth,h:b.offsetHeight};});return m;}
function sahaGl(prev){
  document.querySelectorAll('.sl-seg,.sl-tabs').forEach(function(g){
    var gl=null;for(var i=0;i<g.children.length;i++)if(g.children[i].className==='sl-gl')gl=g.children[i];
    if(!gl){gl=document.createElement('i');gl.className='sl-gl';gl.setAttribute('aria-hidden','true');g.appendChild(gl);}
    var b=g.querySelector('[aria-pressed="true"]');if(!b){gl.style.opacity='0';return;}
    var r={x:b.offsetLeft,y:b.offsetTop,w:b.offsetWidth,h:b.offsetHeight},p=prev&&prev[g.getAttribute('aria-label')];
    gl.style.cssText='opacity:1;left:'+r.x+'px;top:'+r.y+'px;width:'+r.w+'px;height:'+r.h+'px';
    if(sahaMo()){try{
      if(p&&(p.x!==r.x||p.y!==r.y||p.w!==r.w))gl.animate([{left:p.x+'px',top:p.y+'px',width:p.w+'px',height:p.h+'px'},{left:r.x+'px',top:r.y+'px',width:r.w+'px',height:r.h+'px'}],{duration:420,easing:SAE});
      else if(!p)gl.animate([{opacity:0,transform:'scale(.9)'},{opacity:1,transform:'none'}],{duration:360,easing:SAE});
    }catch(e){}}
  });
}
function sahaIn(el,dx,dy,st){
  if(!el||!sahaMo())return;
  [].slice.call(el.children).forEach(function(k,i){try{k.animate([{opacity:0,transform:'translate('+(dx||0)+'px,'+(dy||0)+'px)'},{opacity:1,transform:'none'}],{duration:460,delay:i*(st||60),easing:SAE,fill:'backwards'});}catch(e){}});
}
// Değerlendirme kartı: tür değişince çipler ve kart vurgulanır
function sahaCatFx(){
  document.querySelectorAll('[data-cat]').forEach(function(h){
    var k=h.getAttribute('data-ck'),v=h.getAttribute('data-cat'),pv=SACAT[k];SACAT[k]=v;
    if(pv==null||pv===v||!sahaMo())return;
    try{h.animate([{boxShadow:'0 0 0 0 rgba(164,180,106,.55)'},{boxShadow:'0 0 0 10px rgba(164,180,106,0)'}],{duration:700,easing:'ease-out'});
      h.querySelectorAll('.chip,.sl-note').forEach(function(c,i){c.animate([{opacity:0,transform:'translateY(6px) scale(.9)'},{opacity:1,transform:'none'}],{duration:420,delay:i*70,easing:SAE,fill:'backwards'});});}catch(e){}
  });
}
// Bölüm sonuçları güncellenince (yazarken) tek seferde, kısa gecikmeyle
function sahaFxOut(){sahaCount(document.getElementById('app'));sahaPitchTween();sahaCatFx();}
function sahaFx(prev){
  var app=document.getElementById('app');
  sahaGl(prev);sahaFxOut();
  if(SATD){sahaIn(document.getElementById('sl-body'),SATD*30,0,55);SATD=0;}
  var mb=document.getElementById('sl-mb'),mk=sahaC.mode+'/'+sahaC.f;
  if(mb&&SAMB&&SAMB!==mk)sahaIn(mb,0,-8,45);SAMB=mk;
  var ow=document.getElementById('sl-own');if(ow&&!SAOWN)sahaIn(ow,0,-8,40);SAOWN=!!sahaC.own;
}
function sahaTab(k){
  if(k===sahaC.tab||sahaBusy)return;
  var dir=k==='tgt'?1:-1,b=document.getElementById('sl-body');
  var done=function(){sahaBusy=false;sahaC.tab=k;sahaSave();SATD=dir;render();};
  if(b&&sahaMo()&&b.animate){sahaBusy=true;var a=b.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateX('+(-dir*26)+'px)'}],{duration:170,easing:'ease-in',fill:'forwards'});a.onfinish=done;a.oncancel=done;}
  else done();
}
function sahaRefT(d){if(d.open)sahaIn(d,0,8,40);}
window.addEventListener('resize',function(){if(document.documentElement.classList.contains('sl-on'))sahaGl(null);});
var _rdSa=render;
render=function(){
  var on=ROLE==='coach'&&!STAFF&&view==='saha';
  if(!on&&sahaDw)sahaDrawClose(true);
  if(on){var pv=sahaWas?sahaGlSnap():null;if(!sahaWas){SAN={};SAP=null;SACAT={};SAMB='';SAOWN=!!sahaC.own;}sahaWas=true;
    document.getElementById('app').innerHTML=vSaha();if(typeof setNav==='function')setNav();sahaFx(pv);return;}
  sahaWas=false;
  _rdSa();
};

