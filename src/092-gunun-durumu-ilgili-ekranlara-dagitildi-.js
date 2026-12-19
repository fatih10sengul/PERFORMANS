// ---- Günün durumu: ilgili ekranlara dağıtıldı (sadece ana antrenör)
function rkLi(t,arr,empty){return '<p style="margin:12px 0 4px"><b>'+t+'</b></p>'+(arr.length?'<div class="dim" style="line-height:1.7">'+arr.join('<br>')+'</div>':(empty?'<p class="dim" style="margin:0">'+empty+'</p>':''));}
function riskBlock(){ // Sporcu listesi
  if(STAFF||ROLE!=='coach')return '';
  var act=db.athletes.filter(function(a){return !a.arch;});if(!act.length)return '';
  var td=today(),lim=dnum(td)-2,rows=[];
  act.forEach(function(a){
    var st=pStat(a);if(st!=='m'&&st!=='i')return;
    var mx=0;SV().forEach(function(x){if(x.a!==a.id||dnum(x.d)<lim)return;(x.pain||[]).forEach(function(p){if(p.v>mx)mx=p.v;});});
    var e=null;try{e=ewma(a.id,'td');}catch(er){}
    var why=[];if(mx>=5)why.push('ağrı '+mx);if(e&&e.r!=null&&e.n>=28&&e.r>1.45)why.push('ACWR '+String(Math.round(e.r*100)/100).replace('.',','));
    rows.push({n:a.n,s:st,w:why.join(', ')});
  });
  rows.sort(function(x,y){return (x.s==='m'?0:1)-(y.s==='m'?0:1)||x.n.localeCompare(y.n,'tr');});
  return '<div class="grp" style="margin:14px 0 16px"><h2 style="margin:0 0 4px">Müdahale ve izle</h2>'+rkLi('Şu an ('+rows.length+')',rows.map(function(r){return (r.s==='m'?'<b style="color:var(--bad,#e5484d)">Müdahale</b>':'<b style="color:var(--warn,#f5a524)">İzle</b>')+' · '+esc(r.n)+(r.w?' <span class="dim">('+r.w+')</span>':'');}),'Müdahale ya da izlenecek sporcu yok.')+'</div>';
}
function noSurveyBlock(day){ // Gelen kutusu: seçili gün
  if(STAFF||ROLE!=='coach')return '';
  var act=db.athletes.filter(function(a){return !a.arch&&!isInj(a);});if(!act.length)return '';
  var seen={};SV().forEach(function(x){if(x.d===day)seen[x.a]=1;});
  var nos=act.filter(function(a){return !seen[a.id];}).map(function(a){return esc(a.n);});
  return rkLi('Anketi doldurmayan ('+nos.length+')',nos,'Herkes doldurdu.');
}
function noTestBlock(){ // Testler
  if(STAFF||ROLE!=='coach')return '';
  var act=db.athletes.filter(function(a){return !a.arch;});if(!act.length)return '';
  var td=today(),last={};db.records.forEach(function(r){if(!last[r.a]||r.d>last[r.a])last[r.a]=r.d;});
  var old=act.filter(function(a){return !last[a.id]||dnum(td)-dnum(last[a.id])>35;}).map(function(a){return esc(a.n)+(last[a.id]?' <span class="dim">(son: '+trDate(last[a.id])+')</span>':' <span class="dim">(hiç yok)</span>');});
  return '<div class="grp" style="margin-top:14px"><h2 style="margin:0 0 4px">Testi girilmeyenler</h2>'+rkLi('Son 35 günde testi olmayan ('+old.length+')',old,'')+'</div>';
}
// (Sporcular ekranındaki 'Müdahale ve izle' bloğu kaldırıldı; ana ekranda var)
var _vtRk=vTeam;vTeam=function(){return _vtRk()+noTestBlock();};

function vHome(){
  var h='<div class="hero"><h1>Fethiyespor</h1><p class="sub" style="margin:0">'+trDate(today())+'</p></div>';
  var cs=[],act=db.athletes.filter(function(a){return !a.arch;});
  if(mnCan('survey')){
    var td=today(),seen={};SV().forEach(function(x){if(x.d===td)seen[x.a]=1;});
    cs.push(['inbox',Object.keys(seen).length+'/'+db.athletes.length,'ANKET']);
    cs.push(['inbox',unseenN(),'AĞRI BİLDİRİMİ']);
  }
  if(mnCan('load')){cs.push(['rptw',mdLab(today())||'-','BUGÜN']);}
  h+='<div class="ptiles hsm">'+cs.map(function(c){return '<button type="button" class="ptile" style="--st:var(--line)" onclick="mnGo(\''+c[0]+'\')"><span class="pt-no">'+esc(String(c[1]))+'</span><span class="pt-nm">'+esc(c[2])+'</span></button>';}).join('')+'</div>';
  h+='<p class="dim">Sol üstteki üç çizgi düğmesinden tüm bölümlere ulaşabilirsin.</p>';
  return h;
}

