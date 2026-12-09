
// ===== GPS ham veri ekranı =====
var gpsDate=null, WD=['Paz','Pzt','Sal','Çar','Per','Cum','Cmt'], MDT={3:'MD',4:'MD+1',5:'MD+2',6:'MD-4',0:'MD-3',1:'MD-2',2:'MD-1'};
function wd(d){return new Date(d+'T12:00:00Z').getUTCDay();}
function dlabel(d){var w=wd(d);return trDate(d)+' '+WD[w]+' ('+mdLab(d)+')';}
function n0(x){return x==null?'-':Math.round(x).toLocaleString('tr-TR');}
var gSk={k:'td',d:-1};
function gSet(k){if(gSk.k===k)gSk.d=-gSk.d;else{gSk.k=k;gSk.d=k==='n'?1:-1;}render();}
function mpmV(g){var v=g&&g.a?mview(g):g;return v&&v.td>0&&v.min>0?v.td/v.min:null;}
function gHead(){var C=[['n','Sporcu'],['td','Total Dist. (m)'],['mpm','m/dk'],['hsr','HSR (m)'],['spr','Sprint (m)'],['pl','PL'],['acc','ACC'],['dec','DEC'],['rs','Sprint sayısı'],['hrv','HRV'],['hr','Avg HR'],['vm','Max Speed']];
  return '<thead><tr>'+C.map(function(c){var on=gSk.k===c[0];return '<th style="cursor:pointer" onclick="gSet(\''+c[0]+'\')">'+c[1]+(on?'<span style="font-size:6px;margin-left:1px;opacity:.7;vertical-align:middle">'+(gSk.d<0?'▼':'▲')+'</span>':'')+'</th>';}).join('')+'</tr></thead>';}
