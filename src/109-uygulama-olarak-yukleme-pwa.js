// ---- Uygulama olarak yükleme (PWA)
var DEFERRED=null;
function isStandalone(){return (window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||window.navigator.standalone===true;}
function isIOS(){return /iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);}
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();DEFERRED=e;});
window.addEventListener('appinstalled',function(){DEFERRED=null;toast('Uygulama yüklendi');});
async function installApp(){
  if(DEFERRED){DEFERRED.prompt();try{await DEFERRED.userChoice;}catch(e){}DEFERRED=null;return;}
  var el=document.getElementById('inst');
  if(!el){el=document.createElement('div');el.id='inst';document.body.appendChild(el);}
  var steps=isIOS()
    ?'<li>Bu sayfayı Safari\'de aç (başka tarayıcıda olmaz).</li><li>Altta Paylaş simgesine (kare ve yukarı ok) dokun.</li><li>"Ana Ekrana Ekle"yi seç, sonra Ekle de.</li>'
    :'<li>Tarayıcı menüsünü aç (sağ üstte üç nokta).</li><li>"Uygulamayı yükle" ya da "Ana ekrana ekle"yi seç.</li><li>Yükle de.</li>';
  el.innerHTML='<div class="instc"><b>Uygulama olarak kur</b><ol>'+steps+'</ol><p class="dim" style="margin:0 0 14px">Kurduktan sonra ana ekrandaki simgeden açılır, tarayıcı çubuğu görünmez.</p><button class="btn" onclick="document.getElementById(\'inst\').style.display=\'none\'">Tamam</button></div>';
  el.style.display='flex';
}

// Saha sayfası teması: her çizimde en dış katmanda aç/kapat
var _rdSl=render;
(function(){var st=document.createElement('style');st.textContent="\n/* Ana sayfa: sol şerit, giriş animasyonu, gölgeler */\n#app.homev.me::before{content:'';position:fixed;left:0;top:52px;bottom:0;width:5px;z-index:1;pointer-events:none;background:linear-gradient(180deg,transparent 0,var(--hc) 22%,var(--hc) 78%,transparent 100%);box-shadow:0 0 18px var(--hcg)}\n#app.homev.me::after{content:'';position:fixed;left:0;top:52px;bottom:0;width:5px;z-index:2;pointer-events:none;background:linear-gradient(180deg,transparent 0,rgba(255,255,255,.75) 50%,transparent 100%);background-size:100% 26%;background-repeat:no-repeat;animation:hsheen 4.2s ease-in-out infinite}\n@keyframes hsheen{0%{background-position:0 -30%}100%{background-position:0 130%}}\n#app.homev .hcard,#app.homev .ptile,#app.homev .chip{box-shadow:0 6px 16px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.07)}\n#app.homev .hcard{background:linear-gradient(180deg,rgba(255,255,255,.045),rgba(255,255,255,0) 60%),var(--surface);border-left:3px solid var(--hc)}\n#app.homev .hero h1{text-shadow:0 2px 14px rgba(0,0,0,.55)}\n#app.homev .hero::after{content:'';display:block;height:2px;margin-top:10px;background:linear-gradient(90deg,var(--hc),transparent);transform-origin:left}\n@keyframes hrise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}\n@keyframes hline{from{transform:scaleX(0)}to{transform:scaleX(1)}}\n@keyframes hslide{from{opacity:0;transform:translateX(-18px)}to{opacity:1;transform:none}}\n#app.hanim .hero h1{animation:hslide .5s cubic-bezier(.2,.8,.2,1) both}\n#app.hanim .hero::after{animation:hline .7s .15s cubic-bezier(.2,.8,.2,1) both}\n#app.hanim .hero .sub{animation:hslide .5s .08s cubic-bezier(.2,.8,.2,1) both}\n#app.hanim .hcard,#app.hanim .ptile,#app.hanim .chip,#app.hanim .row,#app.hanim .grp{animation:hrise .5s cubic-bezier(.2,.8,.2,1) both}\n#app.hanim .hgrid>.hcard:nth-child(1){animation-delay:.18s}#app.hanim .hgrid>.hcard:nth-child(2){animation-delay:.26s}#app.hanim .hgrid>.hcard:nth-child(3){animation-delay:.34s}#app.hanim .hgrid>.hcard:nth-child(4){animation-delay:.42s}#app.hanim .hgrid>.hcard:nth-child(5){animation-delay:.5s}#app.hanim .hgrid>.hcard:nth-child(n+6){animation-delay:.58s}\n@media(prefers-reduced-motion:reduce){#app.homev.me::after{animation:none;display:none}#app.hanim *{animation:none!important}}\n";document.head.appendChild(st);})();
/* Ana sayfa vurgu rengi: her açılışta farklı (bir öncekiyle aynı gelmez) */
var HCOL=[['#E0313F','rgba(224,49,63,.55)'],['#F5C518','rgba(245,197,24,.5)'],['#22C55E','rgba(34,197,94,.5)'],['#3B82F6','rgba(59,130,246,.55)'],['#F97316','rgba(249,115,22,.55)'],['#A855F7','rgba(168,85,247,.55)']],HCI=0;
(function(){var l=-1;try{l=parseInt(localStorage.getItem('hcol'),10);}catch(e){}if(isNaN(l))l=-1;var i;do{i=Math.floor(Math.random()*HCOL.length);}while(i===l);HCI=i;try{localStorage.setItem('hcol',String(i));}catch(e){}})();
var _wasHome=false;
render=function(){try{var ap=document.getElementById('app'),ih=ROLE==='athlete'?meSec==='home':view==='home';ap.classList.toggle('homev',!!ih);ap.style.setProperty('--hc',HCOL[HCI][0]);ap.style.setProperty('--hcg',HCOL[HCI][1]);ap.classList.toggle('hanim',!!ih&&!_wasHome);_wasHome=!!ih;}catch(e){}
try{document.getElementById('app').classList.toggle('me',ROLE==='athlete');}catch(e){}try{var WV2=['gps','rep','rpt','team','load','matches','flow','athletes','goals','targets','hiit','prev','gpsup'];document.getElementById('app').classList.toggle('wide',WV2.indexOf(view)>-1);}catch(e){}try{var on=ROLE==='coach'&&!STAFF&&view==='saha';document.documentElement.classList.toggle('sl-on',on);document.getElementById('app').classList.toggle('sl',on);}catch(e){}return _rdSl.apply(this,arguments);};

boot();

