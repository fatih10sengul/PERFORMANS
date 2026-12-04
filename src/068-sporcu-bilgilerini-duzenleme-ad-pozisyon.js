// ---- Sporcu bilgilerini düzenleme (ad, pozisyon, doğum tarihi)
var posOpen=false;
function editAth(id,f,v,nr){
  var a=ath(id);if(!a)return;
  if(f==='n'){v=String(v).replace(/\s+/g,' ').trim();if(!v){toast('Ad boş olamaz.');render();return;}a.n=v.toLocaleUpperCase('tr');}
  else if(f==='p'){a.p=v;}
  else if(f==='b'){if(!v)return;a.bd=v;a.y=parseInt(v.slice(0,4),10);}
  save();if(!nr)render();toast('Kaydedildi');
}
function posToggle(){posOpen=!posOpen;render();}
function posPanel(){
  var l=db.athletes.slice().sort(byname);
  return '<div class="form"><b>Pozisyonları düzenle</b><p class="dim" style="margin:6px 0">Her sporcunun pozisyonunu seç, değişiklik hemen kaydedilir.</p>'+l.map(function(a){
    return '<div class="row" style="justify-content:space-between;border-bottom:1px solid var(--line);padding:6px 0"><span>'+esc(a.n)+'</span><select aria-label="'+esc(a.n)+' pozisyonu" onchange="editAth(\''+a.id+'\',\'p\',this.value,1)">'+POS.map(function(x){return '<option'+(x===a.p?' selected':'')+'>'+x+'</option>'}).join('')+'</select></div>';}).join('')+
    '<div class="row" style="margin-top:12px"><button class="btn ghost" onclick="posToggle()">Kapat</button></div></div>';
}
function athEditBlock(a){
  return '<details style="margin:14px 0"><summary>Bilgileri düzenle</summary><div class="form"><label for="ed-n">Ad Soyad</label><input id="ed-n" value="'+esc(a.n)+'" onchange="editAth(\''+a.id+'\',\'n\',this.value)"><label for="ed-p">Pozisyon</label><select id="ed-p" onchange="editAth(\''+a.id+'\',\'p\',this.value)">'+POS.map(function(x){return '<option'+(x===a.p?' selected':'')+'>'+x+'</option>'}).join('')+'</select><label for="ed-b">Doğum tarihi</label><input id="ed-b" type="date" value="'+esc(a.bd||'')+'" onchange="editAth(\''+a.id+'\',\'b\',this.value)"></div></details>';
}
var _vpE=vProfile;
vProfile=function(){
  var h=_vpE(),a=ath(selA);
  if(view!=='profile'||!a||ROLE!=='coach')return h;
  var K='<div class="row"><button class="btn" onclick="entryA=';
  var i=h.indexOf(K);
  return i>-1?h.slice(0,i)+athEditBlock(a)+h.slice(i):h+athEditBlock(a);
};

