
// ===== Faz 6: maç günü yüzdesine göre hedef, küçük oyun (SSG) yükü =====
MDT={3:'MD',4:'MD+1',5:'MD+2',6:'MD-4',0:'MD-3',1:'MD-2',2:'MD-1'};
delete GL.hml;delete LK.hml;
var TV=[['td','Total Distance','Total Dist.','m'],['hsr','HSR','HSR','m'],['spr','Sprint','Sprint','m'],['acc','ACC (>3 m/s²)','ACC','count'],['dec','DEC (>3 m/s²)','DEC','count'],['pl','PL','PL','']];
function TGL(lab){return lab==='MD+1'?null:TG()[lab];} // MD+1: sahaya çıkılmıyor (gym), saha hedefi yok
var TDAYS=['MD-4','MD-3','MD-2','MD-1'],TWD={'MD+1':4,'MD-4':6,'MD-3':0,'MD-2':1,'MD-1':2};
var DEFT={'MD+1':{td:[40,45],hsr:[10,15],spr:[0,5],acc:[30,40],dec:[15,20],hml:[20,25]},'MD-4':{td:[40,45],hsr:[20,25],spr:[10,15],acc:[65,75],dec:[55,65],hml:[45,50]},'MD-3':{td:[50,55],hsr:[40,50],spr:[25,35],acc:[60,70],dec:[50,55],hml:[55,60]},'MD-2':{td:[30,35],hsr:[20,25],spr:[40,45],acc:[35,40],dec:[30,35],hml:[25,30]},'MD-1':{td:[20,25],hsr:[5,10],spr:[5,10],acc:[25,30],dec:[15,20],hml:[15,20]}};
function TG(){if(!db.targets||!db.targets['MD+1'])db.targets=JSON.parse(JSON.stringify(DEFT));Object.keys(db.targets).forEach(function(l){var o=db.targets[l];if(o&&o.pl==null&&o.hml!=null)o.pl=o.hml;});return db.targets;}
function tgAdj(){return 0;}
function setAdj(v){var n=parseFloat(v);db.tgAdj=isFinite(n)?n:0;save();render();}
function effT(lab,k){var t=TG()[lab];if(!t||!t[k])return null;return [t[k][0],t[k][1]];}
function refT(aid,upTo){var r=refFor(aid,upTo);if(!r)return r;var f=1+tgAdj()/100,o={};Object.keys(r).forEach(function(k){o[k]=r[k]==null?null:r[k]*f});return o;}
function fr(x){return String(Math.round(x*10)/10);}
function DR(){db.drills=db.drills||[];return db.drills;}
var refMode='max',REFMIN=90,loadMode='acwr',tgDate=null,tgAth=null,tgEdit=false,tgDay='MD+1';
function avgOf(a){return a.length?a.reduce(function(x,y){return x+y},0)/a.length:null;}
function refFor(aid,upTo){
  var ms=db.gps.filter(function(g){return g.a===aid&&isMR(g)}).map(mview).filter(function(g){return g.td>0&&(!upTo||g.d<=upTo)}).sort(function(x,y){return x.d<y.d?1:-1});
  if(!ms.length)return null;var use=refMode==='last'?ms.slice(0,1):refMode==='max3'?ms.slice(0,3):ms,r={};
  TV.forEach(function(t){var v=use.map(function(g){return g[t[0]]}).filter(function(x){return x!=null&&x>0});r[t[0]]=v.length?Math.max.apply(null,v):null;});
  return r;
}
var ST={ok:['Hedefte','c-ok'],low:['eksik','c-low'],high:['fazla','c-bad']};
function stOf(lab,k,p){var t=effT(lab,k);if(!t)return null;return p<t[0]?'low':p>t[1]?'high':'ok';}
function tcell(lab,k,p){if(p==null)return '<td class="dim">-</td>';var st=stOf(lab,k,p);return '<td class="'+(st?ST[st][1]:'')+'"><b>'+Math.round(p)+'</b>'+(st&&st!=='ok'?'<br><span style="font-size:11px">'+ST[st][0]+'</span>':'')+'</td>';}
function vTarget(){
  var dates=Object.keys(db.gps.reduce(function(o,g){o[g.d]=1;return o},{})).sort().reverse();
  if(!dates.length)return '<div class="empty"><p>Henüz GPS verisi yok.</p></div>';
  if(!tgDate||dates.indexOf(tgDate)<0)tgDate=dates[0];
  var lab=mdLab(tgDate),tt=TGL(lab),h='<label for="td-d">Seans günü</label><select id="td-d" onchange="tgDate=this.value;render()">'+dates.map(function(d){return '<option value="'+d+'"'+(d===tgDate?' selected':'')+'>'+dlabel(d)+'</option>'}).join('')+'</select>';
  h+='<label for="td-r">Referans (maç günü %100)</label><select id="td-r" onchange="refMode=this.value;render()"><option value="max"'+(refMode==='max'?' selected':'')+'>En yüksek maç değeri (tüm maçlar)</option><option value="max3"'+(refMode==='max3'?' selected':'')+'>Son 3 maçın en yükseği</option><option value="last"'+(refMode==='last'?' selected':'')+'>Son maç</option></select><p class="dim" style="margin:6px 0 0">Referans, sporcunun kendi maç günü değerleridir. Tek bir olağanüstü maç referansı yükseltirse son 3 maç seçeneğini dene.</p>'+mdPanel();
  if(!tt){h+='<p style="margin-top:16px"><b>'+dlabel(tgDate)+':</b> '+(lab==='MD'?'maç günü, referans gündür, hedef yok.':lab==='MD+1'?'sahaya çıkılmaz: gym (roller, mobilizasyon, üst vücut), saha hedefi yok.':lab==='MD+2'?'izin (OFF) günü, hedef yok.':'bu gün için hedef tanımlı değil.')+'</p>';}
  else{
    var rows=act().map(function(a){return {a:a,rec:db.gps.filter(function(g){return g.a===a.id&&g.d===tgDate})[0],rf:refT(a.id,tgDate)}}).filter(function(r){return r.rec&&!exAv(r.a.id,tgDate)}),cnt={ok:0,low:0,high:0};
    function pc(r,k){return r.rf&&r.rf[k]&&r.rec[k]!=null?r.rec[k]/r.rf[k]*100:null;}
    rows.forEach(function(r){TV.forEach(function(t){var p=pc(r,t[0]);if(p!=null)cnt[stOf(lab,t[0],p)]++;});});
    h+='<div class="stats"><div><span class="num c-ok">'+cnt.ok+'</span><small>Hedefte</small></div><div><span class="num c-low">'+cnt.low+'</span><small>Eksik</small></div><div><span class="num c-bad">'+cnt.high+'</span><small>Fazla</small></div></div>';
    h+='<h3 class="ct" style="margin-top:4px">'+dlabel(tgDate)+': maç gününe göre % (sakatlar hariç)'+(tgAdj()?', referans '+(tgAdj()>0?'+':'')+tgAdj()+'% ayarlı':'')+'</h3><div class="tw"><table class="tb" style="min-width:520px"><thead><tr><th>Sporcu</th>'+TV.map(function(t){return '<th>'+t[2]+'</th>'}).join('')+'</tr></thead><tbody><tr class="avg"><td>Hedef (%)</td>'+TV.map(function(t){return '<td>'+effT(lab,t[0]).map(fr).join('-')+'</td>'}).join('')+'</tr>';
    var mr='<tr class="avg"><td>Takım ortalaması</td>'+TV.map(function(t){var m=avgOf(rows.map(function(r){return pc(r,t[0])}).filter(function(x){return x!=null}));return tcell(lab,t[0],m)}).join('')+'</tr>';
    h+=mr+rows.sort(function(x,y){return x.a.n.localeCompare(y.a.n,'tr')}).map(function(r){return '<tr><td>'+esc(r.a.n)+'</td>'+TV.map(function(t){return tcell(lab,t[0],pc(r,t[0]))}).join('')+'</tr>'}).join('')+'</tbody></table></div><p class="dim" style="margin:8px 0 0">Mavi: hedefin altında (eksik), kırmızı: hedefin üstünde (fazla), yeşil: hedef aralığında.</p>';
  }
  var hl=act();if(hl.length){
    if(!tgAth||!hl.some(function(a){return a.id===tgAth}))tgAth=hl[0].id;var a=ath(tgAth),rf=refT(a.id,tgDate);
    h+='<h3 class="ct">Haftalık plan ve gerçekleşen</h3><select id="tg-a" aria-label="Sporcu" onchange="tgAth=this.value;render()">'+hl.slice().sort(byname).map(function(x){return '<option value="'+x.id+'"'+(x.id===tgAth?' selected':'')+'>'+esc(x.n)+'</option>'}).join('')+'</select>';
    var cols=TDAYS.map(function(L){var d=null;for(var i=0;i<7;i++){var dd=new Date(tgDate+'T12:00:00Z');dd.setUTCDate(dd.getUTCDate()-i);var k=dd.toISOString().slice(0,10);if(mdLab(k)===L){d=k;break;}}return {L:L,d:d,rec:d?db.gps.filter(function(g){return g.a===a.id&&g.d===d})[0]:null}});
    if(!rf)h+='<p class="dim">Bu sporcu için maç günü kaydı yok, referans hesaplanamıyor.</p>';
    else h+='<div class="tw"><table class="tb" style="min-width:420px"><thead><tr><th>Değişken</th>'+cols.map(function(c){return '<th>'+c.L+'</th>'}).join('')+'</tr></thead><tbody>'+TV.map(function(t){return '<tr><td>'+t[2]+'</td>'+cols.map(function(c){var p=c.rec&&c.rec[t[0]]!=null&&rf[t[0]]?c.rec[t[0]]/rf[t[0]]*100:null,r=effT(c.L,t[0]).map(fr);return p==null?'<td class="dim">-<br><span style="font-size:11px">'+r[0]+'-'+r[1]+'</span></td>':tcell(c.L,t[0],p).replace('</td>','<br><span class="dim" style="font-size:11px">'+r[0]+'-'+r[1]+'</span></td>')}).join('')+'</tr>'}).join('')+'</tbody></table></div><p class="dim" style="margin:8px 0 0">Her satırda gerçekleşen %, altında hedef aralığı. Gün sütunları '+trDate(tgDate)+' tarihine kadar olan son 7 günden alınır.</p>'+absTable(a,rf);
  }
  h+='<div class="row" style="margin-top:18px"><button class="btn small ghost" onclick="tgEdit=!tgEdit;render()">'+(tgEdit?'Hedef tablosunu kapat':'Hedef tablosunu göster ve düzenle')+'</button><button class="btn small ghost" style="margin-left:8px" onclick="tgPdf()">Haftalık hedef PDF</button></div>';
  if(tgEdit)h+='<div class="form"><div class="row" style="gap:6px;margin:10px 0">'+TDAYS.map(function(L){return '<button class="btn small'+(L===tgDay?'':' ghost')+'" onclick="tgDay=\''+L+'\';render()">'+L+'</button>'}).join('')+'</div><div class="tw"><table class="tb" style="min-width:300px"><thead><tr><th>Değişken</th><th>En az %</th><th>En çok %</th></tr></thead><tbody>'+TV.map(function(t){var r=TG()[tgDay][t[0]];return '<tr><td>'+t[1]+'</td>'+[0,1].map(function(i){return '<td><input type="number" inputmode="numeric" aria-label="'+t[2]+' '+(i?'en çok':'en az')+'" value="'+r[i]+'" style="width:76px;min-height:38px;padding:6px" onchange="tgSet(\''+tgDay+'\',\''+t[0]+'\','+i+',this.value)"></td>'}).join('')+'</tr>'}).join('')+'</tbody></table></div><p class="dim" style="margin:8px 0 0">Maç günü %100, MD+2 izin günü. Fotoğraftaki tablonun MD+2 değerleri MD+1 gününe, MD+3 değerleri MD-4 gününe atandı. Burada gördüğün değerler ayar uygulanmamış temel hedeflerdir.</p></div>';
  return h;
}
function absTable(a,rf){
  var lab=mdLab(tgDate),rec=db.gps.filter(function(g){return g.a===a.id&&g.d===tgDate})[0],f=1+tgAdj()/100;
  if(!TG()[lab])return '<p class="dim" style="margin:10px 0 0">'+dlabel(tgDate)+' için hedef yok.</p>';
  var rows=TV.map(function(t){var k=t[0],ad=rf[k],tg=effT(lab,k);if(!ad||!tg)return '';
    var lo=ad*tg[0]/100,hi=ad*tg[1]/100,v=rec&&rec[k]!=null?rec[k]:null,st=v==null?null:(v<lo?'low':v>hi?'high':'ok');
    return '<tr><td>'+t[2]+'</td><td>'+n0(ad)+'</td><td>'+n0(lo)+'-'+n0(hi)+'</td><td class="'+(st?ST[st][1]:'dim')+'">'+(v==null?'-':'<b>'+n0(v)+'</b>')+(st&&st!=='ok'?'<br><span style="font-size:11px">'+ST[st][0]+'</span>':'')+'</td></tr>';}).join('');
  return '<h3 class="ct">'+esc(a.n)+': '+dlabel(tgDate)+' hedefi (mutlak değer)</h3><div class="tw"><table class="tb" style="min-width:420px"><thead><tr><th>Değişken</th><th>Maç referansı</th><th>Hedef aralığı</th><th>Gerçekleşen</th></tr></thead><tbody>'+rows+'</tbody></table></div><p class="dim" style="margin:6px 0 0">Hedef aralığı = maç referansı x gün yüzdesi.</p>';
}
function tgRep(){
  var hl=act().slice().sort(function(x,y){return x.n.localeCompare(y.n,'tr');}),rows=hl.map(function(a){return {a:a,rf:refT(a.id)};});
  var have=rows.filter(function(r){return r.rf;}),no=rows.filter(function(r){return !r.rf;});
  var rm=refMode==='max3'?'Son 3 maçın en yükseği':refMode==='last'?'Son maç':'En yüksek maç değeri (tüm maçlar)';
  var h=RS+'<style>.r.tg{padding:26px 22px}.r.tg h1{font-size:30px}.r.tg th,.r.tg td{padding:4px 3px;font-size:11px}.r.tg .ft{margin-top:12px}</style><div class="r tg"><h1>Haftalık hedefler</h1><div class="m">FETHİYESPOR U19 · '+trDate(today())+' · '+have.length+' sporcu · Referans: '+esc(rm)+'</div>';
  TV.forEach(function(t){
    var k=t[0];
    h+='<h2>'+esc(t[1])+(t[3]?' ('+t[3]+')':'')+'</h2><table><thead><tr><th style="text-align:left">Sporcu</th><th>Maç referansı</th>'+TDAYS.map(function(L){return '<th>'+L+'</th>';}).join('')+'</tr></thead><tbody>'+
      have.map(function(r){var ad=r.rf[k];
        return '<tr><td style="text-align:left">'+esc(r.a.n)+'</td><td>'+(ad?n0(ad):'-')+'</td>'+TDAYS.map(function(L){var tg=effT(L,k);return '<td>'+(ad&&tg?n0(ad*tg[0]/100)+'-'+n0(ad*tg[1]/100):'-')+'</td>';}).join('')+'</tr>';}).join('')+'</tbody></table>';
  });
  if(no.length)h+='<div class="m" style="margin-top:10px">Maç referansı olmayan (hedef hesaplanamadı): '+no.map(function(r){return esc(r.a.n);}).join(', ')+'</div>';
  h+='<div class="ft">Hedef aralığı = sporcunun maç referansı × gün yüzdesi. MD-4 ... MD-1 maça kalan günü gösterir. MD+1 ve MD+2 günlerinde saha hedefi yoktur. Sakat sporcular listede yok. FETHİYESPOR U19 performans paneli.</div></div>';
  return h;
}
function tgPdf(){
  if(!act().some(function(a){return refT(a.id);})){toast('Hedef için maç referansı yok.');return;}
  makePdf(tgRep(),'Haftalik-hedefler-'+today()+'.pdf');
}
function tgSet(L,k,i,v){var n=parseFloat(v);if(!isFinite(n)||n<0)return;TG()[L][k][i]=n;save();toast('Hedef güncellendi');}