function exAv(aid,d){var e=db.avgEx&&db.avgEx[d];return !!(e&&e.indexOf(aid)>-1);}
function exTog(aid,d){db.avgEx=db.avgEx||{};var e=db.avgEx[d]=db.avgEx[d]||[],i=e.indexOf(aid);if(i>-1)e.splice(i,1);else e.push(aid);if(!e.length)delete db.avgEx[d];save();render();}
function exTag(g){if(typeof STAFF!=='undefined'&&(STAFF||ROLE==='athlete'))return '';var on=exAv(g.a,g.d);return ' <button class="btn small ghost" style="padding:1px 8px;font-size:11px;margin-left:4px'+(on?';border-color:var(--accent);color:var(--accent)':'')+'" onclick="exTog(\''+g.a+'\',\''+g.d+'\')">'+(on?'Ortalama dışı ✓':'Ortalama dışı')+'</button>';}
function gTlTag(g){var m=db.gpsMt&&db.gpsMt[g.a+'|'+g.d];if(!m)return '';return ' <span style="font-size:10px;font-weight:800;color:#e5484d;white-space:nowrap;letter-spacing:.3px">'+(m.td!=null?'+ TELAFİ':'TELAFİ')+'</span>';}
function vGps(){
  var h='<h1>GPS verileri</h1><p class="sub">Günlük ham değerler, sporcu bazında</p>';
  var dates=Object.keys(db.gps.reduce(function(o,g){o[g.d]=1;return o;},{})).sort().reverse();
  if(!dates.length)return h+'<div class="empty"><p>Henüz GPS verisi yok. Yük sekmesinden CSV aktar.</p></div>';
  if(!gpsDate||dates.indexOf(gpsDate)<0)gpsDate=dates[0];
  h+='<label for="gd">Seans günü</label><select id="gd" onchange="gpsDate=this.value;render()">'+dates.map(function(d){return '<option value="'+d+'"'+(d===gpsDate?' selected':'')+'>'+dlabel(d)+'</option>';}).join('')+'</select>';
  var rows=db.gps.filter(function(g){return g.d===gpsDate}).map(function(g){return {a:db.athletes.find(function(x){return x.id===g.a}),g:g}}).filter(function(r){return r.a});
  var sk=gSk.k,sd=gSk.d;rows.sort(function(x,y){if(sk==='n')return sd*x.a.n.localeCompare(y.a.n,'tr');var xv=sk==='mpm'?mpmV(x.g):x.g[sk],yv=sk==='mpm'?mpmV(y.g):y.g[sk];if(xv==null&&yv==null)return 0;if(xv==null)return 1;if(yv==null)return -1;return sd*(xv-yv);});
  function avg(k){var v=rows.filter(function(r){return (k==='mpm'?mpmV(r.g):r.g[k])!=null&&!exAv(r.g.a,r.g.d)}).map(function(r){return k==='mpm'?mpmV(r.g):r.g[k]});return v.length?v.reduce(function(a,b){return a+b},0)/v.length:null;}
  h+='<div class="tw"><table class="tb gpsT">'+gHead()+'<tbody>';
  h+='<tr class="avg"><td>Takım ortalaması</td><td>'+n0(avg('td'))+'</td><td>'+n0(avg('mpm'))+'</td><td>'+n0(avg('hsr'))+'</td><td>'+n0(avg('spr'))+'</td><td>'+n0(avg('pl'))+'</td>'+['acc','dec','rs','hrv','hr'].map(function(k){return '<td>'+n0(avg(k))+'</td>'}).join('')+'<td>'+(avg('vm')==null?'-':avg('vm').toFixed(1))+'</td></tr>';
  rows.forEach(function(r){h+='<tr><td><button class="back" style="margin:0;padding:0;color:var(--ink)" onclick="go(\'profile\',\''+r.a.id+'\')">'+esc(r.a.n)+'</button>'+gTlTag(r.g)+exTag(r.g)+'</td><td>'+n0(r.g.td)+'</td><td>'+n0(mpmV(r.g))+'</td><td>'+n0(r.g.hsr)+'</td><td>'+n0(r.g.spr)+'</td><td>'+n0(r.g.pl)+'</td>'+['acc','dec','rs','hrv','hr'].map(function(k){return '<td>'+n0(r.g[k])+'</td>'}).join('')+'<td>'+(r.g.vm==null?'-':'<b>'+r.g.vm.toFixed(1)+'</b>')+'</td></tr>';});
  h+='</tbody></table></div><p class="dim" style="margin-top:8px">m/dk: mesafe / süre, HSR: High Speed Running, PL: kas yükü (Polar muscle load), ACC/DEC: count (≥3 m/s²), Sprint sayısı: Polar cihazının saydığı sprint adedi, HRV: rMSSD (ms), Avg HR: ortalama nabız. Maç günü çarşamba, MD etiketleri ona göre.</p>';
  // takım günlük ortalama, son 28 gün
  var end=new Date(dates[0]+'T00:00:00Z'),days=[];
  for(var i=27;i>=0;i--){var d=new Date(end);d.setUTCDate(d.getUTCDate()-i);var k=d.toISOString().slice(0,10),v=db.gps.filter(function(g){return g.d===k&&g.td!=null&&!exAv(g.a,g.d)});days.push(v.length?v.reduce(function(a,g){return a+g.td},0)/v.length:0);}
  h+='<div class="grp"><h2>Takım günlük Total Distance ortalaması</h2><div style="padding:12px 0">'+bars(days)+'<span class="dim">Son 28 gün, parlak çubuklar son 7 gün</span></div></div>';
  return h;
}
// profil: son seanslar tablosu
var _vp3=vProfile;
vProfile=function(){
  var h=_vp3();if(view!=='profile')return h;
  var rs=db.gps.filter(function(g){return g.a===selA}).sort(function(x,y){return x.d<y.d?1:-1});rs=rs.filter(function(g){return g.d>=dAdd(wkStartOf(rs[0].d),-14)});
  if(!rs.length)return h;
  var t='<div class="grp"><h2>Son GPS seansları</h2><div class="tw">'+gtab(rs,'tb')+'</div><p class="dim" style="margin:6px 0 0">Hafta satırı: yük değerleri toplam, HRV ve Avg HR ortalama, Max Speed haftanın en yükseği. Hafta, maç döngüsüne göre perşembeden çarşambaya.</p></div>';
  var a='<div class="grp"><h2>Kayıtlar</h2>';
  return h.indexOf(a)>-1?h.replace(a,t+a):h+t;
};
var _r2=render;
function setNav(){['athletes','load','gps','entry','team'].forEach(function(k){var b=document.getElementById('n-'+k);var on=(view===k)||(k==='athletes'&&view==='profile');if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});}
render=function(){
  if(view==='gps'){document.getElementById('app').innerHTML=vGps();setNav();return;}
  _r2();setNav();
};
render();
