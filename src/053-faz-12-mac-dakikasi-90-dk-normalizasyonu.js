
// ===== Faz 12: maç dakikası, 90 dk normalizasyonu, pozisyon referansı =====
var P90K=['td','hsr','spr','acc','dec','pl'];
function normOn(){return db.refNorm!==false;}
function minTh(){return db.minTh>0?db.minTh:45;}
function setNorm(v){db.refNorm=(v==='on');save();render();}
function setMinTh(v){db.minTh=parseInt(v,10)||45;save();render();}
function mrecs(aid,upTo){return db.gps.filter(function(g){return g.a===aid&&isMR(g)}).map(mview).filter(function(g){return g.td>0&&(!upTo||g.d<=upTo)}).sort(function(x,y){return x.d<y.d?1:-1});}
function hasMin(g){return g.min>0;}
function n90(g,k){return g.min>=90?g[k]:g[k]/g.min*90;}
function pm90(g,k){if(g[k]==null)return null;return (normOn()&&hasMin(g))?n90(g,k):g[k];}
function mEligible(g){return !normOn()||!hasMin(g)||g.min>=minTh();}
function ownRef(aid,upTo){
  var ms=mrecs(aid,upTo).filter(mEligible);if(!ms.length)return null;
  var use=refMode==='last'?ms.slice(0,1):refMode==='max3'?ms.slice(0,3):ms,r={};
  TV.forEach(function(t){var v=use.map(function(g){return pm90(g,t[0])}).filter(function(x){return x!=null&&x>0});r[t[0]]=v.length?Math.max.apply(null,v):null;});
  return r;
}
function posRef(aid,upTo){
  var a=ath(aid);if(!a||!a.p)return null;
  var refs=db.athletes.filter(function(x){return x.p===a.p&&x.id!==aid&&!isInj(x)}).map(function(x){return ownRef(x.id,upTo)}).filter(Boolean);
  if(!refs.length)return null;
  var r={_pos:true};TV.forEach(function(t){var v=refs.map(function(o){return o[t[0]]}).filter(function(x){return x!=null});r[t[0]]=v.length?v.reduce(function(x,y){return x+y},0)/v.length:null;});
  return r;
}
refFor=function(aid,upTo){
  var r=ownRef(aid,upTo);if(r)return r;
  if(!normOn()||db.refPos===false)return null;
  return posRef(aid,upTo);
};
function setMin(id,v){
  var g=db.gps.find(function(x){return x.id===id});if(!g)return;
  var n=parseFloat(String(v).replace(',','.'));
  if(!isFinite(n)||n<=0){delete g.min;}else g.min=Math.min(130,Math.round(n));
  save();render();
}
function seedMin(){
  var seed=77;function rnd(){seed=(seed*9301+49297)%233280;return seed/233280;}
  var n=0;
  db.athletes.forEach(function(a,ix){
    db.gps.filter(function(g){return g.a===a.id&&isMR(g)&&g.td>0&&g.min==null}).sort(function(x,y){return x.d<y.d?-1:1}).forEach(function(g){
      var m=(a.p==='Kaleci'||ix%4===0||rnd()<.55)?90:Math.round(20+rnd()*65);
      g.min=m;n++;
      if(m<90){var f=m/90*(1+(90-m)/90*.06);['td','hsr','spr','pl','acc','dec','rs','hml'].forEach(function(k){if(g[k]!=null)g[k]=Math.round(g[k]*f)});}
    });
  });
  save();return n;
}
function demoMin(){var n=seedMin();render();toast(n+' maça örnek dakika yazıldı');}
var _ld12=loadDemo;
loadDemo=function(){_ld12();seedMin();render();};
// hedef ekranına ayarlar
var _vt12=vTarget;
vTarget=function(){
  var h=_vt12(),M2='seçeneğini dene.</p>';
  var c='<label for="rn">Maç dakikası normalizasyonu</label><select id="rn" onchange="setNorm(this.value)"><option value="on"'+(normOn()?' selected':'')+'>Açık: referans 90 dk değerine çevrilir</option><option value="off"'+(normOn()?'':' selected')+'>Kapalı: ham maç değeri</option></select>'+
    (normOn()?'<label for="rt">Referansa girmek için en az dakika</label><select id="rt" onchange="setMinTh(this.value)">'+[30,45,60,75].map(function(x){return '<option value="'+x+'"'+(x===minTh()?' selected':'')+'>'+x+' dk</option>'}).join('')+'</select>':'')+
    '<p class="dim" style="margin:6px 0 0">Dakikası girilmiş maçta değer ÷ dakika × 90 ile hesaplanır. Dakikası boş maç tam maç sayılır. Eşiğin altındaki kısa süreler referansa girmez. Kendi referansı olmayan sporcuda pozisyon ortalaması kullanılır.</p>';
  return h.indexOf(M2)>-1?h.replace(M2,M2+c):h;
};
// profil: maç dakikaları
function minBlock(a){
  var ms=mrecs(a.id);if(!ms.length)return '';
  var tot=ms.reduce(function(s,g){return s+(hasMin(g)?g.min:0)},0),nm=ms.filter(hasMin).length;
  var own=ownRef(a.id),src=own?'kendi maçlarından':(normOn()&&posRef(a.id)?'pozisyon ortalaması ('+esc(a.p)+')':'yok');
  var h='<div class="grp"><h2>Maç dakikaları</h2><p style="margin:6px 0">Dakikası girilen maç: <b>'+nm+'</b> / '+ms.length+' · Toplam: <b>'+n0(tot)+' dk</b>'+(nm?' · Ortalama: <b>'+Math.round(tot/nm)+' dk</b>':'')+'<br><span class="dim">Referans kaynağı: '+src+'</span></p>';
  h+='<div class="tw"><table class="tb" style="min-width:420px"><thead><tr><th>Maç</th><th>Dk</th><th>Total Dist.</th><th>HSR</th><th>Sprint</th><th>ACC</th><th>DEC</th></tr></thead><tbody>'+ms.slice(0,8).map(function(g){
    var ok=hasMin(g);function c(k){if(g[k]==null)return '<td class="dim">-</td>';return '<td><b>'+n0(g[k])+'</b>'+(ok&&g.min<90?'<br><span class="dim" style="font-size:11px;white-space:nowrap">/90: '+n0(n90(g,k))+'</span>':'')+'</td>'}
    return '<tr><td>'+trDate(g.d)+'</td><td>'+(ok?g.min:'-')+(ok&&g.min<minTh()&&normOn()?' <span class="dim">(kısa)</span>':'')+'</td>'+c('td')+c('hsr')+c('spr')+c('acc')+c('dec')+'</tr>';}).join('')+'</tbody></table></div><p class="dim" style="margin:6px 0 0">Kalın sayı sporcunun kendi ham değeri. Altındaki "/90" değeri, dakikaya oranlanıp 90 dakikaya çevrilmiş halidir. Dakikası boş maçlarda sadece ham değer görünür.</p></div>';
  return h;
}
var _vp12=vProfile;
vProfile=function(){
  var h=_vp12(),a=ath(selA);if(view!=='profile'||!a)return h;
  var b=minBlock(a);if(!b)return h;
  var K='<div class="grp"><h2>Son GPS seansları</h2>';
  return h.indexOf(K)>-1?h.replace(K,b+K):h+b;
};
// GPS sekmesi: maç günü kartı
function matchCard(date){
  var rows=db.gps.filter(function(g){return g.d===date&&ath(g.a)}).map(function(g){var mt=db.gpsMt&&db.gpsMt[g.a+'|'+g.d],v=mview(g),tl=0;if(mt)tl=mt.td!=null?Math.max(0,(g.td||0)-mt.td):(g.td||0);v._tl=tl;return v;}).filter(function(g){return g.td!=null||g._tl>0}).sort(function(x,y){return (y.td||0)-(x.td||0)||(y._tl||0)-(x._tl||0)});
  var anyMin=db.gps.some(hasMin),anyTl=rows.some(function(g){return g._tl>0});
  var h='<div class="grp"><h2>Maç dakikaları: '+dlabel(date)+'</h2>';
  h+='<div class="tw"><table class="tb"><thead><tr><th>Sporcu</th><th>Dk</th><th>Total Dist.</th>'+(anyTl?'<th style="color:#e5484d">Telafi TD</th>':'')+'<th>TD / 90</th><th>HSR / 90</th><th>Sprint / 90</th><th>ACC / 90</th><th>DEC / 90</th><th>PL / 90</th></tr></thead><tbody>';
  rows.forEach(function(g){var ok=hasMin(g),a=ath(g.a);
    function c(k){return '<td>'+(ok&&g[k]!=null?n0(n90(g,k)):'-')+'</td>'}
    var tlc=anyTl?'<td style="color:#e5484d;font-weight:700">'+(g._tl>0?n0(g._tl):'-')+'</td>':'';
    h+='<tr><td>'+esc(a.n)+'</td><td>'+(g.td!=null?'<input type="number" min="0" max="130" inputmode="numeric" value="'+(ok?g.min:'')+'" placeholder="dk" aria-label="'+esc(a.n)+' dakika" style="width:64px;padding:6px" onchange="setMin(\''+g.id+'\',this.value)">':'<span class="dim">-</span>')+'</td><td>'+(g.td!=null?n0(g.td):'-')+'</td>'+tlc+c('td')+c('hsr')+c('spr')+c('acc')+c('dec')+c('pl')+'</tr>';});
  h+='</tbody></table></div><p class="dim" style="margin-top:8px">Oynanan dakikayı yaz. 90 dakikadan az oynayanların değerleri 90 dakikaya çevrilir, 90 ve üstü olanlarda ham değer kullanılır. Telafi yapanların değeri ayrı kırmızı sütunda görünür. CSV içe aktarırken "Süre (dakika)" sütununu eşleştirirsen dakikalar kendiliğinden gelir.</p>';
  // sezon dakikaları
  var st=db.athletes.map(function(a){var ms=mrecs(a.id),mm=ms.filter(hasMin);return {a:a,n:ms.length,k:mm.length,t:mm.reduce(function(s,g){return s+g.min},0)}}).filter(function(r){return r.n}).sort(function(x,y){return y.t-x.t});
  if(anyMin)h+='<h3 class="ct">Sezon dakikaları</h3><div class="tw"><table class="tb"><thead><tr><th>Sporcu</th><th>Maç</th><th>Toplam dk</th><th>Ort. dk</th></tr></thead><tbody>'+st.map(function(r){return '<tr><td>'+esc(r.a.n)+(isInj(r.a)?' <span class="dim">(sakat)</span>':'')+'</td><td>'+r.k+'</td><td>'+n0(r.t)+'</td><td>'+(r.k?Math.round(r.t/r.k):'-')+'</td></tr>'}).join('')+'</tbody></table></div>';
  // pozisyon referansı
  var ps={};db.athletes.filter(function(a){return !isInj(a)}).forEach(function(a){var o=ownRef(a.id);if(o){(ps[a.p]=ps[a.p]||[]).push(o)}});
  var pk=Object.keys(ps);
  if(pk.length)h+='<h3 class="ct">Pozisyon referansı (90 dk, ortalama)</h3><div class="tw"><table class="tb"><thead><tr><th>Pozisyon</th><th>Sporcu</th><th>Total Dist.</th><th>HSR</th><th>Sprint</th><th>ACC</th><th>DEC</th><th>PL</th></tr></thead><tbody>'+pk.map(function(p){var L=ps[p];return '<tr><td>'+esc(p)+'</td><td>'+L.length+'</td>'+P90K.map(function(k){var v=L.map(function(o){return o[k]}).filter(function(x){return x!=null});return '<td>'+(v.length?n0(v.reduce(function(x,y){return x+y},0)/v.length):'-')+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table></div><p class="dim" style="margin-top:8px">Her sporcunun kendi referansının (en yüksek 90 dk değeri) pozisyon ortalamasıdır. Sakat sporcular hariç. Kendi maç verisi olmayan sporcuda hedefler bu ortalamaya göre hesaplanır.</p>';
  return h+'</div>';
}
var _vg12=vGps;
vGps=function(){
  var h=_vg12();
  if(gpsMode!=='day'||!db.gps.length||!gpsDate||wd(gpsDate)!==3)return h;
  var c=matchCard(gpsDate),m='<div class="grp"><h2>Hafta toplamı';
  return h.indexOf(m)>-1?h.replace(m,c+m):h+c;
};
// sporcu PDF raporu: maç dakikaları
var _ar12=athRep;
athRep=function(a){
  var h=_ar12(a),ms=mrecs(a.id).filter(hasMin).slice(0,6);
  if(!ms.length)return h;
  var t='<h2>Maç dakikaları (90 dk değerleri)</h2><table><thead><tr><th>Maç</th><th>Dk</th><th>TD / 90</th><th>HSR / 90</th><th>Sprint / 90</th><th>ACC / 90</th><th>DEC / 90</th></tr></thead><tbody>'+ms.map(function(g){function c(k){return '<td>'+n0(n90(g,k))+'</td>'}return '<tr><td>'+trDate(g.d)+'</td><td>'+g.min+'</td>'+c('td')+c('hsr')+c('spr')+c('acc')+c('dec')+'</tr>'}).join('')+'</tbody></table>';
  var k=h.lastIndexOf('<div class="ft">');
  return k>-1?h.slice(0,k)+t+h.slice(k):h+t;
};
render();
