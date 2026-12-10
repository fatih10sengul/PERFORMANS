// ---- Rapor: günlük GPS tablosu ve haftalık mutlak hedefler
var RGD=null;
var RGC=[['min','Süre (dk)'],['td','Toplam mesafe (m)'],['hsr','HSR (m)'],['spr','Sprint (m)'],['acc','ACC'],['dec','DEC'],['pl','PL'],['vm','Maks. hız']];
function rGps(){
  var ds=Object.keys(db.gps.reduce(function(o,g){o[g.d]=1;return o;},{})).sort().reverse();
  var h='<div class="grp" style="margin-top:14px"><h2 style="margin:0 0 8px">GPS verileri</h2>';
  if(!ds.length)return h+'<p class="dim">Henüz GPS verisi yüklenmedi. GPS menüsündeki Veri yükle sayfasından günlük dosyayı yükle.</p></div>';
  if(!RGD||ds.indexOf(RGD)<0)RGD=ds[0];
  var lab=mdLab(RGD),J=db.jersey||{};
  h+='<select class="rpt-tabs" aria-label="Gün" onchange="RGD=this.value;render()">'+ds.slice(0,40).map(function(d){return '<option value="'+d+'"'+(d===RGD?' selected':'')+'>'+dlabel(d)+'</option>';}).join('')+'</select>';
  var rows=db.athletes.filter(function(a){return !a.arch;}).map(function(a){return {a:a,rec:db.gps.filter(function(g){return g.a===a.id&&g.d===RGD;})[0],rf:refT(a.id,RGD)};});
  var have=rows.filter(function(r){return r.rec;}),miss=rows.filter(function(r){return !r.rec;}),haveX=have.filter(function(r){return !exAv(r.a.id,RGD);});
  have.sort(function(x,y){var nx=parseInt(J[x.a.id],10),ny=parseInt(J[y.a.id],10);return (isNaN(nx)?999:nx)-(isNaN(ny)?999:ny)||x.a.n.localeCompare(y.a.n,'tr');});
  function cell(r,k){
    var v=r.rec[k];if(v==null)return '<td class="dim">-</td>';
    var fmt=k==='vm'?String(Math.round(v*10)/10).replace('.',','):n0(v);
    var p=r.rf&&r.rf[k]&&TV.some(function(t){return t[0]===k;})?v/r.rf[k]*100:null;
    var st=p!=null&&TG()[lab]?stOf(lab,k,p):null;
    return '<td class="'+(st?ST[st][1]:'')+'"><b>'+fmt+'</b>'+(p!=null?'<br><span style="font-size:11px">%'+Math.round(p)+'</span>':'')+'</td>';
  }
  h+='<p class="dim" style="margin:8px 0">'+esc(lab||'')+' · '+have.length+' oyuncu ölçüldü. Altındaki yüzde, oyuncunun en iyi maç değerine göre oranıdır.'+(TG()[lab]?' Renk: yeşil hedefte, mavi eksik, kırmızı fazla.':'')+'</p>';
  var avg='<tr class="avg"><td>Takım ortalaması</td>'+RGC.map(function(c){var k=c[0],vs=haveX.map(function(r){return r.rec[k];}).filter(function(x){return x!=null;}),m=avgOf(vs);if(m==null)return '<td class="dim">-</td>';var ps=haveX.map(function(r){return r.rf&&r.rf[k]&&r.rec[k]!=null&&TV.some(function(t){return t[0]===k;})?r.rec[k]/r.rf[k]*100:null;}).filter(function(x){return x!=null;}),pm=avgOf(ps),st=pm!=null&&TG()[lab]?stOf(lab,k,pm):null;return '<td class="'+(st?ST[st][1]:'')+'"><b>'+(k==='vm'?String(Math.round(m*10)/10).replace('.',','):n0(m))+'</b>'+(pm!=null?'<br><span style="font-size:11px">%'+Math.round(pm)+'</span>':'')+'</td>';}).join('')+'</tr>';
  h+='<div class="tw"><table class="tb rpt-t" style="min-width:700px"><thead><tr><th>Sporcu</th>'+RGC.map(function(c){return '<th>'+c[1]+'</th>';}).join('')+'</tr></thead><tbody>'+avg+have.map(function(r){return '<tr><td>'+esc(J[r.a.id]?J[r.a.id]+' · ':'')+esc(r.a.n)+'</td>'+RGC.map(function(c){return cell(r,c[0]);}).join('')+'</tr>';}).join('')+'</tbody></table></div>';
  if(miss.length)h+='<p class="dim" style="margin:8px 0 0">Bu gün verisi olmayan: '+miss.map(function(r){return esc(pSur(r.a));}).join(', ')+'</p>';
  return h+'</div>';
}
function vWk(){
  if(!db.gps.length)return '';
  var wm=wkMatches(),M=wm.up[0],t=wkType(M),b0=dAdd(M,-1),a0=dAdd(M,-wkN(M)),done=today()>=M;
  var h='<div class="grp" style="margin-top:14px"><h2 style="margin:0 0 4px">Haftalık hedef</h2><p class="dim" style="margin:0 0 8px">'+trDate(M)+' maçı öncesi hafta ('+trDate(a0)+' - '+trDate(b0)+'). Hedefler, oyuncunun en iyi maç değerinin yüzdesinden hesaplanır.</p>';
  h+='<div class="row rpt-tabs" style="gap:6px;margin:0 0 10px">'+Object.keys(WT).map(function(k){return '<button class="btn small'+(t===k?'':' ghost')+'" aria-pressed="'+(t===k)+'" onclick="setWkType(\''+M+'\',\''+k+'\')">'+WT[k]+'</button>';}).join('')+'</div>';
  var J=db.jersey||{},rows=db.athletes.filter(function(a){return !a.arch;}).map(function(a){return {a:a,rf:refT(a.id,b0)};}).filter(function(r){return r.rf;});
  rows.sort(function(x,y){var nx=parseInt(J[x.a.id],10),ny=parseInt(J[y.a.id],10);return (isNaN(nx)?999:nx)-(isNaN(ny)?999:ny)||x.a.n.localeCompare(y.a.n,'tr');});
  if(!rows.length)return h+'<p class="dim">Hedef için maç verisi gerekli. Maç verisi olan oyuncu yok.</p></div>';
  h+='<div class="tw"><table class="tb rpt-t" style="min-width:560px"><thead><tr><th>Sporcu</th>'+WV.map(function(w){return '<th>'+w[2]+'<br><span style="font-size:10px;font-weight:400">hedef / yapılan</span></th>';}).join('')+'</tr></thead><tbody>'+rows.map(function(r){
    return '<tr><td>'+esc(J[r.a.id]?J[r.a.id]+' · ':'')+esc(r.a.n)+'</td>'+WV.map(function(w){
      var k=w[0],rf=r.rf[k];if(!rf)return '<td class="dim">-</td>';
      var R=wRange(t,k),lo=rf*R[0]/100,hi=rf*R[1]/100,dn=wkSum(r.a.id,M,k),st=wkStat(R[0],R[1],dn/rf*100,done);
      return '<td class="'+WST[st][1]+'">'+n0(lo)+'-'+n0(hi)+'<br><b>'+n0(dn)+'</b></td>';
    }).join('')+'</tr>';}).join('')+'</tbody></table></div><p class="dim" style="margin:8px 0 0">Üstteki değer hedef aralığı, kalın değer o haftanın şu ana kadar yapılan toplamıdır. Yeşil hedefte, mavi eksik, kırmızı fazla.</p></div>';
  return h;
}

