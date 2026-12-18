// ---- GPS sekmesi grafikleri
var cycOff=0;var gpsKey='td',GL={td:'Total Distance (m)',hsr:'HSR (m)',spr:'Sprint (m)',pl:'Player load',acc:'ACC (count)',dec:'DEC (count)',rs:'Sprint sayısı',hrv:'HRV (ms)',hr:'Avg HR',trimp:'TRIMP (nabız, Edwards)'};
var _vg=vGps;
vGps=function(){
  var h=_vg();if(!db.gps.length)return h;
  var c='<div class="grp"><h2>Grafikler</h2><label for="gk">Ölçü</label><select id="gk" onchange="gpsKey=this.value;render()">'+Object.keys(GL).map(function(k){return '<option value="'+k+'"'+(k===gpsKey?' selected':'')+'>'+GL[k]+'</option>'}).join('')+'</select>';
  var rows=db.gps.filter(function(g){return g.d===gpsDate&&g[gpsKey]!=null&&ath(g.a)}).map(function(g){return {a:ath(g.a),v:g[gpsKey]}}).sort(function(x,y){return y.v-x.v}),mx=Math.max.apply(null,rows.map(function(r){return r.v}))||1;
  if(rows.length)c+='<h3 class="ct">'+dlabel(gpsDate)+', sporcu bazında</h3>'+rows.map(function(r){return '<div class="rank"><div class="top"><span>'+esc(r.a.n)+'</span><b>'+n0(r.v)+'</b></div><div class="bar"><i style="width:'+(r.v/mx*100).toFixed(1)+'%"></i></div></div>'}).join('');
  var cw=dAdd(wkStartOf(gpsDate),7*cycOff),cd=[0,1,2,3,4,5,6].map(function(n){return dAdd(cw,n);});
  var vals=cd.map(function(d){var v=db.gps.filter(function(g){return g.d===d&&g[gpsKey]!=null&&!isInj(ath(g.a))&&!exAv(g.a,g.d)}).map(function(g){return g[gpsKey]});return v.length?v.reduce(function(x,y){return x+y},0)/v.length:0;});
  c+='<h3 class="ct">Haftalık döngü: MD günlerine göre takım ortalaması</h3><div class="gwk" style="margin-bottom:6px"><button class="gwb" aria-label="Önceki hafta" onclick="cycOff--;render()">‹</button><div class="gch"><b>'+(cycOff===0?'Seçili hafta':(cycOff===-1?'Önceki hafta':Math.abs(cycOff)+' hafta önce'))+'</b><span>'+trDate(cw)+' - '+trDate(dAdd(cw,6))+' (Per-Çar)</span></div><button class="gwb" aria-label="Sonraki hafta" '+(cycOff>=0?'disabled':'onclick="cycOff++;render()"')+'>›</button></div>'+colChart(vals,cd.map(function(d){return MDT[wd(d)]}),'var(--accent)',CC.ink,CC.grid)+'<p class="dim" style="margin:0">Sadece bu haftanın verileri, perşembeden çarşambaya. Maç günü çarşamba. Sakat sporcular hariç.</p>';
  return h+c+'</div>';
};

