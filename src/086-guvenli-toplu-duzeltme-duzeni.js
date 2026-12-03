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

// Tek seferlik MAS/IFT/Ege/Atilla düzeltmeleri uygulandı ve veri siteden kaldırıldı. İşaretler kayıtlı kalır.
SETK.push('mas120');SETK.push('iftFill');SETK.push('iftFix2');SETK.push('egeFix');SETK.push('atillaFix');SETK.push('atillaFix2');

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

