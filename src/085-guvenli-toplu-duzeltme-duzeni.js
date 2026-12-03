// ---- Güvenli toplu düzeltme düzeni
// Kural: bundan sonraki bütün toplu veri düzeltmeleri runMig('ad', function(){...}) ile yazılır.
// 1) İşaret (migDone) veritabanına KAYDEDİLİR, düzeltme bir kez çalışır.
// 2) Çalışmadan önce test kayıtlarının kopyası (migSnap) alınır; "Son düzeltmeyi geri al" ile dönülebilir.
// Kullanım: var c=runMig('ad',function(){ ... return true/false; });  (zincirde c doğruysa save() çağrılır)
SETK.push('migDone');SETK.push('migSnap');
function runMig(name,fn){
  if(!db.migDone)db.migDone={};
  if(db.migDone[name])return false;
  db.migSnap={name:name,at:new Date().toISOString(),records:JSON.parse(JSON.stringify(db.records))};
  var ch=fn();
  db.migDone[name]=1;
  return true;
}
function migUndo(){
  var s=db.migSnap;if(!s||!s.records){toast('Geri alınacak kopya yok.');return;}
  if(!confirm('"'+s.name+'" düzeltmesinden önceki test kayıtları geri yüklensin mi? Bu tarihten sonra girilen testler silinir ('+trDate(s.at.slice(0,10))+' '+s.at.slice(11,16)+' UTC).'))return;
  db.records=JSON.parse(JSON.stringify(s.records));
  db.migSnap=null;
  save();render();toast('Test kayıtları geri yüklendi.');
}

// MAS kayıtları %120 değeriydi: bir kez 1,2'ye bölünür (%100 MAS). Atilla'nın son MAS değeri 17,1 yapılır.
function fixMas120(){
  return false; // DURDURULDU: işaret kaydedilmediği için her açılışta tekrar bölüyordu
  if(db.mas120)return false;
  var n=0;
  db.records.forEach(function(q){if(q.v&&typeof q.v.mas==='number'&&q.v.mas>0){q.v.mas=Math.round(q.v.mas/1.2*100)/100;n++;}});
  var tk=nTok('Atilla'),hit=db.athletes.filter(function(x){return nMatch(tk,nTok(x.n))});
  var at=null;
  if(hit.length===1){
    var rs=db.records.filter(function(q){return q.a===hit[0].id&&q.v&&typeof q.v.mas==='number'}).sort(function(x,y){return x.d<y.d?1:-1});
    if(rs.length){rs[0].v.mas=17.1;at=hit[0].n;}
  }
  db.mas120={v:1,n:n,atilla:at};
  setTimeout(function(){try{toast('MAS değerleri %100 olarak güncellendi ('+n+' kayıt)'+(at?'. '+at+': 17,1':'. Atilla bulunamadı veya birden fazla eşleşti, elle düzelt.'));}catch(e){}},7000);
  return true;
}

// Eski %120 MAS değerleri 30-15 IFT (VIFT) olarak da eklenir (MAS x 1,2, 0,5 km/sa basamağına yuvarlanır). Bir kez çalışır, mevcut IFT kaydına dokunmaz.
function fillIft(){
  return false; // DURDURULDU
  if(db.iftFill||!db.mas120)return false;
  var n=0;
  db.records.forEach(function(q){if(q.v&&typeof q.v.mas==='number'&&q.v.mas>0&&q.v.ift==null){q.v.ift=Math.round(q.v.mas*1.2*2)/2;n++;}});
  db.iftFill={v:1,n:n};
  setTimeout(function(){try{toast('30-15 IFT: '+n+' kayıt eklendi');}catch(e){}},9000);
  return true;
}

