// ---- Hazır dosya düzenlerini tanıma
var txFiles=[],txAmb={},txAmbKeys=[],txOver=false;
var TRMON={oca:1,sub:2,mar:3,nis:4,may:5,haz:6,tem:7,agu:8,eyl:9,eki:10,kas:11,ara:12};
M.mas=['MAS','km/sa','high',1];M.asr=['ASR (MSS − MAS)','km/sa','none',1];
M.agCtR=['5-0-5 sağ temas','ms','low',0];M.agCtL=['5-0-5 sol temas','ms','low',0];
M.hopAsym=['Tek bacak hop asimetrisi','%','low',1];
(function(){
  function g(n){return T.filter(function(x){return x.n===n})[0];}
  var a=g('5-0-5 çeviklik');a.f.push(['agCtR','Sağ temas süresi','ms'],['agCtL','Sol temas süresi','ms']);a.m.push('agCtR','agCtL');
  ['Tek bacak hop','Hop test'].forEach(function(n){var i=T.indexOf(g(n));if(i>=0)T.splice(i,1);});
  ['hopH','hopGct','hopRsi','slQR','slQL','slLsi'].forEach(function(k){delete TPL[k];delete TALT[k];});
  M.slR=['Tek bacak uzun atlama sağ','m','high',2];M.slL=['Tek bacak uzun atlama sol','m','high',2];M.hopD=['Çift ayak uzun atlama','m','high',2];M.hopAsym=['Tek bacak uzun atlama asimetrisi','%','low',1];
  TPL.slR='Tek bacak hop sağ (m)';TPL.slL='Tek bacak hop sol (m)';TPL.hopD='Çift ayak hop (m)';
  TALT.slR=['hopsag','tekbacaksag','tekbacakhopsag'];TALT.slL=['hopsol','tekbacaksol','tekbacakhopsol'];TALT.hopD=['hopcift','ciftbacakhop','ciftayakhop','ciftbacak'];
  T.push({n:'Tek bacak uzun atlama (hop)',f:[['slR','Sağ bacak','m'],['slL','Sol bacak','m']],m:['slR','slL','hopAsym']});
  T.push({n:'Çift ayak uzun atlama (hop)',f:[['hopD','Mesafe','m']],m:['hopD']});
  g('DJ').f.push(['djRsi','RSI (MyJump değeri, boşsa otomatik)','']);
  T.push({n:'MAS (aerobik hız)',f:[['mas','MAS','km/sa']],m:['mas','asr']});TPL.mas='MAS (km/sa)';TALT.mas=['mas','maskmsa','aerobikhiz'];
  TPL.agCtR='5-0-5 sağ temas (ms)';TPL.agCtL='5-0-5 sol temas (ms)';TPL.djRsi='DJ RSI';
  var d0=derive;derive=function(v){var o=d0(v);if(v.vmax&&v.mas)o.asr=v.vmax-v.mas;if(v.slR&&v.slL)o.hopAsym=Math.abs(v.slR-v.slL)/Math.max(v.slR,v.slL)*100;return o;};
})();
function fold(t){return String(t==null?'':t).toLocaleLowerCase('tr').replace(/ı/g,'i').replace(/ç/g,'c').replace(/ğ/g,'g').replace(/ö/g,'o').replace(/ş/g,'s').replace(/ü/g,'u').replace(/[^a-z0-9]/g,'');}
function nTok(s){var t=String(s==null?'':s).replace(/\s+/g,' ').trim();if(!t)return [];var seen={},o=[];t.split(' ').forEach(function(w){var f=fold(w);if(f&&!seen[f]){seen[f]=1;o.push(f);}});return o;}
function nTitle(s){var seen={};return String(s).replace(/\s+/g,' ').trim().split(' ').filter(function(w){var f=fold(w);if(!f||seen[f])return false;seen[f]=1;return true;}).map(function(w){var l=w.toLocaleLowerCase('tr');return l.charAt(0).toLocaleUpperCase('tr')+l.slice(1);}).join(' ');}
function tokSub(a,b){return a.every(function(x){return b.some(function(y){return y===x||(x.length<y.length&&y.indexOf(x)===0);});});}
function nMatch(a,b){return tokSub(a,b)||tokSub(b,a);}
function cel(r,i){return r&&r[i]!=null?r[i]:'';}
function fnDate(fn){var m=String(fn).match(/(\d{1,2})[.\-](\d{1,2})[.\-](20\d{2})/);return m?m[3]+'-'+('0'+m[2]).slice(-2)+'-'+('0'+m[1]).slice(-2):'';}
function bestOf(arr,mode){var v=arr.map(txNum).filter(function(x){return x!=null});if(!v.length)return null;return mode==='min'?Math.min.apply(null,v):Math.max.apply(null,v);}
function isDateCell(c){return c instanceof Date||(typeof c==='string'&&/^\d{1,2}[.\/-]\d{1,2}[.\/-]\d{2,4}$/.test(c.trim()));}
function rcWeight(rows){
  var hk=-1;for(var i=0;i<Math.min(rows.length,15)&&hk<0;i++){if(rows[i].some(function(c){return fold(c)==='kilo'}))hk=i;}
  if(hk<1)return null;
  var dr=-1;for(var j=hk-1;j>=0&&dr<0;j--){if(rows[j].some(isDateCell))dr=j;}
  if(dr<0)return null;
  var dc=[];rows[dr].forEach(function(c,i){if(isDateCell(c)&&fold(cel(rows[hk],i))==='kilo')dc.push(i);});
  if(!dc.length)return null;
  var boy=-1;rows[hk].forEach(function(c,i){if(boy<0&&fold(c)==='boy')boy=i;});
  var recs=[];
  rows.slice(hk+1).forEach(function(r){
    var nm=String(cel(r,0)).trim();if(!nm||/^s[uü]tun/i.test(nm))return;
    var any=false;
    dc.forEach(function(c,k){
      var v={},kg=txNum(r[c]);if(kg!=null)v.kilo=kg;
      if(k===0&&boy>=0){var b=txNum(r[boy]);if(b!=null)v.boy=b<3?Math.round(b*1000)/10:b;}
      if(Object.keys(v).length){any=true;recs.push({nm:nm,d:txDate(rows[dr][c]),v:v});}
    });
    if(!any)recs.push({nm:nm,v:{}});
  });
  return {kind:'weight',label:'Kilo ve boy',recs:recs};
}
function rcWeekly(rows,fn){
  if(rows.length<2)return null;
  var h=rows[0],cols=[];
  h.forEach(function(c,i){if(i===0)return;var m=String(c).trim().match(/^(\d{1,2})\.?\s*([A-Za-zÇĞİÖŞÜçğıöşü]+)\.?$/);if(!m)return;var mo=TRMON[fold(m[2]).slice(0,3)];if(!mo)return;
    var y=new Date().getFullYear(),d=new Date(y,mo-1,parseInt(m[1],10));if(d.getTime()-Date.now()>200*864e5)y--;
    cols.push({i:i,d:y+'-'+('0'+mo).slice(-2)+'-'+('0'+parseInt(m[1],10)).slice(-2)});});
  if(cols.length<2){cols=[];h.forEach(function(c,i){if(i===0||typeof c==='number')return;var d=txDate(c);if(d)cols.push({i:i,d:d});});}
  if(cols.length<2)return null;
  var f=fold(fn),key=/cmj/.test(f)?'cmjH':/(^|[^a-z])sj/.test(String(fn).toLowerCase())||/sj/.test(f)?'sjH':'';
  if(!key)return null;
  var recs=[];
  rows.slice(1).forEach(function(r){
    var nm=String(cel(r,0)).trim();if(!nm||fold(nm)==='oyuncuadi')return;
    var any=false;cols.forEach(function(c){var x=txNum(r[c.i]);if(x!=null){any=true;var v={};v[key]=x;recs.push({nm:nm,d:c.d,v:v});}});
    if(!any)recs.push({nm:nm,v:{}});
  });
  return {kind:'weekly',label:'Haftalık '+(key==='cmjH'?'CMJ':'SJ')+' ('+cols.length+' tarih)',recs:recs};
}
function rcTrials(rows){
  if(rows.length<3)return null;
  var r0=rows[0],r1=rows[1],ng=0;
  r1.forEach(function(c,i){if(i>0&&typeof c==='number')ng++;});
  if(ng<2)return null;
  var cols=[],cur='';
  r0.forEach(function(c,i){
    if(i===0)return;
    var f=fold(c);if(f)cur=f;
    if(typeof r1[i]!=='number'){if(f)cur=f;return;}
    var key='';
    if(/hop/.test(cur)){key=/sag/.test(cur)?'slR':/sol/.test(cur)?'slL':/cift/.test(cur)?'hopD':'';}
    else if(cur==='sj')key='sjH';else if(cur==='cmj')key='cmjH';else if(/^dj/.test(cur))key='djRsi';
    if(key)cols.push({i:i,k:key});
  });
  if(!cols.length)return null;
  var recs=[];
  rows.slice(2).forEach(function(r){
    var nm=String(cel(r,0)).trim();if(!nm)return;
    var v={};cols.forEach(function(c){var b=bestOf([r[c.i]].concat(v[c.k]!=null?[v[c.k]]:[]),'max');if(b!=null)v[c.k]=b;});
    recs.push({nm:nm,v:v});
  });
  var ks={};cols.forEach(function(c){ks[c.k]=1});
  return {kind:'trials',label:'Test ('+Object.keys(ks).map(function(k){return txFieldLabel(k).split(' · ')[0]}).filter(function(x,i,a){return a.indexOf(x)===i}).join(', ')+')',recs:recs};
}
function rcNamed(rows){
  var hr=-1,ni=-1,si=-1;
  for(var i=0;i<Math.min(rows.length,5)&&hr<0;i++){rows[i].forEach(function(c,j){var f=fold(c);if(f==='isim'||f==='adi'){ni=j;}else if(f==='soyisim'||f==='soyadi'){si=j;}});if(ni>=0)hr=i;else si=-1;}
  if(hr<0)return null;
  var m=[],last='';
  rows[hr].forEach(function(c,j){
    var f=fold(c),k='';
    if(j===ni||j===si)return;
    if(f==='010m')k='_g1';else if(f==='1020m')k='_g2';else if(f==='2030m')k='_g3';
    else if(f==='sag505'){k='agR';last='R';}else if(f==='sol505'){k='agL';last='L';}
    else if(f==='temass'||f==='temassuresi'||f==='temas'){k=last==='R'?'agCtR':last==='L'?'agCtL':'';}
    else if(f==='kms'||f==='kmsa'||f==='maxhiz')k='vmax';
    else k=txGuessField(c);
    if(k)m.push({i:j,k:k});
  });
  if(!m.length)return null;
  if(rows[hr].some(function(c){return /^(pozisyon|mevki|position|dogum|dogumtarihi|dogumyili|tarih|birth)/.test(fold(c))}))return null;
  var recs=[];
  rows.slice(hr+1).forEach(function(r){
    var nm=(String(cel(r,ni)).trim()+' '+(si>=0?String(cel(r,si)).trim():'')).trim();if(!nm)return;
    var v={},g={};
    m.forEach(function(c){var x=txNum(r[c.i]);if(x==null)return;if(c.k.charAt(0)==='_')g[c.k]=x;else v[c.k]=x;});
    var rd=function(x){return Math.round(x*1000)/1000};if(g._g1!=null){v.s10=g._g1;if(g._g2!=null){v.s20=rd(g._g1+g._g2);if(g._g3!=null)v.s30=rd(g._g1+g._g2+g._g3);}}
    recs.push({nm:nm,v:v});
  });
  var ks={};m.forEach(function(c){ks[c.k.charAt(0)==='_'?'sprint':c.k]=1});
  var lab=ks.sprint?'Sprint 10-20-30 m':ks.vmax?'Maksimum sprint hızı':ks.agR?'5-0-5 çeviklik':'Test sütunları';
  return {kind:'named',label:lab,recs:recs};
}
function rcMas(rows){
  var hr=-1,ni=-1,mi=-1,si=-1;
  for(var i=0;i<Math.min(rows.length,15)&&hr<0;i++){
    var n=-1,m=-1,s2=-1;
    rows[i].forEach(function(c,j){var f=fold(c);if(f==='sporcu'||f==='oyuncu'||f==='isim')n=j;else if(m<0&&/^mas/.test(f))m=j;else if(s2<0&&/^mss/.test(f))s2=j;});
    if(n>=0&&m>=0){hr=i;ni=n;mi=m;si=s2;}
  }
  if(hr<0)return null;
  var recs=[];
  var stop=false;
  rows.slice(hr+1).forEach(function(r){
    if(stop)return;
    var nm=String(cel(r,ni)).trim();
    if(!nm){if(recs.length)stop=true;return;}
    var v={},a=txNum(r[mi]);if(a==null)return;v.mas=a;
    if(si>=0){var b=txNum(r[si]);if(b!=null)v.vmax=b;}
    recs.push({nm:nm,v:v});
  });
  if(!recs.length)return null;
  return {kind:'mas',label:'MAS ve MSS',recs:recs};
}
function rcRoster(rows){
  var hr=-1,ni=-1,si=-1,pi=-1,bi=-1,tf=false;
  for(var i=0;i<Math.min(rows.length,15)&&hr<0;i++){
    var n=-1,s2=-1,p=-1,b=-1,t=false;
    rows[i].forEach(function(c,j){var f=fold(c);if(!f)return;
      if(n<0&&/^(adisoyadi|adsoyad|adi|ad|isim|isimsoyisim|oyuncu|sporcu|futbolcu|name|player|oyuncuadi)$/.test(f))n=j;
      else if(s2<0&&/^(soyadi|soyad|soyisim|surname)$/.test(f))s2=j;
      else if(p<0&&/^(mevki|pozisyon|position|post)$/.test(f))p=j;
      else if(b<0&&/^(dtarih|dtarihi|dogum|dogumtarihi|dogumtar|dogumyili|dogumyil|dogumtarih|birth|birthdate|birthyear)$/.test(f))b=j;
      else if(txGuessField(c)||SVK_has(f))t=true;});
    if(n>=0&&(p>=0||b>=0)){hr=i;ni=n;si=s2;pi=p;bi=b;tf=t;}
  }
  if(hr<0||tf)return null;
  var recs=[];
  rows.slice(hr+1).forEach(function(r){
    var nm=(String(cel(r,ni)).trim()+' '+(si>=0?String(cel(r,si)).trim():'')).trim();if(!nm)return;
    recs.push({nm:nm,v:{},pr:pi>=0?String(cel(r,pi)).trim():'',bi:bi>=0?txBirth(cel(r,bi)):null});
  });
  if(!recs.length)return null;
  return {kind:'roster',label:'Oyuncu listesi (pozisyon, doğum)',recs:recs,own:true};
}
function SVK_has(f){return Object.keys(SVK).some(function(k){return SVK[k][4].indexOf(f)>-1});}
function rcRsa(rows,fn){
  var f=fold(fn);if(!/rsa|tekrarlisprint|12x20/.test(f))return null;
  var hk=-1,cols=[];
  for(var i=0;i<Math.min(rows.length,12)&&hk<0;i++){
    var c=[];rows[i].forEach(function(x,j){var n=typeof x==='number'?x:parseInt(String(x==null?'':x).trim(),10);if(n>=1&&n<=12&&String(x).trim().replace(/\.0$/,'')===String(n))c[n]=j;});
    var got=c.filter(function(x){return x!=null}).length;if(got>=8){hk=i;cols=c;}
  }
  if(hk<0)return null;
  var recs=[];
  rows.slice(hk+1).forEach(function(r){
    var nm=String(cel(r,0)).trim();if(!nm||/^s[uü]tun|^oyuncu/i.test(nm))return;
    var v={};for(var n=1;n<=12;n++){if(cols[n]==null)continue;var x=txNum(r[cols[n]]);if(x!=null)v['rsa'+n]=x;}
    if(Object.keys(v).length)recs.push({nm:nm,v:v});
  });
  if(!recs.length)return null;
  return {kind:'rsa',label:'Tekrarlı sprint 12×20 m · '+recs.length+' sporcu',recs:recs};
}
function txDetect(rows,fn){return rcRoster(rows)||rcMas(rows)||rcWeight(rows)||rcRsa(rows,fn)||rcWeekly(rows,fn)||rcTrials(rows)||rcNamed(rows);}