// GPS: günlük veri yükleme akışı
var gu=null;
var GUK=['td','hsr','spr','pl','rs','acc','dec','hrv','hr','hml','vm','min','trimp'];
function guMatch(name){
  var tk=nTok(name);if(!tk.length)return {t:'none'};
  var l=db.athletes.filter(function(a){return nMatch(tk,nTok(a.n));});
  if(l.length===1)return {t:'ok',a:l[0]};
  if(l.length>1){var ex=l.filter(function(a){return nTok(a.n).join(' ')===tk.join(' ');});if(ex.length===1)return {t:'ok',a:ex[0]};return {t:'amb'};}
  if(tk.length>=3){var l2=db.athletes.filter(function(a){var b=nTok(a.n);return b.length>=3&&b[0]===tk[0]&&b[1]===tk[1];});if(l2.length===1)return {t:'ok',a:l2[0]};}
  return {t:'none'};
}
function guPrev(){
  var mp=gu.map,ok=[],un={},amb={},bad=0,over=0,have={},empty=0;
  db.gps.forEach(function(g){have[g.a+'|'+g.d]=1;});
  gu.rows.slice(1).forEach(function(r){
    var nm=mp.ath>=0?String(r[mp.ath]||'').trim():'',d=mp.date>=0?pDate(r[mp.date]):gu.fdate;
    if(!nm||!d){bad++;return;}
    var any=false;['td','hsr','spr','pl','rs','acc','dec','vm'].forEach(function(k){if(mp[k]>=0&&(pNum(r[mp[k]])||0)>0)any=true;});
    if(!any){empty++;return;}
    var x=guMatch(nm);
    if(x.t==='ok'){ok.push({a:x.a,r:r,d:d});if(have[x.a.id+'|'+d])over++;}
    else if(x.t==='amb')amb[nm]=1;else un[nm]=1;
  });
  return {ok:ok,un:Object.keys(un),amb:Object.keys(amb),bad:bad,over:over,empty:empty};
}
function guMap(k,v){gu.map[k]=parseInt(v,10);render();}
function guDate(v){gu.fdate=v;render();}
// Polar Team Pro dışa aktarım dosyası: aynı sporcu + aynı gün için tüm dosyalar toplanır
function polSerial(v){
  if(typeof v==='number'&&isFinite(v)){var ms=Math.round((Math.floor(v)-25569)*86400000),d=new Date(ms);return d.getUTCFullYear()+'-'+('0'+(d.getUTCMonth()+1)).slice(-2)+'-'+('0'+d.getUTCDate()).slice(-2);}
  return pDate(String(v==null?'':v));
}
function polMin(v){
  if(typeof v==='number')return v<1?v*1440:v;
  var m=String(v||'').match(/(\d+):(\d+):(\d+(?:[.,]\d+)?)/);return m?(+m[1])*60+(+m[2])+parseFloat(String(m[3]).replace(',','.'))/60:0;
}
function polIsPolar(h){var t=h.map(function(x){return String(x||'');});return t.indexOf('Oyuncu adı')>=0&&t.indexOf('Başlangıç saati')>=0&&t.some(function(x){return /^Hız alanında mesafe/.test(x);});}
function polPhases(rows){var h=rows[0].map(function(x){return String(x||'').trim();}),i=h.indexOf('Aşama adı'),n=h.indexOf('Oyuncu adı'),o=[];if(i<0)return o;rows.slice(1).forEach(function(r){var v=String(r[i]||'').trim();if(v&&String(r[n]||'').trim()&&o.indexOf(v)<0)o.push(v);});return o;}
function polParse(rows,phase){
  var h=rows[0].map(function(x){return String(x||'').trim();});
  function ix(f){for(var i=0;i<h.length;i++)if(f(h[i]))return i;return -1;}
  var c={nm:ix(function(x){return x==='Oyuncu adı';}),st:ix(function(x){return x==='Başlangıç saati';}),du:ix(function(x){return x==='Süre';}),
    ph:ix(function(x){return x==='Aşama adı';}),td:ix(function(x){return /^Toplam mesafe/.test(x);}),vm:ix(function(x){return /^Maksimum hız/.test(x);}),
    z4:ix(function(x){return /^Hız alanında mesafe 4/.test(x);}),z5:ix(function(x){return /^Hız alanında mesafe 5/.test(x);}),
    pl:ix(function(x){return x==='Kas ağırlığı';}),hr:ix(function(x){return /^HR ort\. \[bpm\]/.test(x);}),at:ix(function(x){return x==='Ataklar';}),hrv:ix(function(x){return /^HRV/.test(x);})};
  var ac=[],dc=[];
  h.forEach(function(x,i){if(!/^Hızlanma sayısı/.test(x))return;var n=x.match(/-?\d+(?:\.\d+)?/g);if(!n||n.length<2)return;var lo=parseFloat(n[0]),hi=parseFloat(n[1]);if(lo>=3)ac.push(i);else if(hi<=-3)dc.push(i);});
  if(c.nm<0||c.st<0||c.du<0)return [];
  var body=rows.slice(1).filter(function(r){return String(r[c.nm]||'').trim();});
  if(c.ph>=0&&phase){body=body.filter(function(r){return String(r[c.ph]||'').trim()===phase;});}
  else if(c.ph>=0){var w=body.filter(function(r){return /bütün|whole|entire|tüm/i.test(String(r[c.ph]||''));});if(w.length)body=w;}
  function nu(r,i){if(i<0)return 0;var v=r[i];if(typeof v==='number')return v;var n=pNum(v);return n==null?0:n;}
  var hz=[];h.forEach(function(x,i){if(/^HR alanında saat/.test(x))hz.push(i);});
  return body.map(function(r){
    var m=polMin(r[c.du]);
    var mt=!!(hz.length&&c.ph>=0&&/devre|yarı|half/i.test(String(r[c.ph]||'')));
    var trv=hz.length===5?hz.reduce(function(s4,i,j){return s4+polMin(r[i])*(j+1);},0):null;
    if(mt&&m>0){var ht=hz.reduce(function(s3,i){return s3+polMin(r[i]);},0);if(ht<m*0.95)m=ht;}
    return {n:String(r[c.nm]).trim(),d:polSerial(r[c.st]),min:m,mt:mt,trimp:trv,td:nu(r,c.td),hsr:nu(r,c.z4)+nu(r,c.z5),spr:nu(r,c.z5),pl:nu(r,c.pl),
      acc:ac.reduce(function(s2,i){return s2+nu(r,i);},0),dec:dc.reduce(function(s2,i){return s2+nu(r,i);},0),vm:nu(r,c.vm),hr:nu(r,c.hr),rs:nu(r,c.at),hrv:nu(r,c.hrv)};
  }).filter(function(x){return x.d;});
}
function polMerge(all){
  var g={},ord=[];
  all.forEach(function(x){
    var k=x.n.toLocaleUpperCase('tr')+'|'+x.d,o=g[k];
    if(!o){o=g[k]={n:x.n,d:x.d,min:0,td:0,hsr:0,spr:0,pl:0,acc:0,dec:0,rs:0,vm:0,hrN:0,hrvN:0,wm:0,ses:0,mt:false,tr:0};ord.push(k);}
    o.tr+=x.trimp||0;
    if(x.mt)o.mt=true;
    o.min+=x.min;o.td+=x.td;o.hsr+=x.hsr;o.spr+=x.spr;o.pl+=x.pl;o.acc+=x.acc;o.dec+=x.dec;o.rs+=x.rs;if(x.vm>o.vm)o.vm=x.vm;
    o.hrN+=x.hr*x.min;o.hrvN+=x.hrv*x.min;o.wm+=x.min;o.ses++;
  });
  var hd=['Oyuncu adı','Tarih','Total Distance','HSR','Sprint','Player load','ACC','DEC','HRV (rMSSD)','Avg HR','Max Speed','Süre (dakika)','Sprint sayısı','TRIMP'];
  var rows=[hd].concat(ord.map(function(k){var o=g[k];
    return [o.n,o.d,String(Math.round(o.td)),String(Math.round(o.hsr)),String(Math.round(o.spr)),String(Math.round(o.pl)),String(o.acc),String(o.dec),
      String(o.wm?Math.round(o.hrvN/o.wm*10)/10:''),String(o.wm?Math.round(o.hrN/o.wm):''),String(Math.round(o.vm*100)/100),String(o.mt?Math.min(90,Math.ceil(o.min-0.0001)):Math.round(o.min*100)/100),String(o.rs),String(o.tr>0?Math.round(o.tr*10)/10:'')];}));
  return rows;
}
async function guRead(inp){
  var fl=[].slice.call(inp.files||[]);if(!fl.length)return;
  var rows,polAll=[],nPol=0,first=null;
  try{
    for(var i=0;i<fl.length;i++){
      var f=fl[i],nm=f.name.toLowerCase(),rr;
      if(/\.(xlsx|xlsm|xls)$/.test(nm)){
        if(!window.XLSX)await loadScript('https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js');
        var wb=XLSX.read(await f.arrayBuffer(),{type:'array'}),sh=wb.Sheets[wb.SheetNames[0]];
        var raw=XLSX.utils.sheet_to_json(sh,{header:1,raw:true,defval:''});
        if(raw.length>1&&polIsPolar(raw[0])){polAll=polAll.concat(polParse(raw));nPol++;if(!first)first=f;continue;}
        rr=XLSX.utils.sheet_to_json(sh,{header:1,raw:false,defval:''});
      }else rr=parseCSV((await f.text()).replace(/^﻿/,''));
      if(!rows&&!nPol){rows=rr;first=f;}
    }
  }catch(e){toast('Dosya okunamadı. .csv ya da .xlsx dene.');return;}
  if(nPol){
    var pr=polMerge(polAll);
    if(pr.length<2){toast('Polar dosyalarında veri satırı bulunamadı.');return;}
    var dm=0;pr.slice(1).forEach(function(r){dm=Math.max(dm,pNum(r[11])||0);});
    gu={rows:pr,map:{ath:0,date:1,td:2,hsr:3,spr:4,pl:5,rs:12,acc:6,dec:7,hrv:8,hr:9,hml:-1,vm:10,min:11,trimp:13},fdate:today(),
      name:nPol+' Polar dosyası (toplandı)',note:'Aynı sporcunun tüm dosyalardaki değerleri günlük tek satıra toplandı. En uzun toplam süre: '+(Math.round(dm*10)/10).toString().replace('.',',')+' dk.'};
    render();return;
  }
  rows=(rows||[]).map(function(r){return r.map(function(c){return String(c==null?'':c);});}).filter(function(r){return r.some(function(c){return c.trim()!=='';});});
  if(rows.length<2){toast('Dosyada veri satırı bulunamadı.');return;}
  if(fl.length>1)toast('Polar dışı dosyada sadece ilk dosya okundu.');
  gu={rows:rows,map:guess(rows[0]),fdate:fnDate(first.name)||today(),name:first.name};render();
}
function guCancel(){gu=null;render();}
var guType='A';
function guSetType(v){guType=v==='T'?'T':'A';render();}
function guDo(){
  if(!gu)return;
  var mp=gu.map,pv=guPrev();
  if(!GUK.some(function(k){return mp[k]>=0;})){toast('En az bir yük sütunu seç.');return;}
  if(!pv.ok.length){toast('Eşleşen sporcu yok.');return;}
  var mx='';
  pv.ok.forEach(function(x){
    var g={id:uid(),a:x.a.id,d:x.d};
    GUK.forEach(function(k){if(mp[k]>=0){var v=pNum(x.r[mp[k]]);if(v!=null)g[k]=v;}});
    var key=x.a.id+'|'+x.d,old=db.gps.find(function(y){return y.a===x.a.id&&y.d===x.d;}),mt=db.gpsMt&&db.gpsMt[key];
    db.gpsMt=db.gpsMt||{};
    if(guType==='T'){
      /* Telafi: maç kaydının üstüne yazma, toplama ekle */
      delete g.min;
      if(old){
        if(!mt){mt={};GMET.forEach(function(k){if(old[k]!=null)mt[k]=old[k];});}
        var t=Object.assign({},old);
        GSUM.forEach(function(k){if(g[k]!=null)t[k]=(mt[k]||0)+g[k];else if(mt[k]!=null)t[k]=mt[k];});
        if(g.vm!=null)t.vm=Math.max(mt.vm||0,g.vm);
        db.gps=db.gps.filter(function(y){return y!==old;});db.gps.push(t);db.gpsMt[key]=mt;
      }else{
        db.gps.push(g);db.gpsMt[key]={};
      }
    }else{
      var tl=null;
      if(old&&mt){tl={};GSUM.forEach(function(k){var dv=(old[k]||0)-(mt[k]||0);if(dv>0)tl[k]=dv;});tl.vm=old.vm;}
      db.gps=db.gps.filter(function(y){return !(y.a===x.a.id&&y.d===x.d);});
      if(tl&&Object.keys(tl).length>1){
        var m2={};GMET.forEach(function(k){if(g[k]!=null)m2[k]=g[k];});
        GSUM.forEach(function(k){if(tl[k]){g[k]=(g[k]||0)+tl[k];}});
        if(tl.vm!=null&&tl.vm>(g.vm||0))g.vm=tl.vm;
        db.gpsMt[key]=m2;
      }else delete db.gpsMt[key];
      db.gps.push(g);
    }
    if(x.d>mx)mx=x.d;
  });
  var n=pv.ok.length,sk=pv.un.length+pv.amb.length;
  gu=null;guType='A';if(mx)gpsDate=mx;gpsMode='day';save();go('gps');
  toast(n+' sporcunun verisi yüklendi'+(pv.empty?', '+pv.empty+' boş satır atlandı':'')+(sk?', '+sk+' isim eşleşmedi':''));
}
function guOpen(d){gpsDate=d;gpsMode='day';go('gps');}
function vGpsUp(){
  var h='<h1>GPS veri yükle</h1><p class="sub">Günlük GPS dosyasını seç, eşleşmeyi kontrol et, onayla.</p>';
  h+='<div class="form"><label for="gu-f">Dosya (.csv ya da .xlsx). Polar dosyalarının hepsini birlikte seçebilirsin.</label><input id="gu-f" type="file" multiple accept=".csv,.xlsx,.xls,.xlsm,text/csv" onchange="guRead(this)">';
  if(gu){
    var pv=guPrev(),mp=gu.map;
    h+='<label for="gu-t">Veri türü</label><select id="gu-t" onchange="guSetType(this.value)"><option value="A"'+(guType==='T'?'':' selected')+'>Antrenman / Maç</option><option value="T"'+(guType==='T'?' selected':'')+'>Telafi (aynı günün kaydına eklenir)</option></select>';
    h+='<label for="gu-d">Tarih (dosyada tarih sütunu yoksa bu kullanılır)</label><input id="gu-d" type="date" value="'+esc(gu.fdate)+'" onchange="guDate(this.value)">';
    h+='<div class="alert" style="margin-top:14px"><b>'+esc(gu.name||'Dosya')+':</b> '+(gu.rows.length-1)+' satır. <b>'+pv.ok.length+'</b> sporcu eşleşti'+(pv.over?(guType==='T'?', '+pv.over+' sporcunun o günkü kaydına telafi olarak eklenecek':', '+pv.over+' kaydın üzerine yazılacak'):'')+'.'+(gu.note?'<br>'+esc(gu.note):'')+
      (pv.un.length?'<br>Eşleşmeyen (atlanacak): '+pv.un.map(esc).join(', '):'')+
      (pv.amb.length?'<br>Birden fazla sporcuya benzeyen (atlanacak): '+pv.amb.map(esc).join(', '):'')+
      (pv.bad?'<br>Adı ya da tarihi eksik satır: '+pv.bad:'')+'</div>';
    h+='<details style="margin-top:10px"><summary>Sütun eşleşmesi (otomatik bulundu, gerekirse değiştir)</summary><div class="map">';
    var N={ath:'Sporcu adı',date:'Tarih',td:'Total Distance',hsr:'HSR',spr:'Sprint',pl:'Player load',rs:'Sprint sayısı',acc:'ACC',dec:'DEC',hrv:'HRV (rMSSD)',hr:'Avg HR',vm:'Max Speed (km/h)',min:'Süre (dakika)',trimp:'TRIMP'};
    Object.keys(N).forEach(function(k){h+='<div><label for="gm-'+k+'">'+N[k]+'</label><select id="gm-'+k+'" onchange="guMap(\''+k+'\',this.value)"><option value="-1">Yok</option>'+gu.rows[0].map(function(x,i){return '<option value="'+i+'"'+(mp[k]===i?' selected':'')+'>'+esc(x)+'</option>';}).join('')+'</select></div>';});
    h+='</div></details>';
    h+='<div class="row" style="margin-top:16px"><button class="btn" onclick="guDo()"'+(pv.ok.length?'':' disabled')+'>Onayla ve yükle</button><button class="btn ghost" onclick="guCancel()">Vazgeç</button></div>';
  }
  h+='<p class="dim" style="margin:12px 0 0">Aynı sporcu ve tarih tekrar yüklenirse eski kaydın üzerine yazılır. Telafi seçilirse maçın üstüne yazılmaz, toplama eklenir. Eşleşmeyen isimler atlanır, yeni sporcu açılmaz.</p></div>';
  var by={};db.gps.forEach(function(g){by[g.d]=(by[g.d]||0)+1;});
  var ds=Object.keys(by).sort().reverse().slice(0,10);
  h+='<div class="grp"><h2>Son yüklenen günler</h2>'+(ds.length?'<div class="list">'+ds.map(function(d){return '<button class="item" onclick="guOpen(\''+d+'\')"><div><b>'+trDate(d)+'</b></div><span>'+by[d]+' sporcu</span></button>';}).join('')+'</div>':'<p class="dim">Henüz GPS verisi yüklenmedi.</p>')+'</div>';
  return h;
}

