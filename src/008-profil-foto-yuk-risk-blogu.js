// ---- Profil: foto + yük/risk bloğu
var _vp=vProfile;
vProfile=function(){
  var h=_vp(),a=db.athletes.find(function(x){return x.id===selA});
  if(!a||view!=='profile')return h;
  h=h.replace('<h1>','<div class="phead"><label class="avl" title="Fotoğraf yükle">'+av(a,76)+'<input type="file" accept="image/*" onchange="setPhoto(\''+a.id+'\',this)" aria-label="Fotoğraf yükle"></label><div><h1>').replace('</p>','</p></div></div>');
  var blk='<div class="grp"><h2>Yük ve risk</h2>';
  var e=ewma(a.id,'td');
  if(!e){blk+='<p class="dim">GPS verisi yok. Yük sekmesinden dosya aktarabilirsin.</p></div>';}
  else{
    var bd=band(e);
    blk+='<div class="m" style="grid-template-columns:1fr auto"><div class="l">ACWR (Total Distance)<br><span class="chip '+bd[1]+'">'+bd[0]+'</span></div><div class="v"><span class="num">'+(e.r==null||e.n<28?'-':e.r.toFixed(2))+'</span></div></div>';
    blk+='<div style="padding:12px 0">'+bars(e.days)+'<span class="dim">Son 28 gün, parlak çubuklar son 7 gün</span></div>';
    ['hsr','spr','pl','acc','dec','rs'].forEach(function(k){var x=ewma(a.id,k);if(!x||x.r==null)return;var b2=band(x);blk+='<div class="m" style="grid-template-columns:1fr auto"><div class="l">'+LK[k][0]+'</div><div class="v"><span class="num" style="font-size:26px">'+(x.n<28?'-':x.r.toFixed(2))+'</span> <span class="chip '+b2[1]+'">'+b2[0]+'</span></div></div>';});
    blk+='</div>';
  }
  return h.replace('<div class="grp">',blk+'<div class="grp">');
};

