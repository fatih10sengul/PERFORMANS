// ---- Yük sekmesi
var _r=render;
render=function(){
  ['athletes','load','entry','team'].forEach(function(k){var b=document.getElementById('n-'+k);var on=(view===k)||(k==='athletes'&&view==='profile');if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
  if(view==='load'){document.getElementById('app').innerHTML=vLoad();return;}
  _r();
  ['athletes','load','entry','team'].forEach(function(k){var b=document.getElementById('n-'+k);var on=(view===k)||(k==='athletes'&&view==='profile');if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
};
function vLoad(){
  var h='<h1>Yük ve risk</h1><p class="sub">EWMA-ACWR, her sporcunun kendi yük geçmişine göre</p>';
  h+='<div class="row"><button class="btn" onclick="showImp=!showImp;render()">'+(showImp?'Paneli kapat':'GPS dosyası aktar')+'</button></div>';
  if(showImp)h+=impPanel();
  if(!db.gps.length)return h+'<div class="empty"><p>Henüz GPS verisi yok. CSV dosyası aktar.</p></div>';
  h+='<label for="lk">Yük ölçüsü</label><select id="lk" onchange="loadKey=this.value;render()">'+Object.keys(LK).map(function(k){return '<option value="'+k+'"'+(k===loadKey?' selected':'')+'>'+LK[k][0]+'</option>'}).join('')+'</select>';
  var rows=act().map(function(a){return {a:a,e:ewma(a.id,loadKey)}}).filter(function(r){return r.e&&r.e.r!=null});
  rows.sort(function(x,y){return y.e.r-x.e.r});
  var c={bad:0,warn:0,ok:0};rows.forEach(function(r){if(r.e.n<28)return;if(r.e.r>1.5)c.bad++;else if(r.e.r>1.3)c.warn++;else c.ok++;});
  h+='<div class="stats"><div><span class="num c-bad">'+c.bad+'</span><small>Yüksek risk</small></div><div><span class="num c-warn">'+c.warn+'</span><small>Dikkat</small></div><div><span class="num c-ok">'+c.ok+'</span><small>Hedef/düşük</small></div></div>';
  var al=rows.filter(function(r){return r.e.n>=28&&r.e.r>1.3});
  if(al.length)h+='<div class="alert"><b>Uyarı:</b> '+al.map(function(r){return esc(r.a.n)+' ('+r.e.r.toFixed(2)+')'}).join(', ')+' son haftada yükünü hızla artırdı.</div>';
  h+='<div class="list">';
  rows.forEach(function(r){var b=band(r.e);h+='<button class="lr" onclick="go(\'profile\',\''+r.a.id+'\')"><div class="who">'+av(r.a)+'<div><b>'+esc(r.a.n)+'</b><br><span class="chip '+b[1]+'">'+b[0]+'</span></div></div><div><div class="num big">'+r.e.r.toFixed(2)+'</div><span class="dim">'+Math.round(r.e.ac)+' / '+Math.round(r.e.ch)+' '+LK[loadKey][1]+'</span></div></button>';});
  h+='</div><p class="note">Eşikler (0,8-1,3 hedef bölge, 1,5 üzeri yüksek) Gabbett ve ardıl çalışmalara dayanır. Akut: 7 gün, kronik: 28 gün üstel ağırlıklı ortalama. ACWR tek başına sakatlık tahmin aracı değildir; karar antrenör ve sağlık ekibine aittir.</p>';
  return h;
}

