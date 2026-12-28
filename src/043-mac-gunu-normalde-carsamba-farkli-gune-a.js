// ---- Maç günü: normalde çarşamba. Farklı güne alınan haftalar db.mdExtra'ya eklenir (aynı haftadaki çarşamba maç sayılmaz).
function mdX(){return Array.isArray(db.mdExtra)?db.mdExtra:[];}
function mdWk(d){return dAdd(d,-((wd(d)+6)%7));}
function mdP(){var D=(db.plan&&db.plan.days)||{};return Object.keys(D).filter(function(k){return D[k]&&D[k].o;});}
function plOff(d){var D=(db.plan&&db.plan.days)||{},x=D[d];return !!(x&&!x.o&&typeof plnLab==='function'&&plnLab(x)==='OFF');}
function izinD(d){
  if(Array.isArray(db.izinR))return db.izinR.some(function(r){return d>=r[0]&&d<=r[1];});
  if(d<'2026-12-23')return false;
  if(plOff(d)){var n=1,i;for(i=1;i<=7&&plOff(dAdd(d,-i));i++)n++;for(i=1;i<=7&&plOff(dAdd(d,i));i++)n++;if(n>=3)return true;}
  if(d>='2026-12-27'&&d<='2026-12-31'){var D=(db.plan&&db.plan.days)||{};return !(D[d]&&D[d].o);}
  return false;
}
function isMd(d){var x=mdX().concat(mdP());if(x.indexOf(d)>-1)return true;if(izinD(d))return false;if(wd(d)!==3)return false;var k=mdWk(d);return !x.some(function(e){return mdWk(e)===k;});}
function mdGap(d,dir){for(var i=1;i<=14;i++){if(isMd(dAdd(d,dir*i)))return i;}return 99;}
// MD, MD+1; MD+2 yalnızca sonraki maça 5+ gün varsa (normal hafta); diğer günler sonraki maça göre MD-n
function mdLab(d){if(isMd(d))return 'MD';if(izinD(d))return 'İzin';var p=mdGap(d,-1),n=mdGap(d,1);if(p===1)return 'MD+1';if(p===2&&n>=5)return 'MD+2';return n<=4?'MD-'+n:'MD-4';}
function isMR(g){return isMd(g.d);}
/* Telafi: günlük kayıt (g) maç + telafi toplamıdır. Maçın tek başına değerleri db.gpsMt['sporcu|tarih'] içinde durur. */
var GMET=['td','hsr','spr','pl','rs','acc','dec','hrv','hr','hml','vm','trimp'],GSUM=['td','hsr','spr','pl','rs','acc','dec','trimp'];
function mview(g){var m=db.gpsMt&&db.gpsMt[g.a+'|'+g.d];if(!m)return g;var o={};for(var k in g)o[k]=g[k];GMET.forEach(function(k){delete o[k];if(m[k]!=null)o[k]=m[k];});return o;}
function wkN(M){var p=mdGap(M,-1);return Math.max(1,Math.min(6,p-1));} // maç öncesi döngü: önceki maçtan sonraki gün .. maçtan 1 gün önce (en fazla 6 gün)
/* Atilla: MAS 17 ve 30-15 IFT 20,5 eksikse yaz (tek seferlik). MSS yazılmaz, GPS'ten otomatik gelir. */
function fixAtilla3(){
  if(db.atillaFix3)return false;
  var tk=nTok('Atilla'),hit=(db.athletes||[]).filter(function(x){return nMatch(tk,nTok(x.n));});
  if(hit.length>1){var h2=hit.filter(function(x){return nMatch(nTok('Erden'),nTok(x.n));});if(h2.length===1)hit=h2;}
  var msg='Atilla bulunamadı, MAS ve IFT elle girilmeli.';
  if(hit.length===1){
    var id=hit[0].id,rs=(db.records||[]).filter(function(q){return q.a===id&&q.v;}).sort(function(x,y){return x.d<y.d?1:-1;});
    var hasM=rs.some(function(q){return q.v.mas!=null;}),hasI=rs.some(function(q){return q.v.ift!=null;}),w=[];
    if(!hasM||!hasI){
      var t=rs.filter(function(q){return q.v.mas!=null||q.v.ift!=null;})[0];
      if(!t){var mc={};(db.records||[]).forEach(function(q){if(q.v&&q.v.mas!=null)mc[q.d]=(mc[q.d]||0)+1;});var dd=Object.keys(mc).sort(function(x,y){return mc[y]-mc[x]||(x<y?1:-1);})[0]||today();t={id:uid(),a:id,d:dd,v:{}};db.records.push(t);}
      if(!hasM){t.v.mas=17;w.push('MAS 17');}
      if(!hasI){t.v.ift=20.5;w.push('30-15 IFT 20,5');}
    }
    msg=w.length?'Atilla: '+w.join(', ')+' yazıldı.':'Atilla: MAS ve IFT zaten var.';
  }
  db.atillaFix3={v:1,m:msg};
  setTimeout(function(){try{toast(msg);}catch(e){}},8000);
  return true;
}
function fixTl1(){
  if(db.tlFix1)return false;
  var n=0,mt=db.gpsMt||{};
  Object.keys(mt).forEach(function(key){
    var g=db.gps.find(function(y){return y.a+'|'+y.d===key;}),m=mt[key];
    if(!g){delete mt[key];return;}
    if(!m||!Object.keys(m).length){
      if(!(g.td>0||g.pl>0||g.hsr>0||g.acc>0)){db.gps=db.gps.filter(function(y){return y!==g;});delete mt[key];n++;}
      return;
    }
    var same=GSUM.every(function(k){return m[k]==null||(g[k]||0)===m[k];});
    if(same){delete mt[key];n++;}
  });
  db.tlFix1={ok:n};
  if(n)setTimeout(function(){toast('Telafi etiketi: '+n+' boş kayıt temizlendi');},14000);
  return true;
}
function fixDenizTl1(){
  if(db.denizTl1)return false;
  var D='2026-12-09';
  function find(ws){return db.athletes.filter(function(a){var t=nTok(a.n);return ws.every(function(w){return t.indexOf(w)>-1;});})[0];}
  var B=find(['batu','bayram']),E=find(['deniz','emre']);
  if(!B||!E)return false;
  var gb=db.gps.find(function(y){return y.a===B.id&&y.d===D;});
  if(!gb)return false;
  db.gpsMt=db.gpsMt||{};
  var kb=B.id+'|'+D,ke=E.id+'|'+D,mb=db.gpsMt[kb];
  var g0=db.gps.find(function(y){return y.a===E.id&&y.d===D;});
  if(db.gpsMt[ke]&&g0&&!(g0.td>0||g0.pl>0)){db.gps=db.gps.filter(function(y){return y!==g0;});delete db.gpsMt[ke];}
  if(db.gpsMt[ke]){db.denizTl1={skip:1};return true;}
  var tl={},only=!mb||!Object.keys(mb).length;
  GSUM.forEach(function(k){var v=only?(gb[k]||0):Math.max(0,(gb[k]||0)-(mb[k]||0));if(v>0)tl[k]=v;});
  if(!tl.td){db.denizTl1={skip:2};return true;}
  if(only){['vm','hr','hrv'].forEach(function(k){if(gb[k]!=null)tl[k]=gb[k];});}
  var ge=db.gps.find(function(y){return y.a===E.id&&y.d===D;});
  if(ge){
    var me={};GMET.forEach(function(k){if(ge[k]!=null)me[k]=ge[k];});
    GSUM.forEach(function(k){if(tl[k])ge[k]=(ge[k]||0)+tl[k];});
    if(tl.vm!=null&&tl.vm>(ge.vm||0))ge.vm=tl.vm;
    db.gpsMt[ke]=me;
  }else{
    var ng={id:uid(),a:E.id,d:D};Object.keys(tl).forEach(function(k){ng[k]=tl[k];});
    db.gps.push(ng);db.gpsMt[ke]={};
  }
  db.denizTl1={ok:1};
  setTimeout(function(){toast('Deniz Emre Eren: telafi verisi eklendi (Batu ile aynı)');},16000);
  return true;
}
function fixMin1(){
  if(db.minFix1)return false;
  var D='2026-12-09',MN=[['Samet Dönmezer',90],['Atilla Erden',90],['Ömer Faruk Kadimli',90],['Yusuf Kaya',90],['Kadir Yağızhan',90],['Yusuf Efe Çağlar',90],['Yusuf İçcan',90],['Naim Dursun Altun',68],['Arda Yakup Yılmaz',68],['İsmail Manav',79],['Melih Kurt',31],['Deniz Emre Eren',29],['Batu Bayram Daşdemir',17],['Ahmet Yasir',8]];
  function find(n){var w=nTok(n);return db.athletes.filter(function(a){var t=nTok(a.n);return w.every(function(x){return t.indexOf(x)>-1;});})[0];}
  db.gpsMt=db.gpsMt||{};
  var n=0,rm=0;
  MN.forEach(function(x){var a=find(x[0]);if(!a)return;var g=db.gps.find(function(y){return y.a===a.id&&y.d===D;});if(!g)return;g.min=x[1];n++;});
  ['Hüseyin Demir','Arda Ada Özkan'].forEach(function(nm){
    var a=find(nm);if(!a)return;var key=a.id+'|'+D,g=db.gps.find(function(y){return y.a===a.id&&y.d===D;});if(!g)return;
    var m=db.gpsMt[key],tl=m?(Object.keys(m).length?GSUM.some(function(k){return (g[k]||0)>(m[k]||0);}):(g.td>0||g.pl>0)):false;
    if(tl){delete g.min;db.gpsMt[key]={};}
    else if(!(g.td>0||g.pl>0||g.hsr>0)){db.gps=db.gps.filter(function(y){return y!==g;});delete db.gpsMt[key];rm++;}
    else delete g.min;
  });
  db.minFix1={ok:n,rm:rm};
  setTimeout(function(){toast('Maç dakikaları düzeltildi: '+n+' sporcu'+(rm?', '+rm+' boş kayıt silindi':''));},18000);
  return true;
}
function fixKal1(){
  if(db.kalFix1)return false;
  var D='2026-12-12',K=[['Arda Ada',10,20,17],['İsmail',5,12,6],['Ege',19,26,28],['Hüseyin',7,10,10],['Melih',2,5,10],['Kadir',6,8,8],['Batu',12,12,16],['Deniz',3,5,13],['İçcan',8,10,14],['Akkaş',3,6,8],['Celal',6,7,12]];
  function fnd(n){var w=nTok(n);return db.athletes.filter(function(a){var t=nTok(a.n);return w.every(function(x){return t.indexOf(x)>-1;});});}
  var ok=0,bad=[];
  K.forEach(function(x){var r=fnd(x[0]);if(r.length!==1){bad.push(x[0]+(r.length?' (birden fazla)':' (yok)'));return;}
    var a=r[0];if(db.records.some(function(q){return q.a===a.id&&q.d===D&&q.v&&q.v.skG;}))return;
    var v={skG:x[1],skK:x[2],skU:x[3]};v.yas=a.bd?exactAge(a.bd):(a.y?age(a.y):17);
    db.records.push({id:uid(),a:a.id,d:D,v:v});ok++;});
  db.kalFix1={ok:ok,bad:bad};
  setTimeout(function(){toast('Kaliper (12.12): '+ok+' sporcuya eklendi'+(bad.length?'; eşleşmeyen: '+bad.join(', '):''));},20000);
  return true;
}
function fixKal2(){
  if(db.kalFix2)return false;
  var D='2026-12-15',K=[['Samet',6,12,10],['Arda Yakup',6,14,8],['Ömer',8,13,10],['Yusuf Kaya',7,10,8],['Erbay',6,7,10],['Atilla',6,10,10],['Ahmet Yasir',10,16,14],['Yusuf Efe',8,16,10],['Ali Eren',17,30,18],['Naim',10,17,14]];
  function fnd(n){var w=nTok(n);return db.athletes.filter(function(a){var t=nTok(a.n);return w.every(function(x){return t.indexOf(x)>-1;});});}
  var ok=0,bad=[];
  K.forEach(function(x){var r=fnd(x[0]);if(r.length!==1){bad.push(x[0]+(r.length?' (birden fazla)':' (yok)'));return;}
    var a=r[0];if(db.records.some(function(q){return q.a===a.id&&q.d===D&&q.v&&q.v.skG;}))return;
    var v={skG:x[1],skK:x[2],skU:x[3]};v.yas=a.bd?exactAge(a.bd):(a.y?age(a.y):17);
    db.records.push({id:uid(),a:a.id,d:D,v:v});ok++;});
  db.kalFix2={ok:ok,bad:bad};
  setTimeout(function(){toast('Kaliper (15.12): '+ok+' sporcu eklendi'+(bad.length?'; eşleşmeyen: '+bad.join(', '):''));},22000);
  return true;
}
function fixAcc3(){
  if(db.acc3Fix)return false;
  var R=[["AHMET AKKAŞ","2026-12-06",78,61,24,16],["NAİM DURSUN ALTUN","2026-12-06",80,90,30,17],["EGE BİLGE BAŞAK","2026-12-06",62,35,13,10],["HÜSEYİN DEMİR","2026-12-06",69,78,18,16],["BATU BAYRAM DAŞDEMİR","2026-12-06",79,61,20,18],["SAMET DÖNMEZER","2026-12-06",93,58,26,16],["ATİLLA ERDEN","2026-12-06",88,90,24,20],["DENİZ EMRE EREN","2026-12-06",64,64,16,11],["ÖMER FARUK KADİMLİ","2026-12-06",91,67,31,13],["YUSUF KAYA","2026-12-06",94,79,33,24],["MELİH KURT","2026-12-06",88,74,27,14],["İSMAİL MANAV","2026-12-06",90,67,30,20],["AHMET YASİR","2026-12-06",94,75,23,13],["KADİR YAĞIZHAN","2026-12-06",76,68,19,15],["ARDA YAKUP YILMAZ","2026-12-06",117,119,50,36],["YUSUF EFE ÇAĞLAR","2026-12-06",99,84,24,16],["ARDA ADA ÖZKAN","2026-12-06",90,73,20,10],["YUSUF İÇCAN","2026-12-06",57,61,15,14],["AHMET AKKAŞ","2026-12-04",50,42,16,10],["NAİM DURSUN ALTUN","2026-12-04",64,64,17,13],["EGE BİLGE BAŞAK","2026-12-04",36,25,8,2],["BATU BAYRAM DAŞDEMİR","2026-12-04",41,54,14,12],["SAMET DÖNMEZER","2026-12-04",65,58,22,15],["ATİLLA ERDEN","2026-12-04",54,64,15,23],["DENİZ EMRE EREN","2026-12-04",49,46,17,12],["ÖMER FARUK KADİMLİ","2026-12-04",72,55,26,12],["YUSUF KAYA","2026-12-04",64,60,23,15],["MELİH KURT","2026-12-04",62,61,16,13],["İSMAİL MANAV","2026-12-04",59,62,22,22],["AHMET YASİR","2026-12-04",59,57,18,12],["KADİR YAĞIZHAN","2026-12-04",60,62,18,22],["ARDA YAKUP YILMAZ","2026-12-04",76,65,39,22],["YUSUF EFE ÇAĞLAR","2026-12-04",73,57,18,9],["ARDA ADA ÖZKAN","2026-12-04",53,50,21,9],["YUSUF İÇCAN","2026-12-04",55,48,16,13],["AHMET AKKAŞ","2026-12-07",75,57,19,18],["CELAL AKKOYUN","2026-12-07",3,3,1,0],["NAİM DURSUN ALTUN","2026-12-07",85,68,19,17],["EGE BİLGE BAŞAK","2026-12-07",59,36,8,5],["HÜSEYİN DEMİR","2026-12-07",82,60,21,22],["BATU BAYRAM DAŞDEMİR","2026-12-07",63,49,21,18],["SAMET DÖNMEZER","2026-12-07",75,55,16,20],["ATİLLA ERDEN","2026-12-07",64,59,21,12],["DENİZ EMRE EREN","2026-12-07",83,55,12,7],["ÖMER FARUK KADİMLİ","2026-12-07",82,52,19,8],["YUSUF KAYA","2026-12-07",74,62,19,18],["MELİH KURT","2026-12-07",101,68,26,18],["İSMAİL MANAV","2026-12-07",94,65,31,26],["AHMET YASİR","2026-12-07",85,75,12,12],["KADİR YAĞIZHAN","2026-12-07",77,57,19,16],["ARDA YAKUP YILMAZ","2026-12-07",91,68,35,26],["YUSUF EFE ÇAĞLAR","2026-12-07",95,56,18,11],["ARDA ADA ÖZKAN","2026-12-07",76,72,18,18],["YUSUF İÇCAN","2026-12-07",54,46,13,14]],ok=0,sk=0,bad=[],seen={};
  R.forEach(function(r){
    var m=guMatch(r[0]);if(m.t!=='ok'){if(!seen[r[0]]){seen[r[0]]=1;bad.push(r[0]);}return;}
    var g=(db.gps||[]).filter(function(x){return x.a===m.a.id&&x.d===r[1];})[0];
    if(!g){sk++;return;}
    if(g.acc===r[4]&&g.dec===r[5])return;
    if(g.acc===r[2]&&g.dec===r[3]){g.acc=r[4];g.dec=r[5];ok++;}else sk++;
  });
  db.acc3Fix={v:1,ok:ok,sk:sk};
  var msg='ACC/DEC (≥3 m/sn²): '+ok+' kayıt güncellendi'+(sk?', '+sk+' kayıt değişmedi (değer farklıydı)':'')+(bad.length?'. Eşleşmeyen: '+bad.join(', '):'.');
  setTimeout(function(){try{toast(msg);}catch(e){}},12000);
  return true;
}
function fixBatu1(){
  if(db.batuFix1)return false;
  var L=(db.athletes||[]).filter(function(a){var t=nTok(a.n);return t.indexOf('batu')>-1&&t.indexOf('bayram')>-1;});
  if(L.length!==1)return false;
  var a=L[0],old=a.n,up=old===old.toLocaleUpperCase('tr'),ch=false;
  if(nTok(old).indexOf('dasdemir')<0){a.n=up?'BATU BAYRAM DAŞDEMİR':'Batu Bayram Daşdemir';ch=true;}
  (db.matches||[]).forEach(function(m){(m.pl||[]).forEach(function(p){var t=nTok(p.n);if(t.indexOf('batu')>-1&&t.indexOf('bayram')>-1&&t.indexOf('demirtas')>-1){p.n='Batu Bayram Daşdemir';ch=true;}});});
  db.batuFix1=1;
  if(ch)setTimeout(function(){try{toast('Batu Bayram Daşdemir: ad ve maç kayıtları düzeltildi');}catch(e){}},9000);
  return true;
}
function fixKilo1(){
  if(db.kiloFix1)return false;
  var L=[['Erbay',68.5],['Akkaş',63],['Ahmet Yasir',64],['Yusuf Kaya',70],['Ege Bilge Başak',79],['Samet',69],['Batu',71],['Ömer',71.5],['Arda Yakup',71.5],['Yusuf İçcan',78],['Deniz',76],['Melih',65.5],['Naim',75],['İsmail',61],['Hüseyin Demir',73],['Ali Eren',77],['Yusuf Efe',72],['Atilla',73],['Arda Ada',68.5],['Kadir',66.5]],D='2026-12-05',ok=0,sk=[],bad=[];
  L.forEach(function(e){
    var tk=nTok(e[0]),hit=(db.athletes||[]).filter(function(x){return nMatch(tk,nTok(x.n));});
    if(hit.length>1&&e[0]==='Ali Eren'){var h2=hit.filter(function(x){return /kaleci/i.test(String(x.p||x.pos||''));});if(h2.length===1)hit=h2;}
    if(hit.length!==1){bad.push(e[0]+(hit.length?' (birden fazla)':' (yok)'));return;}
    var id=hit[0].id,r=(db.records||[]).filter(function(q){return q.a===id&&q.d===D;})[0];
    if(r&&r.v&&r.v.kilo!=null){sk.push(e[0]);return;}
    if(!r){r={id:uid(),a:id,d:D,v:{}};db.records.push(r);}
    if(!r.v)r.v={};r.v.kilo=e[1];ok++;
  });
  var msg='Kilo (5 Aralık): '+ok+' yazıldı'+(sk.length?', '+sk.length+' zaten vardı':'')+(bad.length?'. Eşleşmedi: '+bad.join(', '):'.');
  db.kiloFix1={v:1,m:msg};
  setTimeout(function(){try{toast(msg);}catch(e){}},9000);
  return true;
}
/* Test kayıtlarının id'si Supabase'te uuid olmalı. Geçersiz id'li kayıtların id'sini düzelt (kayıt kaydedilemiyordu). */
function fixRecIds(){
  var ch=false,re=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  (db.records||[]).forEach(function(r){if(!re.test(String(r.id||''))){r.id=uid();ch=true;}});
  return ch;
}
function seedMd(){var ch=false;if(!db.mdSeed){db.mdExtra=mdX().slice();db.mdSeed=1;ch=true;}if(!db.mdFix1){db.mdExtra=mdX().filter(function(e){return e!=='2026-12-04';});db.mdFix1=1;ch=true;}if(!db.batuFix){(db.athletes||[]).forEach(function(x){if(/^BATU BAYRAM DA[ŞS]DEM[İI]R$/i.test(String(x.n||'').trim())){x.n='BATU BAYRAM DAŞDEMİR';}});db.batuFix=1;ch=true;}if(!db.nameUp){(db.athletes||[]).forEach(function(x){if(x.n)x.n=String(x.n).replace(/\s+/g,' ').trim().toLocaleUpperCase('tr');});db.nameUp=1;ch=true;}if(!db.gkFix){(db.athletes||[]).forEach(function(x){var t=nTok(x.n||'');if(nMatch(nTok('ALİ EREN'),t)||nMatch(nTok('ERBAY EFE'),t))x.p='Kaleci';});db.gkFix=1;ch=true;}return ch;}
function mdAdd(){var el=document.getElementById('md-x'),v=el&&el.value;if(!/^\d{4}-\d{2}-\d{2}$/.test(v||'')){toast('Tarih seç.');return;}var x=mdX().slice();if(x.indexOf(v)<0)x.push(v);db.mdExtra=x.sort();save();render();}
function mdDel(d){db.mdExtra=mdX().filter(function(e){return e!==d;});save();render();}
function mdPanel(){if(STAFF||ROLE!=='coach')return '';var x=mdX();return '<div class="grp" style="margin-top:14px"><b>Maç günü</b><p class="dim" style="margin:4px 0 8px">Normalde çarşamba. Bir hafta farklı güne alınırsa tarihini ekle, o haftanın günleri (MD+1, MD-3 vb.) ona göre kayar.</p><div class="row" style="gap:6px"><input type="date" id="md-x" aria-label="Maç tarihi"><button class="btn small" onclick="mdAdd()">Ekle</button></div>'+(x.length?'<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px">'+x.map(function(d){return '<span class="pst"><b>'+esc(trDate(d))+'</b> <button class="item" style="padding:0 4px;border:0;display:inline" aria-label="Sil" onclick="mdDel(\''+d+'\')">✕</button></span>';}).join('')+'</div>':'')+'</div>';}

