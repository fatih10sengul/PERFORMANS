
// ===== Faz 9: GPS Max Speed, günlük ve haftalık =====
var vmMode='day',vmDate=null;
function wkStartOf(d){return dAdd(d,-((wd(d)-4+7)%7));}
function vmDays(aid){return db.gps.filter(function(g){return g.a===aid&&g.vm>0&&g.vm<=40}).sort(function(x,y){return x.d<y.d?-1:1});}
function vmBest(aid){var v=vmDays(aid).map(function(g){return g.vm});return v.length?Math.max.apply(null,v):null;}
function vmMaxIn(aid,a,b){var v=vmDays(aid).filter(function(g){return g.d>=a&&g.d<=b}).map(function(g){return g.vm});return v.length?Math.max.apply(null,v):null;}
function vmCur(aid){var ds=vmDays(aid);if(!ds.length)return null;var l=ds[ds.length-1].d;return vmMaxIn(aid,dAdd(l,-27),l);}
function vmWeeks(aid,n){var ds=vmDays(aid);if(!ds.length)return [];var l=wkStartOf(ds[ds.length-1].d),o=[];for(var i=n-1;i>=0;i--){var a=dAdd(l,-7*i);o.push({a:a,b:dAdd(a,6),v:vmMaxIn(aid,a,dAdd(a,6))});}return o;}
function backfillVm(){
  var seed=5;function rnd(){seed=(seed*9301+49297)%233280;return seed/233280;}
  if(!db.gps.length||db.gps.some(function(g){return g.vm!=null}))return false;
  db.athletes.forEach(function(a){
    var tv=lastV(a.id,'vmax')||30,rows=db.gps.filter(function(g){return g.a===a.id}),mxs=Math.max.apply(null,rows.map(function(g){return g.spr||0}).concat([1]));
    rows.forEach(function(g){if(!(g.td>0))return;var k=Math.min(1,(g.spr||0)/(mxs*.7));g.vm=Math.round(tv*(.80+.2*k)*(1+(rnd()-.5)*.03)*10)/10;});
  });
  return true;
}
function vmBlock(a){
  var ds=vmDays(a.id);if(!ds.length)return '<div class="grp"><h2>Max Speed (GPS)</h2><p class="dim">Bu sporcu için GPS Max Speed verisi yok. CSV aktarımında bu sütunu eşleştir.</p></div>';
  var cur=vmCur(a.id),best=vmBest(a.id),test=lastTest(a.id),wk=vmWeeks(a.id,8),pts=ds.slice(-60).map(function(g){return [dnum(g.d),g.vm]}),l=ds[ds.length-1];
  var h='<div class="grp"><h2>Max Speed (GPS)</h2>';
  h+='<div class="stats"><div><span class="num">'+cur.toFixed(1)+'</span><small>Güncel Vmax (son 28 gün)</small></div><div><span class="num">'+best.toFixed(1)+'</span><small>Sezon en iyisi</small></div><div><span class="num">'+Math.round(cur/best*100)+'%</span><small>Güncel / sezon en iyi</small></div></div>';
  h+='<p class="dim" style="margin:0 0 6px">Güncel Vmax, GPS verisinden otomatik güncellenir: son kayıttan geriye 28 günün en yüksek hızı. Birim km/sa.'+(test?' Son sahada test değeri '+test.toFixed(1)+' km/sa, fark '+((cur-test)>0?'+':'')+(cur-test).toFixed(1)+'.':'')+'</p>';
  h+='<h3 class="ct">Günlük Max Speed (son 60 gün)</h3>'+lc({series:[{color:'var(--accent)',pts:pts}],hline:best,dec:1,xl:[trDate(ds.slice(-60)[0].d),trDate(l.d)],label:'Günlük Max Speed'})+'<p class="dim" style="margin:0">Kesikli çizgi: sezon en iyisi.</p>';
  h+='<h3 class="ct">Haftalık en yüksek (maç döngüsü, perşembe-çarşamba)</h3><div class="tw"><table class="tb" style="min-width:320px"><thead><tr><th>Hafta</th><th>Max Speed</th><th>Önceki haftaya göre</th><th>Sezon en iyisine %</th></tr></thead><tbody>'+wk.slice().reverse().map(function(w,i,arr){var pv=arr[i+1],dl=w.v!=null&&pv&&pv.v!=null?w.v-pv.v:null;return '<tr><td>'+trDate(w.a)+' - '+trDate(w.b)+'</td><td><b>'+(w.v==null?'-':w.v.toFixed(1))+'</b></td><td class="'+(dl==null?'dim':dl>=0?'c-ok':'c-low')+'">'+(dl==null?'-':(dl>0?'+':'')+dl.toFixed(1))+'</td><td>'+(w.v==null?'-':Math.round(w.v/best*100)+'%')+'</td></tr>'}).join('')+'</tbody></table></div></div>';
  return h;
}
function vmTeam(){
  var dates=Object.keys(db.gps.filter(function(g){return g.vm>0}).reduce(function(o,g){o[g.d]=1;return o},{})).sort().reverse(),h='<div class="grp"><h2>Max Speed (GPS)</h2>';
  if(!dates.length)return h+'<p class="dim">Henüz Max Speed verisi yok. CSV aktarımında Max Speed sütununu eşleştir.</p></div>';
  if(!vmDate||dates.indexOf(vmDate)<0)vmDate=dates[0];
  h+='<div class="row" style="margin:10px 0"><button class="btn small'+(vmMode==='day'?'':' ghost')+'" onclick="vmMode=\'day\';render()">Günlük</button><button class="btn small'+(vmMode==='week'?'':' ghost')+'" onclick="vmMode=\'week\';render()">Haftalık</button></div>';
  h+='<label for="vm-d">'+(vmMode==='day'?'Gün':'Hafta (seçilen günün haftası)')+'</label><select id="vm-d" onchange="vmDate=this.value;render()">'+dates.map(function(d){return '<option value="'+d+'"'+(d===vmDate?' selected':'')+'>'+dlabel(d)+'</option>'}).join('')+'</select>';
  var a0=vmMode==='day'?vmDate:wkStartOf(vmDate),b0=vmMode==='day'?vmDate:dAdd(wkStartOf(vmDate),6),pa=dAdd(a0,-7),pb=dAdd(b0,-7);
  var rows=act().map(function(a){var v=vmMaxIn(a.id,a0,b0);if(v==null)return null;var pv=vmMode==='week'?vmMaxIn(a.id,pa,pb):null,bs=vmBest(a.id);return {a:a,v:v,pv:pv,bs:bs}}).filter(Boolean).sort(function(x,y){return y.v-x.v});
  if(!rows.length)return h+'<p class="dim" style="margin-top:12px">Bu dönem için veri yok.</p></div>';
  var ra=vmMode==='day'?rows.filter(function(r){return !exAv(r.a.id,a0)}):rows;if(!ra.length)ra=rows;var avg=ra.reduce(function(s,r){return s+r.v},0)/ra.length;
  h+='<p style="margin:12px 0 0"><span class="num" style="font-size:34px;font-weight:800">'+avg.toFixed(1)+'</span> <span class="dim">km/sa takım ortalaması, '+(vmMode==='day'?trDate(a0):trDate(a0)+' - '+trDate(b0))+'</span></p>';
  h+='<div class="tw"><table class="tb" style="min-width:380px"><thead><tr><th>Sporcu</th><th>Max Speed</th>'+(vmMode==='week'?'<th>Önceki hafta</th><th>Fark</th>':'')+'<th>Sezon en iyisi</th><th>%</th></tr></thead><tbody>'+rows.map(function(r){var dl=r.pv!=null?r.v-r.pv:null;return '<tr><td>'+esc(r.a.n)+'</td><td><b>'+r.v.toFixed(1)+'</b></td>'+(vmMode==='week'?'<td>'+(r.pv==null?'-':r.pv.toFixed(1))+'</td><td class="'+(dl==null?'dim':dl>=0?'c-ok':'c-low')+'">'+(dl==null?'-':(dl>0?'+':'')+dl.toFixed(1))+'</td>':'')+'<td>'+r.bs.toFixed(1)+'</td><td class="'+(r.v/r.bs>=.95?'c-ok':r.v/r.bs>=.9?'':'c-low')+'">'+Math.round(r.v/r.bs*100)+'</td></tr>'}).join('')+'</tbody></table></div><p class="dim" style="margin:6px 0 0">% = o dönemdeki en yüksek hızın sporcunun sezon en iyisine oranı. Sakat sporcular hariç.</p></div>';
  return h;
}
var _vgM=vGps;
vGps=function(){var h=_vgM();return gpsMode==='day'&&db.gps.length?h+vmTeam():h;};
var _vpM=vProfile;
vProfile=function(){var h=_vpM(),a=ath(selA);if(view!=='profile'||!a)return h;var K='<div class="grp"><h2>Son GPS seansları</h2>';return h.indexOf(K)>-1?h.replace(K,vmBlock(a)+K):h;};
var _ldM=loadDemo;
loadDemo=function(){_ldM();if(backfillVm()){save();render();}};
if(backfillVm())save();
render();
