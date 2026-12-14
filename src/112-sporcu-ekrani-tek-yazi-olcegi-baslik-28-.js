// ---- Sporcu ekranı: tek yazı ölçeği (başlık 28 / bölüm 20 / öğe 15 / metin 14 / not 12)
(function(){var st=document.createElement('style');st.textContent=
'body.athx #app h1{font-size:28px!important;font-weight:800!important;line-height:1.15}'+
'body.athx #app h2{font-size:20px!important;font-weight:700!important;line-height:1.25}'+
'body.athx #app h3{font-size:15px!important;font-weight:700!important}'+
'body.athx #app,body.athx #app p,body.athx #app td,body.athx #app label,body.athx #app li,body.athx #app select,body.athx #app input,body.athx #app textarea,body.athx #app button,body.athx #app .chip,body.athx #app b{font-size:14px;font-weight:400}'+
'body.athx #app b,body.athx #app strong,body.athx #app th{font-weight:600}'+
'body.athx #app .sub,body.athx #app .dim,body.athx #app small,body.athx #app th,body.athx #app .l{font-size:12px!important;font-weight:500}'+
'body.athx #app .dim b,body.athx #app .sub b{font-size:inherit!important;font-weight:700!important}'+
'body.athx #app .num{font-size:20px!important;font-weight:700!important}'+
'body.athx #app .pxname{font-size:15px!important;font-weight:700!important}'+
'body.athx #app .pxn{font-size:13px!important;font-weight:400!important}body.athx #app .pxn b.pxl{font-size:11px!important;font-weight:700!important}'+
'body.athx #app .pxc{font-size:12.5px!important;font-weight:600!important}body.athx #app .pxf{font-weight:500!important}'+
'body.athx #app button.hcard,body.athx #app .hcard b{font-size:15px!important;font-weight:700!important}';
document.head.appendChild(st);
var _mnT=mnBuild;mnBuild=function(){_mnT.apply(this,arguments);try{document.body.classList.toggle('athx',ROLE==='athlete');}catch(e){}};})();


