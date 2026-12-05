
// ===== Faz 8: hafta tipine göre tahmini ACWR =====
var wkPK='td';
function dMap(aid,key){var m={};db.gps.filter(function(g){return g.a===aid&&g[key]!=null}).forEach(function(g){m[g.d]=(m[g.d]||0)+g[key]});return m;}
function lastData(){return db.gps.map(function(g){return g.d}).sort().slice(-1)[0]||'';}
function acwrEnd(aid,key,end,over){
  var m=dMap(aid,key);Object.keys(over).forEach(function(d){m[d]=over[d]});
  var ds=Object.keys(m).sort();if(!ds.length)return null;
  var d=ds[0],la=2/8,lc=2/29,ac=null,ch=null;
  while(d<=end){var x=m[d]||0;ac=ac==null?x:la*x+(1-la)*ac;ch=ch==null?x:lc*x+(1-lc)*ch;d=dAdd(d,1);}
  return ch>0?ac/ch:null;
}
function matchAvg(aid,key){var v=db.gps.filter(function(g){return g.a===aid&&isMR(g)}).map(mview).filter(function(g){return g[key]>0}).sort(function(x,y){return x.d<y.d?1:-1}).slice(0,3).map(function(g){return g[key]});return avgOf(v)||0;}
function projOver(aid,key,M,sc,ref,lastD){
  var over={},dm=dMap(aid,key),mk=matchAvg(aid,key);
  wkMatches().up.filter(function(m){return m<=M}).forEach(function(m){
    var R=wRange(wkType(m),key),pct=m===M?(sc==='lo'?R[0]:sc==='hi'?R[1]:(R[0]+R[1])/2):(R[0]+R[1])/2,tgt=ref[key]*pct/100,done=0,days=[],sw=0;
    for(var i=-wkN(m);i<=-1;i++){var d=dAdd(m,i);if(d<=lastD)done+=dm[d]||0;else if(TGL(mdLab(d)))days.push(d);}
    days.forEach(function(d){var q=TGL(mdLab(d))[key];sw+=(q[0]+q[1])/2});
    var need=Math.max(0,tgt-done);
    days.forEach(function(d){var q=TGL(mdLab(d))[key];over[d]=sw?need*((q[0]+q[1])/2)/sw:0;});
    if(m<M&&m>lastD)over[m]=mk;
  });
  return over;
}
function pcell(r){if(r==null)return '<td class="dim">-</td>';var b=band({r:r,n:99}),c=b[1];return '<td class="'+c+'"><b>'+r.toFixed(2)+'</b>'+(c==='c-ok'?'':'<br><span style="font-size:11px">'+b[0]+'</span>')+'</td>';}
function projHtml(){
  var wm=wkMatches(),M=wkM&&wm.list.indexOf(wkM)>-1?wkM:wm.up[0],isUp=wm.up.indexOf(M)>-1,key=wkPK,lastD=lastData(),end=dAdd(M,-1);
  var h='<h3 class="ct">Tahmini ACWR: '+WT[wkType(M)]+' haftası sonunda ('+trDate(end)+')</h3><label for="wk-pk">Ölçü</label><select id="wk-pk" onchange="wkPK=this.value;render()">'+WV.map(function(w){return '<option value="'+w[0]+'"'+(w[0]===key?' selected':'')+'>'+w[1]+'</option>'}).join('')+'</select>';
  var rows=act().map(function(a){var r=refFor(a.id);if(!r||!r[key])return null;
    var o={a:a,now:acwrEnd(a.id,key,lastD<end?lastD:end,{})};
    if(isUp){['lo','mid','hi'].forEach(function(sc){o[sc]=acwrEnd(a.id,key,end,projOver(a.id,key,M,sc,r,lastD))});}else o.fin=acwrEnd(a.id,key,end,{});
    return o;}).filter(Boolean).sort(function(x,y){return x.a.n.localeCompare(y.a.n,'tr')});
  if(!rows.length)return h+'<p class="dim">Hesaplanacak veri yok.</p>';
  if(isUp){
    var hot=rows.filter(function(r){return r.mid!=null&&r.mid>1.3}),hot2=rows.filter(function(r){return r.hi!=null&&r.hi>1.5});
    if(hot.length||hot2.length)h+='<div class="alert" style="margin-top:12px">'+(hot.length?'<b>Orta hedefte</b> ACWR 1,3 üstüne çıkacak: '+hot.map(function(r){return esc(r.a.n)+' ('+r.mid.toFixed(2)+')'}).join(', ')+'.':'')+(hot2.length?' <b>Üst hedefte</b> 1,5 üstüne çıkacak: '+hot2.map(function(r){return esc(r.a.n)+' ('+r.hi.toFixed(2)+')'}).join(', ')+'.':'')+'</div>';
    else h+='<p style="margin:12px 0 0">Bu hafta tipinde hiçbir sporcunun tahmini ACWR\'si 1,3\'ü geçmiyor.</p>';
    h+='<div class="tw"><table class="tb" style="min-width:380px"><thead><tr><th>Sporcu</th><th>Şimdi</th><th>Alt hedef</th><th>Orta hedef</th><th>Üst hedef</th></tr></thead><tbody>'+rows.map(function(r){return '<tr><td>'+esc(r.a.n)+'</td>'+pcell(r.now)+pcell(r.lo)+pcell(r.mid)+pcell(r.hi)+'</tr>'}).join('')+'</tbody></table></div>';
  }else h+='<p class="dim" style="margin:10px 0 0">Bu hafta geçmişte kaldı, aşağıda hafta sonundaki gerçekleşen ACWR görünüyor.</p><div class="tw"><table class="tb" style="min-width:300px"><thead><tr><th>Sporcu</th><th>Hafta sonu ACWR</th></tr></thead><tbody>'+rows.map(function(r){return '<tr><td>'+esc(r.a.n)+'</td>'+pcell(r.fin)+'</tr>'}).join('')+'</tbody></table></div>';
  return h+'<p class="dim" style="margin:8px 0 0">Tahmin varsayımları: kalan günlere hedef yük, günlük yüzde hedeflerinin oranında dağıtılır; izin gününde yük sıfırdır. Sonraki haftalar kendi hafta tipinin orta noktasında, aradaki maçlar sporcunun son 3 maç ortalamasında sayılır. Akut 7 gün, kronik 28 gün üstel ortalama. Tahmin bir plan kontrolüdür, sakatlık öngörüsü değildir.</p>';
}
var _vw=vWeek;
vWeek=function(){var h=_vw(),A='<h3 class="ct">Sporcu detayı (metrik değer)</h3>';return h.indexOf(A)>-1?h.replace(A,projHtml()+A):h;};
render();