var _vl8=vLoad;
vLoad=function(){
  var tog='<div class="row" style="margin:0 0 10px"><button class="btn small'+(loadMode==='acwr'?'':' ghost')+'" onclick="loadMode=\'acwr\';render()">Risk (ACWR)</button><button class="btn small'+(loadMode==='target'?'':' ghost')+'" onclick="loadMode=\'target\';render()">Maç günü hedefi</button></div>';
  if(loadMode==='target')return '<h1>Yük ve risk</h1><p class="sub">Maç gününün yüzdesi olarak günlük hedef</p>'+tog+vTarget();
  return _vl8().replace('<p class="sub">EWMA-ACWR, her sporcunun kendi yük geçmişine göre</p>','<p class="sub">EWMA-ACWR, her sporcunun kendi yük geçmişine göre</p>'+tog);
};

var gpsMode='day',ssgSel=null,ssgForm=false,ssgPick={},ssgIn={},ssgMeta={d:null,fmt:'4v4',w:'30',l:'45',gk:'1',sets:'4',mins:'4',note:''};
var FMTS=['2v2','3v3','4v4','5v5','6v6','7v7','8v8','9v9','10v10','11v11'];
function nPitch(f){var m=/^(\d+)\s*v\s*(\d+)$/i.exec(f||'');return m?parseInt(m[1],10)+parseInt(m[2],10):null;}
function drillCalc(dr){
  var min=dr.sets*dr.mins,rows=[],sums={};
  dr.p.forEach(function(p){var a=ath(p.a);if(a)rows.push({a:a,p:p,rf:refFor(p.a,dr.d)});});
  TV.forEach(function(t){var k=t[0],vals=rows.filter(function(r){return r.p[k]!=null}).map(function(r){return r.p[k]}),mean=avgOf(vals),vol=[],den=[];
    rows.forEach(function(r){if(r.p[k]!=null&&r.rf&&r.rf[k]){vol.push(r.p[k]/r.rf[k]*100);den.push((r.p[k]/min)/(r.rf[k]/REFMIN)*100);}});
    sums[k]={mean:mean,pm:mean==null?null:mean/min,vol:avgOf(vol),den:avgOf(den)};});
  var np=nPitch(dr.fmt);return {min:min,rows:rows,sums:sums,np:np,apo:np?dr.w*dr.l/np:null};
}
function n1(x){return x==null?'-':x<10?x.toFixed(2):x<100?x.toFixed(1):Math.round(x).toLocaleString('tr-TR');}
function ssgKey(d){return d.fmt+', '+d.w+'x'+d.l+' m, '+(d.gk?'kaleli':'kalesiz');}
function vSsg(){
  var h='<div class="row"><button class="btn" onclick="ssgForm=!ssgForm;render()">'+(ssgForm?'Formu kapat':'Oyun kaydı ekle')+'</button></div>';
  if(ssgForm)h+=ssgFormHtml();
  var L=DR().slice().sort(function(x,y){return x.d<y.d?1:x.d>y.d?-1:0});
  if(!L.length)return h+'<div class="empty"><p>Henüz kayıt yok. Bir SSG, MSG ya da LSG oyununu kaydet, takıma yükünü maçla karşılaştır.</p></div>';
  var gr={};L.forEach(function(d){var k=ssgKey(d);(gr[k]=gr[k]||[]).push(drillCalc(d))});
  h+='<h3 class="ct">Format karşılaştırması: maç ortalamasına göre dakika başına yoğunluk (%)</h3><div class="tw"><table class="tb" style="min-width:460px"><thead><tr><th>Format</th><th>Kayıt</th><th>m²/oyuncu</th><th>Total Dist.</th><th>HSR</th><th>ACC</th><th>DEC</th></tr></thead><tbody>'+Object.keys(gr).map(function(k){var g=gr[k],f=function(v){return g.map(function(c){return c.sums[v].den}).filter(function(x){return x!=null})};return '<tr><td>'+esc(k)+'</td><td>'+g.length+'</td><td>'+n0(avgOf(g.map(function(c){return c.apo}).filter(Boolean)))+'</td>'+['td','hsr','acc','dec'].map(function(v){var m=avgOf(f(v));return '<td><b>'+(m==null?'-':Math.round(m))+'</b></td>'}).join('')+'</tr>'}).join('')+'</tbody></table></div><p class="dim" style="margin:6px 0 0">100, sporcunun maçtaki dakika başına ortalamasıdır (maç '+REFMIN+' dk varsayıldı). 100 üstü maçtan daha yoğun demektir.</p>';
  if(!ssgSel||!L.some(function(d){return d.id===ssgSel}))ssgSel=L[0].id;
  h+='<h3 class="ct">Kayıtlar</h3><div class="list" style="margin-top:6px">'+L.map(function(d){var c=drillCalc(d);return '<button class="item" aria-pressed="'+(d.id===ssgSel)+'" style="'+(d.id===ssgSel?'background:var(--surface)':'')+'" onclick="ssgSel=\''+d.id+'\';render()"><div><b>'+esc(ssgKey(d))+'</b><br><span>'+dlabel(d.d)+', '+d.sets+' x '+d.mins+' dk, '+c.rows.length+' oyuncu</span></div></button>'}).join('')+'</div>';
  var dr=L.filter(function(d){return d.id===ssgSel})[0],c=drillCalc(dr);
  h+='<div class="grp"><h2>'+esc(ssgKey(dr))+'</h2><p class="dim" style="margin:6px 0">'+dlabel(dr.d)+', '+dr.sets+' x '+dr.mins+' dk = '+c.min+' dk'+(c.apo?', oyuncu başına '+Math.round(c.apo)+' m² ('+dr.w+' x '+dr.l+' m alan)':'')+(dr.note?'. '+esc(dr.note):'')+'</p>';
  var dens=TV.map(function(t){return c.sums[t[0]].den}).filter(function(x){return x!=null}),mxd=Math.max.apply(null,dens.concat([200]));
  h+='<h3 class="ct" style="margin-top:12px">Maça göre yoğunluk (dakika başına, %)</h3>'+TV.map(function(t){var s=c.sums[t[0]];if(s.den==null)return '';return '<div class="rank"><div class="top"><span>'+t[1]+'</span><b>%'+Math.round(s.den)+'</b></div><div class="bar" style="position:relative"><i style="width:'+Math.min(s.den/mxd*100,100).toFixed(1)+'%"></i><span style="position:absolute;left:'+(100/mxd*100).toFixed(1)+'%;top:0;bottom:0;width:2px;background:var(--ink)"></span></div></div>'}).join('')+'<p class="dim" style="margin:6px 0 0">Dikey çizgi: maç ortalaması (%100).</p>';
  if(dens.length){var o=TV.filter(function(t){return c.sums[t[0]].den!=null}).sort(function(x,y){return c.sums[y[0]].den-c.sums[x[0]].den});var hi=o[0],lo=o[o.length-1];h+='<p style="margin:10px 0">Bu oyun maça göre en çok <b>'+hi[1]+'</b> (%'+Math.round(c.sums[hi[0]].den)+') ve en az <b>'+lo[1]+'</b> (%'+Math.round(c.sums[lo[0]].den)+') yüklüyor.</p>';}
  h+='<div class="tw"><table class="tb" style="min-width:420px"><thead><tr><th>Değişken</th><th>Takım ort.</th><th>Dakika başına</th><th>Maç hacminin %</th></tr></thead><tbody>'+TV.map(function(t){var s=c.sums[t[0]];return '<tr><td>'+t[2]+'</td><td>'+n1(s.mean)+'</td><td>'+n1(s.pm)+'</td><td>'+(s.vol==null?'-':Math.round(s.vol)+'%')+'</td></tr>'}).join('')+'</tbody></table></div>';
  h+='<h3 class="ct">Sporcu bazında</h3><div class="tw"><table class="tb" style="min-width:560px"><thead><tr><th>Sporcu</th>'+TV.map(function(t){return '<th>'+t[2]+'</th>'}).join('')+'<th>Total Dist. yoğ. %</th></tr></thead><tbody>'+c.rows.map(function(r){var dn=r.rf&&r.rf.td&&r.p.td!=null?(r.p.td/c.min)/(r.rf.td/REFMIN)*100:null;return '<tr><td>'+esc(r.a.n)+'</td>'+TV.map(function(t){return '<td>'+n0(r.p[t[0]])+'</td>'}).join('')+'<td>'+(dn==null?'-':Math.round(dn))+'</td></tr>'}).join('')+'<tr style="font-weight:700;border-top:1.5px solid #8A9AA3;background:rgba(127,150,160,.16)"><td>Takım ort.</td>'+TV.map(function(t){return '<td>'+n0(c.sums[t[0]].mean)+'</td>'}).join('')+'<td></td></tr></tbody></table></div>';
  h+='<div class="row" style="margin-top:14px"><button class="btn small danger" onclick="delDrill(\''+dr.id+'\')">'+(pendingDel==='dr'+dr.id?'Silmeyi onayla':'Kaydı sil')+'</button></div><p class="note">Bu değerler gün içindeki bir bölümdür, günlük toplam GPS verisine ek olarak sayılmaz. Maç referansı sporcunun kendi maç kayıtlarından gelir.</p></div>';
  return h;
}
function delDrill(id){if(pendingDel!=='dr'+id){pendingDel='dr'+id;render();return;}db.drills=DR().filter(function(d){return d.id!==id});pendingDel=null;save();render();toast('Oyun kaydı silindi');}
function ssgFormHtml(){
  var m=ssgMeta,so=act().slice().sort(byname),pk=so.filter(function(a){return ssgPick[a.id]});
  var h='<div class="form"><label for="sg-d">Tarih</label><input id="sg-d" type="date" value="'+(m.d||today())+'" onchange="ssgMeta.d=this.value"><label for="sg-f">Oyun formatı</label><select id="sg-f" onchange="ssgMeta.fmt=this.value;render()">'+FMTS.map(function(f){return '<option'+(f===m.fmt?' selected':'')+'>'+f+'</option>'}).join('')+'</select>';
  h+='<div class="two"><div><label for="sg-w">Alan eni (m)</label><input id="sg-w" inputmode="decimal" value="'+esc(m.w)+'" onchange="ssgMeta.w=this.value"></div><div><label for="sg-l">Alan boyu (m)</label><input id="sg-l" inputmode="decimal" value="'+esc(m.l)+'" onchange="ssgMeta.l=this.value"></div></div><label for="sg-g">Kale</label><select id="sg-g" onchange="ssgMeta.gk=this.value"><option value="1"'+(m.gk==='1'?' selected':'')+'>Kaleli</option><option value="0"'+(m.gk==='0'?' selected':'')+'>Kalesiz</option></select>';
  h+='<div class="two"><div><label for="sg-s">Tekrar sayısı</label><input id="sg-s" inputmode="numeric" value="'+esc(m.sets)+'" onchange="ssgMeta.sets=this.value"></div><div><label for="sg-m">Tekrar süresi (dk)</label><input id="sg-m" inputmode="decimal" value="'+esc(m.mins)+'" onchange="ssgMeta.mins=this.value"></div></div><label for="sg-n">Not (kurallar, dokunuş sınırı vb.)</label><input id="sg-n" value="'+esc(m.note)+'" onchange="ssgMeta.note=this.value">';
  h+=ssgFileHtml();
  h+='<label>Oynayan sporcular</label><div class="row" style="margin-bottom:4px"><button class="btn small ghost" onclick="act().forEach(function(a){ssgPick[a.id]=true});render()">Hepsini seç</button><button class="btn small ghost" onclick="ssgPick={};render()">Temizle</button></div>'+so.map(function(a){return '<label class="chk"><input type="checkbox" '+(ssgPick[a.id]?'checked':'')+' onchange="ssgPick[\''+a.id+'\']=this.checked;render()">'+esc(a.n)+'</label>'}).join('');
  if(pk.length)h+='<label>GPS değerleri (bu oyun bölümü için)</label><div class="tw"><table class="tb" style="min-width:640px"><thead><tr><th>Sporcu</th>'+TV.map(function(t){return '<th>'+t[2]+'</th>'}).join('')+'</tr></thead><tbody>'+pk.map(function(a){var v=ssgIn[a.id]||{};return '<tr><td>'+esc(a.n)+'</td>'+TV.map(function(t){return '<td><input inputmode="decimal" aria-label="'+esc(a.n)+' '+t[2]+'" value="'+esc(v[t[0]]||'')+'" style="width:78px;min-height:38px;padding:6px" onchange="ssgSetIn(\''+a.id+'\',\''+t[0]+'\',this.value)"></td>'}).join('')+'</tr>'}).join('')+ssgAvgRow(pk)+'</tbody></table></div>';
  return h+'<div class="row" style="margin-top:16px"><button class="btn" onclick="saveSsg()">Oyunu kaydet</button></div></div>';
}
var ssgFile=null;
function ssgAvgRow(pk){
  return '<tr style="font-weight:700;border-top:1.5px solid #8A9AA3;background:rgba(127,150,160,.16)"><td>Takım ort.</td>'+TV.map(function(t){var v=[];pk.forEach(function(a){var x=parseFloat(String((ssgIn[a.id]||{})[t[0]]||'').replace(',','.'));if(isFinite(x))v.push(x);});return '<td>'+(v.length?n0(v.reduce(function(a,b){return a+b},0)/v.length):'-')+'</td>'}).join('')+'</tr>';
}
function ssgFileHtml(){
  var h='<label for="sg-x">Polar dosyası (.xls / .xlsx) yükle, değerler otomatik dolsun</label><input id="sg-x" type="file" accept=".xls,.xlsx,.xlsm" onchange="ssgRead(this)">';
  if(ssgFile){
    if(ssgFile.phases.length>1)h+='<label for="sg-p">Aşama</label><select id="sg-p" onchange="ssgPhase(this.value)">'+ssgFile.phases.map(function(p){return '<option'+(p===ssgFile.phase?' selected':'')+'>'+esc(p)+'</option>'}).join('')+'</select>';
    if(ssgFile.msg)h+='<p class="dim" style="margin:6px 0">'+ssgFile.msg+'</p>';
  }
  return h;
}
async function ssgRead(inp){
  var f=(inp.files||[])[0];if(!f)return;
  try{
    if(!window.XLSX)await loadScript('https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js');
    var wb=XLSX.read(await f.arrayBuffer(),{type:'array'}),sh=wb.Sheets[wb.SheetNames[0]];
    var raw=XLSX.utils.sheet_to_json(sh,{header:1,raw:true,defval:''});
    if(raw.length<2||!polIsPolar(raw[0])){toast('Bu bir Polar dosyası gibi görünmüyor.');return;}
    var ph=polPhases(raw),pick=ph.filter(function(x){return !/bütün|whole|entire|tüm/i.test(x)});
    ssgFile={raw:raw,phases:ph,phase:(pick[0]||ph[0]||null),msg:''};
    ssgApply();
  }catch(e){toast('Dosya okunamadı. .xls ya da .xlsx dene.');}
}
function ssgPhase(v){if(!ssgFile)return;ssgFile.phase=v;ssgApply();}
function ssgApply(){
  var E=polParse(ssgFile.raw,ssgFile.phase);
  if(!E.length){ssgFile.msg='Bu aşamada veri bulunamadı.';render();return;}
  ssgPick={};ssgIn={};var miss=[],nod=[],dmax=0,dt=null;
  E.forEach(function(e){
    if(!(e.td>0)){nod.push(e.n);return;}
    var m=guMatch(e.n);
    if(m.t!=='ok'){miss.push(e.n);return;}
    var a=m.a;ssgPick[a.id]=true;
    var r=function(x){return String(Math.round(x*10)/10)};
    ssgIn[a.id]={td:r(e.td),hsr:r(e.hsr),spr:r(e.spr),acc:r(e.acc),dec:r(e.dec),pl:r(e.pl)};
    dmax=Math.max(dmax,e.min||0);dt=dt||e.d;
  });
  if(dt)ssgMeta.d=dt;
  var n=Object.keys(ssgPick).length;
  ssgFile.msg=n+' sporcu eşleşti'+(dt?', tarih '+dlabel(dt):'')+(dmax?'. Dosyadaki en uzun süre: '+(Math.round(dmax*10)/10).toString().replace('.',',')+' dk (tekrar sayısı ve süreyi sen gir)':'')+'.'+(miss.length?' <b>Eşleşmeyen:</b> '+miss.map(esc).join(', ')+'.':'')+(nod.length?' <b>Verisi boş (alınmadı):</b> '+nod.map(esc).join(', ')+'.':'');
  render();
}
function ssgSetIn(a,k,v){(ssgIn[a]=ssgIn[a]||{})[k]=v;}
function saveSsg(){
  var m=ssgMeta,w=parseFloat(String(m.w).replace(',','.')),l=parseFloat(String(m.l).replace(',','.')),sets=parseInt(m.sets,10),mins=parseFloat(String(m.mins).replace(',','.'));
  if(!(w>0&&l>0&&sets>0&&mins>0)){toast('Alan, tekrar sayısı ve süre sıfırdan büyük olmalı.');return;}
  var p=[];act().forEach(function(a){if(!ssgPick[a.id])return;var o={a:a.id},any=false;TV.forEach(function(t){var x=parseFloat(String((ssgIn[a.id]||{})[t[0]]||'').replace(',','.'));if(isFinite(x)&&x>=0){o[t[0]]=x;any=true;}});if(any)p.push(o);});
  if(!p.length){toast('En az bir sporcu için değer gir.');return;}
  var dr={id:uid(),d:m.d||today(),fmt:m.fmt,w:w,l:l,gk:m.gk==='1',sets:sets,mins:mins,note:m.note.trim(),p:p};
  DR().push(dr);ssgSel=dr.id;ssgPick={};ssgIn={};ssgFile=null;ssgForm=false;save();render();toast('Oyun kaydedildi');
}
var _vg9=vGps;
vGps=function(){
  var tog='<div class="row" style="margin:0 0 10px"><button class="btn small'+(gpsMode==='day'?'':' ghost')+'" onclick="gpsMode=\'day\';render()">Seans</button><button class="btn small'+(gpsMode==='ssg'?'':' ghost')+'" onclick="gpsMode=\'ssg\';render()">SSG &amp; MSG &amp; LSG</button></div>';
  if(gpsMode==='ssg')return '<h1>GPS verileri</h1><p class="sub">SSG, MSG ve LSG oyun formatlarının yükü</p>'+tog+vSsg();
  return _vg9().replace('<p class="sub">Günlük ham değerler, sporcu bazında</p>','<p class="sub">Günlük ham değerler, sporcu bazında</p>'+tog);
};