var GLB=[['td','Total Dist.'],['hsr','HSR'],['spr','Sprint'],['pl','PL'],['acc','ACC'],['dec','DEC'],['rs','Sprint sayısı'],['hrv','HRV'],['hr','Avg HR'],['vm','Max Speed']];
function gCard(t,sub,o,wk){
  var c=GLB.filter(function(x){return o[x[0]]!=null}).map(function(x){return '<div class="gcm"><span>'+x[1]+'</span><b>'+wCell(x[0],o[x[0]],wk)+'</b></div>'}).join('');
  return '<div class="gcd"><div class="gch"><b>'+t+'</b>'+(sub?'<span>'+sub+'</span>':'')+'</div><div class="gcg">'+c+'</div></div>';
}
var athWkI=0;
function athWkGo(d){athWkI=Math.max(0,athWkI+d);render();}
function athGps(lg){
  lg=lg.slice().sort(function(x,y){return x.d<y.d?1:-1});
  var WKS=[];lg.forEach(function(g){var k=wkStartOf(g.d);if(WKS.indexOf(k)<0)WKS.push(k);});
  if(athWkI>=WKS.length)athWkI=WKS.length-1;if(athWkI<0)athWkI=0;
  var w=WKS[athWkI],wr=lg.filter(function(g){return wkStartOf(g.d)===w}),o=wAgg(wr);
  var H=['Gün','Mesafe','HSR','Sprint','Yük','ACC','DEC','Sprint sayısı','HRV','Avg HR','Max Speed'];
  var S=wr.slice(0,5),nc=S.length+1,lw=nc>=6?25:nc>3?31:36,cw=((100-lw)/(S.length+1.3)).toFixed(2),hw=(cw*1.3).toFixed(2);
  var h='<div class="gcd"><div class="gwk"><button class="gwb" aria-label="Önceki hafta" '+(athWkI>=WKS.length-1?'disabled':'onclick="athWkGo(1)"')+'>‹</button><div class="gch"><b>'+(athWkI===0?'Bu hafta':'Önceki hafta')+'</b><span>'+trDate(w)+' - '+trDate(dAdd(w,6))+' · '+o.n+' seans</span></div><button class="gwb" aria-label="Sonraki hafta" '+(athWkI<=0?'disabled':'onclick="athWkGo(-1)"')+'>›</button></div><table class="gtb'+(nc>=6?' g6':'')+'"><colgroup><col style="width:'+lw+'%">'+S.map(function(){return '<col style="width:'+cw+'%">'}).join('')+'<col style="width:'+hw+'%"></colgroup><thead><tr><th></th>'+S.map(function(g){return '<th>'+trDate(g.d).slice(0,5)+'<br><span>'+WD[wd(g.d)]+'</span></th>'}).join('')+'<th class="gt">Hafta</th></tr></thead><tbody>';
  WCOL.forEach(function(k,i){h+='<tr><td>'+H[i+1]+'</td>'+S.map(function(g){return '<td>'+wCell(k,g[k],false)+'</td>'}).join('')+'<td class="gt">'+wCell(k,o[k],k!=='vm')+'</td></tr>';});
  h+='</tbody></table></div>';
  h+='<div class="gtn"><b>Mesafe:</b> toplam koştuğun metre. <b>HSR:</b> 20 km/sa üstü mesafe. <b>Sprint:</b> 25 km/sa üstü mesafe. <b>Yük:</b> kaslarına binen toplam yük (PL). <b>ACC / DEC:</b> ani hızlanma ve yavaşlama sayısı. <b>HRV:</b> toparlanma durumunu gösterir. <b>Avg HR:</b> ortalama nabız. <b>Max Speed:</b> en yüksek hız (km/sa). Hafta satırında mesafe ve yükler toplanır, HRV ve Avg HR ortalama, Max Speed en yüksektir.</div></div>';
  return h;
}
(function(){var st=document.createElement('style');st.textContent='.gcd{background:transparent;border:1.5px solid var(--line);border-radius:12px;padding:14px 16px;margin:0 0 10px}.gch{display:flex;flex-direction:column;gap:2px;margin-bottom:10px}.gch b{font-size:15px;font-weight:700}.gch span{font-size:12px;font-weight:500;color:var(--muted)}.gcg{display:grid;grid-template-columns:repeat(3,1fr);gap:12px 8px}.gcm{display:flex;flex-direction:column;gap:2px;min-width:0}.gcm span{font-size:12px;font-weight:500;color:var(--muted)}.gcm b{font-size:16px;font-weight:700}.gcm b span{font-size:12px;font-weight:500}.gsc{overflow-x:auto;-webkit-overflow-scrolling:touch}.gin{min-width:640px}.gr{display:grid;grid-template-columns:78px repeat(10,64px);gap:6px;padding:10px 0;border-top:1px solid var(--line);font-size:14px;font-weight:700;align-items:center}.gr span:not(:first-child){text-align:right}.gr.gh{font-size:12px;font-weight:500;color:var(--muted);border-top:0;padding-top:0}.gr.gt{border-top:1.5px solid var(--line)}.gtn{font-size:12px;font-weight:500;color:var(--muted);line-height:1.5;margin-top:10px;padding-top:10px;border-top:1px solid var(--line)}.gtn b{color:var(--ink);font-weight:700}.gsl{font-size:12px;font-weight:700;color:var(--muted);margin:16px 0 8px;text-transform:uppercase;letter-spacing:.04em}.gtm{padding:8px 0;border-top:1px solid var(--line);display:flex;flex-direction:column;gap:2px}.gtm b{font-size:14px;font-weight:700}.gtm span{font-size:12px;font-weight:500;color:var(--muted);line-height:1.45}';document.head.appendChild(st);})();
(function(){var st=document.createElement('style');st.textContent='.gtb td.gt span{white-space:nowrap}.gwk{display:flex;align-items:center;gap:8px;margin-bottom:8px}.gwk .gch{flex:1;margin:0;text-align:center;align-items:center}.gwb{flex:none;width:34px;height:34px;min-height:0!important;padding:0!important;border-radius:8px;border:1.5px solid var(--line);background:transparent;color:var(--ink);font-size:20px;line-height:1;cursor:pointer}.gwb:disabled{opacity:.3;cursor:default}#app.me .gtb.g6 td,#app.me .tw .gtb.g6 td{font-size:11.5px!important}#app.me .gtb.g6 th,#app.me .tw .gtb.g6 th{font-size:10.5px!important}.gtb{width:100%;table-layout:fixed;border-collapse:collapse;font-size:13px}.gtb th{font-size:11.5px;font-weight:700;color:var(--ink);text-align:right;padding:4px 2px 7px;border-bottom:1.5px solid var(--ink);line-height:1.2}.gtb th span{font-weight:500;color:var(--muted);font-size:10.5px}.gtb td{text-align:right;padding:7px 2px;border-bottom:1px solid var(--line);font-variant-numeric:tabular-nums}.gtb td:first-child{text-align:left;color:var(--muted);font-weight:500;padding-left:0}.gtb th.gt,.gtb td.gt{font-weight:700;background:rgba(127,150,160,.14)!important}#app.me .gtb,#app.me .tw .gtb{width:100%!important;min-width:0!important;table-layout:fixed}#app.me .gtb th,#app.me .gtb td,#app.me .tw .gtb th,#app.me .tw .gtb td{padding:7px 2px!important;font-size:13px!important;position:static!important;background:transparent;white-space:normal!important}#app.me .gtb th,#app.me .tw .gtb th{font-size:11.5px!important;padding:4px 2px 7px!important}#app.me .gtb td:first-child,#app.me .tw .gtb td:first-child{padding-left:0!important;font-size:12.5px!important}#app.me .gtb th.gt,#app.me .gtb td.gt,#app.me .tw .gtb th.gt,#app.me .tw .gtb td.gt{background:rgba(127,150,160,.14)!important}'+'#app.me .ah,#app.me .pex,#app.me .svc{background:transparent!important}#app.me label[for=myph],#app.me label[for=myph]+input+.btn{font-size:9.5px!important;padding:2px 8px!important;min-height:0!important;height:auto!important;line-height:1.3!important;border-radius:6px!important}';document.head.appendChild(st);})();
(function(){var st=document.createElement('style');st.textContent='.rank .top>span:first-child{flex:1;min-width:0}.vch{flex:none;display:flex;gap:5px;align-items:center;white-space:nowrap}.vch .chip{font-size:10px!important;padding:2px 7px!important;min-height:0!important;line-height:1.3!important;font-weight:600}';document.head.appendChild(st);})();
boot();

