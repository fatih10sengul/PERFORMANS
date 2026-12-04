// ---- Sakatlık hesapları
var STG=['Klinik onay ve koruma','Kontrollü koşu','Bireysel saha antrenmanı','Takımla kısmi antrenman','Takımla tam antrenman','Maça dönüş'],injForm=false,profKey=null;
function chAt(aid,key,d0){var r=ewmaSeries(aid,key).filter(function(x){return x.d<=d0});return r.length?r[r.length-1].ch:null;}
function injCalc(a){
  var d0=a.inj.date;
  function base(k){var all=series(a.id,k),sx=all.filter(function(p){return p.d<=d0});if(!sx.length)sx=all.slice(0,1);if(!sx.length)return null;var v=sx.map(function(p){return p.v});return M[k][2]==='low'?Math.min.apply(null,v):Math.max.apply(null,v);}
  function post(k){var sx=series(a.id,k).filter(function(p){return p.d>d0});return sx.length?sx[sx.length-1].v:null;}
  var crit=[],lsi=post('slLsi');
  crit.push({n:'Tek bacak hop simetrisi (LSI)',cur:lsi==null?'-':lsi.toFixed(1)+' %',tg:'%90 ve üzeri',ok:lsi==null?null:lsi>=90});
  [['cmjH','CMJ yüksekliği',.95,1],['vmax','Maks. sprint hızı',.95,1],['s30','30 m sprint',1.03,-1]].forEach(function(c){
    var b=base(c[0]),cu=post(c[0]);if(b==null||cu==null){crit.push({n:c[1],cur:'-',tg:c[3]>0?'önceki en iyinin %'+Math.round(c[2]*100)+' ve üzeri':'önceki en iyinin %'+Math.round(c[2]*100)+' ve altı',ok:null});return;}
    var r=cu/b;crit.push({n:c[1],cur:fmt(c[0],cu)+' '+M[c[0]][1]+' (%'+Math.round(r*100)+')',tg:c[3]>0?'önceki en iyinin %'+Math.round(c[2]*100)+' ve üzeri':'önceki en iyinin %'+Math.round(c[2]*100)+' ve altı',ok:c[3]>0?r>=c[2]:r<=c[2]});
  });
  var es=ewmaSeries(a.id,'td'),ch0=chAt(a.id,'td',d0),lastE=es.length?es[es.length-1]:null;
  if(ch0!=null&&lastE&&lastE.d>d0){var rr=lastE.ch/ch0;crit.push({n:'Kronik yük (Total Distance)',cur:'%'+Math.round(rr*100)+' (yaralanma öncesine göre)',tg:'%85 ve üzeri',ok:rr>=.85});}
  else crit.push({n:'Kronik yük (Total Distance)',cur:'-',tg:'%85 ve üzeri',ok:null});
  if(lastE&&lastE.d>d0&&lastE.r!=null&&es.length>=28)crit.push({n:'Güncel ACWR',cur:lastE.r.toFixed(2),tg:'1,30 ve altı',ok:lastE.r<=1.3});else crit.push({n:'Güncel ACWR',cur:'-',tg:'1,30 ve altı',ok:null});
  return {crit:crit,ch0:ch0};
}
function planTable(a,rep){
  var inj=a.inj,keys=[['td','Total Distance (m)',[.40,.55,.70,.85,1]],['hsr','HSR (m)',[0,.30,.55,.80,1]],['spr','Sprint (m)',[0,.30,.55,.80,1]]],st=inj.start||inj.date;
  var base=keys.map(function(k){var c=chAt(a.id,k[0],inj.date);return c==null?null:c*7;});
  if(base[0]==null)return '<p class="dim">Yaralanma öncesi GPS verisi yok, yük planı hesaplanamadı.</p>';
  var wk=Math.floor((dnum(today())-dnum(st))/7)+1,tb=rep?'<table>':'<div class="tw"><table class="tb" style="min-width:300px">';
  var h=tb+'<thead><tr><th>Hafta</th>'+keys.map(function(k){return '<th>'+k[1]+'</th>'}).join('')+'</tr></thead><tbody>';
  for(var w=1;w<=5;w++){h+='<tr'+(w===wk?' style="font-weight:700"':'')+'><td>'+w+'. hafta'+(w===wk?' (bu hafta)':'')+'</td>'+keys.map(function(k,i){return '<td>'+(base[i]==null?'-':n0(base[i]*k[2][w-1]))+'</td>'}).join('')+'</tr>';}
  h+='</tbody></table>'+(rep?'':'</div>');
  var l7=db.gps.filter(function(g){return g.a===a.id&&g.td!=null&&dnum(g.d)>dnum(today())-7}).reduce(function(x,g){return x+g.td},0);
  if(wk>=1&&wk<=5){var tg=base[0]*keys[0][2][wk-1];h+='<p class="'+(rep?'m':'dim')+'" style="margin:6px 0 0">Bu hafta hedef '+n0(tg)+' m, son 7 günde gerçekleşen '+n0(l7)+' m (%'+Math.round(l7/tg*100)+').</p>';}
  else if(wk>5)h+='<p class="'+(rep?'m':'dim')+'" style="margin:6px 0 0">5 haftalık yük programı tamamlandı.</p>';
  return h+'<p class="'+(rep?'m':'dim')+'" style="margin:6px 0 0">Yük planı örnek bir ilerlemedir: haftalık hedefler yaralanma öncesi kronik yükün yüzdesidir. HSR ve sprint daha geç ve daha yavaş geri eklenir.</p>';
}
function injHtml(a,rep){
  var inj=a.inj,c=injCalc(a),days=Math.max(0,Math.round(dnum(today())-dnum(inj.date))),okc=rep?'g':'c-ok',wc=rep?'w':'c-warn';
  var h=rep?'<h2>Sakatlık ve dönüş planı</h2>':'<div class="grp"><h2>Sakatlık ve dönüş planı</h2>';
  h+='<p style="margin:8px 0">'+esc(inj.type)+', '+trDate(inj.date)+' ('+days+'. gün)'+(rep?'. Aşama: <b>'+STG[inj.stage]+'</b>':'')+'</p>';
  if(!rep)h+='<label for="stg">Rehabilitasyon aşaması</label><select id="stg" onchange="setStage(\''+a.id+'\',this.value)">'+STG.map(function(x,i){return '<option value="'+i+'"'+(i===inj.stage?' selected':'')+'>'+(i+1)+'. '+x+'</option>'}).join('')+'</select>';
  h+='<h3 class="ct"'+(rep?' style="font-size:14px;margin:14px 0 4px"':'')+'>Dönüş kriterleri</h3>'+(rep?'<table>':'<div class="tw"><table class="tb" style="min-width:300px">')+'<thead><tr><th>Kriter</th><th>Güncel</th><th>Hedef</th><th>Durum</th></tr></thead><tbody>'+c.crit.map(function(x){return '<tr><td>'+x.n+'</td><td>'+x.cur+'</td><td>'+x.tg+'</td><td class="'+(x.ok?okc:x.ok===false?wc:(rep?'m':'dim'))+'">'+(x.ok?'Sağlandı':x.ok===false?'Bekliyor':'Veri yok')+'</td></tr>'}).join('')+'</tbody></table>'+(rep?'':'</div>');
  var n=c.crit.filter(function(x){return x.ok}).length;
  h+='<p class="'+(rep?'m':'dim')+'" style="margin:6px 0 0">'+n+' / '+c.crit.length+' kriter sağlandı. Referans değerler yaralanma tarihinden önceki en iyi test sonuçlarıdır.</p>';
  h+='<h3 class="ct"'+(rep?' style="font-size:14px;margin:14px 0 4px"':'')+'>Haftalık yük programı</h3>'+planTable(a,rep);
  if(!rep)h+='<div class="row" style="margin-top:14px"><button class="btn small" onclick="returnAth(\''+a.id+'\')">Sporcu takıma döndü</button><button class="btn small danger" onclick="delInj(\''+a.id+'\')">'+(pendingDel==='inj'+a.id?'Silmeyi onayla':'Kaydı sil')+'</button></div><p class="note">Dönüş kararı sağlık ekibine aittir. Bu ekran verileri düzenler, tıbbi karar vermez.</p></div>';
  return h;
}
function setStage(id,v){ath(id).inj.stage=parseInt(v,10);save();render();}
function returnAth(id){ath(id).inj.end=today();save();render();toast('Sporcu takıma döndü, takım hesaplarına dahil edildi');}
function delInj(id){if(pendingDel!=='inj'+id){pendingDel='inj'+id;render();return;}delete ath(id).inj;pendingDel=null;save();render();toast('Sakatlık kaydı silindi');}
function addInj(id){var t=document.getElementById('ij-t').value.trim(),d=document.getElementById('ij-d').value,b=document.getElementById('ij-s').value;if(!t||!d){toast('Sakatlık türü ve tarih gerekli.');return;}ath(id).inj={type:t,date:d,start:b||d,stage:0,end:null};injForm=false;save();render();toast('Sakatlık kaydedildi, sporcu takım hesaplarından çıkarıldı');}
function injAdd(a){
  var h='<div class="row" style="margin-top:14px"><button class="btn small ghost" onclick="injForm=!injForm;render()">'+(injForm?'Formu kapat':'Sakatlık kaydı ekle')+'</button></div>';
  if(a.inj&&a.inj.end)h+='<p class="dim" style="margin:8px 0 0">Son sakatlık: '+esc(a.inj.type)+', '+trDate(a.inj.date)+' - '+trDate(a.inj.end)+'</p>';
  if(injForm)h+='<div class="form"><label for="ij-t">Sakatlık türü</label><input id="ij-t" placeholder="Örn. Hamstring zorlanması"><label for="ij-d">Sakatlık tarihi</label><input id="ij-d" type="date" value="'+today()+'"><label for="ij-s">Yük programı başlangıcı</label><input id="ij-s" type="date" value="'+today()+'"><div class="row" style="margin-top:14px"><button class="btn" onclick="addInj(\''+a.id+'\')">Kaydet</button></div></div>';
  return h;
}

