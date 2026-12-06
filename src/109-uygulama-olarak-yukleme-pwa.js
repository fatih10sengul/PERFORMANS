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
render=function(){try{document.getElementById('app').classList.toggle('me',ROLE==='athlete');}catch(e){}try{var WV2=['gps','rep','rpt','team','load','matches','flow','athletes','goals','targets','hiit','prev','gpsup'];document.getElementById('app').classList.toggle('wide',WV2.indexOf(view)>-1);}catch(e){}try{var on=ROLE==='coach'&&!STAFF&&view==='saha';document.documentElement.classList.toggle('sl-on',on);document.getElementById('app').classList.toggle('sl',on);}catch(e){}return _rdSl.apply(this,arguments);};

boot();

