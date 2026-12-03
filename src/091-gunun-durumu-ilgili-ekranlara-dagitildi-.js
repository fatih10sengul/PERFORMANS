// ---- Günün durumu: ilgili ekranlara dağıtıldı (sadece ana antrenör)
function rkLi(t,arr,empty){return '<p style="margin:12px 0 4px"><b>'+t+'</b></p>'+(arr.length?'<div class="dim" style="line-height:1.7">'+arr.join('<br>')+'</div>':'<p class="dim" style="margin:0">'+empty+'</p>');}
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
  return '<div class="grp" style="margin-top:14px"><h2 style="margin:0 0 4px">Testi girilmeyenler</h2>'+rkLi('Son 35 günde testi olmayan ('+old.length+')',old,'Herkesin yakın tarihli testi var.')+'</div>';
}
var _vaRk=vAthletes;vAthletes=function(){var h=_vaRk(),r=riskBlock();return r?h.replace(/(<h1>Sporcular<\/h1><p class="sub">[^<]*<\/p>)/,'$1'+r.replace(/\$/g,'$$$$')):h;};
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
var GUK=['td','hsr','spr','pl','rs','acc','dec','hrv','hr','hml','vm','min'];
function guMatch(name){
  var tk=nTok(name);if(!tk.length)return {t:'none'};
  var l=db.athletes.filter(function(a){return nMatch(tk,nTok(a.n));});
  if(l.length===1)return {t:'ok',a:l[0]};
  if(l.length>1){var ex=l.filter(function(a){return nTok(a.n).join(' ')===tk.join(' ');});if(ex.length===1)return {t:'ok',a:ex[0]};return {t:'amb'};}
  return {t:'none'};
}
function guPrev(){
  var mp=gu.map,ok=[],un={},amb={},bad=0,over=0,have={};
  db.gps.forEach(function(g){have[g.a+'|'+g.d]=1;});
  gu.rows.slice(1).forEach(function(r){
    var nm=mp.ath>=0?String(r[mp.ath]||'').trim():'',d=mp.date>=0?pDate(r[mp.date]):gu.fdate;
    if(!nm||!d){bad++;return;}
    var x=guMatch(nm);
    if(x.t==='ok'){ok.push({a:x.a,r:r,d:d});if(have[x.a.id+'|'+d])over++;}
    else if(x.t==='amb')amb[nm]=1;else un[nm]=1;
  });
  return {ok:ok,un:Object.keys(un),amb:Object.keys(amb),bad:bad,over:over};
}
function guMap(k,v){gu.map[k]=parseInt(v,10);render();}
function guDate(v){gu.fdate=v;render();}
async function guRead(inp){
  var f=inp.files[0];if(!f)return;
  var nm=f.name.toLowerCase(),rows;
  try{
    if(/\.(xlsx|xlsm|xls)$/.test(nm)){
      if(!window.XLSX)await loadScript('https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js');
      var wb=XLSX.read(await f.arrayBuffer(),{type:'array'});
      rows=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,raw:false,defval:''});
    }else rows=parseCSV((await f.text()).replace(/^﻿/,''));
  }catch(e){toast('Dosya okunamadı. .csv ya da .xlsx dene.');return;}
  rows=rows.map(function(r){return r.map(function(c){return String(c==null?'':c);});}).filter(function(r){return r.some(function(c){return c.trim()!=='';});});
  if(rows.length<2){toast('Dosyada veri satırı bulunamadı.');return;}
  gu={rows:rows,map:guess(rows[0]),fdate:fnDate(f.name)||today(),name:f.name};render();
}
function guCancel(){gu=null;render();}
function guDo(){
  if(!gu)return;
  var mp=gu.map,pv=guPrev();
  if(!GUK.some(function(k){return mp[k]>=0;})){toast('En az bir yük sütunu seç.');return;}
  if(!pv.ok.length){toast('Eşleşen sporcu yok.');return;}
  var mx='';
  pv.ok.forEach(function(x){
    var g={id:uid(),a:x.a.id,d:x.d};
    GUK.forEach(function(k){if(mp[k]>=0){var v=pNum(x.r[mp[k]]);if(v!=null)g[k]=v;}});
    db.gps=db.gps.filter(function(y){return !(y.a===x.a.id&&y.d===x.d);});db.gps.push(g);
    if(x.d>mx)mx=x.d;
  });
  var n=pv.ok.length,sk=pv.un.length+pv.amb.length;
  gu=null;if(mx)gpsDate=mx;gpsMode='day';save();go('gps');
  toast(n+' sporcunun verisi yüklendi'+(sk?', '+sk+' isim eşleşmedi':''));
}
function guOpen(d){gpsDate=d;gpsMode='day';go('gps');}
function vGpsUp(){
  var h='<h1>GPS veri yükle</h1><p class="sub">Günlük GPS dosyasını seç, eşleşmeyi kontrol et, onayla.</p>';
  h+='<div class="form"><label for="gu-f">Dosya (.csv ya da .xlsx)</label><input id="gu-f" type="file" accept=".csv,.xlsx,.xls,.xlsm,text/csv" onchange="guRead(this)">';
  if(gu){
    var pv=guPrev(),mp=gu.map;
    h+='<label for="gu-d">Tarih (dosyada tarih sütunu yoksa bu kullanılır)</label><input id="gu-d" type="date" value="'+esc(gu.fdate)+'" onchange="guDate(this.value)">';
    h+='<div class="alert" style="margin-top:14px"><b>'+esc(gu.name||'Dosya')+':</b> '+(gu.rows.length-1)+' satır. <b>'+pv.ok.length+'</b> sporcu eşleşti'+(pv.over?', '+pv.over+' kaydın üzerine yazılacak':'')+'.'+
      (pv.un.length?'<br>Eşleşmeyen (atlanacak): '+pv.un.map(esc).join(', '):'')+
      (pv.amb.length?'<br>Birden fazla sporcuya benzeyen (atlanacak): '+pv.amb.map(esc).join(', '):'')+
      (pv.bad?'<br>Adı ya da tarihi eksik satır: '+pv.bad:'')+'</div>';
    h+='<details style="margin-top:10px"><summary>Sütun eşleşmesi (otomatik bulundu, gerekirse değiştir)</summary><div class="map">';
    var N={ath:'Sporcu adı',date:'Tarih',td:'Total Distance',hsr:'HSR',spr:'Sprint',pl:'Player load',rs:'Repeated Sprint (RS)',acc:'ACC',dec:'DEC',hrv:'HRV (rMSSD)',hr:'Avg HR',hml:'HML Distance',vm:'Max Speed (km/h)',min:'Süre (dakika)'};
    Object.keys(N).forEach(function(k){h+='<div><label for="gm-'+k+'">'+N[k]+'</label><select id="gm-'+k+'" onchange="guMap(\''+k+'\',this.value)"><option value="-1">Yok</option>'+gu.rows[0].map(function(x,i){return '<option value="'+i+'"'+(mp[k]===i?' selected':'')+'>'+esc(x)+'</option>';}).join('')+'</select></div>';});
    h+='</div></details>';
    h+='<div class="row" style="margin-top:16px"><button class="btn" onclick="guDo()"'+(pv.ok.length?'':' disabled')+'>Onayla ve yükle</button><button class="btn ghost" onclick="guCancel()">Vazgeç</button></div>';
  }
  h+='<p class="dim" style="margin:12px 0 0">Aynı sporcu ve tarih tekrar yüklenirse eski kaydın üzerine yazılır. Eşleşmeyen isimler atlanır, yeni sporcu açılmaz.</p></div>';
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
    return '<div class="hero" style="margin-bottom:16px"><h1>Fethiyespor</h1><p class="sub" style="margin:0">'+trDate(today())+'</p></div>'+top+'<div class="hgrid">'+Object.keys(lab).filter(function(k){return ok.indexOf(k)>-1;}).map(function(k){return '<button type="button" class="hcard" onclick="mnGo(\''+k+'\')"><b style="font-size:17px">'+lab[k]+'</b></button>';}).join('')+'</div>';
  }
  var a=ath(ME);
  return '<h1 style="margin-bottom:0">'+esc(a.n.split(' ')[0])+'</h1>'+(secs[meSec]||'<div class="empty"><p>Bu bölüm için henüz veri yok.</p></div>');
};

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
function gpsMissing(){return db.athletes.filter(function(a){return !db.gps.some(function(g){return g.a===a.id&&g.d===gpsDate;});}).sort(function(x,y){return x.n.localeCompare(y.n,'tr');});}
var _vgGv=vGps;
vGps=function(){
  var h=_vgGv();
  h=h.replace(/<div class="row" style="margin:0 0 10px"><button class="btn small[^"]*" onclick="gpsMode=[^"]*">Seans<\/button><button class="btn small[^"]*" onclick="gpsMode=[^"]*">Küçük oyunlar<\/button><\/div>/,'');
  if(gpsMode!=='day'||h.indexOf('id="gd"')<0||!gpsDate)return h;
  h=h.replace('<label for="gd">','<div class="row" style="margin:0 0 4px"><button class="btn small" onclick="gpsPdf()">PDF indir</button></div><label for="gd">');
  var ms=gpsMissing();
  if(ms.length&&ms.length<db.athletes.length){
    var note='<div class="alert" style="margin-top:12px"><b>Bu gün verisi olmayan ('+ms.length+'):</b> '+ms.map(function(a){return esc(a.n);}).join(', ')+'</div>';
    var k='<p class="dim" style="margin-top:8px">HSR:';
    h=h.indexOf(k)>-1?h.replace(k,note+k):h+note;
  }
  return h;
};
function gpsRep(){
  var rows=db.gps.filter(function(g){return g.d===gpsDate;}).map(function(g){return {a:ath(g.a),g:g};}).filter(function(r){return r.a;});
  rows.sort(function(x,y){return (y.g.td||0)-(x.g.td||0);});
  var K=['td','hsr','spr','pl','acc','dec','rs','hrv','hr','hml','vm','min'];
  var L={td:'Total Dist. (m)',hsr:'HSR (m)',spr:'Sprint (m)',pl:'PL',acc:'ACC',dec:'DEC',rs:'RS',hrv:'HRV',hr:'Ort. HR',hml:'HML (m)',vm:'Maks hız',min:'Dk'};
  var f=function(k,v){return v==null?'-':k==='vm'?Number(v).toFixed(1).replace('.',','):n0(v);};
  var use=K.filter(function(k){return rows.some(function(r){return r.g[k]!=null;});});
  var avg=function(k){var v=rows.filter(function(r){return r.g[k]!=null;}).map(function(r){return r.g[k];});return v.length?v.reduce(function(a,b){return a+b;},0)/v.length:null;};
  var ms=gpsMissing();
  return RS+'<style>.r.gp{padding:26px 22px}.r.gp h1{font-size:30px}.r.gp th,.r.gp td{padding:3px 2px;font-size:9px}.r.gp th{font-size:8px}.r.gp .ft{margin-top:12px}</style><div class="r gp"><h1>GPS verileri</h1><div class="m">'+trDate(gpsDate)+' · '+rows.length+' sporcu</div>'+
    '<table style="margin-top:12px"><thead><tr><th>Sporcu</th>'+use.map(function(k){return '<th>'+L[k]+'</th>';}).join('')+'</tr></thead><tbody>'+
    '<tr style="font-weight:600"><td>Takım ortalaması</td>'+use.map(function(k){return '<td>'+f(k,avg(k))+'</td>';}).join('')+'</tr>'+
    rows.map(function(r){return '<tr><td>'+esc(r.a.n)+'</td>'+use.map(function(k){return '<td>'+f(k,r.g[k])+'</td>';}).join('')+'</tr>';}).join('')+'</tbody></table>'+
    (ms.length&&ms.length<db.athletes.length?'<div class="m" style="margin-top:10px">Bu gün verisi olmayan: '+ms.map(function(a){return esc(a.n);}).join(', ')+'</div>':'')+
    '<div class="ft">HSR: yüksek hızlı koşu, PL: Player Load, ACC/DEC: ivmelenme ve yavaşlama sayısı, RS: tekrarlı sprint, HRV: rMSSD (ms), HML: yüksek metabolik güç mesafesi. FETHİYESPOR U19 performans paneli.</div></div>';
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


