
// ===== Faz 7: haftalık toplam yük (Deload, Maintaining, Overload) =====
var WT={deload:'Deload',maintain:'Maintaining',overload:'Overload'};
var DEFW={deload:{td:[120,150],hsr:[60,100],spr:[60,100],acc:[200,200],dec:[200,200]},maintain:{td:[200,250],hsr:[100,150],spr:[100,150],acc:[300,300],dec:[300,300]},overload:{td:[250,300],hsr:[200,200],spr:[200,200],acc:[350,400],dec:[300,400]}};
var WV=TV.filter(function(t){return t[0]!=='hml'});
function WG(){if(!db.wkTargets)db.wkTargets=JSON.parse(JSON.stringify(DEFW));return db.wkTargets;}
function wkType(m){return (db.wkType&&db.wkType[m])||'maintain';}
function setWkType(m,t){db.wkType=db.wkType||{};db.wkType[m]=t;save();render();}
var wkM=null,wkAth=null,wkEdit=false,wkEditT='maintain';
function dAdd(d,n){var x=new Date(d+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10);}
function wRange(t,k){var r=WG()[t][k];return r[0]===r[1]?[r[0]-5,r[1]+5]:[r[0],r[1]];}
function wShow(t,k){var r=WG()[t][k];return r[0]===r[1]?String(r[0]):r[0]+'-'+r[1];}
function wkSum(aid,M,k){var a=dAdd(M,-6),b=dAdd(M,-1);return db.gps.filter(function(g){return g.a===aid&&g.d>=a&&g.d<=b&&g[k]!=null}).reduce(function(x,g){return x+g[k]},0);}
function wkStat(lo,hi,p,done){return p>hi?'high':p>=lo?'ok':done?'low':'prog';}
var WST={ok:['Hedefte','c-ok'],low:['eksik','c-low'],high:['fazla','c-bad'],prog:['devam','c-na']};
function wcell(st,p){return '<td class="'+WST[st][1]+'"><b>'+Math.round(p)+'</b>'+(st==='ok'?'':'<br><span style="font-size:11px">'+WST[st][0]+'</span>')+'</td>';}
function adjSel(id){return '<select id="'+id+'" onchange="setAdj(this.value)">'+[[0,'Standart'],[5,'Toplam yükü %5 artır'],[10,'Toplam yükü %10 artır'],[-5,'Toplam yükü %5 düşür'],[-10,'Toplam yükü %10 düşür']].map(function(o){return '<option value="'+o[0]+'"'+(tgAdj()===o[0]?' selected':'')+'>'+o[1]+'</option>'}).join('')+([5,10,-5,-10,0].indexOf(tgAdj())<0?'<option value="'+tgAdj()+'" selected>Özel: %'+tgAdj()+'</option>':'')+'</select>';}
function typeSel(m,w){return '<select aria-label="Hafta tipi" style="'+(w?'width:190px;':'')+'" onchange="setWkType(\''+m+'\',this.value)">'+Object.keys(WT).map(function(k){return '<option value="'+k+'"'+(wkType(m)===k?' selected':'')+'>'+WT[k]+'</option>'}).join('')+'</select>';}
function wkMatches(){
  var ds=db.gps.map(function(g){return g.d}),mx=ds.slice().sort().slice(-1)[0],ws=[],up=[],n=null;
  ds.forEach(function(d){if(wd(d)===3&&ws.indexOf(d)<0)ws.push(d);});
  for(var i=1;i<=7;i++){if(wd(dAdd(mx,i))===3){n=dAdd(mx,i);break;}}
  for(var j=0;j<4;j++)up.push(dAdd(n,7*j));
  return {list:ws.sort().slice(-6).concat(up),up:up};
}
function vWeek(){
  if(!db.gps.length)return '<div class="empty"><p>Henüz GPS verisi yok.</p></div>';
  var wm=wkMatches(),M=wkM&&wm.list.indexOf(wkM)>-1?wkM:wm.up[0],t=wkType(M),a0=dAdd(M,-6),b0=dAdd(M,-1),done=today()>=M;
  var h='<label for="wk-m">Hafta (iki maç arası döngü, maçlar dahil değil)</label><select id="wk-m" onchange="wkM=this.value;render()">'+wm.list.map(function(m){return '<option value="'+m+'"'+(m===M?' selected':'')+'>'+trDate(m)+' maçı öncesi ('+trDate(dAdd(m,-6))+' - '+trDate(dAdd(m,-1))+')</option>'}).join('')+'</select>';
  h+='<label>Hafta tipi</label><div class="row" style="gap:6px">'+Object.keys(WT).map(function(k){return '<button class="btn small'+(t===k?'':' ghost')+'" aria-pressed="'+(t===k)+'" onclick="setWkType(\''+M+'\',\''+k+'\')">'+WT[k]+'</button>'}).join('')+'</div>';
  
  h+='<p class="dim" style="margin:6px 0 0">Referans, sporcunun en yüksek maç değeridir. Haftalık hedef, bu referansın yüzdesidir. Tek değerli hedeflerde (örn. %200) ±5 puan tolerans uygulanır.</p>';
  var rows=act().map(function(a){var rf=refT(a.id,b0);return {a:a,rf:rf,s:WV.map(function(w){return wkSum(a.id,M,w[0])})}}).filter(function(r){return r.rf}),cnt={ok:0,low:0,high:0,prog:0};
  function pc(r,i){var k=WV[i][0];return r.rf[k]?r.s[i]/r.rf[k]*100:null;}
  rows.forEach(function(r){WV.forEach(function(w,i){var p=pc(r,i);if(p==null)return;var R=wRange(t,w[0]);cnt[wkStat(R[0],R[1],p,done)]++;});});
  h+='<div class="stats"><div><span class="num c-ok">'+cnt.ok+'</span><small>Hedefte</small></div><div><span class="num '+(done?'c-low':'c-na')+'">'+(cnt.low+cnt.prog)+'</span><small>'+(done?'Eksik':'Devam eden')+'</small></div><div><span class="num c-bad">'+cnt.high+'</span><small>Fazla</small></div></div>';
  h+='<h3 class="ct" style="margin-top:4px">'+WT[t]+' haftası: en yüksek maç değerinin % si ('+(done?'tamamlandı':'devam ediyor')+')</h3><div class="tw"><table class="tb" style="min-width:460px"><thead><tr><th>Sporcu</th>'+WV.map(function(w){return '<th>'+w[2]+'</th>'}).join('')+'</tr></thead><tbody><tr class="avg"><td>Hedef (%)</td>'+WV.map(function(w){return '<td>'+wShow(t,w[0])+'</td>'}).join('')+'</tr>';
  h+='<tr class="avg"><td>Takım ortalaması</td>'+WV.map(function(w,i){var v=rows.map(function(r){return pc(r,i)}).filter(function(x){return x!=null}),m=avgOf(v);if(m==null)return '<td class="dim">-</td>';var R=wRange(t,w[0]);return wcell(wkStat(R[0],R[1],m,done),m);}).join('')+'</tr>';
  h+=rows.sort(function(x,y){return x.a.n.localeCompare(y.a.n,'tr')}).map(function(r){return '<tr><td>'+esc(r.a.n)+'</td>'+WV.map(function(w,i){var p=pc(r,i);if(p==null)return '<td class="dim">-</td>';var R=wRange(t,w[0]);return wcell(wkStat(R[0],R[1],p,done),p);}).join('')+'</tr>'}).join('')+'</tbody></table></div><p class="dim" style="margin:8px 0 0">Mavi: eksik (hafta bittiyse), gri: hafta devam ediyor, yeşil: hedefte, kırmızı: fazla. Sakat sporcular hariç.</p>';
  var hl=act();
  if(hl.length){
    if(!wkAth||!hl.some(function(a){return a.id===wkAth}))wkAth=hl[0].id;var a=ath(wkAth),rf=refT(a.id,b0),f=1+tgAdj()/100;
    h+='<h3 class="ct">Sporcu detayı (metrik değer)</h3><select id="wk-a" aria-label="Sporcu" onchange="wkAth=this.value;render()">'+hl.slice().sort(byname).map(function(x){return '<option value="'+x.id+'"'+(x.id===wkAth?' selected':'')+'>'+esc(x.n)+'</option>'}).join('')+'</select>';
    if(!rf)h+='<p class="dim">Bu sporcu için maç kaydı yok, referans hesaplanamıyor.</p>';
    else{
      var need={};
      h+='<div class="tw"><table class="tb" style="min-width:560px"><thead><tr><th>Değişken</th><th>En iyi maç (ref.)</th><th>Hedef aralığı</th><th>Şu ana kadar</th><th>Kalan (alt)</th><th>Kalan (üst)</th></tr></thead><tbody>'+WV.map(function(w){var k=w[0],ad=rf[k];if(!ad)return '';var R=wRange(t,k),lo=ad*R[0]/100,hi=ad*R[1]/100,dn=wkSum(a.id,M,k),st=wkStat(R[0],R[1],dn/ad*100,done);need[k]=Math.max(0,ad*(R[0]+R[1])/200-dn);
        return '<tr><td>'+w[2]+'</td><td>'+n0(ad)+'</td><td>'+n0(lo)+'-'+n0(hi)+'</td><td class="'+WST[st][1]+'"><b>'+n0(dn)+'</b></td><td>'+n0(Math.max(0,lo-dn))+'</td><td>'+n0(Math.max(0,hi-dn))+'</td></tr>';}).join('')+'</tbody></table></div>';
      var lastD=db.gps.map(function(g){return g.d}).filter(function(d){return d<=b0}).sort().slice(-1)[0]||'',days=[];
      for(var i=-6;i<=-1;i++){var d=dAdd(M,i);if(d>lastD&&TG()[MDT[wd(d)]])days.push(d);}
      if(days.length){
        h+='<h3 class="ct">Kalan günler için öneri</h3><div class="tw"><table class="tb" style="min-width:420px"><thead><tr><th>Gün</th>'+WV.map(function(w){return '<th>'+w[2]+'</th>'}).join('')+'</tr></thead><tbody>'+days.map(function(d){var lab=MDT[wd(d)];return '<tr><td>'+dlabel(d)+'</td>'+WV.map(function(w){var k=w[0],sw=0;days.forEach(function(x){var r=TG()[MDT[wd(x)]][k];sw+=(r[0]+r[1])/2;});var r0=TG()[lab][k],wt=(r0[0]+r0[1])/2;return '<td>'+(need[k]==null||!sw?'-':n0(need[k]*wt/sw))+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table></div><p class="dim" style="margin:6px 0 0">Haftalık hedefin orta noktasına ulaşmak için kalan yük, günlük yüzde hedeflerinin oranında bölüştürüldü.</p>';
      }else h+='<p class="dim" style="margin:10px 0 0">Bu döngüde kalan antrenman günü yok.</p>';
    }
  }
  // günlük plan ile haftalık hedef uyumu
  var sums=WV.map(function(w){var s2=0;TDAYS.forEach(function(L){var r=TG()[L][w[0]];s2+=(r[0]+r[1])/2;});return s2;});
  h+='<h3 class="ct">Günlük plan ve haftalık hedef uyumu</h3><div class="tw"><table class="tb" style="min-width:420px"><thead><tr><th>Değişken</th><th>Günlük hedeflerin toplamı</th><th>'+WT[t]+' aralığı</th><th>Durum</th></tr></thead><tbody>'+WV.map(function(w,i){var R=wRange(t,w[0]),st=sums[i]>R[1]?'üstünde':sums[i]<R[0]?'altında':'uyumlu';return '<tr><td>'+w[2]+'</td><td>%'+Math.round(sums[i])+'</td><td>%'+wShow(t,w[0])+'</td><td class="'+(st==='uyumlu'?'c-ok':'c-warn')+'">'+st+'</td></tr>'}).join('')+'</tbody></table></div><p class="dim" style="margin:6px 0 0">Günlük hedef tablosundaki orta değerlerin toplamı, seçili hafta tipinin aralığıyla karşılaştırılır.</p>';
  h+='<h3 class="ct">Hafta planı (sonraki 4 maç)</h3>'+wm.up.map(function(m){return '<div class="row" style="justify-content:space-between;margin:6px 0"><span>'+trDate(m)+' maçı öncesi</span>'+typeSel(m,true)+'</div>'}).join('');
  h+='<div class="row" style="margin-top:18px"><button class="btn small ghost" onclick="wkEdit=!wkEdit;render()">'+(wkEdit?'Haftalık hedef tablosunu kapat':'Haftalık hedef tablosunu göster ve düzenle')+'</button></div>';
  if(wkEdit)h+='<div class="form"><div class="row" style="gap:6px;margin:10px 0">'+Object.keys(WT).map(function(k){return '<button class="btn small'+(k===wkEditT?'':' ghost')+'" onclick="wkEditT=\''+k+'\';render()">'+WT[k]+'</button>'}).join('')+'</div><div class="tw"><table class="tb" style="min-width:300px"><thead><tr><th>Değişken</th><th>En az %</th><th>En çok %</th></tr></thead><tbody>'+WV.map(function(w){var r=WG()[wkEditT][w[0]];return '<tr><td>'+w[1]+'</td>'+[0,1].map(function(i){return '<td><input type="number" inputmode="numeric" aria-label="'+w[2]+' '+(i?'en çok':'en az')+'" value="'+r[i]+'" style="width:76px;min-height:38px;padding:6px" onchange="wkSet(\''+wkEditT+'\',\''+w[0]+'\','+i+',this.value)"></td>'}).join('')+'</tr>'}).join('')+'</tbody></table></div><p class="dim" style="margin:8px 0 0">Değerler paylaştığın haftalık yük tablosundan alındı. Tek değerli hedefler için iki kutuya aynı sayıyı yaz.</p></div>';
  return h;
}
function wkSet(t,k,i,v){var n=parseFloat(v);if(!isFinite(n)||n<0)return;WG()[t][k][i]=n;save();toast('Haftalık hedef güncellendi');}

var _vl10=vLoad;
vLoad=function(){
  if(loadMode==='week')return '<h1>Yük ve risk</h1><p class="sub">Haftalık toplam yük, en iyi maç değerine göre</p><div class="row" style="margin:0 0 10px"><button class="btn small ghost" onclick="loadMode=\'acwr\';render()">Risk (ACWR)</button><button class="btn small ghost" onclick="loadMode=\'target\';render()">Maç günü hedefi</button><button class="btn small" onclick="loadMode=\'week\';render()">Haftalık yük</button></div>'+vWeek();
  return _vl10().replace('Maç günü hedefi</button></div>','Maç günü hedefi</button><button class="btn small ghost" onclick="loadMode=\'week\';render()">Haftalık yük</button></div>');
};
render();
