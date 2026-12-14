
// ===== Faz 11: günlük tabloların altına haftalık toplam satırı =====
var WSUM=['td','hsr','spr','pl','acc','dec','rs','hml'],WAVG=['hrv','hr'],WCOL=['td','hsr','spr','pl','acc','dec','rs','hrv','hr','vm'];
var WSTY='font-weight:700;border-top:1.5px solid #8A9AA3;background:rgba(127,150,160,.16)';
function wAgg(rs){
  var o={n:rs.length};
  WSUM.forEach(function(k){var v=rs.filter(function(g){return g[k]!=null}).map(function(g){return g[k]});o[k]=v.length?v.reduce(function(a,b){return a+b},0):null;});
  WAVG.forEach(function(k){var v=rs.filter(function(g){return g[k]!=null}).map(function(g){return g[k]});o[k]=v.length?v.reduce(function(a,b){return a+b},0)/v.length:null;});
  var m=rs.filter(function(g){return g.vm>0}).map(function(g){return g.vm});o.vm=m.length?Math.max.apply(null,m):null;
  return o;
}
function wCell(k,v,wk){
  if(v==null)return '-';
  if(k==='vm')return v.toFixed(1)+(wk?' <span style="font-weight:400;font-size:.8em;opacity:.7">maks.</span>':'');
  return n0(v)+(wk&&(k==='hrv'||k==='hr')?' <span style="font-weight:400;font-size:.8em;opacity:.7">ort.</span>':'');
}
var WHEAD='<thead><tr><th>Gün</th><th>Total Dist.</th><th>HSR</th><th>Sprint</th><th>PL</th><th>ACC</th><th>DEC</th><th>Sprint sayısı</th><th>HRV</th><th>Avg HR</th><th>Max Speed</th></tr></thead>';
// günlük satırlar, her haftanın altında hafta toplamı
gtab=function(rs,cls){
  rs=rs.slice().sort(function(x,y){return x.d<y.d?1:-1});
  var groups=[],cur=null;
  rs.forEach(function(g){var w=wkStartOf(g.d);if(!cur||cur.w!==w){cur={w:w,r:[]};groups.push(cur);}cur.r.push(g);});
  var b='';
  groups.forEach(function(gr){
    gr.r.forEach(function(g){b+='<tr><td>'+dlabel(g.d)+'</td>'+WCOL.map(function(k){return '<td>'+wCell(k,g[k],false)+'</td>'}).join('')+'</tr>';});
    var o=wAgg(gr.r),we=dAdd(gr.w,6);
    b+='<tr><td style="'+WSTY+'">Hafta toplamı<br><span style="font-weight:400;font-size:.8em;opacity:.7">'+trDate(gr.w)+' - '+trDate(we)+', '+o.n+' seans</span></td>'+WCOL.map(function(k){return '<td style="'+WSTY+'">'+wCell(k,o[k],true)+'</td>'}).join('')+'</tr>';
  });
  return '<table'+(cls?' class="'+cls+'"':'')+'>'+WHEAD+'<tbody>'+b+'</tbody></table>';
};
// sporcu bazında hafta başından seçili güne kadar toplam
function wkTable(ws,upTo,app){
  var rows=db.athletes.map(function(a){var r=db.gps.filter(function(g){return g.a===a.id&&g.d>=ws&&g.d<=upTo});return r.length?{a:a,o:wAgg(r),ox:wAgg(r.filter(function(g){return !exAv(g.a,g.d)}))}:null}).filter(Boolean).sort(function(x,y){return (y.o.td||0)-(x.o.td||0)});
  if(!rows.length)return '';
  var actIds=act().map(function(a){return a.id}),ar=rows.filter(function(r){return actIds.indexOf(r.a.id)>-1});
  var av={};WCOL.forEach(function(k){var v=ar.filter(function(r){return r.ox[k]!=null}).map(function(r){return r.ox[k]});av[k]=v.length?v.reduce(function(a,b){return a+b},0)/v.length:null;});
  var h='<table'+(app?' class="tb wkT"':'')+'>'+(app?'<colgroup><col style="width:16%"><col style="width:11%"><col style="width:8%"><col style="width:9%"><col style="width:9%"><col style="width:7%"><col style="width:7%"><col style="width:9.5%"><col style="width:7%"><col style="width:7%"><col style="width:9.5%"></colgroup>':'')+'<thead><tr><th>Sporcu</th><th>Total Dist.</th><th>HSR</th><th>Sprint</th><th>PL</th><th>ACC</th><th>DEC</th><th>Sprint sayısı</th><th>HRV</th><th>Avg HR</th><th>Max Speed</th></tr></thead><tbody>';
  h+='<tr'+(app?' class="avg"':'')+'><td'+(app?'':' style="'+WSTY+'"')+'>Takım ortalaması</td>'+WCOL.map(function(k){return '<td'+(app?'':' style="'+WSTY+'"')+'>'+wCell(k,av[k],false)+'</td>'}).join('')+'</tr>';
  rows.forEach(function(r){h+='<tr><td>'+(app?'<button class="back" style="margin:0;padding:0;color:var(--ink)" onclick="go(\'profile\',\''+r.a.id+'\')">'+esc(r.a.n)+'</button>':esc(r.a.n))+'</td>'+WCOL.map(function(k){return '<td>'+wCell(k,r.o[k],false)+'</td>'}).join('')+'</tr>';});
  return h+'</tbody></table>';
}
var _vgW=vGps;
vGps=function(){
  var h=_vgW();
  if(gpsMode!=='day'||!db.gps.length||!gpsDate)return h;
  var ws=wkStartOf(gpsDate),t=wkTable(ws,gpsDate,true);if(!t)return h;
  var sec='<div class="grp"><h2>Hafta toplamı: '+trDate(ws)+' - '+trDate(gpsDate)+'</h2><div class="tw">'+t+'</div><p class="dim" style="margin-top:8px">Yük değerleri hafta başından (perşembe) seçili güne kadar toplam. HRV ve Avg HR ortalama, Max Speed haftanın en yükseği. Takım ortalaması sakat sporcular hariç.</p></div>';
  var m='<div class="grp"><h2>Takım günlük Total Distance';
  return h.indexOf(m)>-1?h.replace(m,sec+m):h+sec;
};
var _teamRepW=teamRep;
teamRep=function(){
  var h=_teamRepW(),ds=db.gps.map(function(g){return g.d}).sort();
  if(!ds.length)return h;
  var ld=ds[ds.length-1],ws=wkStartOf(ld),t=wkTable(ws,ld,false);if(!t)return h;
  var sec='<h2>Hafta toplamı: '+trDate(ws)+' - '+trDate(ld)+'</h2>'+t+'<div class="m" style="margin-top:4px">Yük değerleri toplam, HRV ve Avg HR ortalama, Max Speed haftanın en yükseği. Takım ortalaması sakat sporcular hariç.</div>';
  var k=h.lastIndexOf('<div class="ft">');
  return k>-1?h.slice(0,k)+sec+h.slice(k):h+sec;
};
render();