// DÜZELTME: IFT dosyasındaki %120 VIFT değerleri 30-15 IFT'ye, bunların 1,2'ye bölünmüşü MAS'a yazılır. Mutlak değer atadığı için tekrar çalışsa da değişmez.
var IFT120=[["İSMAİL MANAV", 21], ["SAMET DÖNMEZER", 20.5], ["AHMET AKSOY", 19], ["YUSUF İÇCAN", 18.5], ["KADİR YAĞIZHAN", 19.5], ["AHMET YASİR ÖZDEMİR", 20.5], ["MELİH KURT", 21], ["ARDA ADA ÖZKAN", 19.5], ["AHMET AKKAŞ", 19], ["ARDA YAKUP YILMAZ", 19.5], ["YUSUF EFE", 21.5], ["YUSUF KAYA", 21], ["NAİM ALTUN", 20], ["DENİZ EMRE EREN", 20], ["HÜSEYİN DEMİR", 21.5], ["CELAL AKKOYUN", 19.5], ["ÖMER FARUK", 19.5], ["BATU", 18.5]];
function fixIft2(){
  if(db.iftFix2)return false;
  var mc={};db.records.forEach(function(q){if(q.v&&q.v.mas!=null)mc[q.d]=(mc[q.d]||0)+1;});
  var dd=Object.keys(mc).sort(function(a,b){return mc[b]-mc[a]||(a<b?1:-1)})[0]||today();
  var n=0,un=[],extra=0;
  IFT120.forEach(function(o){
    var tk=nTok(o[0]),hit=db.athletes.filter(function(x){return nMatch(tk,nTok(x.n))});
    if(hit.length!==1){un.push(o[0]);return;}
    var id=hit[0].id,rs=db.records.filter(function(q){return q.a===id&&q.v&&(q.v.mas!=null||q.v.ift!=null)}).sort(function(x,y){return x.d<y.d?1:-1});
    var m=rs.filter(function(q){return q.v.mas!=null})[0];
    if(!m){m={id:'r'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),a:id,d:dd,v:{}};db.records.push(m);}
    m.v.mas=Math.round(o[1]/1.2*10)/10;m.v.ift=o[1];n++;
    rs.forEach(function(q){if(q!==m&&q.v.mas!=null)extra++;});
  });
  db.iftFix2={v:1,n:n,un:un,extra:extra,d:dd};
  setTimeout(function(){try{toast('MAS ve 30-15 IFT düzeltildi: '+n+' sporcu'+(un.length?'. Eşleşmeyen: '+un.join(', '):'')+(extra?'. Eski tarihli '+extra+' MAS kaydı var, kontrol et.':'.'));}catch(e){}},7000);
  return true;
}
SETK.push('iftFix2');

// Ege Bilge: 30-15 IFT 18, MAS 15 (tek seferlik, mutlak değer; kaydın tarihine dokunmaz)
function fixEge(){
  if(db.egeFix)return false;
  var tk=nTok('Ege Bilge'),hit=db.athletes.filter(function(x){return nMatch(tk,nTok(x.n))});
  var ok=false;
  if(hit.length===1){
    var rs=db.records.filter(function(q){return q.a===hit[0].id&&q.v&&(q.v.mas!=null||q.v.ift!=null)}).sort(function(x,y){return x.d<y.d?1:-1});
    var m=rs.filter(function(q){return q.v.mas!=null})[0]||rs[0];
    if(!m){var mc={};db.records.forEach(function(q){if(q.v&&q.v.mas!=null)mc[q.d]=(mc[q.d]||0)+1;});var dd=Object.keys(mc).sort(function(a,b){return mc[b]-mc[a]||(a<b?1:-1)})[0]||today();m={id:'r'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),a:hit[0].id,d:dd,v:{}};db.records.push(m);}
    m.v.mas=15;m.v.ift=18;ok=true;
  }
  db.egeFix={v:1,ok:ok};
  setTimeout(function(){try{toast(ok?'Ege Bilge: MAS 15, 30-15 IFT 18':'Ege Bilge bulunamadı, elle düzelt.');}catch(e){}},8000);
  return true;
}
SETK.push('egeFix');

