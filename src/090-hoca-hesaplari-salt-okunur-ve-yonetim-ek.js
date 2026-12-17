// ---- Hoca hesapları (salt okunur) ve yönetim ekranı
var STCAT=[['tests','Testler'],['gps','GPS'],['load','Yük ve risk (ACWR)'],['survey','Anket ve wellness'],['inj','Sakatlık'],['matches','Maç verileri'],['prog','Antrenman programı'],['plan','Antrenman planı']];
var STL=null,STLOAD=false,STERR=null;
(function(){
  var st=document.createElement('style');
  var hide=['delRec(','delInj(','delEx(','delDrill(','delAth(','addInj(','addEx(','addAthlete(','saveEntry(','saveSsg(','doImport(','markSeen(','markAll(','act(','editAth(','xlToggle(','inviteCsv(','resetInvite(','copyInvite(','setPerm(','setHide(','setAst(','setMx(','hiitSave(','backupJson(','setPhoto(','savePhoto(','txToggle(','setMin(','setMinTh(','setNorm(','setAdj(','setWkType(','tgSet(','setStage(','posToggle(',"'prev'","'entry'"];
  st.textContent=hide.map(function(h){return 'body.ro [onclick*="'+h+'"],body.ro [onchange*="'+h+'"],body.ro [oninput*="'+h+'"]';}).join(',')+'{display:none!important}';
  document.head.appendChild(st);
})();
var _ibSt=inviteBlock;
inviteBlock=function(a){return STAFF?'':_ibSt(a);};
var _chSt=chrome;
chrome=function(){
  _chSt();
  try{document.body.classList.toggle('ro',STAFF);}catch(e){}
  var h={load:'load',gps:'gps',prog:'prog',inbox:'survey',team:'tests',matches:'matches'};
  Object.keys(h).forEach(function(k){var b=document.getElementById('n-'+k);if(b)b.style.display=(STAFF&&!STP[h[k]])?'none':'';});
  var bs=document.getElementById('n-staff');if(bs)bs.style.display=STAFF?'none':'';
};
var VPERM={load:'load',gps:'gps',prog:'prog',inbox:'survey',team:'tests',matches:'matches',hiit:'prog',saha:'x',pool:'prog',rep:'load',flow:'load',rpt:'load',tgt:'load',msg:'x',invites:'x',entry:'x',prev:'x',staff:'x',plan:'plan',mcmp:'matches'};
function stRpc(id,perms,on){return SBC.rpc('set_staff',{target:id,p:perms,enable:on});}
async function loadStaff(){
  STLOAD=true;
  try{
    var a=await SBC.from('profiles').select('id,email,role').in('role',['none','staff']);
    var b=await SBC.from('staff_access').select('user_id,perms');
    if(a.error)throw a.error;if(b.error)throw b.error;
    var pm={};(b.data||[]).forEach(function(x){pm[x.user_id]=x.perms||{};});
    STL={p:(a.data||[]).slice().sort(function(x,y){return String(x.email).localeCompare(String(y.email));}),a:pm};STERR=null;
  }catch(e){STERR=trErr(e)+' (SQL çalıştırıldı mı?)';STL={p:[],a:{}};}
  finally{STLOAD=false;if(view==='staff')render();}
}
async function stApprove(id){var r=await stRpc(id,{},true);if(r.error){toast(trErr(r.error));return;}toast('Antrenör olarak onaylandı. İzinleri seç.');loadStaff();}
async function stReject(id){if(!confirm('Bu hesap reddedilip silinsin mi? Bu işlem geri alınamaz.'))return;var r=await SBC.rpc('reject_account',{target:id});if(r.error){toast(trErr(r.error)+' (SQL çalıştırıldı mı?)');return;}toast('Hesap silindi');loadStaff();}
async function stPerm(id,k,on){
  var cur=Object.assign({},(STL&&STL.a[id])||{});cur[k]=!!on;STL.a[id]=cur;
  var r=await stRpc(id,cur,true);if(r.error){toast(trErr(r.error));loadStaff();return;}toast('Kaydedildi');
}
async function stOff(id){if(!confirm('Bu antrenörün erişimi kapatılsın mı?'))return;var r=await stRpc(id,{},false);if(r.error){toast(trErr(r.error));return;}toast('Erişim kapatıldı');loadStaff();}
function vStaff(){
  var h='<h1>Antrenörler</h1><p class="sub">Antrenörler sadece görüntüleyebilir, hiçbir şeyi değiştiremez. Hangi verileri göreceğini sen seçersin. Sporcu listesi her antrenöre otomatik açılır.</p>';
  if(!STL){return h+'<p class="dim">'+(STERR?esc(STERR):'Yükleniyor...')+'</p>';}
  if(STERR)h+='<div class="alert"><b>'+esc(STERR)+'</b></div>';
  var staff=STL.p.filter(function(x){return x.role==='staff';}),pend=STL.p.filter(function(x){return x.role==='none';});
  h+='<div class="grp"><h2>Antrenörler</h2>'+(staff.length?staff.map(function(x){
    var pm=STL.a[x.id]||{};
    return '<div class="form"><b>'+esc(x.email)+'</b>'+STCAT.map(function(c){return '<label class="chk"><input type="checkbox" '+(pm[c[0]]?'checked':'')+' onchange="stPerm(\''+x.id+'\',\''+c[0]+'\',this.checked)">'+c[1]+'</label>';}).join('')+'<div class="row" style="margin-top:10px"><button class="btn small ghost" onclick="stOff(\''+x.id+'\')">Erişimi kapat</button></div></div>';
  }).join(''):'<p class="dim">Henüz antrenör yok.</p>')+'</div>';
  h+='<div class="grp"><h2>Onay bekleyen hesaplar</h2><p class="dim" style="margin-top:0">Antrenörün uygulamadan e-posta ve şifreyle kayıt olması yeterli. Hesap burada görünür. Sporcu olup henüz davet kodu girmemiş hesaplar da burada listelenir, onları onaylama.</p>'+(pend.length?pend.map(function(x){return '<div class="form"><b style="word-break:break-all">'+esc(x.email)+'</b><div class="row" style="margin-top:10px;gap:8px"><button class="btn small" onclick="stApprove(\''+x.id+'\')">Antrenör olarak onayla</button><button class="btn small ghost" onclick="stReject(\''+x.id+'\')">Reddet</button></div></div>';}).join(''):'<p class="dim">Bekleyen hesap yok.</p>')+'</div>';
  return h;
}
var _rdSt=render;
render=function(){
  if(STAFF){var k=VPERM[view];if(k!==undefined&&(k==='x'||(k&&!STP[k])))view='athletes';}
  if(ROLE==='coach'&&!STAFF&&view==='staff'){
    document.getElementById('app').innerHTML=vStaff();
    if(typeof setNav==='function')setNav();
    if(!STL&&!STLOAD)loadStaff();
    return;
  }
  _rdSt();
};
var _snSt=setNav;
setNav=function(){_snSt();var b=document.getElementById('n-staff');if(b){if(view==='staff')b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');}};
var _gSt=go;
go=function(v,id){if(v==='staff'){STL=null;STERR=null;}return _gSt(v,id);};
setInterval(async function(){
  if(!STAFF||!SBC||document.hidden)return;
  try{
    var uid=(await SBC.auth.getSession()).data.session.user.id;
    var a=await SBC.from('profiles').select('role').eq('id',uid).maybeSingle();
    var b=await SBC.from('staff_access').select('perms').eq('user_id',uid).maybeSingle();
    if(a.error||b.error)return;
    if(!a.data||a.data.role!=='staff'||JSON.stringify((b.data&&b.data.perms)||{})!==JSON.stringify(STP))location.reload();
  }catch(e){}
},60000);

