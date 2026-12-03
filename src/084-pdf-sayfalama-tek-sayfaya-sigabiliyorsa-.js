// ---- PDF sayfalama: tek sayfaya sığabiliyorsa sığdır, satırları ortadan kesme
function pdfPlan(H,pageH,bk){
  bk=(bk||[]).filter(function(b){return b>0&&b<H}).sort(function(a,b){return a-b});
  function cut(f){
    var ph2=pageH/f,pages=[],y=0;
    while(y<H-1){
      var lim=y+ph2;
      if(lim>=H-1){pages.push({y:y,h:H-y});break;}
      var c=lim;
      for(var i=bk.length-1;i>=0;i--){if(bk[i]<=lim&&bk[i]>y+ph2*0.4){c=bk[i];break;}}
      pages.push({y:y,h:c-y});y=c;
    }
    return pages;
  }
  var n=Math.max(1,Math.ceil(H/pageH-1e-6)),f=1,pages=cut(1);
  // taşma küçükse (en fazla %20) bir sayfa eksiğe sığacak kadar küçült
  if(n>1&&H<=(n-1)*pageH*1.2){
    for(var k=0.97;k>=0.8;k-=0.02){
      var q=cut(k*Math.min(1,(n-1)*pageH/H));
      if(q.length<=n-1){f=k*Math.min(1,(n-1)*pageH/H);pages=q;break;}
    }
  }
  return {f:f,pages:pages};
}

// GPS içe aktarmadan sonra ekran en yeni yüklenen güne geçsin
var _doImpMc=doImport;
doImport=function(){
  var before={};db.gps.forEach(function(g){before[g.id]=1;});
  _doImpMc.apply(this,arguments);
  var mx='';db.gps.forEach(function(g){if(!before[g.id]&&g.d>mx)mx=g.d;});
  if(mx){gpsDate=mx;render();}
};

// ASR: MSS ve MAS farklı günlerde girilse bile her tarihte en son değerlerden hesaplanır
var _serAsr=series;
series=function(aid,key){
  if(key!=='asr')return _serAsr(aid,key);
  var rs=db.records.filter(function(r){return r.a===aid&&(r.v.mas!=null||r.v.vmax!=null);}).sort(function(x,y){return x.d<y.d?-1:x.d>y.d?1:0;});
  var m=null,v=null,out=[];
  rs.forEach(function(r){
    if(r.v.mas!=null)m=r.v.mas;if(r.v.vmax!=null)v=r.v.vmax;
    if(m!=null&&v!=null&&isFinite(v-m)){
      var p={d:r.d,v:v-m};
      if(out.length&&out[out.length-1].d===r.d)out[out.length-1]=p;else out.push(p);
    }
  });
  return out;
};

// Takım sıralamasında kaydı olmayan sporcuları listele
var _vtMc=vTeam;
vTeam=function(){
  var h=_vtMc.apply(this,arguments);
  if(typeof teamMode!=='undefined'&&teamMode!=='rank')return h;
  var k=teamKey,miss=[],inj=[];
  db.athletes.slice().sort(function(x,y){return x.n.localeCompare(y.n,'tr');}).forEach(function(a){
    if(isInj(a)){inj.push(a.n);return;}
    if(!series(a.id,k).length){
      var why='';
      if(k==='asr'){var m=lastOn(a.id,'mas','9999-12-31'),v=lastOn(a.id,'vmax','9999-12-31');why=' ('+(m?'':'MAS yok')+(!m&&!v?', ':'')+(v?'':'MSS yok')+')';}
      miss.push(a.n+why);
    }
  });
  var x='';
  if(miss.length)x+='<p class="dim" style="margin:14px 0 0">Bu ölçümde kaydı olmayan '+miss.length+' sporcu: '+esc(miss.join('; '))+'</p>';
  if(inj.length)x+='<p class="dim" style="margin:8px 0 0">Sakatlıkta olduğu için sıralamada yer almayan: '+esc(inj.join(', '))+'</p>';
  return h+x;
};

// Yeni sürüm yayınlanınca uygulama kendini yeniler (sporcu ve antrenör, kimsenin bir şey yapmasına gerek yok)
var BUILD_ID=1794761023;
async function checkUpdate(){
  try{
    if(document.hidden)return;
    var r=await fetch('index.html?v='+Date.now(),{cache:'no-store'});if(!r.ok)return;
    var t=await r.text(),m=t.match(/var BUILD_ID=(\d+);/);if(!m)return;
    var nb=+m[1];if(nb<=BUILD_ID)return;
    var last=0;try{last=+sessionStorage.getItem('pp_rl')||0;}catch(e){}
    if(last>=nb)return;
    if(SYNC.busy||SYNC.dirty)return;
    var el=document.activeElement,tg=el&&el.tagName;
    if(tg==='INPUT'||tg==='TEXTAREA'||tg==='SELECT')return;
    try{sessionStorage.setItem('pp_rl',String(nb));}catch(e){}
    location.reload();
  }catch(e){}
}
setInterval(checkUpdate,90000);
document.addEventListener('visibilitychange',function(){if(!document.hidden)setTimeout(checkUpdate,1500);});
setTimeout(checkUpdate,5000);