// Sporcu ekranı: bölümlere ayır
var _vmMn=vMe;
vMe=function(){
  var full=_vmMn();
  if(!ath(ME)||full.indexOf('class="empty"')>-1&&full.indexOf('<div class="grp">')<0&&full.indexOf('Merhaba')<0)return full;
  var parts=full.split('<div class="grp">'),top=parts.shift(),secs={};
  parts.forEach(function(q){
    var mm=q.match(/^<h2>([^<]*)<\/h2>/),t=mm?mm[1]:'';
    var k=/^Programım/.test(t)?'prog':/^Günlük anket/.test(t)?'survey':/^Testlerim/.test(t)?'tests':/^GPS özetim/.test(t)?'gps':/^Maçlarım/.test(t)?'matches':null;
    if(k)secs[k]='<div class="grp">'+q;
  });
  var ok=mnItems()[0].i.map(function(x){return x[0];});
  if(ok.indexOf(meSec)<0)meSec='home';
  if(meSec==='home'){
    var sub={prog:'Bugünkü egzersizler',survey:'Anketini doldur',tests:'Son test sonuçların',gps:'Son 7 gün özeti',matches:'Maç istatistiklerin'};
    var lab={prog:'Programım',survey:'Günlük anket',tests:'Testlerim',gps:'GPS özetim',matches:'Maçlarım'};
    return '<div class="hero" style="margin-bottom:16px"><h1>Fethiyespor</h1><p class="sub" style="margin:0">'+trDate(today())+'</p></div>'+top+motCard();
  }
  var a=ath(ME);
  var body=(secs[meSec]||'<div class="empty"><p>Bu bölüm için henüz veri yok.</p></div>').replace(/(<div class="tw"[^>]*>\s*)?<table[\s\S]*?<\/table>/g,function(m,pre){return pre?m:'<div class="tw">'+m+'</div>';});
  return '<h1 style="margin-bottom:0">'+esc(a.n.split(' ')[0])+'</h1>'+body;
};
/* Sporcu ekranı düzeni: ana sayfa düğmeleri alt alta, tablolar sığdırılmaz, yana kaydırılır */
(function(){var st=document.createElement('style');st.textContent=
'.hgrid.hcol,.hgrid.hcol:last-child{grid-template-columns:1fr!important;gap:12px}.hgrid.hcol>.hcard{grid-column:auto!important;padding:20px 18px;min-height:64px}'+
'#app.me .tw{overflow-x:auto;-webkit-overflow-scrolling:touch;margin-top:10px}'+
'#app.me .tw table{width:max-content;min-width:100%;border-collapse:collapse}'+
'#app.me .tw th,#app.me .tw td{white-space:nowrap!important;padding:9px 12px!important;font-size:14px;text-align:right}'+
'#app.me .tw th:first-child,#app.me .tw td:first-child{text-align:left;position:sticky;left:0;background:var(--bg);z-index:1}'+
'#app.me .tw td:first-child span,#app.me .tw td:first-child small{font-size:12px}'+
'#app.me .tw .tb th:first-child,#app.me .tw .tb td:first-child{font-size:13px!important}'+
'#app.me .tw .mxs th,#app.me .tw .mxs td{text-align:center!important;font-size:13px!important}'+
'#app.me .tw .mxd th,#app.me .tw .mxd td{text-align:left!important;font-size:13px!important}#app.me .tw .mxd td:nth-child(n+4),#app.me .tw .mxd th:nth-child(n+4){text-align:center!important}'+
'#app.me .spark.sp-good polyline{stroke:var(--good)}#app.me .spark.sp-good circle{fill:var(--good)}#app.me .spark.sp-bad polyline{stroke:var(--bad)}#app.me .spark.sp-bad circle{fill:var(--bad)}#app.me .spark.sp-flat polyline{stroke:var(--muted)}#app.me .spark.sp-flat circle{fill:var(--muted)}';
document.head.appendChild(st);})();

