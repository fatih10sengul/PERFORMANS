// ---- Yönlendirme ve arayüz
var _renderR=render;
render=function(){
  if(ROLE==='athlete'){document.getElementById('app').innerHTML=vMe();return;}
  _renderR();
};
function chrome(){
  var nv=document.querySelector('nav');if(nv)nv.style.display=ROLE==='athlete'?'none':'flex';
  try{document.body.classList.toggle('side',ROLE!=='athlete');}catch(e){}
  var bar=document.getElementById('topbar');
  if(!bar){bar=document.createElement('div');bar.id='topbar';document.body.appendChild(bar);}
  bar.innerHTML='<span id="sync-st" class="ok">Kaydedildi</span>'+(isStandalone()?'':'<button onclick="installApp()">Yükle</button>')+'<button onclick="window.__chgPass=true;showNewPass(true)">Şifre</button><button onclick="doSignOut()">Çıkış</button>';
}
async function boot(){
  authBox('<p class="sub">Yükleniyor...</p>');
  try{
    if(!SBC){
      if(!window.supabase){showFatal('Bağlantı kütüphanesi yüklenemedi. İnternetini kontrol edip yeniden dene.');return;}
      SBC=window.supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
    }
    var hh=location.hash||'';
    if(/type=recovery/.test(hh)&&/access_token=/.test(hh)){
      var hp=new URLSearchParams(hh.replace(/^#/,''));
      var sr=await SBC.auth.setSession({access_token:hp.get('access_token'),refresh_token:hp.get('refresh_token')||''});
      try{history.replaceState(null,'',location.pathname+location.search);}catch(x){}
      if(sr.error){showLogin();setTimeout(function(){authMsg('Yenileme bağlantısının süresi dolmuş. Tekrar iste.');},50);return;}
      showNewPass();return;
    }
    if(/error_code=otp_expired|error=access_denied/.test(hh)){try{history.replaceState(null,'',location.pathname+location.search);}catch(x){}showLogin();setTimeout(function(){authMsg('Yenileme bağlantısının süresi dolmuş. "Şifremi unuttum" ile tekrar iste.');},50);return;}
    var s=await SBC.auth.getSession();
    if(!s.data||!s.data.session){showLogin();return;}
    var uid0=s.data.session.user.id;
    var pr=await SBC.from('profiles').select('role').eq('id',uid0).maybeSingle();
    if(pr.error){showFatal('Hesap bilgisi alınamadı: '+trErr(pr.error));return;}
    if(!pr.data){showFatal('Hesap profili bulunamadı. Antrenörüne haber ver.');return;}
    ROLE=pr.data.role;
    if(ROLE==='staff'){
      var sa=await SBC.from('staff_access').select('perms').eq('user_id',uid0).maybeSingle();
      if(sa.error){showFatal('Antrenör izinleri alınamadı: '+trErr(sa.error));return;}
      STP=(sa.data&&sa.data.perms)||{};STAFF=true;ROLE='coach';
      save=function(){var n=Date.now();if(n-(save.t||0)<3000)return;save.t=n;SYNC.dirty=false;toast('Antrenör hesabı salt okunur, değişiklik kaydedilmez.');loadAll().then(function(){render();}).catch(function(){});};
    }
    if(ROLE==='none'){
      var pc=null;try{pc=localStorage.getItem('pp_pending_code');}catch(x){}
      if(pc){var rr=await SBC.rpc('claim_athlete',{code:pc});try{localStorage.removeItem('pp_pending_code');}catch(x){}
        if(rr.error){showClaim(trErr(rr.error));return;}
        return boot();}
      showClaim();return;
    }
    await loadAll();
    if(ROLE==='coach'&&!STAFF){var _c1=collapseBody(),_c2=seedMatches(),_c3=seedProgram(),_c4=migHop(),_c5=seedHop(),_c6=seedJump(),_c7=seedJump2(),_c8=seedJump3(),_c9=undoMas(),_c10=migGps(),_c11=migOv(),_c12=migSets(),_c19=seedMd(),_c20=fixAtilla3(),_c22=fixRecIds(),_c23=fixKilo1(),_c24=fixBatu1(),_c25=fixAcc3(),_c26=fixTl1(),_c27=fixDenizTl1(),_c28=fixMin1(),_c29=fixKal1(),_c30=fixKal2(),_c31=fixTrim1(),_c32=fixTrim2(),_c33=fixTrim3(),_c34=fixGps1(),_c35=fixTrim4(),_c36=fixGps2(),_c37=fixGps3();if(_c37||_c36||_c35||_c34||_c33||_c32||_c31||_c30||_c29||_c28||_c27||_c26||_c25||_c24||_c23||_c22||_c20||_c19||_c12||_c1||_c2||_c3||_c4||_c5||_c6||_c7||_c8||_c9||_c10||_c11)save();}
    if(ROLE==='athlete'){ME=db.athletes[0]?db.athletes[0].id:null;selA=ME;}
    authHide();chrome();
    view=ROLE==='athlete'?'me':'home';
    render();
    setInterval(softRefresh,60000);
    document.addEventListener('visibilitychange',function(){if(!document.hidden)softRefresh();});
  }catch(e){
    showFatal('Veriler yüklenemedi: '+trErr(e)+' (Veritabanı kurulumu tamamlandı mı?)');
  }
}
(function(){
  var st=document.createElement('style');
  st.textContent='#auth{position:fixed;inset:0;z-index:50;background:var(--bg);display:none;align-items:flex-start;justify-content:center;overflow:auto;padding:max(40px,env(safe-area-inset-top)) 18px 40px}.authc{width:100%;max-width:420px}.au-msg{min-height:20px;margin-top:10px;font-size:15px}.au-msg.bad{color:var(--bad)}.au-msg.ok{color:var(--good)}#topbar{position:fixed;top:max(6px,env(safe-area-inset-top));right:10px;z-index:8;display:flex;gap:8px;align-items:center;font-size:12px}#topbar button{background:var(--surface);color:var(--muted);border:1px solid var(--line);border-radius:6px;padding:4px 10px;font-size:12px;min-height:0}#sync-st{color:var(--muted)}#sync-st.ok{color:var(--good)}#sync-st.busy{color:var(--warn)}#sync-st.bad{color:var(--bad)}#app{padding-top:34px}#inst{position:fixed;inset:0;z-index:60;background:rgba(0,0,0,.62);display:none;align-items:center;justify-content:center;padding:20px}.instc{background:var(--surface);border:1.5px solid var(--ink);border-radius:12px;padding:20px;max-width:380px;width:100%}.instc ol{padding-left:20px;margin:12px 0 16px;line-height:1.6}';
  document.head.appendChild(st);
  if('serviceWorker' in navigator&&location.protocol==='https:'){window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){});});}
})();