// Hop testleri uygulamadan tamamen kaldırıldı: eski hop değerlerini kayıtlardan sil
var HOPK=['slR','slL','hopH','hopGct','hopRsi','slQR','slQL','hopAsym','slLsi'];
function migHop(){
  if(db.hopPurge)return false;
  var ch=true;db.hopPurge=1;
  db.records.forEach(function(r){
    var v=r.v;if(!v)return;
    HOPK.forEach(function(k){if(k in v){delete v[k];ch=true;}});
  });
  var n=db.records.length;
  db.records=db.records.filter(function(r){return r.v&&Object.keys(r.v).length>0;});
  if(db.records.length!==n)ch=true;
  return ch;
}

// 25.08.2026 hop testi (tek bacak sağ/sol, çift ayak; her biri 2 deneme, en iyisi alınır). Sporcu adına göre yerleştirilir.
var HOP_SEED=[]; // veri güvenlik nedeniyle siteden kaldırıldı (daha önce Supabase'e yüklendi)
function seedHop(){
  if(db.hopSeed||!db.athletes.length)return false;
  var un=[],n=0;
  HOP_SEED.forEach(function(r){
    var tk=nTok(r[0]),a=null;
    db.athletes.some(function(x){if(nMatch(tk,nTok(x.n))){a=x;return true}return false;});
    if(!a){un.push(r[0]);return;}
    var v={slR:Math.max(r[1],r[2]),slL:Math.max(r[3],r[4]),hopD:Math.max(r[5],r[6])};
    var ex=db.records.filter(function(q){return q.a===a.id&&q.d==='2026-08-25'})[0];
    if(ex)Object.assign(ex.v,v);else db.records.push({id:uid(),a:a.id,d:'2026-08-25',v:v});
    n++;
  });
  db.hopSeed={v:1,n:n,un:un};
  setTimeout(function(){try{toast(n+' sporcunun hop test verisi yerleştirildi'+(un.length?'. Eşleşmeyen: '+un.join(', '):'.'));}catch(e){}},2500);
  return true;
}

// 25.08.2026 CMJ, SJ, DJ (MyJump Lab): yalnızca uygulamada eksik olan değerleri doldurur, var olana dokunmaz.
// [ad, CMJ cm (en iyi), SJ cm (en iyi), [DJ sıçrama cm, DJ temas ms]]
var JUMP_SEED=[]; // veri güvenlik nedeniyle siteden kaldırıldı (daha önce Supabase'e yüklendi)
function seedJump(){
  if(db.jumpSeed||!db.athletes.length)return false;
  var un=[],amb=[],filled=0,ath=0;
  JUMP_SEED.forEach(function(r){
    var tk=nTok(r[0]),hit=db.athletes.filter(function(x){return nMatch(tk,nTok(x.n))});
    if(!hit.length){un.push(r[0]);return;}
    if(hit.length>1){amb.push(r[0]);return;}
    var a=hit[0],has=function(k){return db.records.some(function(q){return q.a===a.id&&q.d>='2026-08-20'&&q.d<='2026-08-31'&&q.v&&q.v[k]!=null})};
    var add={};
    if(r[1]!=null&&!has('cmjH'))add.cmjH=r[1];
    if(r[2]!=null&&!has('sjH'))add.sjH=r[2];
    if(r[3]){
      if(!has('djH'))add.djH=r[3][0];
      if(!has('djGct'))add.djGct=r[3][1];
      if(!has('djD'))add.djD=45;
    }
    var ks=Object.keys(add);if(!ks.length)return;
    var ex=db.records.filter(function(q){return q.a===a.id&&q.d==='2026-08-25'})[0];
    if(ex)Object.assign(ex.v,add);else db.records.push({id:uid(),a:a.id,d:'2026-08-25',v:add});
    filled+=ks.length;ath++;
  });
  db.jumpSeed={v:1,n:filled,un:un,amb:amb};
  setTimeout(function(){try{toast('Eksik CMJ/SJ/DJ verisi dolduruldu: '+ath+' sporcu, '+filled+' değer'+(un.length||amb.length?'. Eşleşmeyen: '+un.concat(amb).join(', '):'.'));}catch(e){}},5000);
  return true;
}

