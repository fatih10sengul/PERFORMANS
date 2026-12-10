// ---- PDF
var RS='<style>.r{padding:36px 40px;font-size:12px;line-height:1.45;color:#12212B;background:#fff}.r h1{font-family:"Big Shoulders Display","Arial Narrow",sans-serif;font-size:36px;margin:0;line-height:1.05}.r h2{font-family:"Big Shoulders Display","Arial Narrow",sans-serif;font-size:19px;margin:22px 0 6px;border-top:2px solid #12212B;padding-top:8px}.r table{width:100%;border-collapse:collapse}.r th{text-align:right;color:#5B6B75;font-weight:500;padding:5px 4px;border-bottom:1.5px solid #12212B}.r td{text-align:right;padding:5px 4px;border-bottom:1px solid #D5DDE1}.r th:first-child,.r td:first-child{text-align:left}.r .g{color:#17794F;font-weight:600}.r .b{color:#C62F47;font-weight:600}.r .w{color:#9A6200;font-weight:600}.r .m{color:#5B6B75}.r .ft{margin-top:26px;color:#5B6B75;font-size:10px}</style>';
function bcls(c){return c==='c-ok'?'g':c==='c-bad'?'b':c==='c-warn'?'w':'m';}
function barsC(days,col){var mx=Math.max.apply(null,days)||1,w=500/days.length;return '<svg viewBox="0 0 500 70" width="100%" height="70">'+days.map(function(v,i){var h=Math.max(1,v/mx*66);return '<rect x="'+(i*w+1).toFixed(1)+'" y="'+(70-h).toFixed(1)+'" width="'+(w-3).toFixed(1)+'" height="'+h.toFixed(1)+'" style="fill:'+col+';fill-opacity:'+(i>=days.length-7?1:.45)+'"/>';}).join('')+'</svg>';}
function gtab(rs){return '<table><thead><tr><th>Gün</th><th>Total Dist.</th><th>m/dk</th><th>HSR</th><th>Sprint</th><th>PL</th><th>ACC</th><th>DEC</th><th>Sprint sayısı</th><th>HRV</th><th>Avg HR</th></tr></thead><tbody>'+rs.map(function(g){return '<tr><td>'+dlabel(g.d)+'</td>'+['td','mpm','hsr','spr','pl','acc','dec','rs','hrv','hr'].map(function(k){return '<td>'+n0(k==='mpm'?mpmV(g):g[k])+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table>';}
function athRep(a){
  var ag=age(a.y),h=RS+'<div class="r"><h1>'+esc(a.n)+'</h1><div class="m">'+esc(a.p)+(ag?', '+ag+' yaş':'')+' · Rapor tarihi '+trDate(today())+'</div><h2>Testler</h2><table><thead><tr><th>Ölçüm</th><th>Değer</th><th>Önceki testten değişim</th><th>Takım yüzdeliği</th></tr></thead><tbody>';
  T.forEach(function(g){g.m.forEach(function(k){var s=series(a.id,k);if(!s.length)return;var l=s[s.length-1],pv=s.length>1?s[s.length-2]:null,dc='',dl='';if(pv){var d=l.v-pv.v,gd=M[k][2]==='high'?d>0:M[k][2]==='low'?d<0:null;dc=gd===null||Math.abs(d)<1e-9?'m':gd?'g':'b';dl=(d>0?'+':'')+d.toFixed(M[k][3]);}var pc=pct(a.id,k);h+='<tr><td>'+M[k][0]+'</td><td>'+fmt(k,l.v)+' '+M[k][1]+'</td><td class="'+dc+'">'+(dl||'-')+'</td><td>'+(pc==null?'-':'P'+Math.round(pc))+'</td></tr>';});});
  h+='</tbody></table><div style="margin-top:10px">'+radar([a.id],['#0E7A55'],'#12212B','#C9D3D8')+'</div>';
  var e=ewma(a.id,'td');
  if(e){var b=band(e);h+='<h2>Yük ve risk</h2><table><thead><tr><th>Yük ölçüsü</th><th>Akut</th><th>Kronik</th><th>ACWR</th><th>Durum</th></tr></thead><tbody>';
    Object.keys(LK).forEach(function(k){var x=ewma(a.id,k);if(!x||x.r==null)return;var bb=band(x);h+='<tr><td>'+LK[k][0]+'</td><td>'+n0(x.ac)+'</td><td>'+n0(x.ch)+'</td><td>'+(x.n<28?'-':x.r.toFixed(2))+'</td><td class="'+bcls(bb[1])+'">'+bb[0]+'</td></tr>';});
    h+='</tbody></table><div style="margin-top:10px">'+barsC(e.days,'#0E7A55')+'<div class="m">Günlük Total Distance, son 28 gün (koyu çubuklar son 7 gün)</div></div>';
    var rs=db.gps.filter(function(g){return g.a===a.id}).sort(function(x,y){return x.d<y.d?1:-1});rs=rs.filter(function(g){return g.d>=dAdd(wkStartOf(rs[0].d),-7)});
    h+='<h2>Son GPS seansları</h2>'+gtab(rs)+'<div class="m" style="margin-top:4px">Hafta satırı: yük değerleri toplam, HRV ve Avg HR ortalama, Max Speed haftanın en yükseği.</div>';}
  return h+'<div class="ft">ACWR eşikleri (0,8-1,3 hedef bölge, 1,5 üzeri yüksek) literatürdeki yaygın değerlerdir; tek başına sakatlık tahmini değildir. Karar antrenör ve sağlık ekibine aittir.</div></div>';
}
function teamRep(){
  var h=RS+'<div class="r"><h1>Takım raporu</h1><div class="m">'+db.athletes.length+' sporcu · Rapor tarihi '+trDate(today())+'</div><h2>Yük ve risk (Total Distance)</h2><table><thead><tr><th>Sporcu</th><th>Akut</th><th>Kronik</th><th>ACWR</th><th>Durum</th></tr></thead><tbody>';
  act().map(function(a){return {a:a,e:ewma(a.id,'td')}}).filter(function(r){return r.e&&r.e.r!=null}).sort(function(x,y){return y.e.r-x.e.r}).forEach(function(r){var b=band(r.e);h+='<tr><td>'+esc(r.a.n)+'</td><td>'+n0(r.e.ac)+'</td><td>'+n0(r.e.ch)+'</td><td>'+(r.e.n<28?'-':r.e.r.toFixed(2))+'</td><td class="'+bcls(b[1])+'">'+b[0]+'</td></tr>';});
  h+='</tbody></table><h2>Test özeti (son değerler)</h2><table><thead><tr><th>Ölçüm</th><th>Takım ortalaması</th><th>En iyi</th></tr></thead><tbody>';
  T.forEach(function(g){g.m.forEach(function(k){var v=act().map(function(a){return {a:a,v:lastV(a.id,k)}}).filter(function(x){return x.v!=null});if(!v.length)return;var mean=v.reduce(function(s,x){return s+x.v},0)/v.length,bs=v.slice().sort(function(x,y){return M[k][2]==='low'?x.v-y.v:y.v-x.v})[0];h+='<tr><td>'+M[k][0]+'</td><td>'+fmt(k,mean)+' '+M[k][1]+'</td><td>'+(M[k][2]==='none'?'-':esc(bs.a.n)+' ('+fmt(k,bs.v)+')')+'</td></tr>';});});
  var ds=db.gps.map(function(g){return g.d}).sort();
  if(ds.length){var ld=ds[ds.length-1],rs=db.gps.filter(function(g){return g.d===ld}).map(function(g){return {a:db.athletes.find(function(x){return x.id===g.a}),g:g}}).filter(function(r){return r.a}).sort(function(x,y){return (y.g.td||0)-(x.g.td||0)});
    h+='<h2>Son seans: '+dlabel(ld)+'</h2><table><thead><tr><th>Sporcu</th><th>Total Dist.</th><th>HSR</th><th>Sprint</th><th>PL</th><th>ACC</th><th>DEC</th><th>Sprint sayısı</th><th>HRV</th><th>Avg HR</th></tr></thead><tbody>'+rs.map(function(r){return '<tr><td>'+esc(r.a.n)+'</td>'+['td','hsr','spr','pl','acc','dec','rs','hrv','hr'].map(function(k){return '<td>'+n0(r.g[k])+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table>';}
  return h+'<div class="ft">m/dk: mesafe / süre, HSR: High Speed Running, PL: kas yükü (Polar muscle load), ACC/DEC: count (≥3 m/s²), Sprint sayısı: Polar cihazının saydığı sprint adedi, HRV: rMSSD (ms), Avg HR: ortalama nabız. ACWR tek başına sakatlık tahmini değildir.</div></div>';
}
function loadScript(src){return new Promise(function(res,rej){var e=document.createElement('script');e.src=src;e.onload=res;e.onerror=rej;document.head.appendChild(e);});}
async function makePdf(html,filename){
  try{
    var dl={save:function(o){var u=URL.createObjectURL(o.data),a=document.createElement('a');a.href=u;a.download=o.filename;document.body.appendChild(a);a.click();setTimeout(function(){document.body.removeChild(a);URL.revokeObjectURL(u);},1500);return Promise.resolve();}};
    if(!dl){toast('Bu görünümde indirme kullanılamıyor.');return;}
    toast('PDF hazırlanıyor...');
    if(!window.html2canvas)await loadScript('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js');
    if(!window.jspdf)await loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
    var box=document.createElement('div');box.id='pdfbx';box.style.cssText='position:fixed;left:-10000px;top:0;width:794px;background:#fff;font-family:"IBM Plex Sans",Arial,sans-serif';box.innerHTML=html;document.body.appendChild(box);
    if(document.fonts&&document.fonts.ready)await document.fonts.ready;
    function pdfMeasure(root){var out=[],br=root.getBoundingClientRect();root.querySelectorAll('tr,h2,h3,.rank,.m,.ft,.keep').forEach(function(e){if(e.closest('.keep')&&!e.classList.contains('keep'))return;if(e.tagName==='TR'&&(e.parentNode.tagName==='THEAD'||!e.previousElementSibling))return;out.push(Math.round((e.getBoundingClientRect().top-br.top)*2));});return out;}
    var bk=pdfMeasure(box);
    var cv=await html2canvas(box,{scale:2,backgroundColor:'#ffffff',onclone:function(doc){try{var b2=doc.getElementById('pdfbx');if(b2){var m2=pdfMeasure(b2);if(m2.length&&m2.length===bk.length&&Math.abs(m2[m2.length-1]-bk[bk.length-1])<bk[bk.length-1]*0.15)bk=m2;}}catch(e){}}});document.body.removeChild(box);
    var pdf=new window.jspdf.jsPDF('p','pt','a4'),pw=595.28,ph=841.89,sc=pw/cv.width,plan=pdfPlan(cv.height,ph/sc,bk.map(function(v){return v-6;})),ps=sc*plan.f,dw=cv.width*ps,dx=(pw-dw)/2;
    plan.pages.forEach(function(g,pg){var hh=Math.round(g.h),t=document.createElement('canvas');t.width=cv.width;t.height=hh;var cx=t.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,t.width,hh);cx.drawImage(cv,0,Math.round(g.y),cv.width,hh,0,0,cv.width,hh);if(pg)pdf.addPage();pdf.addImage(t.toDataURL('image/jpeg',.92),'JPEG',dx,0,dw,hh*ps);});
    await dl.save({filename:filename,data:pdf.output('blob')});
  }catch(e){if(e&&e.code==='declined')return;toast('PDF oluşturulamadı.');}
}
function athPdf(){var a=db.athletes.find(function(x){return x.id===selA});if(a)makePdf(athRep(a),a.n.replace(/\s+/g,'-')+'-rapor.pdf');}
function teamMeasRep(k){
  var m=M[k],dir=m[2],rows=act().map(function(a){var s=series(a.id,k);if(!s.length)return null;var l=s[s.length-1],pv=s.length>1?s[s.length-2]:null,vs=s.map(function(x){return x.v}),bs=dir==='low'?Math.min.apply(null,vs):Math.max.apply(null,vs);return {a:a,l:l,p:pv,b:bs,n:s.length};}).filter(Boolean);
  rows.sort(function(x,y){return dir==='low'?x.l.v-y.l.v:y.l.v-x.l.v;});
  var h=RS+'<div class="r"><h1>'+esc(m[0])+'</h1><div class="m">'+esc((T.filter(function(g){return g.m.indexOf(k)>=0})[0]||{n:''}).n)+(m[1]?' · birim: '+esc(m[1]):'')+' · '+rows.length+' sporcu · Rapor tarihi '+trDate(today())+'</div>';
  if(!rows.length)return h+'<p>Bu ölçüm için kayıt yok.</p></div>';
  var mean=rows.reduce(function(t,r){return t+r.l.v;},0)/rows.length;
  h+='<h2>Takım ortalaması: '+fmt(k,mean)+(m[1]?' '+esc(m[1]):'')+'</h2><table><thead><tr><th style="text-align:left">#</th><th style="text-align:left">Sporcu</th><th>Son test</th><th>Test tarihi</th></tr></thead><tbody>';
  rows.forEach(function(r,i){
    h+='<tr><td style="text-align:left">'+(i+1)+'</td><td style="text-align:left">'+esc(r.a.n)+'</td><td><b>'+fmt(k,r.l.v)+'</b></td><td>'+trDate(r.l.d)+'</td></tr>';});
  return h+'</tbody></table><p class="m" style="margin-top:10px">Her sporcunun en son yapılan testi gösterilir. En iyiden başlayarak sıralıdır.</p></div>';
}
function teamCmpRep(){
  var ids=cmpIds.filter(Boolean),nm=function(id){return esc(db.athletes.find(function(x){return x.id===id}).n);};
  var h=RS+'<div class="r"><h1>Karşılaştırma</h1><div class="m">'+ids.map(nm).join(' · ')+' · Rapor tarihi '+trDate(today())+'</div><table><thead><tr><th style="text-align:left">Ölçüm</th>'+ids.map(function(id){return '<th>'+nm(id).split(' ')[0]+'</th>';}).join('')+'</tr></thead><tbody>';
  T.forEach(function(g){g.m.forEach(function(k){var v=ids.map(function(id){return lastV(id,k)});if(!v.some(function(x){return x!=null}))return;var nn=v.filter(function(x){return x!=null}),best=M[k][2]==='none'||nn.length<2?null:(M[k][2]==='low'?Math.min.apply(null,nn):Math.max.apply(null,nn));
    h+='<tr><td style="text-align:left">'+esc(M[k][0])+(M[k][1]?' ('+esc(M[k][1])+')':'')+'</td>'+v.map(function(x){return '<td'+(x!=null&&x===best?' class="g"':'')+'>'+(x==null?'-':'<b>'+fmt(k,x)+'</b>')+'</td>';}).join('')+'</tr>';});});
  return h+'</tbody></table><p class="m" style="margin-top:10px">Yeşil değer, seçilenler arasında en iyisidir.</p></div>';
}
function teamPdfCur(){
  if(teamMode==='cmp'){if(cmpIds.filter(Boolean).length<2){toast('Önce iki sporcu seç.');return;}makePdf(teamCmpRep(),'karsilastirma.pdf');return;}
  makePdf(teamMeasRep(teamKey),(M[teamKey][0]||teamKey).replace(/[^A-Za-z0-9ÇçĞğİıÖöŞşÜü]+/g,'-')+'-takim.pdf');
}
function teamPdf(){if(!db.athletes.length){toast('Önce sporcu ekle.');return;}makePdf(teamRep(),'takim-raporu.pdf');}
var _vp4=vProfile;
vProfile=function(){var h=_vp4();return view==='profile'?h.replace('Test gir</button></div>','Test gir</button><button class="btn ghost" onclick="athPdf()">PDF rapor</button></div>'):h;};
if(!(db.v>=2))loadDemo();
render();
