// ---- Raporlarda test tarihleri
function histTable(a,max,rep,filt){
  if(!rep){
    var bd={};db.records.filter(function(r){return r.a===a.id}).forEach(function(r){bd[r.d]=Object.assign(bd[r.d]||{},derive(r.v));});
    series(a.id,'asr').forEach(function(p){if(bd[p.d])bd[p.d].asr=p.v;});
    var dd=Object.keys(bd).sort().reverse().slice(0,max);if(!dd.length)return '';
    var cols=[];T.forEach(function(g){g.m.forEach(function(k){if(cols.indexOf(k)<0&&!(filt&&hideK(k))&&dd.some(function(d){return bd[d][k]!=null}))cols.push(k);});});
    if(!cols.length)return '';
    var th='<tr><th style="position:sticky;left:0;background:var(--bg);z-index:1">Tarih</th>'+cols.map(function(k){return '<th style="white-space:nowrap">'+M[k][0]+(M[k][1]?'<br><span class="dim">'+M[k][1]+'</span>':'')+'</th>'}).join('')+'</tr>';
    var tr=dd.map(function(d){return '<tr><td style="position:sticky;left:0;background:var(--bg);white-space:nowrap">'+trDate(d)+'</td>'+cols.map(function(k){return '<td>'+(bd[d][k]!=null?fmt(k,bd[d][k]):'-')+'</td>'}).join('')+'</tr>'}).join('');
    return '<h3 class="ct" style="margin-top:18px">Test geçmişi</h3><div class="tw"><table class="tb" style="min-width:'+(110+cols.length*84)+'px"><thead>'+th+'</thead><tbody>'+tr+'</tbody></table></div><p class="dim" style="margin:4px 0 0">Her satır bir test günü, en yenisi üstte. Yeni veri girdikçe satır eklenir, eskiler silinmez. Tabloyu sağa kaydırarak tüm testleri görebilirsin.</p>';
  }
  var by={};db.records.filter(function(r){return r.a===a.id}).forEach(function(r){by[r.d]=Object.assign(by[r.d]||{},derive(r.v));});
  series(a.id,'asr').forEach(function(p){if(by[p.d])by[p.d].asr=p.v;});
  var ds=Object.keys(by).sort().slice(-max);if(!ds.length)return '';
  var rows='';
  T.forEach(function(g){g.m.forEach(function(k){
    if(!ds.some(function(d){return by[d][k]!=null}))return;
    rows+='<tr><td>'+M[k][0]+(M[k][1]?' ('+M[k][1]+')':'')+'</td>'+ds.map(function(d){return '<td>'+(by[d][k]!=null?fmt(k,by[d][k]):'-')+'</td>'}).join('')+'</tr>';});});
  if(!rows)return '';
  var tb='<table'+(rep?'':' class="tb" style="min-width:'+(200+ds.length*70)+'px"')+'><thead><tr><th>Ölçüm</th>'+ds.map(function(d){return '<th>'+trDate(d).slice(0,6)+trDate(d).slice(8)+'</th>'}).join('')+'</tr></thead><tbody>'+rows+'</tbody></table>';
  return rep?'<h2>Test geçmişi (tarihe göre)</h2>'+tb:'<h3 class="ct" style="margin-top:18px">Test geçmişi</h3><div class="tw">'+tb+'</div><p class="dim" style="margin:4px 0 0">Her test kendi tarihinde saklanır, yeni test eski testin üzerine yazılmaz.</p>';
}
var _arD=athRep;
athRep=function(a){
  var h=_arD(a);
  T.forEach(function(g){g.m.forEach(function(k){var s=series(a.id,k);if(!s.length)return;var l=s[s.length-1],pv=s.length>1?s[s.length-2]:null;
    var key='<tr><td>'+M[k][0]+'</td><td>'+fmt(k,l.v)+' '+M[k][1]+'</td>';
    h=h.replace(key,key+'<td>'+trDate(l.d)+(pv?' <span class="m">(önceki '+trDate(pv.d)+')</span>':'')+'</td>');});});
  h=h.replace('<th>Ölçüm</th><th>Değer</th>','<th>Ölçüm</th><th>Değer</th><th>Test tarihi</th>');
  var ht=histTable(a,6,true),mk='<h2>Yük ve risk</h2>',i=h.indexOf(mk);
  if(ht){if(i<0)i=h.lastIndexOf('<div class="ft">');if(i>-1)h=h.slice(0,i)+ht+h.slice(i);}
  return h;
};
var _trD=teamRep;
teamRep=function(){
  var h=_trD(),i=h.indexOf('<h2>Test özeti'),j=h.indexOf('</table>',i),cl='';
  if(i<0)return h;
  if(j<0){j=h.indexOf('<div class="ft">',i);if(j<0)j=h.length;cl='</tbody></table>';}
  var sec=h.slice(i,j);
  sec=sec.replace('<th>Ölçüm</th>','<th>Ölçüm</th><th>Son test</th>');
  T.forEach(function(g){g.m.forEach(function(k){
    var ds=act().map(function(a){var s=series(a.id,k);return s.length?s[s.length-1].d:null}).filter(function(x){return x});if(!ds.length)return;
    ds.sort();sec=sec.replace('<tr><td>'+M[k][0]+'</td>','<tr><td>'+M[k][0]+'</td><td>'+trDate(ds[ds.length-1])+'</td>');});});
  return h.slice(0,i)+sec+cl+h.slice(j);
};
var _vpH=vProfile;
vProfile=function(){
  var h=_vpH(),a=ath(selA);
  if(view!=='profile'||!a||ROLE!=='coach')return h;
  var ht=histTable(a,80,false),K='<div class="grp"><h2>Kayıtlar</h2>',i=h.indexOf(K);
  if(!ht)return h;
  return i>-1?h.slice(0,i)+ht+h.slice(i):h+ht;
};

