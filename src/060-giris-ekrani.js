// ---- Giriş ekranı
function authBox(inner){
  var el=document.getElementById('auth');
  if(!el){el=document.createElement('div');el.id='auth';document.body.appendChild(el);}
  el.style.display='flex';
  el.innerHTML='<div class="authc"><h1>FETHİYESPOR U19</h1>'+inner+(isStandalone()?'':'<p class="dim" style="margin:22px 0 0"><button class="back" style="margin:0;padding:0" onclick="installApp()">Telefona uygulama olarak kur</button></p>')+'</div>';
}
function authHide(){var el=document.getElementById('auth');if(el)el.style.display='none';}
var authMode='in';
function authMsg(t,ok){var e=document.getElementById('au-msg');if(e){e.textContent=t;e.className='au-msg '+(ok?'ok':'bad');}}
function showLogin(){
  var st=authMode==='st',up=authMode==='up'||st;
  authBox('<p class="sub">'+(st?'Antrenör hesabı oluştur. Hesabın, ana antrenör onayladıktan sonra açılır.':up?'Antrenörünün verdiği davet koduyla hesabını oluştur.':'Hesabınla giriş yap.')+'</p>'+
    '<div class="form"><label for="au-e">E-posta</label><input id="au-e" type="email" autocomplete="email" inputmode="email" autocapitalize="off">'+
    '<label for="au-p">Şifre'+(up?' (en az 8 karakter)':'')+'</label><input id="au-p" type="password" autocomplete="'+(up?'new-password':'current-password')+'">'+
    (up&&!st?'<label for="au-c">Davet kodu</label><input id="au-c" autocapitalize="off" autocomplete="off" placeholder="12 haneli kod">':'')+
    '<div id="au-msg" class="au-msg" role="alert"></div>'+
    '<div class="row" style="margin-top:14px"><button class="btn" id="au-go" onclick="'+(up?'doSignUp()':'doSignIn()')+'">'+(up?'Hesap oluştur':'Giriş yap')+'</button></div>'+
    '<p class="dim" style="margin:16px 0 0"><button class="back" style="margin:0;padding:0" onclick="authMode=\''+(up?'in':'up')+'\';showLogin()">'+(up?'Zaten hesabım var, giriş yap':'Sporcuyum, davet koduyla kayıt ol')+'</button></p>'+(authMode==='in'?'<p class="dim" style="margin:10px 0 0"><button class="back" style="margin:0;padding:0" onclick="showForgot()">Şifremi unuttum</button></p>':'')+(up?'':'<p class="dim" style="margin:10px 0 0"><button class="back" style="margin:0;padding:0" onclick="authMode=\'st\';showLogin()">Antrenörüm, hesap oluştur</button></p>')+(st?'<p class="dim" style="margin:10px 0 0"><button class="back" style="margin:0;padding:0" onclick="authMode=\'up\';showLogin()">Sporcuyum, davet koduyla kayıt ol</button></p>':'')+'</div>');
}
function showForgot(){
  authBox('<p class="sub">E-postanı yaz, sana şifre yenileme bağlantısı gönderelim.</p><div class="form"><label for="au-e">E-posta</label><input id="au-e" type="email" autocomplete="email" inputmode="email" autocapitalize="off"><div id="au-msg" class="au-msg" role="alert"></div><div class="row" style="margin-top:14px"><button class="btn" id="au-go" onclick="doForgot()">Bağlantı gönder</button></div><p class="dim" style="margin:16px 0 0"><button class="back" style="margin:0;padding:0" onclick="authMode=\'in\';showLogin()">Girişe dön</button></p></div>');
}
async function doForgot(){
  var e=document.getElementById('au-e').value.trim();
  if(!e){authMsg('E-posta gerekli.');return;}
  busyBtn(true);authMsg('');
  var r=await SBC.auth.resetPasswordForEmail(e,{redirectTo:location.origin+location.pathname});
  busyBtn(false);
  if(r.error){authMsg(trErr(r.error));return;}
  authMsg('Bağlantı gönderildi. E-postanı kontrol et (gelmezse gereksiz/spam klasörüne de bak), bağlantıya tıklayıp yeni şifreni belirle.',true);
}
function showNewPass(cancel){
  authBox('<p class="sub">Yeni şifreni belirle.</p><div class="form"><label for="au-p">Yeni şifre (en az 8 karakter)</label><input id="au-p" type="password" autocomplete="new-password"><label for="au-p2">Yeni şifre (tekrar)</label><input id="au-p2" type="password" autocomplete="new-password"><div id="au-msg" class="au-msg" role="alert"></div><div class="row" style="margin-top:14px"><button class="btn" id="au-go" onclick="doNewPass()">Şifreyi kaydet</button>'+(cancel?'<button class="btn ghost" onclick="window.__chgPass=false;authHide()">Vazgeç</button>':'')+'</div></div>');
}
async function doNewPass(){
  var p=document.getElementById('au-p').value,p2=document.getElementById('au-p2').value;
  if(p.length<8){authMsg('Şifre en az 8 karakter olmalı.');return;}
  if(p!==p2){authMsg('İki şifre aynı değil.');return;}
  busyBtn(true);authMsg('');
  var r=await SBC.auth.updateUser({password:p});
  busyBtn(false);
  if(r.error){authMsg(trErr(r.error));return;}
  if(window.__chgPass){window.__chgPass=false;authHide();toast('Şifren değiştirildi.');return;}
  boot();
}
function showClaim(msg){
  authBox('<p class="sub">Hesabın hazır. Sporcuysan antrenörünün verdiği davet kodunu gir. Antrenör olarak kaydolduysan, ana antrenör hesabını onaylayana kadar bekle, sonra uygulamayı yeniden aç.</p><div class="form"><label for="au-c">Davet kodu</label><input id="au-c" autocapitalize="off" autocomplete="off" placeholder="12 haneli kod"><div id="au-msg" class="au-msg bad" role="alert">'+esc(msg||'')+'</div><div class="row" style="margin-top:14px"><button class="btn" onclick="doClaim()">Devam et</button><button class="btn ghost" onclick="doSignOut()">Çıkış</button></div></div>');
}
function showFatal(msg){
  authBox('<div class="form"><p class="au-msg bad" style="display:block">'+esc(msg)+'</p><div class="row" style="margin-top:14px"><button class="btn" onclick="location.reload()">Yeniden dene</button><button class="btn ghost" onclick="doSignOut()">Çıkış</button></div></div>');
}
function busyBtn(on){var b=document.getElementById('au-go');if(b){b.disabled=on;}}
async function doSignIn(){
  var e=document.getElementById('au-e').value.trim(),p=document.getElementById('au-p').value;
  if(!e||!p){authMsg('E-posta ve şifre gerekli.');return;}
  busyBtn(true);authMsg('');
  var r=await SBC.auth.signInWithPassword({email:e,password:p});
  busyBtn(false);
  if(r.error){authMsg(trErr(r.error));return;}
  boot();
}
async function doSignUp(){
  var stm=authMode==='st',e=document.getElementById('au-e').value.trim(),p=document.getElementById('au-p').value,c=stm?'':document.getElementById('au-c').value.trim();
  if(!e||!p||(!stm&&!c)){authMsg(stm?'E-posta ve şifre gerekli.':'E-posta, şifre ve davet kodu gerekli.');return;}
  if(p.length<8){authMsg('Şifre en az 8 karakter olmalı.');return;}
  busyBtn(true);authMsg('');
  var r=await SBC.auth.signUp({email:e,password:p});
  busyBtn(false);
  if(r.error){authMsg(trErr(r.error));return;}
  try{if(stm)localStorage.removeItem('pp_pending_code');else localStorage.setItem('pp_pending_code',c);}catch(x){}
  if(!r.data||!r.data.session){authMsg('Kayıt alındı. E-postana gelen onay bağlantısına tıkla, sonra giriş yap.',true);return;}
  boot();
}
async function doClaim(){
  var c=(document.getElementById('au-c').value||'').trim();
  if(!c){authMsg('Kodu yaz.');return;}
  var r=await SBC.rpc('claim_athlete',{code:c});
  if(r.error){authMsg(trErr(r.error));return;}
  try{localStorage.removeItem('pp_pending_code');}catch(x){}
  boot();
}
async function doSignOut(){try{await SBC.auth.signOut();}catch(e){}location.reload();}