// Atilla: MAS 17, MSS 29 (tek seferlik, mutlak değer; mevcut kayıtların tarihine dokunmaz)
function fixAtilla(){
  if(db.atillaFix)return false;
  var tk=nTok('Atilla'),hit=db.athletes.filter(function(x){return nMatch(tk,nTok(x.n))});
  var ok=false;
  if(hit.length===1){
    var id=hit[0].id,last=function(k){return db.records.filter(function(q){return q.a===id&&q.v&&q.v[k]!=null}).sort(function(x,y){return x.d<y.d?1:-1})[0];};
    var m=last('mas'),f=last('vmax');
    if(!m){var mc={};db.records.forEach(function(q){if(q.v&&q.v.mas!=null)mc[q.d]=(mc[q.d]||0)+1;});var dd=(f&&f.d)||Object.keys(mc).sort(function(a,b){return mc[b]-mc[a]||(a<b?1:-1)})[0]||today();m={id:'r'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),a:id,d:dd,v:{}};db.records.push(m);}
    m.v.mas=17;
    (f||m).v.vmax=29;
    ok=true;
  }
  db.atillaFix={v:1,ok:ok};
  setTimeout(function(){try{toast(ok?'Atilla: MAS 17, MSS 29':'Atilla bulunamadı veya birden fazla eşleşti, elle düzelt.');}catch(e){}},8000);
  return true;
}
SETK.push('atillaFix');

// Atilla: 30-15 IFT 20,5 (tek seferlik; MAS kaydının tarihine yazılır)
function fixAtilla2(){
  if(db.atillaFix2)return false;
  var tk=nTok('Atilla'),hit=db.athletes.filter(function(x){return nMatch(tk,nTok(x.n))});
  var ok=false;
  if(hit.length===1){
    var id=hit[0].id,m=db.records.filter(function(q){return q.a===id&&q.v&&(q.v.mas!=null||q.v.ift!=null)}).sort(function(x,y){return x.d<y.d?1:-1});
    var t=m.filter(function(q){return q.v.ift!=null})[0]||m.filter(function(q){return q.v.mas!=null})[0];
    if(!t){var mc={};db.records.forEach(function(q){if(q.v&&q.v.mas!=null)mc[q.d]=(mc[q.d]||0)+1;});var dd=Object.keys(mc).sort(function(a,b){return mc[b]-mc[a]||(a<b?1:-1)})[0]||today();t={id:'r'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),a:id,d:dd,v:{}};db.records.push(t);}
    t.v.ift=20.5;ok=true;
  }
  db.atillaFix2={v:1,ok:ok};
  setTimeout(function(){try{toast(ok?'Atilla: 30-15 IFT 20,5':'Atilla bulunamadı, IFT elle girilmeli.');}catch(e){}},9000);
  return true;
}
SETK.push('atillaFix2');

// Yanlışlıkla eklenen eski MAS değerlerini (01.08.2026) geri al. Yalnızca bir kez ve yalnızca o ekleme yapıldıysa çalışır.
function undoMas(){
  if(!db.masSeed||db.masUndone)return false;
  var n=db.records.length;
  db.records=db.records.filter(function(q){var k=Object.keys(q.v||{});return !(q.d==='2026-08-01'&&k.length===1&&k[0]==='mas');});
  db.records.forEach(function(q){if(q.d==='2026-08-01'&&q.v&&q.v.mas!=null&&Object.keys(q.v).length>1&&db.masSeed&&db.masSeed.n)delete q.v.mas;});
  db.masUndone=1;
  return true;
}

// Ana menü solda (dikey)
(function(){var st=document.createElement('style');st.textContent=
'nav{top:0;bottom:0;left:0;right:auto;width:74px;flex-direction:column;justify-content:flex-start;border-top:0;border-right:1.5px solid var(--ink);padding:12px 0;overflow-y:auto}'+
'nav button{flex:none;width:100%;border-top:0;border-left:4px solid transparent;margin:0;padding:16px 2px;font-size:12px;line-height:1.2;word-break:break-word}'+
'nav button[aria-current="page"]{border-top-color:transparent;border-left-color:var(--accent)}'+
'body.side{padding-left:74px}body.side #app{padding-bottom:40px}'+
'body.side #toast{bottom:24px;left:calc(50% + 37px)}'+
'@media(min-width:700px){nav{width:150px}nav button{font-size:15px;text-align:left;padding:16px 16px}body.side{padding-left:150px}body.side #toast{left:calc(50% + 75px)}}';
document.head.appendChild(st);})();

