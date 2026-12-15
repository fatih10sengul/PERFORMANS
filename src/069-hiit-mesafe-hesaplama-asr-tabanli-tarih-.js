// ---- HIIT mesafe hesaplama (ASR tabanlı), tarih raporları ve yedek
SETK.push('mdExtra');SETK.push('gpsMt');SETK.push('atillaFix3');SETK.push('kiloFix1');SETK.push('batuFix1');SETK.push('acc3Fix');SETK.push('tlFix1');SETK.push('denizTl1');SETK.push('minFix1');SETK.push('kalFix1');SETK.push('kalFix2');SETK.push('mssFix1');SETK.push('mdSeed');SETK.push('mdFix1');SETK.push('batuFix');SETK.push('nameUp');SETK.push('gkFix');SETK.push('hiit');SETK.push('hopPurge');SETK.push('hopSeed');SETK.push('jumpSeed');SETK.push('jumpSeed2');SETK.push('jumpSeed3');SETK.push('masSeed');SETK.push('masUndone');
var HG=['-','Grup 1 – Dayanıklılık','Grup 2 – Hibrit','Grup 3 – Hız'],HGM=['-','Grup 1 – Düşük MAS','Grup 2 – Orta MAS','Grup 3 – Yüksek MAS'];
function hiitMas(){return hiitCfg().method==='mas';}
function HGN(g){return (hiitMas()?HGM:HG)[g];}
var hiitPlan='',hiitEdit=false,hiitDate=today();
function hiitUp(){return hiitPlan||'9999-12-31';}
function hiitShow(){return hiitPlan||today();}
function hiitCfg(){return Object.assign({method:'asr',pct:0.1,mpct:1,run:15,rest:15,setMin:4,sets:2,cone:5},db.hiit||{});}
function hiitMethod(v){var c=Object.assign({},hiitCfg());c.method=v==='mas'?'mas':'asr';db.hiit=c;save();render();}
function hiitSet(k,v){
  var n=parseFloat(String(v).replace(',','.'));if(!isFinite(n)||n<=0){toast('Sıfırdan büyük bir sayı yaz.');render();return;}
  var c=Object.assign({},hiitCfg());c[k]=(k==='pct'||k==='mpct')?n/100:n;db.hiit=c;save();render();
}
function pctl(a,p){var s=a.slice().sort(function(x,y){return x-y}),r=(s.length-1)*p,lo=Math.floor(r),hi=Math.ceil(r);return s[lo]+(s[hi]-s[lo])*(r-lo);}
function lastOn(aid,key,upTo){var b=null;db.records.forEach(function(r){if(r.a===aid&&r.d<=upTo&&r.v[key]!=null&&(!b||r.d>b.d))b={d:r.d,v:r.v[key]};});return b;}
function hiitRows(){
  var c=hiitCfg(),L=[];
  var byMas=c.method==='mas';
  db.athletes.forEach(function(a){var m=lastOn(a.id,'mas',hiitUp()),s=lastOn(a.id,'vmax',hiitUp());
    if(byMas){if(m)L.push({a:a,mss:s?s.v:null,mas:m.v,asr:s?s.v-m.v:null,md:m.d,sd:s?s.d:null});}
    else if(m&&s)L.push({a:a,mss:s.v,mas:m.v,asr:s.v-m.v,md:m.d,sd:s.d});});
  var as=L.map(function(x){return byMas?x.mas:x.asr}),p1=as.length>=3?pctl(as,1/3):null,p2=as.length>=3?pctl(as,2/3):null,reps=Math.floor(c.setMin*60/(c.run+c.rest));
  L.forEach(function(x){
    var gv=byMas?x.mas:x.asr;
    x.g=p1==null?0:gv<=p1?1:gv<=p2?2:3;
    x.tv=byMas?x.mas*c.mpct:x.mas+x.asr*c.pct;x.ms=x.tv/3.6;x.dist=x.ms*c.run;x.cone=Math.round(x.dist/c.cone)*c.cone;x.reps=reps;x.tot=x.dist*reps*c.sets;x.d10=x.ms*10;x.d15=x.ms*15;x.d20=x.ms*20;
  });
  return L.sort(function(x,y){return (x.g-y.g)||x.a.n.localeCompare(y.a.n,'tr');});
}
function hiitLine(c){return (c.method==='mas'?'MAS %'+Math.round(c.mpct*10000)/100:'ASR %'+Math.round(c.pct*10000)/100)+' · koşu '+c.run+' sn / dinlenme '+c.rest+' sn · set '+c.setMin+' dk × '+c.sets+' set · koni '+c.cone+' m';}
function hiitTable(L,rep){
  var f1=function(x){return x==null?'-':x.toFixed(1)},f0=function(x){return Math.round(x)};
  return '<table'+(rep?'':' class="tb" style="min-width:760px"')+'><thead><tr><th>Sporcu</th><th>Grup</th><th>MSS</th><th>MAS</th><th>MAS tarihi</th><th>ASR</th><th>Hedef hız</th><th>Mesafe (m)</th><th>Koni (m)</th><th>Tekrar</th><th>Toplam (m)</th><th>10 sn</th><th>15 sn</th><th>20 sn</th></tr></thead><tbody>'+L.map(function(x){
    return '<tr><td>'+esc(x.a.n)+'</td><td>'+esc(HGN(x.g).replace('Grup ',''))+'</td><td>'+f1(x.mss)+'</td><td>'+f1(x.mas)+'</td><td>'+trDate(x.md)+'</td><td>'+(x.asr==null?'-':x.asr.toFixed(2))+'</td><td>'+x.tv.toFixed(1)+'</td><td><b>'+x.dist.toFixed(1)+'</b></td><td><b>'+x.cone+'</b></td><td>'+x.reps+'</td><td>'+f0(x.tot)+'</td><td>'+f0(x.d10)+'</td><td>'+f0(x.d15)+'</td><td>'+f0(x.d20)+'</td></tr>';}).join('')+'</tbody></table>';
}
function hiitGroups(L){
  return [1,2,3].map(function(g){
    var q=L.filter(function(x){return x.g===g});if(!q.length)return '';
    var av=function(k){return q.reduce(function(s,x){return s+x[k]},0)/q.length};
    return '<div class="rank"><div class="top"><span><b>'+HGN(g)+'</b></span><span>'+q.length+' sporcu</span></div><p class="dim" style="margin:4px 0 0">'+(hiitMas()?'Ort. MAS '+av('mas').toFixed(1):'Ort. ASR '+av('asr').toFixed(2))+' · ort. hedef hız '+av('tv').toFixed(1)+' km/sa · ort. mesafe '+av('dist').toFixed(1)+' m</p></div>';}).join('');
}
function vHiit(){
  var c=hiitCfg(),L=hiitRows(),miss=db.athletes.filter(function(a){return !L.some(function(x){return x.a.id===a.id})});
  var inp=function(id,k,lbl,val){return '<div><label for="'+id+'">'+lbl+'</label><input id="'+id+'" inputmode="decimal" value="'+val+'" onchange="hiitSet(\''+k+'\',this.value)"></div>';};
  var h='<button class="back" onclick="go(\'prog\')">Programa dön</button><h1>HIIT mesafe hesaplama</h1><p class="sub">'+(c.method==='mas'?'MAS değerinden grup ve koşu mesafeleri otomatik hesaplanır.':'MSS ve MAS değerlerinden ASR, grup ve koşu mesafeleri otomatik hesaplanır.')+'</p>';
  h+='<div class="form"><b>Ayarlar</b><label for="hs-m">Hesaplama yöntemi</label><select id="hs-m" onchange="hiitMethod(this.value)"><option value="asr"'+(c.method==='mas'?'':' selected')+'>ASR üzerinden (MSS ve MAS gerekir)</option><option value="mas"'+(c.method==='mas'?' selected':'')+'>MAS üzerinden (sadece MAS gerekir)</option></select><div class="two">'+(c.method==='mas'?inp('hs-mpct','mpct','MAS yüzdesi (%)',Math.round(c.mpct*10000)/100):inp('hs-pct','pct','ASR yüzdesi (%)',Math.round(c.pct*10000)/100))+inp('hs-run','run','Koşu süresi (sn)',c.run)+inp('hs-rest','rest','Dinlenme süresi (sn)',c.rest)+inp('hs-set','setMin','Set süresi (dk)',c.setMin)+inp('hs-sets','sets','Set sayısı',c.sets)+inp('hs-cone','cone','Koni yuvarlama (m)',c.cone)+'</div>'+
    '<label for="hs-date">Hesaplama tarihi (bu tarihe kadarki son MAS ve MSS değerleri kullanılır)</label><input id="hs-date" type="date" value="'+hiitShow()+'" onchange="hiitPlan=this.value&&this.value!==today()?this.value:\'\';render()">'+(hiitPlan?' <button class="btn sm" onclick="hiitPlan=\'\';render()">En güncele dön</button>':' <span class="m">(otomatik: en son girilen değerler)</span>')+'</div>';
  if(!L.length)h+='<div class="empty"><p>Henüz hesaplanacak veri yok. Sporcuların '+(c.method==='mas'?'MAS':'MSS ve MAS')+' değerlerini aşağıdan gir ya da Excel aktar ile yükle.</p></div>';
  else{
    h+='<h3 class="ct" style="margin-top:18px">Gruplar</h3>'+hiitGroups(L)+'<h3 class="ct" style="margin-top:18px">Sporcu planı</h3><div class="tw">'+hiitTable(L,false)+'</div>';
    h+='<div class="row" style="margin-top:12px"><button class="btn" onclick="hiitPdf()">PDF rapor</button><button class="btn ghost" onclick="hiitCsv()">Excel (CSV) indir</button></div>';
  }
  var noS=L.filter(function(x){return x.asr==null});
  if(noS.length)h+='<p class="dim" style="margin:12px 0 0">MSS değeri olmadığı için ASR hesaplanamayan: '+esc(noS.map(function(x){return x.a.n}).join(', '))+'</p>';
  if(miss.length)h+='<p class="dim" style="margin:12px 0 0">'+(c.method==='mas'?'MAS':'MSS ya da MAS')+' değeri eksik: '+esc(miss.map(function(a){var m=lastOn(a.id,'mas',hiitUp()),v=lastOn(a.id,'vmax',hiitUp());return a.n+' ('+(m?'MAS var '+trDate(m.d):'MAS yok')+', '+(v?'MSS var '+trDate(v.d):'MSS yok')+')'}).join('; '))+'</p>';
  h+='<div class="row" style="margin:18px 0 8px"><button class="btn ghost" onclick="hiitEdit=!hiitEdit;render()">'+(hiitEdit?'MAS / MSS girişini kapat':'MAS / MSS değerlerini gir')+'</button></div>';
  if(hiitEdit){
    h+='<div class="form"><b>MAS / MSS girişi</b><p class="dim" style="margin:6px 0">Testin yapıldığı tarihi yaz, sadece değiştirmek istediklerinin değerini gir. Boş bıraktıkların kaydedilmez. Her yeni test için farklı tarih yaz, eski testler silinmez; aynı tarihte aynı ölçüm varsa o tarihteki değer güncellenir.</p>'+
      '<label for="hm-d">Test tarihi</label><input id="hm-d" type="date" value="'+hiitDate+'" onchange="hiitDate=this.value">'+
      '<div class="tw" style="margin-top:10px"><table class="tb" style="min-width:300px"><thead><tr><th>Sporcu</th><th>MSS (km/sa)</th><th>MAS (km/sa)</th></tr></thead><tbody>'+db.athletes.slice().sort(byname).map(function(a){
        var m=lastOn(a.id,'mas','9999'),s=lastOn(a.id,'vmax','9999');
        return '<tr><td>'+esc(a.n)+'</td><td><input id="hv-'+a.id+'" inputmode="decimal" aria-label="'+esc(a.n)+' MSS" placeholder="'+(s?s.v.toFixed(1):'')+'" style="width:84px"></td><td><input id="ha-'+a.id+'" inputmode="decimal" aria-label="'+esc(a.n)+' MAS" placeholder="'+(m?m.v.toFixed(1):'')+'" style="width:84px"></td></tr>';}).join('')+'</tbody></table></div>'+
      '<div class="row" style="margin-top:12px"><button class="btn" onclick="hiitSave()">Kaydet</button></div></div>';
  }
  return h;
}
function hiitSave(){
  var d=document.getElementById('hm-d').value;if(!d){toast('Test tarihini yaz.');return;}
  var n=0;
  db.athletes.forEach(function(a){
    var s=txNum(document.getElementById('hv-'+a.id).value),m=txNum(document.getElementById('ha-'+a.id).value);
    if(s==null&&m==null)return;
    var rec=db.records.filter(function(r){return r.a===a.id&&r.d===d})[0];
    if(!rec){rec={id:uid(),a:a.id,d:d,v:{}};db.records.push(rec);}
    if(s!=null)rec.v.vmax=s;if(m!=null)rec.v.mas=m;n++;
  });
  if(!n){toast('Değer girmedin.');return;}
  hiitEdit=false;save();render();toast(n+' sporcunun değeri '+trDate(d)+' tarihine kaydedildi.');
}
function hiitRep(){
  var c=hiitCfg(),L=hiitRows();
  return RS+'<style>.r.hc{padding:26px 32px}.r.hc h1{font-size:30px}.r.hc h2{margin:14px 0 4px;padding-top:6px}.r.hc th,.r.hc td{padding:2.5px 3px;font-size:11px}.r.hc .ft{margin-top:12px}</style><div class="r hc"><h1>HIIT mesafe planı</h1><div class="m">FETHİYESPOR U19 · Hesaplama tarihi '+trDate(hiitShow())+'</div><div class="m">'+hiitLine(c)+'</div><h2>Gruplar</h2><table><thead><tr><th>Grup</th><th>Sporcu</th><th>'+(hiitMas()?'Ort. MAS':'Ort. ASR')+'</th><th>Ort. hedef hız</th><th>Ort. mesafe (m)</th></tr></thead><tbody>'+[1,2,3].map(function(g){var q=L.filter(function(x){return x.g===g});if(!q.length)return '';var av=function(k){return q.reduce(function(s,x){return s+x[k]},0)/q.length};return '<tr><td>'+HGN(g)+'</td><td>'+q.length+'</td><td>'+(hiitMas()?av('mas').toFixed(1):av('asr').toFixed(2))+'</td><td>'+av('tv').toFixed(1)+'</td><td>'+av('dist').toFixed(1)+'</td></tr>';}).join('')+'</tbody></table><h2>Sporcu planı</h2>'+hiitTable(L,true)+'<div class="ft">'+(hiitMas()?'Hedef hız = MAS × MAS yüzdesi. Mesafe = hedef hız (m/sn) × koşu süresi. Gruplar MAS değerine göre üç eşit dilimdir (Grup 1 en düşük MAS).':'Hedef hız = MAS + ASR × ASR yüzdesi. Mesafe = hedef hız (m/sn) × koşu süresi. Gruplar ASR değerine göre üç eşit dilimdir.')+' MAS tarihi, kullanılan değerin test günüdür.</div></div>';
}
function hiitPdf(){makePdf(hiitRep(),'HIIT-mesafe-'+hiitShow()+'.pdf');}
function hiitCsv(){
  var L=hiitRows();
  dlFile('hiit-mesafe-'+hiitShow()+'.csv','Sporcu;Grup;MSS;MAS;MAS tarihi;ASR;Hedef hız (km/sa);Mesafe (m);Koni (m);Tekrar/set;Toplam (m);10 sn;15 sn;20 sn\r\n'+L.map(function(x){return [x.a.n,HGN(x.g),x.mss,x.mas,x.md,x.asr,x.tv,x.dist,x.cone,x.reps,x.tot,x.d10,x.d15,x.d20].map(function(v){return v==null?'':typeof v==='number'?String(Math.round(v*100)/100).replace('.',','):v}).join(';')}).join('\r\n')+'\r\n');
}
var _vprH=vProg;
function pkPanel(){
  if(!STAFF&&(poolAdd5()|poolAdd6()|poolAdd7()|poolMov1()))save();
  var L=poolList();if(!L.length)return '';
  var by={};L.forEach(function(e){var t=e.t||'Türsüz';(by[t]=by[t]||[]).push(e);});
  var ts=poolTypes().filter(function(t){return by[t];});
  var h='<details class="pk-pn" style="margin:14px 0"><summary class="btn ghost" style="display:block;text-align:center;cursor:pointer">Havuzdan seç (GYM)</summary><div style="margin-top:8px"><div class="pkc"><button type="button" class="btn ghost small" id="pkc-b" onclick="pkcTog()">Kontrast: iki hareketi birleştir</button><div id="pkc-s" class="dim" style="font-size:12px;margin-top:6px;display:none"></div></div>';
  h+=ts.map(function(t){
    var l=by[t].slice().sort(function(a,b){return (a.s||'').localeCompare(b.s||'','tr')||a.n.localeCompare(b.n,'tr');});
    return '<details class="pk-t"><summary>'+esc(t)+' <span class="dim">('+l.length+')</span></summary>'+l.map(function(e){return '<div class="pk-r"><button type="button" class="pk-i" data-id="'+e.id+'" onclick="pkUse(\''+e.id+'\',this)"><span>'+esc(e.n)+'</span><small>'+esc([e.s,e.m].filter(Boolean).join(' · '))+'</small></button>'+(e.url?vidChips(e):'')+'</div>';}).join('')+'</details>';
  }).join('');
  return h+'</div></details>';
}
var pkC={on:false,a:null};
function pkcSt(t){var b=document.getElementById('pkc-b'),x=document.getElementById('pkc-s');if(b)b.textContent=pkC.on?'Birleştirmeyi iptal et':'Kontrast: iki hareketi birleştir';if(x){x.style.display=t?'block':'none';x.textContent=t||'';}}
function pkcTog(){
  pkC.on=!pkC.on;pkC.a=null;
  document.querySelectorAll('.pk-i.sel').forEach(function(x){x.classList.remove('sel');});
  pkcSt(pkC.on?'1) Önce KUVVET hareketini listeden seç.':'');
}
function pkUse(id,btn){
  var e=poolList().filter(function(x){return x.id===id;})[0];if(!e)return;
  var n=document.getElementById('ex-n'),u=document.getElementById('ex-u');
  if(pkC.on){
    if(!pkC.a){pkC.a=e;document.querySelectorAll('.pk-i.sel').forEach(function(x){x.classList.remove('sel');});if(btn)btn.classList.add('sel');pkcSt('Kuvvet: '+e.n+'. 2) Şimdi POWER hareketini seç.');return;}
    if(pkC.a.id===e.id)return;
    var a=pkC.a;pkC.a=null;pkC.on=false;
    if(n)n.value=a.n+' + '+e.n;if(u)u.value=[a.url,e.url].filter(Boolean).join(' | ');
    if(btn)btn.classList.add('sel');
    pkcSt('Birleştirildi: '+a.n+' + '+e.n+'. Aşağıdaki forma geçip set, tekrar ve kime bilgisini yazabilirsin.');
    var b2=document.getElementById('pkc-b');if(b2)b2.textContent='Kontrast: iki hareketi birleştir';
    toast('Birleştirildi');return;
  }
  if(n)n.value=e.n;if(u)u.value=e.url||'';
  document.querySelectorAll('.pk-i.sel').forEach(function(x){x.classList.remove('sel');});
  if(btn)btn.classList.add('sel');
  toast('Seçildi: '+e.n+'. Aşağıdaki forma geçince set, tekrar ve kime bilgisini yazıp ekleyebilirsin.');
}
(function(){var st=document.createElement('style');st.textContent='.chip.c-new{background:#e5333f!important;color:#fff!important;border-color:#e5333f!important;font-weight:700}.pk-t{border:1px solid var(--line);border-radius:10px;margin:6px 0;padding:2px 10px;background:var(--surface)}.pk-t>summary{padding:10px 0;cursor:pointer;font-weight:700}.pk-i{display:flex;justify-content:space-between;align-items:center;gap:8px;width:100%;text-align:left;font:inherit;color:var(--ink);background:none;border:0;border-top:1px solid var(--line);padding:9px 0}.pk-i small{color:var(--muted);font-size:11px;text-align:right}body.ro .pk-pn{display:none!important}';document.head.appendChild(st);})();
vProg=function(){
  var h=_vprH(),k='<div class="form"><b>Egzersiz ekle</b>',i=h.indexOf(k);
  if(i>-1&&!STAFF)h=h.slice(0,i)+pkPanel()+h.slice(i);
  return '<div class="row" style="margin-bottom:8px"><button class="btn ghost" onclick="go(\'hiit\')">HIIT mesafe hesaplama</button>'+(STAFF?'':'<button class="btn ghost" onclick="go(\'saha\')">Saha ölçüsü (SSG/MSG/LSG)</button>')+'</div>'+h;
};
var _rdH=render;
render=function(){
  if(ROLE==='coach'&&view==='hiit'){document.getElementById('app').innerHTML=vHiit();if(typeof setNav==='function')setNav();return;}
  _rdH();
};