function seedGps2(){
  var seed=91;function rnd(){seed=(seed*9301+49297)%233280;return seed/233280;}
  var LB={4:'MD+1',6:'MD-4',0:'MD-3',1:'MD-2',2:'MD-1'};db.gps=[];
  db.athletes.forEach(function(a,ix){
    var gk=a.p==='Kaleci',pf=gk?.45:a.p==='Orta saha'?1.08:a.p==='Forvet'?.97:1,q=(rnd()-.5)*2,hb=66+12*q;
    var ref={td:9800*pf*(1+q*.05),hsr:720*pf*(gk?.4:1)*(1+q*.1),spr:190*(gk?.3:1)*(1+q*.12),acc:48*(gk?.5:1)*(1+q*.06),dec:44*(gk?.5:1)*(1+q*.06),hml:2000*pf*(1+q*.06)};
    for(var i=60;i>=0;i--){
      var d=daysAgo(i),w=wd(d);if(w===5)continue;
      var g={id:uid(),a:a.id,d:d},sp=0,lab=w===3?'MD':LB[w];
      TV.forEach(function(t){var k=t[0],pc;
        if(w===3)pc=(.9+rnd()*.12)*100;else{var r=DEFT[lab][k];pc=r[0]+rnd()*(r[1]-r[0]);if(rnd()<.22)pc+=(rnd()<.5?-1:1)*(6+rnd()*14);}
        if((ix===3||ix===9)&&i<7&&w!==3){pc*=1.3;sp=1;} if(ix===5&&i<14&&w!==3)pc*=.7; if(ix===12&&i<7&&w!==3){pc*=1.2;sp=1;}
        g[k]=Math.round(ref[k]*Math.max(pc,0)/100);});
      g.pl=Math.round(g.td*.048*(1+(rnd()-.5)*.1));g.rs=Math.round(Math.max(0,g.spr/190*6*(1+(rnd()-.5)*.3)));
      g.hrv=Math.round(hb*(w===4?.93:1)*(sp&&i<4?.8:1)*(1+(rnd()-.5)*.1));g.hr=Math.round(112+40*Math.min(g.td/ref.td,1.05)*(1+(rnd()-.5)*.03));
      db.gps.push(g);
    }
  });
  var a=db.athletes[6];
  if(a&&a.inj){var d0=a.inj.date,st=a.inj.start,wk=daysAgo(7);
    db.gps=db.gps.filter(function(g){return g.a!==a.id||g.d<=d0||g.d>st});
    db.gps.forEach(function(g){if(g.a===a.id&&g.d>st){var k=g.d<=wk?.35:.6;['td','hsr','spr','pl','acc','dec','rs','hml'].forEach(function(x){if(g[x]!=null)g[x]=Math.round(g[x]*k)});if(g.d<=wk){g.hsr=0;g.spr=0;g.rs=0;g.hml=0;}}});}
}
function seedDrills(){
  var seed=55;function rnd(){seed=(seed*9301+49297)%233280;return seed/233280;}
  var mon=[],sun=[];for(var i=1;i<=40;i++){var d=daysAgo(i),w=wd(d);if(w===1)mon.push(d);if(w===0)sun.push(d);}
  var INT={'4v4':{td:.95,hsr:.25,spr:.05,acc:2.0,dec:1.9,hml:1.6},'8v8':{td:1.0,hsr:.85,spr:.6,acc:1.1,dec:1.1,hml:1.0}};
  var out=act().filter(function(a){return a.p!=='Kaleci'});db.drills=[];
  function mk(d,f,w,l,sets,mins,note,list){var min=sets*mins,p=[];list.forEach(function(a){var rf=refFor(a.id,d);if(!rf)return;var o={a:a.id};TV.forEach(function(t){var k=t[0];if(rf[k])o[k]=Math.round(rf[k]/REFMIN*min*INT[f][k]*(1+(rnd()-.5)*.25));});p.push(o);});db.drills.push({id:uid(),d:d,fmt:f,w:w,l:l,gk:true,sets:sets,mins:mins,note:note,p:p});}
  mk(mon[0],'4v4',30,45,4,4,'Kalede kaleci, serbest dokunuş',out.slice(0,8));
  mk(mon[1],'4v4',30,45,4,4,'',out.slice(2,10));
  mk(sun[0],'8v8',70,50,2,10,'Ofsayt serbest',out.slice(0,13));
}
var _ld9=loadDemo;
loadDemo=function(){_ld9();seedGps2();db.targets=JSON.parse(JSON.stringify(DEFT));seedDrills();db.v=6;save();render();toast('Örnek veri yüklendi (hedef ve küçük oyun dahil)');};
if(db.v!==6)loadDemo();
render();