function wkMatches(){
  var ds=db.gps.map(function(g){return g.d}),mx=ds.slice().sort().slice(-1)[0],ws=[],up=[],n=null;
  ds.forEach(function(d){if(isMd(d)&&ws.indexOf(d)<0)ws.push(d);});
  for(var i=1;i<=28&&up.length<4;i++){var dd=dAdd(mx,i);if(isMd(dd))up.push(dd);}
  n=up[0];
  return {list:ws.sort().slice(-6).concat(up),up:up};
}
function vWeek(){
  if(!db.gps.length)return '<div class="empty"><p>Henüz GPS verisi yok.</p></div>';
  var wm=wkMatches(),M=wkM&&wm.list.indexOf(wkM)>-1?wkM:wm.up[0],t=wkType(M),a0=dAdd(M,-wkN(M)),b0=dAdd(M,-1),done=today()>=M;
  var h='<label for="wk-m">Hafta (iki maç arası döngü, maçlar dahil değil)</label><select id="wk-m" onchange="wkM=this.value;render()">'+wm.list.map(function(m){return '<option value="'+m+'"'+(m===M?' selected':'')+'>'+trDate(m)+' maçı öncesi ('+trDate(dAdd(m,-wkN(m)))+' - '+trDate(dAdd(m,-1))+')</option>'}).join('')+'</select>';
  h+='<label>Hafta tipi</label><div class="row" style="gap:6px">'+Object.keys(WT).map(function(k){return '<button class="btn small'+(t===k?'':' ghost')+'" aria-pressed="'+(t===k)+'" onclick="setWkType(\''+M+'\',\''+k+'\')">'+WT[k]+'</button>'}).join('')+'</div>';
  
  h+='<p class="dim" style="margin:6px 0 0">Referans, sporcunun en yüksek maç değeridir. Haftalık hedef, bu referansın yüzdesidir. Tek değerli hedeflerde (örn. %200) ±5 puan tolerans uygulanır.</p>';
  var rows=act().map(function(a){var rf=refT(a.id,b0);return {a:a,rf:rf,s:WV.map(function(w){return wkSum(a.id,M,w[0])})}}).filter(function(r){return r.rf}),cnt={ok:0,low:0,high:0,prog:0};
  function pc(r,i){var k=WV[i][0];return r.rf[k]?r.s[i]/r.rf[k]*100:null;}
  rows.forEach(function(r){WV.forEach(function(w,i){var p=pc(r,i);if(p==null)return;var R=wRange(t,w[0]);cnt[wkStat(R[0],R[1],p,done)]++;});});
  h+='<div class="stats"><div><span class="num c-ok">'+cnt.ok+'</span><small>Hedefte</small></div><div><span class="num '+(done?'c-low':'c-na')+'">'+(cnt.low+cnt.prog)+'</span><small>'+(done?'Eksik':'Devam eden')+'</small></div><div><span class="num c-bad">'+cnt.high+'</span><small>Fazla</small></div></div>';
  h+='<h3 class="ct" style="margin-top:4px">'+WT[t]+' haftası: en yüksek maç değerinin % si ('+(done?'tamamlandı':'devam ediyor')+')</h3><div class="tw"><table class="tb" style="min-width:460px"><thead><tr><th>Sporcu</th>'+WV.map(function(w){return '<th>'+w[2]+'</th>'}).join('')+'</tr></thead><tbody><tr class="avg"><td>Hedef (%)</td>'+WV.map(function(w){return '<td>'+wShow(t,w[0])+'</td>'}).join('')+'</tr>';
  h+='<tr class="avg"><td>Takım ortalaması</td>'+WV.map(function(w,i){var v=rows.map(function(r){return pc(r,i)}).filter(function(x){return x!=null}),m=avgOf(v);if(m==null)return '<td class="dim">-</td>';var R=wRange(t,w[0]);return wcell(wkStat(R[0],R[1],m,done),m);}).join('')+'</tr>';
  h+=rows.sort(function(x,y){return x.a.n.localeCompare(y.a.n,'tr')}).map(function(r){return '<tr><td>'+esc(r.a.n)+'</td>'+WV.map(function(w,i){var p=pc(r,i);if(p==null)return '<td class="dim">-</td>';var R=wRange(t,w[0]);return wcell(wkStat(R[0],R[1],p,done),p);}).join('')+'</tr>'}).join('')+'</tbody></table></div><p class="dim" style="margin:8px 0 0">Mavi: eksik (hafta bittiyse), gri: hafta devam ediyor, yeşil: hedefte, kırmızı: fazla. Sakat sporcular hariç.</p>';
  var hl=act();
  if(hl.length){
    if(!wkAth||!hl.some(function(a){return a.id===wkAth}))wkAth=hl[0].id;var a=ath(wkAth),rf=refT(a.id,b0),f=1+tgAdj()/100;
    h+='<h3 class="ct">Sporcu detayı (metrik değer)</h3><select id="wk-a" aria-label="Sporcu" onchange="wkAth=this.value;render()">'+hl.slice().sort(byname).map(function(x){return '<option value="'+x.id+'"'+(x.id===wkAth?' selected':'')+'>'+esc(x.n)+'</option>'}).join('')+'</select>';
    if(!rf)h+='<p class="dim">Bu sporcu için maç kaydı yok, referans hesaplanamıyor.</p>';
    else{
      var need={};
      h+='<div class="tw"><table class="tb" style="min-width:560px"><thead><tr><th>Değişken</th><th>En iyi maç (ref.)</th><th>Hedef aralığı</th><th>Şu ana kadar</th><th>Kalan (alt)</th><th>Kalan (üst)</th></tr></thead><tbody>'+WV.map(function(w){var k=w[0],ad=rf[k];if(!ad)return '';var R=wRange(t,k),lo=ad*R[0]/100,hi=ad*R[1]/100,dn=wkSum(a.id,M,k),st=wkStat(R[0],R[1],dn/ad*100,done);need[k]=Math.max(0,ad*(R[0]+R[1])/200-dn);
        return '<tr><td>'+w[2]+'</td><td>'+n0(ad)+'</td><td>'+n0(lo)+'-'+n0(hi)+'</td><td class="'+WST[st][1]+'"><b>'+n0(dn)+'</b></td><td>'+n0(Math.max(0,lo-dn))+'</td><td>'+n0(Math.max(0,hi-dn))+'</td></tr>';}).join('')+'</tbody></table></div>';
      var lastD=db.gps.map(function(g){return g.d}).filter(function(d){return d<=b0}).sort().slice(-1)[0]||'',days=[];
      for(var i=-wkN(M);i<=-1;i++){var d=dAdd(M,i);if(d>lastD&&TGL(mdLab(d)))days.push(d);}
      if(days.length){
        h+='<h3 class="ct">Kalan günler için öneri</h3><div class="tw"><table class="tb" style="min-width:420px"><thead><tr><th>Gün</th>'+WV.map(function(w){return '<th>'+w[2]+'</th>'}).join('')+'</tr></thead><tbody>'+days.map(function(d){var lab=mdLab(d);return '<tr><td>'+dlabel(d)+'</td>'+WV.map(function(w){var k=w[0],sw=0;days.forEach(function(x){var r=TG()[mdLab(x)][k];sw+=(r[0]+r[1])/2;});var r0=TG()[lab][k],wt=(r0[0]+r0[1])/2;return '<td>'+(need[k]==null||!sw?'-':n0(need[k]*wt/sw))+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table></div><p class="dim" style="margin:6px 0 0">Haftalık hedefin orta noktasına ulaşmak için kalan yük, günlük yüzde hedeflerinin oranında bölüştürüldü.</p>';
      }else h+='<p class="dim" style="margin:10px 0 0">Bu döngüde kalan antrenman günü yok.</p>';
    }
  }
  // günlük plan ile haftalık hedef uyumu
  var sums=WV.map(function(w){var s2=0;TDAYS.forEach(function(L){var r=TG()[L][w[0]];s2+=(r[0]+r[1])/2;});return s2;});
  h+='<h3 class="ct">Günlük plan ve haftalık hedef uyumu</h3><div class="tw"><table class="tb" style="min-width:420px"><thead><tr><th>Değişken</th><th>Günlük hedeflerin toplamı</th><th>'+WT[t]+' aralığı</th><th>Durum</th></tr></thead><tbody>'+WV.map(function(w,i){var R=wRange(t,w[0]),st=sums[i]>R[1]?'üstünde':sums[i]<R[0]?'altında':'uyumlu';return '<tr><td>'+w[2]+'</td><td>%'+Math.round(sums[i])+'</td><td>%'+wShow(t,w[0])+'</td><td class="'+(st==='uyumlu'?'c-ok':'c-warn')+'">'+st+'</td></tr>'}).join('')+'</tbody></table></div><p class="dim" style="margin:6px 0 0">Günlük hedef tablosundaki orta değerlerin toplamı, seçili hafta tipinin aralığıyla karşılaştırılır.</p>';
  h+='<h3 class="ct">Hafta planı (sonraki 4 maç)</h3>'+wm.up.map(function(m){return '<div class="row" style="justify-content:space-between;margin:6px 0"><span>'+trDate(m)+' maçı öncesi</span>'+typeSel(m,true)+'</div>'}).join('');
  h+='<div class="row" style="margin-top:18px"><button class="btn small ghost" onclick="wkEdit=!wkEdit;render()">'+(wkEdit?'Haftalık hedef tablosunu kapat':'Haftalık hedef tablosunu göster ve düzenle')+'</button></div>';
  if(wkEdit)h+='<div class="form"><div class="row" style="gap:6px;margin:10px 0">'+Object.keys(WT).map(function(k){return '<button class="btn small'+(k===wkEditT?'':' ghost')+'" onclick="wkEditT=\''+k+'\';render()">'+WT[k]+'</button>'}).join('')+'</div><div class="tw"><table class="tb" style="min-width:300px"><thead><tr><th>Değişken</th><th>En az %</th><th>En çok %</th></tr></thead><tbody>'+WV.map(function(w){var r=WG()[wkEditT][w[0]];return '<tr><td>'+w[1]+'</td>'+[0,1].map(function(i){return '<td><input type="number" inputmode="numeric" aria-label="'+w[2]+' '+(i?'en çok':'en az')+'" value="'+r[i]+'" style="width:76px;min-height:38px;padding:6px" onchange="wkSet(\''+wkEditT+'\',\''+w[0]+'\','+i+',this.value)"></td>'}).join('')+'</tr>'}).join('')+'</tbody></table></div><p class="dim" style="margin:8px 0 0">Değerler paylaştığın haftalık yük tablosundan alındı. Tek değerli hedefler için iki kutuya aynı sayıyı yaz.</p></div>';
  return h;
}
function wkSet(t,k,i,v){var n=parseFloat(v);if(!isFinite(n)||n<0)return;WG()[t][k][i]=n;save();toast('Haftalık hedef güncellendi');}

var _vl10=vLoad;
vLoad=function(){
  if(loadMode==='week')return '<h1>Yük ve risk</h1><p class="sub">Haftalık toplam yük, en iyi maç değerine göre</p><div class="row" style="margin:0 0 10px"><button class="btn small ghost" onclick="loadMode=\'acwr\';render()">Risk (ACWR)</button><button class="btn small ghost" onclick="loadMode=\'target\';render()">Maç günü hedefi</button><button class="btn small" onclick="loadMode=\'week\';render()">Haftalık yük</button></div>'+vWeek();
  return _vl10().replace('Maç günü hedefi</button></div>','Maç günü hedefi</button><button class="btn small ghost" onclick="loadMode=\'week\';render()">Haftalık yük</button></div>');
};
render();