// DJ RSI MyJump Lab ile aynı hesaplanır: uçuş süresi / yer temas süresi (uçuş süresi sıçrama yüksekliğinden bulunur).
// Elle girilmiş hazır RSI değeri varsa o kullanılır.
var _dRsiMc=derive;
derive=function(v){
  var o=_dRsiMc(v);
  if(v.djRsi!=null&&isFinite(v.djRsi))o.djRsi=v.djRsi;
  else if(v.djH&&v.djGct)o.djRsi=2*Math.sqrt(2*(v.djH/100)/9.81)/(v.djGct/1000);
  return o;
};

// DJ RSI: MyJump Lab'ın kendi hesapladığı değer (eksik olanlara, 25.08.2026)
var RSI_SEED=[]; // veri güvenlik nedeniyle siteden kaldırıldı (daha önce Supabase'e yüklendi)
function seedJump2(){
  if(db.jumpSeed2||!db.athletes.length)return false;
  var un=[],n=0;
  RSI_SEED.forEach(function(r){
    var tk=nTok(r[0]),hit=db.athletes.filter(function(x){return nMatch(tk,nTok(x.n))});
    if(hit.length!==1){un.push(r[0]);return;}
    var a=hit[0];
    if(db.records.some(function(q){return q.a===a.id&&q.d>='2026-08-20'&&q.d<='2026-08-31'&&q.v&&q.v.djRsi!=null}))return;
    var ex=db.records.filter(function(q){return q.a===a.id&&q.d==='2026-08-25'})[0];
    if(ex)ex.v.djRsi=r[1];else db.records.push({id:uid(),a:a.id,d:'2026-08-25',v:{djRsi:r[1]}});
    n++;
  });
  db.jumpSeed2={v:1,n:n,un:un};
  return true;
}

// MyJump Lab tüm tarihler (25.08, 29.08, 18.09, 21.09, 10.10, 18.10): yalnızca eksik değerleri doldurur.
// [ad, tarih, CMJ cm, SJ cm, [DJ sıçrama cm, DJ temas ms, kutu cm, MyJump RSI]]
var JUMP3=[]; // veri güvenlik nedeniyle siteden kaldırıldı (daha önce Supabase'e yüklendi)
function seedJump3(){
  if(db.jumpSeed3||!db.athletes.length)return false;
  var un={},amb={},filled=0,ath={},ds=function(d,k){var t=new Date(d+'T12:00:00');t.setDate(t.getDate()+k);return t.toISOString().slice(0,10);};
  JUMP3.forEach(function(r){
    var tk=nTok(r[0]),hit=db.athletes.filter(function(x){return nMatch(tk,nTok(x.n))});
    if(!hit.length){un[r[0]]=1;return;}
    if(hit.length>1){amb[r[0]]=1;return;}
    var a=hit[0],lo=ds(r[1],-2),hi=ds(r[1],2);
    var has=function(k){return db.records.some(function(q){return q.a===a.id&&q.d>=lo&&q.d<=hi&&q.v&&q.v[k]!=null})};
    var add={};
    if(r[2]!=null&&!has('cmjH'))add.cmjH=r[2];
    if(r[3]!=null&&!has('sjH'))add.sjH=r[3];
    if(r[4]){
      if(!has('djH'))add.djH=r[4][0];
      if(!has('djGct'))add.djGct=r[4][1];
      if(!has('djD'))add.djD=r[4][2];
      if(!has('djRsi'))add.djRsi=r[4][3];
    }
    var ks=Object.keys(add);if(!ks.length)return;
    var ex=db.records.filter(function(q){return q.a===a.id&&q.d===r[1]})[0];
    if(ex)Object.assign(ex.v,add);else db.records.push({id:uid(),a:a.id,d:r[1],v:add});
    filled+=ks.length;ath[a.id]=1;
  });
  // 25.08 için daha önce yazılan hatalı RSI değerlerini (eski dosya) düzelt
  RSI_SEED.forEach(function(o){
    var nw=null;JUMP3.forEach(function(r){if(r[0]===o[0]&&r[1]==='2026-08-25'&&r[4])nw=r[4][3];});
    if(nw==null||nw===o[1])return;
    var tk=nTok(o[0]),hit=db.athletes.filter(function(x){return nMatch(tk,nTok(x.n))});
    if(hit.length!==1)return;
    db.records.forEach(function(q){if(q.a===hit[0].id&&q.d==='2026-08-25'&&q.v&&q.v.djRsi===o[1]){q.v.djRsi=nw;filled++;}});
  });
  var u=Object.keys(un).concat(Object.keys(amb));
  db.jumpSeed3={v:1,n:filled,un:Object.keys(un),amb:Object.keys(amb)};
  setTimeout(function(){try{toast('MyJump verisi: '+Object.keys(ath).length+' sporcuya '+filled+' eksik değer eklendi'+(u.length?'. Eşleşmeyen: '+u.join(', '):'.'));}catch(e){}},7000);
  return true;
}

