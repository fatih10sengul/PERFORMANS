// ---- Sporcu ekranı
var MOTQ=["Bugün dünden daha iyisin.","Vazgeçmek yok, devam.","Her tekrar seni güçlendirir.","Zor olan antrenman, kolay olan maçtır.","Yorulmak, gelişmenin işaretidir.","Disiplin, motivasyonun bittiği yerde başlar.","Bugün ter dök, maçta gül.","Sınırlarını sen belirlersin.","Küçük adımlar, büyük farklar yaratır.","Kendine güven, çalışmana güven.","Şampiyonlar bugün de çalışır.","Hedefin büyükse, adımların hızlı olsun.","Fark yaratan, son tekrarı yapandır.","Sahada savaş, takımla kazan.","Hazırlık, özgüvenin kaynağıdır.","Bir gün değil, her gün.","Bugün başla, yarın teşekkür et.","Canın acıyorsa, gelişiyorsun.","En iyi versiyonuna doğru koş.","Yenilgi ders, vazgeçmek son.","Güçlü kal, çalışmaya devam et.","Düşünme, çalış, kazan.","Takımın için bir adım daha at.","Emek asla boşa gitmez.","Bugünün çabası, yarının formasıdır.","Odaklan, nefes al, ver.","Hırsın varsa, yol vardır.","Sabırlı ol, sonuç gelecek.","Kendini aş, kimseyi değil.","Hazırsın, sahaya çık."];
var MOTI=-1;
function motCard(){
  var _n=new Date(),_dn=Math.floor(Date.UTC(_n.getFullYear(),_n.getMonth(),_n.getDate())/864e5);MOTI=_dn%MOTQ.length; // günde bir söz: gün değişince bir sonraki
  return '<div style="margin:6px 0 14px;padding:26px 20px;border-radius:16px;background:linear-gradient(135deg,rgba(214,40,57,.20),rgba(255,255,255,.04));border:1px solid rgba(255,255,255,.10);border-left:4px solid var(--accent,#D62839)">'+
    '<div style="font-size:34px;line-height:1;color:var(--accent,#D62839);opacity:.9;margin-bottom:6px">“</div>'+
    '<div style="font-size:24px;line-height:1.35;font-weight:700">'+esc(MOTQ[MOTI])+'</div></div>'+
    '<p class="dim" style="text-align:center;margin:10px 0 0;font-size:13px">Bölümlere sol üstteki menüden ulaşabilirsin.</p>';
}
function vMe(){
  var a=ath(ME);
  if(!a)return '<div class="empty"><p>Sporcu kaydın bulunamadı. Antrenörünle konuş.</p></div>';
  selA=ME;view='me';
  var h=vPrev(),i=h.indexOf('<div class="grp">');
  if(i<0)i=h.indexOf('<div class="empty">');
  var body=i>=0?h.slice(i):'';
  var top='<div class="row" style="align-items:center;gap:14px;margin-bottom:6px;flex-wrap:nowrap">'+av(a,56)+'<div><h1 style="margin:0;font-size:22px">Merhaba, '+esc(a.n.split(' ')[0])+'</h1><p class="sub" style="margin:2px 0 0">'+esc(a.n)+'</p></div></div>'+
    '<div class="row" style="margin:6px 0 16px"><label class="btn small ghost" for="myph" style="cursor:pointer">'+(a.ph?'Fotoğrafı değiştir':'Fotoğraf ekle')+'</label><input id="myph" type="file" accept="image/*" style="display:none" onchange="setMyPhoto(this)">'+(a.ph?'<button class="btn small ghost" onclick="savePhoto(null)">Kaldır</button>':'')+'</div>';
  return top+body;
}

function setMyPhoto(inp){
  var f=inp.files[0];if(!f)return;
  var r=new FileReader();
  r.onload=function(){
    var i=new Image();
    i.onload=function(){
      var c=document.createElement('canvas');c.width=c.height=160;var m=Math.min(i.width,i.height);
      c.getContext('2d').drawImage(i,(i.width-m)/2,(i.height-m)/2,m,m,0,0,160,160);
      savePhoto(c.toDataURL('image/jpeg',.8));
    };
    i.onerror=function(){toast('Bu dosya fotoğraf olarak açılamadı. Başka bir fotoğraf dene.');};
    i.src=r.result;
  };
  r.readAsDataURL(f);
}
async function savePhoto(url){
  var rr=await SBC.rpc('set_my_photo',{p:url});
  if(rr.error){toast(trErr(rr.error));return;}
  var a=ath(ME);if(a){if(url)a.ph=url;else delete a.ph;}
  snapAll();render();toast(url?'Fotoğraf kaydedildi':'Fotoğraf kaldırıldı');
}