var _vtCmp=vTeam;
vTeam=function(){
  var h=_vtCmp().replace('<h1>Takım</h1>','<h1>Testler</h1>');
  if(!STAFF&&ROLE==='coach'&&db.athletes.length)h=h.replace('<h1>Testler</h1>','<h1>Testler</h1><div class="row" style="margin:6px 0 10px"><button class="btn ghost small" onclick="testsCsv()">Testleri indir (CSV)</button></div>');
  return h;
};
function vInvites(){
  var l=db.athletes.slice().sort(byname);
  var h='<h1>Davet kodları</h1><p class="sub">Her sporcuya yalnızca kendi kodunu gönder. Kod bir kez çalışır.</p>';
  if(!l.length)return h+'<p class="dim">Henüz sporcu yok.</p>';
  h+='<div class="row" style="margin:6px 0 12px"><button class="btn ghost" onclick="inviteCsv()">Kodları indir (CSV)</button></div><div class="grp">';
  h+=l.map(function(a){
    var r=a.uid?'<span class="chip c-ok">Hesap bağlı</span>':(a.invite?'<b class="num" style="letter-spacing:.05em">'+esc(a.invite)+'</b> <button class="btn small ghost" onclick="copyInvite(\''+a.id+'\')">Kopyala</button>':'<span class="dim">Kod yükleniyor</span>');
    return '<div class="row" style="justify-content:space-between;border-bottom:1px solid var(--line);padding:8px 0"><span>'+esc(a.n)+' <span class="dim">'+esc(a.p||'')+'</span></span><span>'+r+'</span></div>';
  }).join('')+'</div>';
  return h;
}
var _vlYk=vLoad;
vLoad=function(){
  showImp=false;
  var h=_vlYk();
  h=h.replace(/<div class="row" style="margin:0 0 10px">(?:<button class="btn small[^"]*" onclick="loadMode=[^>]*>[^<]*<\/button>)+<\/div>/,'');
  h=h.replace(/<div class="row"><button class="btn" onclick="showImp=!showImp;render\(\)">[^<]*<\/button><\/div>/,'');
  if(loadMode==='target'||loadMode==='week'){TGTAB=loadMode==='week'?'h':'g';h='<div class="row" style="gap:6px;margin:4px 0 12px"><button class="btn small'+(loadMode==='target'?'':' ghost')+'" onclick="loadMode=\'target\';render()">Günlük hedef</button><button class="btn small'+(loadMode==='week'?'':' ghost')+'" onclick="loadMode=\'week\';render()">Haftalık hedef</button></div>'+h;}
  if(loadMode==='target')h=h.replace('<h1>Yük ve risk</h1>','<h1>Günlük hedef</h1>');
  if(loadMode==='week')h=h.replace('<h1>Yük ve risk</h1>','<h1>Haftalık hedef</h1>');
  h=h.replace('Henüz GPS verisi yok. CSV dosyası aktar ya da örnek veriyle dene.','Henüz GPS verisi yok. GPS menüsündeki Veri yükle sayfasından günlük dosyayı yükle.');
  return h;
};
// GPS verileri: PDF ve eksik veri listesi
function gpsOn(a){return a.p!=='Kaleci';}
function gpsMissing(){return db.athletes.filter(function(a){return gpsOn(a)&&!db.gps.some(function(g){return g.a===a.id&&g.d===gpsDate;});}).sort(function(x,y){return x.n.localeCompare(y.n,'tr');});}
var _vgGv=vGps;
vGps=function(){
  var h=_vgGv();
  h=h.replace(/<div class="row" style="margin:0 0 10px"><button class="btn small[^"]*" onclick="gpsMode=[^"]*">Seans<\/button><button class="btn small[^"]*" onclick="gpsMode=[^"]*">SSG &amp; MSG &amp; LSG<\/button><\/div>/,'');
  if(gpsMode!=='day'||h.indexOf('id="gd"')<0||!gpsDate)return h;
  h=h.replace('<label for="gd">','<div class="row" style="margin:0 0 4px"><button class="btn small" onclick="gpsPdf()">PDF indir</button></div><label for="gd">');
  var ms=gpsMissing();
  if(ms.length&&ms.length<db.athletes.filter(gpsOn).length){
    var note='<div class="alert" style="margin-top:12px"><b>Bu gün verisi olmayan ('+ms.length+'):</b> '+ms.map(function(a){return esc(a.n);}).join(', ')+'</div>';
    var k='<p class="dim" style="margin-top:8px">HSR:';
    h=h.indexOf(k)>-1?h.replace(k,note+k):h+note;
  }
  return h;
};
function gpsRep(){
  var rows=db.gps.filter(function(g){return g.d===gpsDate;}).map(function(g){return {a:ath(g.a),g:g};}).filter(function(r){return r.a;});
  rows.sort(function(x,y){return (y.g.td||0)-(x.g.td||0);});
  var K=['td','hsr','spr','pl','acc','dec','rs','hrv','hr','vm','min'];
  var L={td:'Total Dist. (m)',hsr:'HSR (m)',spr:'Sprint (m)',pl:'PL',acc:'ACC',dec:'DEC',rs:'Sprint sayısı',hrv:'HRV',hr:'Ort. HR',vm:'Maks hız',min:'Dk'};
  var f=function(k,v){return v==null?'-':k==='vm'?Number(v).toFixed(1).replace('.',','):n0(v);};
  var use=K.filter(function(k){return rows.some(function(r){return r.g[k]!=null;});});
  var avg=function(k){var v=rows.filter(function(r){return r.g[k]!=null&&!exAv(r.g.a,r.g.d);}).map(function(r){return r.g[k];});return v.length?v.reduce(function(a,b){return a+b;},0)/v.length:null;};
  var ms=gpsMissing();
  return RS+'<style>.r.gp{padding:26px 22px}.r.gp h1{font-size:30px}.r.gp th,.r.gp td{padding:3px 2px;font-size:9px}.r.gp th{font-size:8px}.r.gp .ft{margin-top:12px}</style><div class="r gp"><h1>GPS verileri</h1><div class="m">'+trDate(gpsDate)+' · '+rows.length+' sporcu</div>'+
    '<table style="margin-top:12px"><thead><tr><th>Sporcu</th>'+use.map(function(k){return '<th>'+L[k]+'</th>';}).join('')+'</tr></thead><tbody>'+
    '<tr style="font-weight:600"><td>Takım ortalaması</td>'+use.map(function(k){return '<td>'+f(k,avg(k))+'</td>';}).join('')+'</tr>'+
    rows.map(function(r){return '<tr><td>'+esc(r.a.n)+'</td>'+use.map(function(k){return '<td>'+f(k,r.g[k])+'</td>';}).join('')+'</tr>';}).join('')+'</tbody></table>'+
    (ms.length&&ms.length<db.athletes.length?'<div class="m" style="margin-top:10px">Bu gün verisi olmayan: '+ms.map(function(a){return esc(a.n);}).join(', ')+'</div>':'')+
    '<div class="ft">HSR: yüksek hızlı koşu, PL: kas yükü (Polar muscle load), ACC/DEC: ivmelenme ve yavaşlama sayısı, Sprint sayısı: Polar sprint sayısı, HRV: rMSSD (ms). FETHİYESPOR U19 performans paneli.</div></div>';
}
function gpsPdf(){
  if(!gpsDate||!db.gps.some(function(g){return g.d===gpsDate;})){toast('Bu gün için GPS verisi yok.');return;}
  makePdf(gpsRep(),'GPS-verileri-'+gpsDate+'.pdf');
}
var _rdMn=render;
render=function(){
  if(STAFF&&(view==='gpsup'||view==='invites'||view==='testup'))view='home';
  if(ROLE==='coach'&&(view==='home'||view==='gpsup'||view==='invites'||view==='testup')){
    document.getElementById('app').innerHTML=view==='home'?vHome():view==='invites'?vInvites():view==='testup'?vTestUp():vGpsUp();
    if(typeof setNav==='function')setNav();
  }else _rdMn.apply(this,arguments);
  mnBuild();
};


