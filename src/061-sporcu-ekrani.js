// ---- Sporcu ekranı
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

