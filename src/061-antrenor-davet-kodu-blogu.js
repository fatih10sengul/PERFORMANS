// ---- Antrenör: davet kodu bloğu
function copyInvite(id){
  var a=ath(id);if(!a||!a.invite)return;
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(a.invite).then(function(){toast('Kod kopyalandı')},function(){toast(a.invite)});
  else toast(a.invite);
}
function newCode(){var b=new Uint8Array(6);crypto.getRandomValues(b);return Array.prototype.map.call(b,function(x){return ('0'+x.toString(16)).slice(-2)}).join('');}
async function resetInvite(id){
  var a=ath(id);if(!a)return;
  if(!confirm(a.n+' için hesap bağlantısı kaldırılsın ve yeni kod üretilsin mi? Sporcu mevcut hesabıyla veri göremez, yeni kodla yeniden kayıt olması gerekir.'))return;
  var c=newCode(),r=await SBC.from('athletes').update({user_id:null,invite_code:c}).eq('id',id);
  if(r.error){toast('Başarısız: '+trErr(r.error));return;}
  a.uid=null;a.invite=c;render();toast('Yeni kod üretildi');
}
function inviteBlock(a){
  var linked=!!a.uid,h='<div class="grp"><h2>Sporcu girişi</h2>';
  if(!a.invite&&!linked)return h+'<p class="dim">Kod yükleniyor...</p></div>';
  h+=linked?'<p style="margin:6px 0"><span class="chip c-ok">Hesap bağlı</span></p><p class="dim">Sporcu kendi e-postası ve şifresiyle giriyor.</p>':
    '<p style="margin:6px 0">Davet kodu: <b class="num" style="font-size:24px;letter-spacing:.05em">'+esc(a.invite||'')+'</b></p><p class="dim" style="margin:0 0 8px">Sporcu uygulamayı açıp "Sporcuyum, davet koduyla kayıt ol" der. Kod bir kez çalışır.</p><div class="row"><button class="btn small" onclick="copyInvite(\''+a.id+'\')">Kodu kopyala</button></div>';
  if(linked)h+='<div class="row" style="margin-top:8px"><button class="btn small ghost" onclick="resetInvite(\''+a.id+'\')">Bağlantıyı kaldır, yeni kod üret</button></div>';
  return h+'</div>';
}
var _vpR=vProfile;
vProfile=function(){
  var h=_vpR(),a=ath(selA);
  if(view==='profile'&&a&&a.bd)h=h.replace(/(<p class="sub">)[^<]*(<\/p>)/,'$1'+esc(a.p)+', '+exactAge(a.bd)+' yaş · '+trDate(a.bd)+'$2');
  if(view!=='profile'||!a||ROLE!=='coach')return h;
  var K='<div class="grp"><h2>Kayıtlar</h2>',b=inviteBlock(a);
  return h.indexOf(K)>-1?h.replace(K,b+K):h+b;
};

