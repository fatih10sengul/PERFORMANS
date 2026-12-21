
// ---------- Veri ----------
var db = {athletes:[], records:[], gps:[], v:6};
function save(){}
function uid(){ return (window.crypto&&crypto.randomUUID)?crypto.randomUUID():'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,function(c){var r=Math.random()*16|0;return (c==='x'?r:(r&3|8)).toString(16);}); }
function esc(s){ return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
function lISO(d){ return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2); }
function today(){ return lISO(new Date()); }
function daysAgo(n){ var d=new Date(); d.setDate(d.getDate()-n); return lISO(d); }

// ---------- Ölçümler ----------
// anahtar: [ad, birim, iyi yön, ondalık]
var M = {
  s10:['10 m','s','low',2], s20:['20 m','s','low',2], s30:['30 m','s','low',2],
  cmjH:['CMJ yükseklik','cm','high',1], cmjT:['CMJ kalkışa kadar süre','ms','low',0], cmjRsi:['CMJ RSI mod','','high',2],
  sjH:['SJ yükseklik','cm','high',1], eur:['CMJ / SJ oranı','','none',2],
  djH:['DJ sıçrama','cm','high',1], djGct:['DJ yer temas','ms','low',0], djRsi:['DJ RSI','','high',2],
  agR:['5-0-5 sağ','s','low',2], agL:['5-0-5 sol','s','low',2], agDiff:['5-0-5 sağ/sol farkı','%','low',1],
  slR:['Tek bacak hop sağ','cm','high',0], slL:['Tek bacak hop sol','cm','high',0], slLsi:['Bacak simetrisi (LSI)','%','high',1],
  hopH:['Hop sıçrama','cm','high',1], hopGct:['Hop yer temas','ms','low',0], hopRsi:['Hop RSI','','high',2],
  vmax:['Maksimum sprint hızı','km/sa','high',1], ift:['30-15 IFT (VIFT)','km/sa','high',1],
  rsaBest:['RSA en iyi sprint','s','low',2], rsaMean:['RSA ortalama','s','low',2], rsaTot:['RSA toplam süre','s','low',2], rsaFI:['RSA düşüş yüzdesi','%','low',1],
  rsaWorst:['RSA en yavaş sprint','s','low',2], rsaF6:['RSA ilk 6 ortalama','s','low',2], rsaL6:['RSA son 6 ortalama','s','low',2]
};
(function(){for(var i=1;i<=12;i++)M['rsa'+i]=[i+'. sprint','s','low',2];})();
// Test grupları: f = giriş alanları [anahtar, ad, birim], m = gösterilen ölçümler
var T = [
  {n:'Sprint 10-20-30 m', f:[['s10','10 m','s'],['s20','20 m','s'],['s30','30 m','s']], m:['s10','s20','s30']},
  {n:'CMJ', f:[['cmjH','Sıçrama yüksekliği','cm'],['cmjT','Kalkışa kadar süre','ms']], m:['cmjH','cmjT','cmjRsi']},
  {n:'SJ', f:[['sjH','Sıçrama yüksekliği','cm']], m:['sjH','eur']},
  {n:'DJ', f:[['djD','Düşüş yüksekliği','cm'],['djH','Sıçrama yüksekliği','cm'],['djGct','Yer temas süresi','ms']], m:['djH','djGct','djRsi']},
  {n:'5-0-5 çeviklik', f:[['agR','Sağ bacak','s'],['agL','Sol bacak','s']], m:['agR','agL','agDiff']},
  {n:'Tek bacak hop', f:[['slR','Sağ bacak','cm'],['slL','Sol bacak','cm']], m:['slR','slL','slLsi']},
  {n:'Hop test', f:[['hopH','Sıçrama yüksekliği','cm'],['hopGct','Yer temas süresi','ms']], m:['hopH','hopGct','hopRsi']},
  {n:'Maksimum sprint hızı', f:[['vmax','Hız','km/sa']], m:['vmax']},
  {n:'30-15 IFT', f:[['ift','Son tamamlanan hız (VIFT)','km/sa']], m:['ift']},
  {n:'Tekrarlı sprint 12×20 m', f:(function(){var r=[];for(var i=1;i<=12;i++)r.push(['rsa'+i,i+'. sprint','s']);return r;})(), m:['rsaBest','rsaWorst','rsaMean','rsaF6','rsaL6','rsaTot','rsaFI']}
];

function derive(v){
  var o = Object.assign({}, v);
  if (v.cmjH && v.cmjT) o.cmjRsi = (v.cmjH/100)/(v.cmjT/1000);
  if (v.cmjH && v.sjH) o.eur = v.cmjH / v.sjH;
  if (v.djH && v.djGct) o.djRsi = (v.djH/100)/(v.djGct/1000);
  if (v.hopH && v.hopGct) o.hopRsi = (v.hopH/100)/(v.hopGct/1000);
  if (v.agR && v.agL) o.agDiff = Math.abs(v.agR - v.agL)/Math.min(v.agR, v.agL)*100;
  (function(){var xs=[];for(var i=1;i<=12;i++){var x=v['rsa'+i];if(x!=null&&x>0)xs.push(x);}
    var h1=[],h2=[];for(var j=1;j<=6;j++){var p1=v['rsa'+j],p2=v['rsa'+(j+6)];if(p1!=null&&p1>0)h1.push(p1);if(p2!=null&&p2>0)h2.push(p2);}
    if(h1.length===6)o.rsaF6=h1.reduce(function(p,q){return p+q},0)/6;
    if(h2.length===6)o.rsaL6=h2.reduce(function(p,q){return p+q},0)/6;
    if(xs.length)o.rsaWorst=Math.max.apply(null,xs);
    if(xs.length){var b=Math.min.apply(null,xs);o.rsaBest=b;
      if(xs.length===12){var t=xs.reduce(function(p,q){return p+q},0);o.rsaTot=t;o.rsaMean=t/12;o.rsaFI=(t/12/b-1)*100;}}})();
  if (v.slR && v.slL) o.slLsi = Math.min(v.slR, v.slL)/Math.max(v.slR, v.slL)*100;
  return o;
}
function series(aid, key){
  return db.records.filter(function(r){return r.a===aid;})
    .sort(function(a,b){return a.d<b.d?-1:a.d>b.d?1:0;})
    .map(function(r){return {d:r.d, v:derive(r.v)[key]};})
    .filter(function(p){return p.v!=null && isFinite(p.v);});
}
function fmt(k, v){ return Number(v).toFixed(M[k][3]); }
function trDate(s){ var p=s.split('-'); return p[2]+'.'+p[1]+'.'+p[0]; }

// ---------- Durum ----------
var view='athletes', selA=null, showAdd=false, entryA=null, teamKey='cmjH', pendingDel=null;

function go(v, id){ view=v; if(id!==undefined) selA=id; pendingDel=null; render(); window.scrollTo(0,0); }
function toast(t){ var e=document.getElementById('toast'); e.textContent=t; e.className='on'; clearTimeout(toast.t); toast.t=setTimeout(function(){e.className='';},2200); }

// ---------- Ekranlar ----------
function render(){
  var app=document.getElementById('app');
  ['athletes','entry','team'].forEach(function(k){
    var b=document.getElementById('n-'+k);
    var active = (view===k) || (k==='athletes' && view==='profile');
    if (active) b.setAttribute('aria-current','page'); else b.removeAttribute('aria-current');
  });
  if (view==='athletes') app.innerHTML = vAthletes();
  else if (view==='profile') app.innerHTML = vProfile();
  else if (view==='entry') app.innerHTML = vEntry();
  else app.innerHTML = vTeam();
}

function lastDate(aid){
  var ds=db.records.filter(function(r){return r.a===aid;}).map(function(r){return r.d;}).sort();
  return ds.length ? ds[ds.length-1] : null;
}
function age(y){ return y ? (new Date().getFullYear()-y) : null; }

function vAthletes(){
  var h = '<h1>Sporcular</h1><p class="sub">' + (db.athletes.length ? db.athletes.length + ' sporcu kayıtlı' : 'Takımını buradan yönet') + '</p>';
  h += '<div class="row"><button class="btn" onclick="showAdd=!showAdd;render()">' + (showAdd?'Formu kapat':'Sporcu ekle') + '</button></div>';
  if (showAdd){
    h += '<div class="form"><label for="an">Ad soyad</label><input id="an" autocomplete="off">' +
      '<label for="ap">Pozisyon</label><select id="ap"><option>Kaleci</option><option>Defans</option><option selected>Orta saha</option><option>Forvet</option></select>' +
      '<label for="ay">Doğum yılı</label><input id="ay" inputmode="numeric" placeholder="2008">' +
      '<div class="row" style="margin-top:16px"><button class="btn" onclick="addAthlete()">Sporcuyu kaydet</button></div></div>';
  }
  if (!db.athletes.length){
    h += '<div class="empty"><p>Henüz sporcu yok. İlk sporcunu ekle.</p>' +
      '</div>';
    return h;
  }
  h += '<div class="list">';
  db.athletes.slice().sort(function(a,b){return a.n.localeCompare(b.n,'tr');}).forEach(function(a){
    var ld=lastDate(a.id), ag=age(a.y);
    h += '<button class="item" onclick="go(\'profile\',\''+a.id+'\')"><div><b>'+esc(a.n)+'</b><br><span>'+esc(a.p)+(ag?', '+ag+' yaş':'')+'</span></div></button>';
  });
  h += '</div>';
  return h;
}

function addAthlete(){
  var n=document.getElementById('an').value.trim();
  if(!n){ toast('Ad soyad gir.'); return; }
  var y=parseInt(document.getElementById('ay').value,10);
  db.athletes.push({id:uid(), n:n, p:document.getElementById('ap').value, y:isFinite(y)?y:null});
  save(); showAdd=false; render(); toast('Sporcu kaydedildi');
}

function sparkline(pts, key){
  if (pts.length<2) return '<span class="dim"></span>';
  var vals=pts.map(function(p){return p.v;}), mn=Math.min.apply(null,vals), mx=Math.max.apply(null,vals), rg=(mx-mn)||1;
  var w=74,h=28,pad=3, xy=vals.map(function(v,i){
    return (pad+i*(w-2*pad)/(vals.length-1)).toFixed(1)+','+(h-pad-(v-mn)/rg*(h-2*pad)).toFixed(1);
  });
  var last=xy[xy.length-1].split(',');
  var tc='',dl=vals[vals.length-1]-vals[vals.length-2],gd=(typeof M!=='undefined'&&M[key])?(M[key][2]==='high'?dl>0:M[key][2]==='low'?dl<0:null):null;
  tc=Math.abs(dl)<1e-9||gd===null?' sp-flat':gd?' sp-good':' sp-bad';
  return '<svg class="spark'+tc+'" viewBox="0 0 '+w+' '+h+'" aria-hidden="true"><polyline points="'+xy.join(' ')+'" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="'+last[0]+'" cy="'+last[1]+'" r="3" fill="var(--accent)"/></svg>';
}

function vProfile(){
  var a=db.athletes.find(function(x){return x.id===selA;});
  if(!a){ view='athletes'; return vAthletes(); }
  var ag=age(a.y);
  var h='<button class="back" onclick="go(\'athletes\')">Sporcu listesine dön</button><h1>'+esc(a.n)+'</h1><p class="sub">'+esc(a.p)+(ag?', '+ag+' yaş':'')+'</p>';
  h+='<div class="row"><button class="btn" onclick="entryA=\''+a.id+'\';go(\'entry\')">Test gir</button></div>';
  var any=false;
  T.forEach(function(g){
    var rows='';
    g.m.forEach(function(k){
      var s=series(a.id,k); if(!s.length) return;
      any=true;
      var last=s[s.length-1], prev=s.length>1?s[s.length-2]:null, dh='';
      if(prev){
        var dl=last.v-prev.v, good=M[k][2]==='high'?dl>0:M[k][2]==='low'?dl<0:null;
        var cls = Math.abs(dl)<1e-9 ? 'flat' : good===null ? 'flat' : good?'good':'bad';
        var pc = prev.v ? dl/prev.v*100 : 0;
        dh='<div class="d '+cls+'">'+(dl>0?'+':'')+dl.toFixed(M[k][3])+' '+M[k][1]+' ('+(pc>0?'+':'')+pc.toFixed(1)+'%) önceki teste göre</div>';
      }
      rows+='<div class="m"><div class="l">'+M[k][0]+'<br><span class="dim">'+trDate(last.d)+'</span></div><div class="v"><span class="num">'+fmt(k,last.v)+'</span><small>'+M[k][1]+'</small></div>'+sparkline(s,k)+dh+tvAll(a.id,k,s)+'</div>';
    });
    if(rows) h+='<div class="grp"><h2>'+g.n+'</h2>'+rows+'</div>';
  });
  if(!any) h+='<div class="empty"><p>Bu sporcu için henüz test kaydı yok.</p></div>';
  var recs=db.records.filter(function(r){return r.a===a.id;}).sort(function(x,y){return x.d<y.d?1:-1;});
  if(recs.length){
    h+='<div class="grp"><h2>Kayıtlar</h2>';
    recs.forEach(function(r){
      var n=Object.keys(r.v).length, arm=pendingDel===r.id;
      h+='<div class="m" style="grid-template-columns:1fr auto"><div class="l">'+trDate(r.d)+'<br><span class="dim">'+n+' değer girildi</span></div><button class="btn small danger" onclick="delRec(\''+r.id+'\')">'+(arm?'Silmeyi onayla':'Sil')+'</button></div>';
    });
    h+='</div>';
  }
  var armA=pendingDel===('a'+a.id);
  h+='<div class="grp"><button class="btn small danger" onclick="delAth(\''+a.id+'\')">'+(armA?'Sporcuyu ve tüm kayıtlarını silmeyi onayla':'Sporcuyu sil')+'</button></div>';
  return h;
}
function delRec(id){
  if(pendingDel!==id){ pendingDel=id; render(); return; }
  db.records=db.records.filter(function(r){return r.id!==id;}); pendingDel=null; save(); render(); toast('Kayıt silindi');
}
function delAth(id){
  if(pendingDel!=='a'+id){ pendingDel='a'+id; render(); return; }
  db.athletes=db.athletes.filter(function(x){return x.id!==id;});
  db.records=db.records.filter(function(r){return r.a!==id;});
  pendingDel=null; save(); go('athletes'); toast('Sporcu silindi');
}

function vEntry(){
  var h='<h1>Test girişi</h1><p class="sub">Yaptığın testlerin değerlerini gir, boş bıraktıkların kaydedilmez.</p>';
  if(!db.athletes.length) return h+'<div class="empty"><p>Önce bir sporcu eklemelisin.</p><button class="btn" onclick="go(\'athletes\')">Sporculara git</button></div>';
  if(!entryA || !db.athletes.some(function(a){return a.id===entryA;})) entryA=db.athletes[0].id;
  h+='<label for="ea">Sporcu</label><select id="ea" onchange="entryA=this.value">';
  db.athletes.slice().sort(function(a,b){return a.n.localeCompare(b.n,'tr');}).forEach(function(a){
    h+='<option value="'+a.id+'"'+(a.id===entryA?' selected':'')+'>'+esc(a.n)+'</option>';
  });
  h+='</select><label for="ed">Test tarihi</label><input id="ed" type="date" value="'+today()+'">';
  h+='<div style="margin-top:18px;border-bottom:1px solid var(--line)">';
  T.forEach(function(g){
    h+='<details><summary>'+g.n+'</summary><div class="two" style="padding-bottom:12px">';
    g.f.forEach(function(f){
      h+='<div><label for="f-'+f[0]+'">'+f[1]+' ('+f[2]+')</label><input id="f-'+f[0]+'" data-k="'+f[0]+'" inputmode="decimal" autocomplete="off"></div>';
    });
    h+='</div></details>';
  });
  h+='</div><div class="row" style="margin-top:18px"><button class="btn" onclick="saveEntry()">Testi kaydet</button></div>';
  h+='<p class="dim" style="margin-top:14px">RSI mod, RSI, simetri ve fark değerleri otomatik hesaplanır.</p>';
  return h;
}
function saveEntry(){
  var v={}, bad=false;
  document.querySelectorAll('[data-k]').forEach(function(i){
    var t=i.value.trim().replace(',','.'); if(!t) return;
    var n=parseFloat(t); if(!isFinite(n)||n<=0){ bad=true; return; }
    v[i.getAttribute('data-k')]=n;
  });
  if(bad){ toast('Değerler sıfırdan büyük bir sayı olmalı.'); return; }
  if(!Object.keys(v).length){ toast('En az bir değer gir.'); return; }
  var d=document.getElementById('ed').value||today();
  if(v.skG&&v.skK&&v.skU){var _sa=ath(entryA);v.yas=_sa&&_sa.bd?exactAge(_sa.bd):(_sa&&_sa.y?age(_sa.y):17);}
  db.records.push({id:uid(), a:entryA, d:d, v:v});
  save(); toast('Test kaydedildi'); go('profile', entryA);
}

function vTeam(){
  var h='<h1>Takım</h1><p class="sub">Sporcuların son test değerleri, en iyiden başlayarak.</p>';
  if(!db.athletes.length) return h+'<div class="empty"><p>Henüz sporcu yok.</p><button class="btn" onclick="go(\'athletes\')">Sporculara git</button></div>';
  h+='<label for="tk">Ölçüm</label><select id="tk" onchange="teamKey=this.value;render()">';
  T.forEach(function(g){
    h+='<optgroup label="'+g.n+'">';
    g.m.forEach(function(k){ h+='<option value="'+k+'"'+(k===teamKey?' selected':'')+'>'+M[k][0]+'</option>'; });
    h+='</optgroup>';
  });
  h+='</select>';
  var rows=act().map(function(a){
    var s=series(a.id,teamKey); return s.length?{a:a, v:s[s.length-1].v, d:s[s.length-1].d}:null;
  }).filter(Boolean);
  if(!rows.length) return h+'<div class="empty"><p>Bu ölçüm için henüz kayıt yok.</p></div>';
  var dir=M[teamKey][2];
  rows.sort(function(x,y){return dir==='low'?x.v-y.v:y.v-x.v;});
  var mean=rows.reduce(function(s,r){return s+r.v;},0)/rows.length;
  var mx=Math.max.apply(null,rows.map(function(r){return r.v;}));
  h+='<p style="margin:16px 0 0"><span class="num" style="font-size:34px;font-weight:800">'+fmt(teamKey,mean)+'</span> <span class="dim">'+M[teamKey][1]+' takım ortalaması, '+rows.length+' sporcu</span></p>';
  h+='<div class="list">';
  rows.forEach(function(r){
    h+='<div class="rank"><div class="top"><span><b>'+esc(r.a.n)+'</b> <span class="dim">'+trDate(r.d)+'</span></span><span><span class="num" style="font-size:24px;font-weight:800">'+fmt(teamKey,r.v)+'</span> <span class="dim">'+M[teamKey][1]+'</span></span></div><div class="bar"><i style="width:'+(r.v/mx*100).toFixed(1)+'%"></i></div></div>';
  });
  h+='</div>';
  return h;
}

// ---------- Örnek veri ----------
function loadDemo(){
  var seed=7; function rnd(){ seed=(seed*9301+49297)%233280; return seed/233280; }
  function rr(c,s){ return c+(rnd()-0.5)*2*s; }
  var P=['Kaleci','Defans','Defans','Orta saha','Orta saha','Forvet'];
  var N=['Emre Yıldız','Kaan Demir','Arda Çelik','Burak Şahin','Mert Aydın','Can Öztürk'];
  N.forEach(function(n,i){
    var id=uid(); db.athletes.push({id:id,n:n,p:P[i],y:2007+(i%2)});
    var base={s10:rr(1.80,.07),s20:rr(3.02,.10),s30:rr(4.20,.14),cmjH:rr(36,5),cmjT:rr(285,22),sjH:rr(33,4),djD:30,djH:rr(32,4),djGct:rr(190,18),agR:rr(2.46,.08),agL:rr(2.48,.08),slR:rr(190,14),slL:rr(184,14),hopH:rr(30,3),hopGct:rr(205,18),vmax:rr(30.5,1.4),ift:rr(19.3,.9)};
    [34,2].forEach(function(ago,si){
      var f=si?1:0, v={};
      Object.keys(base).forEach(function(k){
        var x=base[k], better=M[k]?M[k][2]:'none';
        if(k==='djD') { v[k]=30; return; }
        var step=1+(better==='high'?1:-1)*0.025*(si?1:0)+(rnd()-0.5)*0.01;
        v[k]=Math.round(x*step*100)/100;
      });
      db.records.push({id:uid(),a:id,d:daysAgo(ago),v:v});
    });
  });
  save(); render(); toast('Örnek veri yüklendi');
}

render();
