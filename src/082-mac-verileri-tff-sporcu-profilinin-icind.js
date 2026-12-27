// ---- Maç verileri (TFF) — sporcu profilinin içinde
SETK.push('matches');
// p: [ad, ilk11(1/0), girdiği dk, çıktığı dk, gol, sarı]
var MATCH_SEED=[
{tff:363986,d:'2026-09-23',opp:'Isbaş Isparta 32',h:1,gf:1,ga:3,p:[
['Erbay Efe Helvacı',1,0,90,0,0],['Kadir Yağızhan Köse',1,0,90,0,0],['Yusuf İçcan',1,0,90,0,0],['Samet Dönmezer',1,0,73,0,0],['Yusuf Kaya',1,0,46,0,0],['Celal Akkoyun',1,0,64,0,0],['Yusuf Efe Çağlar',1,0,46,0,0],['Melih Kurt',1,0,90,0,0],['Arda Yakup Yılmaz',1,0,90,0,1],['Ahmet Aksoy',1,0,90,0,1],['İsmail Manav',1,0,80,1,0],
['Ömer Faruk Kadimli',0,46,90,0,0],['Dursun Naim Altun',0,46,90,0,0],['Hüseyin Demir',0,64,90,0,0],['Ahmet Yasir Özdemir',0,73,90,0,0],['Batu Bayram Daşdemir',0,80,90,0,0]]},
{tff:363990,d:'2026-09-30',opp:'Bodrum FK',h:0,gf:0,ga:4,p:[
['Ali Eren Yeşilkaya',1,0,90,0,0],['Kadir Yağızhan Köse',1,0,46,0,0],['Samet Dönmezer',1,0,90,0,1],['Yusuf Efe Çağlar',1,0,46,0,0],['Melih Kurt',1,0,75,0,0],['Celal Akkoyun',1,0,83,0,0],['Deniz Emre Eren',1,0,90,0,0],['Yusuf Kaya',1,0,46,0,0],['Arda Yakup Yılmaz',1,0,90,0,0],['Ömer Faruk Kadimli',1,0,90,0,0],['Yusuf İçcan',1,0,90,0,0],
['Ahmet Aksoy',0,46,90,0,0],['Dursun Naim Altun',0,46,90,0,0],['İsmail Manav',0,46,90,0,0],['Hüseyin Demir',0,75,90,0,0],['Arda Ada Özkan',0,83,90,0,0]]},
{tff:363993,d:'2026-10-07',opp:'Antalyaspor A.Ş.',h:1,gf:3,ga:4,p:[
['Ramazan Tuna Ünay',1,0,90,0,0],['Samet Dönmezer',1,0,90,0,0],['Celal Akkoyun',1,0,46,1,0],['Melih Kurt',1,0,90,1,0],['Deniz Emre Eren',1,0,85,1,1],['Arda Yakup Yılmaz',1,0,90,0,0],['Yusuf İçcan',1,0,90,0,1],['Dursun Naim Altun',1,0,82,0,0],['Yusuf Efe Çağlar',1,0,61,0,0],['Ömer Faruk Kadimli',1,0,82,0,0],['İsmail Manav',1,0,90,0,1],
['Yusuf Kaya',0,46,90,0,0],['Kadir Yağızhan Köse',0,61,90,0,0],['Ahmet Aksoy',0,82,90,0,0],['Hüseyin Demir',0,82,90,0,0],['Arda Ada Özkan',0,85,90,0,0]]},
{tff:363996,d:'2026-10-14',opp:'Serik Spor',h:0,gf:2,ga:1,p:[
['Erbay Efe Helvacı',1,0,90,0,0],['Melih Kurt',1,0,56,0,1],['Deniz Emre Eren',1,0,90,1,0],['Ahmet Aksoy',1,0,90,1,1],['Yusuf İçcan',1,0,90,0,0],['İsmail Manav',1,0,67,0,0],['Dursun Naim Altun',1,0,67,0,0],['Samet Dönmezer',1,0,90,0,1],['Celal Akkoyun',1,0,80,0,0],['Ömer Faruk Kadimli',1,0,90,0,0],['Arda Yakup Yılmaz',1,0,80,0,0],
['Yusuf Efe Çağlar',0,56,90,0,0],['Kadir Yağızhan Köse',0,67,90,0,1],['Yusuf Kaya',0,67,90,0,0],['Hüseyin Demir',0,80,90,0,1],['Batu Bayram Daşdemir',0,80,90,0,0]]},
{tff:363999,d:'2026-10-21',opp:'Kepez Spor Futbol A.Ş.',h:1,gf:2,ga:2,p:[
['Erbay Efe Helvacı',1,0,90,0,0],['Samet Dönmezer',1,0,90,0,0],['İsmail Manav',1,0,67,0,0],['Yusuf Efe Çağlar',1,0,90,0,0],['Dursun Naim Altun',1,0,46,0,0],['Melih Kurt',1,0,84,0,0],['Ahmet Aksoy',1,0,46,0,0],['Yusuf İçcan',1,0,90,0,0],['Ömer Faruk Kadimli',1,0,77,0,0],['Arda Yakup Yılmaz',1,0,90,2,0],['Deniz Emre Eren',1,0,90,0,0],
['Kadir Yağızhan Köse',0,46,90,0,0],['Yusuf Kaya',0,46,90,0,0],['Hüseyin Demir',0,67,90,0,0],['Batu Bayram Daşdemir',0,77,90,0,0],['Arda Ada Özkan',0,84,90,0,0]]},
{tff:364007,d:'2026-11-04',opp:'Alanya 1221 Futbol Spor Kulübü',h:0,gf:4,ga:0,p:[
['ERBAY EFE HELVACI',1,0,90,0,0],['CELAL AKKOYUN',1,0,90,1,0],['ARDA YAKUP YILMAZ',1,0,90,0,1],['İSMAİL MANAV',1,0,55,0,0],['YUSUF KAYA',1,0,68,0,0],['SAMET DÖNMEZER',1,0,90,0,0],['DENİZ EMRE EREN',1,0,68,2,0],['KADİR YAĞIZHAN KÖSE',1,0,80,0,0],['YUSUF İÇCAN',1,0,90,0,0],['ÖMER FARUK KADİMLİ',1,0,90,0,0],['Batu Bayram Daşdemir',1,0,80,0,0],
['DURSUN NAİM ALTUN',0,55,90,1,0],['YUSUF EFE ÇAĞLAR',0,68,90,0,0],['MELİH KURT',0,68,90,0,0],['ARDA ADA ÖZKAN',0,80,90,0,0],['AHMET AKKAŞ',0,80,90,0,0]]},
{tff:364012,d:'2026-11-11',opp:'Yarımada Fk Spor Kulübü',h:1,gf:1,ga:2,p:[
['ERBAY EFE HELVACI',1,0,90,0,0],['CELAL AKKOYUN',1,0,90,1,0],['YUSUF KAYA',1,0,45,0,0],['ARDA YAKUP YILMAZ',1,0,90,0,0],['DENİZ EMRE EREN',1,0,90,0,0],['MELİH KURT',1,0,67,0,0],['SAMET DÖNMEZER',1,0,90,0,0],['Batu Bayram Daşdemir',1,0,67,0,0],['YUSUF İÇCAN',1,0,90,0,0],['İSMAİL MANAV',1,0,90,0,1],['ÖMER FARUK KADİMLİ',1,0,90,0,1],
['KAMİL ATİLLA ERDEN',0,45,90,0,0],['YUSUF EFE ÇAĞLAR',0,67,90,0,0],['DURSUN NAİM ALTUN',0,67,90,0,0]]},
{tff:364017,d:'2026-11-18',opp:'Muğlaspor Kulübü',h:0,gf:1,ga:3,p:[
['ERBAY EFE HELVACI',1,0,90,0,0],['DENİZ EMRE EREN',1,0,79,0,0],['ARDA YAKUP YILMAZ',1,0,46,0,0],['KAMİL ATİLLA ERDEN',1,0,90,0,0],['MELİH KURT',1,0,67,0,0],['YUSUF EFE ÇAĞLAR',1,0,90,0,0],['SAMET DÖNMEZER',1,0,90,0,0],['Batu Bayram Daşdemir',1,0,46,0,0],['YUSUF İÇCAN',1,0,90,0,1],['ÖMER FARUK KADİMLİ',1,0,90,0,1],['İSMAİL MANAV',1,0,62,0,0],
['CELAL AKKOYUN',0,46,90,0,0],['KADİR YAĞIZHAN KÖSE',0,46,90,0,0],['YUSUF KAYA',0,62,90,1,0],['DURSUN NAİM ALTUN',0,67,90,0,0],['AHMET AKKAŞ',0,79,90,0,0]]},
{tff:364022,d:'2026-11-25',opp:'Isbaş Isparta 32 Spor Kulübü',h:0,gf:2,ga:1,p:[
['ERBAY EFE HELVACI',1,0,90,0,1],['SAMET DÖNMEZER',1,0,90,0,0],['ARDA YAKUP YILMAZ',1,0,90,0,0],['DURSUN NAİM ALTUN',1,0,66,0,1],['İSMAİL MANAV',1,0,86,1,1],['YUSUF KAYA',1,0,69,1,0],['YUSUF EFE ÇAĞLAR',1,0,90,0,1],['KAMİL ATİLLA ERDEN',1,0,86,0,0],['KADİR YAĞIZHAN KÖSE',1,0,90,0,0],['YUSUF İÇCAN',1,0,90,0,0],['ÖMER FARUK KADİMLİ',1,0,90,0,0],
['DENİZ EMRE EREN',0,66,90,0,1],['MELİH KURT',0,69,90,0,0],['Batu Bayram Daşdemir',0,86,90,0,0],['AHMET AKKAŞ',0,86,90,0,0]]},
{tff:364029,d:'2026-12-09',opp:'Antalyaspor A.Ş.',h:0,gf:1,ga:0,p:[
['ERBAY EFE HELVACI',1,0,90,0,0],['ÖMER FARUK KADİMLİ',1,0,90,0,0],['DURSUN NAİM ALTUN',1,0,68,0,0],['İSMAİL MANAV',1,0,80,0,0],['ARDA YAKUP YILMAZ',1,0,68,1,0],['KAMİL ATİLLA ERDEN',1,0,90,0,1],['YUSUF EFE ÇAĞLAR',1,0,90,0,0],['YUSUF KAYA',1,0,90,0,0],['KADİR YAĞIZHAN KÖSE',1,0,90,0,0],['YUSUF İÇCAN',1,0,90,0,0],['SAMET DÖNMEZER',1,0,90,0,0],
['DENİZ EMRE EREN',0,68,90,0,0],['MELİH KURT',0,68,90,0,0],['BATU BAYRAM DAŞDEMİR',0,80,90,0,0],['AHMET YASİR ÖZDEMİR',0,90,90,0,0]]},
{tff:364032,d:'2026-12-16',opp:'Serik Spor Futbol A.Ş.',h:1,gf:1,ga:1,p:[
['ERBAY EFE HELVACI',1,0,90,0,1],['BATU BAYRAM DAŞDEMİR',1,0,80,0,0],['SAMET DÖNMEZER',1,0,90,0,0],['YUSUF İÇCAN',1,0,90,0,0],['YUSUF KAYA',1,0,90,1,0],['İSMAİL MANAV',1,0,13,0,0],['KAMİL ATİLLA ERDEN',1,0,90,0,0],['MELİH KURT',1,0,73,0,0],['ARDA YAKUP YILMAZ',1,0,90,0,0],['DURSUN NAİM ALTUN',1,0,73,0,0],['KADİR YAĞIZHAN KÖSE',1,0,80,0,0],
['DENİZ EMRE EREN',0,13,90,0,0],['YUSUF EFE ÇAĞLAR',0,73,90,0,0],['CELAL AKKOYUN',0,73,90,0,0],['AHMET AKKAŞ',0,80,90,0,0],['ÖMER FARUK KADİMLİ',0,80,90,0,0]]},
{tff:364035,d:'2026-12-23',opp:'Kepez Spor Futbol A.Ş.',h:0,gf:1,ga:2,p:[
['ERBAY EFE HELVACI',1,0,90,0,1],['KAMİL ATİLLA ERDEN',1,0,90,0,0],['İSMAİL MANAV',1,0,66,0,1],['YUSUF KAYA',1,0,80,0,0],['YUSUF İÇCAN',1,0,90,0,0],['SAMET DÖNMEZER',1,0,90,0,0],['ÖMER FARUK KADİMLİ',1,0,45,0,0],['DENİZ EMRE EREN',1,0,45,0,0],['ARDA YAKUP YILMAZ',1,0,72,0,0],['KADİR YAĞIZHAN KÖSE',1,0,90,0,0],['YUSUF EFE ÇAĞLAR',1,0,90,1,0],
['MELİH KURT',0,45,90,0,0],['CELAL AKKOYUN',0,45,90,0,0],['BATU BAYRAM DAŞDEMİR',0,66,90,0,0],['DURSUN NAİM ALTUN',0,72,90,0,0],['HÜSEYİN DEMİR',0,80,90,0,0]]}
];
function seedMatches(){
  if(!Array.isArray(db.matches))db.matches=[];
  var ch=false;
  MATCH_SEED.forEach(function(m){
    var id='tff'+m.tff;
    if(db.matches.some(function(x){return x.id===id}))return;
    db.matches.push({id:id,tff:m.tff,d:m.d,opp:m.opp,h:m.h,gf:m.gf,ga:m.ga,pl:m.p.map(function(r){return {n:r[0],s:r[1],i:r[2],o:r[3],g:r[4],a:0,y:r[5]}})});
    ch=true;
  });
  return ch;
}
function mStat(a){
  var t={m:0,s:0,min:0,g:0,a:0,y:0},rows=[],tk=nTok(a.n);
  (db.matches||[]).slice().sort(function(x,y){return x.d<y.d?-1:1}).forEach(function(m){
    var pi=-1;
    (m.pl||[]).some(function(p,i){if(nMatch(tk,nTok(p.n))){pi=i;return true}return false});
    var p=pi>-1?m.pl[pi]:null;
    rows.push({m:m,pi:pi,p:p});
    if(!p)return;
    t.m++;if(p.s)t.s++;t.min+=Math.max(0,(p.o||0)-(p.i||0));t.g+=p.g||0;t.a+=p.a||0;t.y+=p.y||0;
  });
  return {t:t,rows:rows};
}
function setAst(mid,pi,v){
  var m=(db.matches||[]).find(function(x){return x.id===mid});if(!m||!m.pl[pi])return;
  var n=parseInt(v,10);m.pl[pi].a=isFinite(n)&&n>0?n:0;save();render();toast('Asist kaydedildi');
}
function mScore(m){return m.h?m.gf+'-'+m.ga:m.ga+'-'+m.gf}
function mTitle(m){return m.h?'Fethiyespor - '+m.opp:m.opp+' - Fethiyespor'}
function mResCls(m){return m.gf>m.ga?'G':m.gf<m.ga?'M':'B'}
function mSummaryCells(t){return '<td>'+t.m+'</td><td>'+t.s+'</td><td>'+t.min+'</td><td>'+t.g+'</td><td>'+t.a+'</td><td>'+t.y+'</td>';}
function matchBlock(a,rep){
  if(!(db.matches||[]).length)return '';
  var r=mStat(a),t=r.t,edit=!rep&&ROLE==='coach';
  var sum='<table'+(rep?'':' class="tb" style="min-width:0"')+'><thead><tr><th>Maç</th><th>İlk 11</th><th>Dakika</th><th>Gol</th><th>Asist</th><th>Sarı</th></tr></thead><tbody><tr>'+mSummaryCells(t)+'</tr></tbody></table>';
  var rows=r.rows.map(function(x){
    var m=x.m,p=x.p,durum=!p?'<span class="dim">Oynamadı</span>':p.s?(p.o<90?'İlk 11 ('+p.o+'\'de çıktı)':'İlk 11'):('Yedek ('+p.i+'\'de girdi)');
    var ast=!p?'-':edit?'<input type="number" min="0" max="9" value="'+(p.a||0)+'" style="width:56px" aria-label="Asist" onchange="setAst(\''+m.id+'\','+x.pi+',this.value)">':(p.a||0);
    return '<tr><td>'+trDate(m.d)+'</td><td>'+esc(mTitle(m))+' <b>'+mScore(m)+'</b></td><td>'+durum+'</td><td>'+(p?Math.max(0,p.o-p.i):'-')+'</td><td>'+(p?(p.g||0):'-')+'</td><td>'+ast+'</td></tr>';
  }).join('');
  var tb='<table'+(rep?'':' class="tb" style="min-width:560px"')+'><thead><tr><th>Tarih</th><th>Maç</th><th>Durum</th><th>Dk</th><th>Gol</th><th>Asist</th></tr></thead><tbody>'+rows+'</tbody></table>';
  if(rep)return '<h2>Maç istatistikleri</h2>'+sum+'<div style="height:8px"></div>'+tb+'<div class="m">Kaynak: TFF maç sayfaları. Dakikalar ilk 11 ve oyuncu değişikliklerinden hesaplanır (90 dk üzerinden).</div>';
  return '<div class="grp"><h2>Maç verileri</h2><div class="tw">'+sum+'</div><div class="tw" style="margin-top:12px">'+tb+'</div><p class="dim" style="margin:6px 0 0">Kaynak: TFF. Dakikalar ilk 11 ve oyuncu değişikliklerinden hesaplanır (90 dk üzerinden, uzatma dakikası sayılmaz). TFF asist bilgisini yayınlamaz, asistleri sen girersin.</p></div>';
}
var _vpMc=vProfile;
vProfile=function(){
  var h=_vpMc(),a=ath(selA);
  if(view!=='profile'||!a||ROLE!=='coach')return h;
  var mb=matchBlock(a,false);if(!mb)return h;
  var K='<div class="grp"><h2>Kayıtlar</h2>',i=h.indexOf(K);
  return i>-1?h.slice(0,i)+mb+h.slice(i):h+mb;
};
var _arMc=athRep;
athRep=function(a){
  var h=_arMc(a),mb=matchBlock(a,true);if(!mb)return h;
  var i=h.lastIndexOf('<div class="ft">');
  return i>-1?h.slice(0,i)+mb+h.slice(i):h+mb;
};
var _trMc=teamRep;
teamRep=function(){
  var h=_trMc();if(!(db.matches||[]).length)return h;
  var rs=act().map(function(a){return {a:a,t:mStat(a).t}}).filter(function(r){return r.t.m>0}).sort(function(x,y){return y.t.min-x.t.min});
  if(!rs.length)return h;
  var sec='<h2>Maç istatistikleri</h2><table><thead><tr><th>Sporcu</th><th>Maç</th><th>İlk 11</th><th>Dakika</th><th>Gol</th><th>Asist</th><th>Sarı</th></tr></thead><tbody>'+rs.map(function(r){return '<tr><td>'+esc(r.a.n)+'</td>'+mSummaryCells(r.t)+'</tr>'}).join('')+'</tbody></table>';
  var i=h.lastIndexOf('<div class="ft">');
  return i>-1?h.slice(0,i)+sec+h.slice(i):h+sec;
};

