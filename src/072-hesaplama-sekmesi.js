// ---- Hesaplama sekmesi
function sahaRead(){
  var c=sahaC,v;
  [['sa-a','a',0],['sa-b','b',0],['sa-j','j',0],['sa-s','sets',1],['sa-m','mins',0]].forEach(function(x){v=sahaNum(x[0]);if(v!=null&&v>=x[2])c[x[1]]=x[1]==='mins'?v:Math.round(v);});
  v=sahaNum('sa-w');if(v!=null&&v>0)c.w=v;v=sahaNum('sa-l');if(v!=null&&v>0)c.l=v;
  v=sahaNum('sa-ap');if(v!=null&&v>0)c.app=v;v=sahaNum('sa-r');if(v!=null&&v>=1)c.r=v;
  var g=document.getElementById('sa-gk');if(g)c.gk=g.checked;
  sahaSave();clearTimeout(SART);SART=setTimeout(function(){var o=document.getElementById('sa-out');if(o){o.innerHTML=sahaOut();sahaFxOut();}},180);
}
function sahaOut(){
  var c=sahaC,N=sahaN(),G=sahaGeo(),A=G.L*G.W;
  if(!(N>0)||!(A>0))return '<p class="dim">Oyuncu sayısını ve saha ölçüsünü gir.</p>';
  var app=A/N,apo=c.a+c.b>0?A/(c.a+c.b):app,min=c.sets*c.mins,ca=sahaCat(app),cp=sahaCatP(Math.max(c.a,c.b)),fm=c.a+'v'+c.b,h='';
  h+='<div class="sl-card sl-hero" data-ck="calc" data-cat="'+ca+'/'+cp+'"><div class="sl-big"><span data-cnt="'+app+'" data-k="app">'+Math.round(app)+'</span><small> m² / oyuncu</small></div><div class="dim">Boy '+sahaD(G.L)+' × en '+sahaD(G.W)+' m · '+fm+(c.j?' +'+c.j+' joker':'')+(c.gk?' + kaleci':'')+' · '+c.sets+' × '+sahaD(c.mins)+' = '+sahaD(Math.round(min*10)/10)+' dk</div>'+
    '<p style="margin:10px 0 0"><span class="chip">'+ca+'</span> alana göre · <span class="chip">'+cp+'</span> oyuncu sayısına göre · toplam '+Math.round(A).toLocaleString('tr')+' m², '+N+' oyuncu</p>'+
    (ca!==cp?'<p class="dim sl-note" style="margin:6px 0 0;color:var(--warn)">Oyuncu sayısı '+cp+', alan ise '+ca+' düzeyinde. Yük, oyuncu sayısından çok oyuncu başına alana göre değişir; bu oyun yük açısından '+ca+' gibi davranır.</p>':'')+
    '<p class="sl-note" style="margin:8px 0 0;font-size:14px">'+SAHAX[ca]+'</p></div>';
  h+=sahaLoad(apo,min);
  h+='<div class="sl-card"><div id="sl-pt" data-l="'+G.L+'" data-w="'+G.W+'">'+sahaPitch(G.L,G.W)+'</div><div class="row" style="justify-content:center;margin-top:8px"><button class="btn small" onclick="sahaPng()">PNG indir</button><button class="btn small ghost" onclick="sahaPdf()">PDF rapor</button></div></div>';
  if(c.mode==='man')h+='<h3 class="ct" style="margin-top:16px">Farklı oranlarla aynı alan</h3><div class="tw"><table class="tb"><thead><tr><th>Boy/en oranı</th><th>Boy (m)</th><th>En (m)</th></tr></thead><tbody>'+
    [1,1.2,1.4,1.5,1.6,1.8,2].map(function(r){var x=sahaDim(c.app*N,r);return '<tr'+(r===c.r?' style="font-weight:700"':'')+'><td>'+sahaD(r)+(r===1?' (kare)':'')+'</td><td>'+sahaD(sahaR5(x.L))+'</td><td>'+sahaD(sahaR5(x.W))+'</td></tr>';}).join('')+'</tbody></table></div>';
  if(G.L>105||G.W>68)h+='<p class="dim" style="color:var(--warn)">Bu ölçü standart sahayı (105 × 68 m) aşıyor.</p>';
  return h;
}
function sahaLoad(apo,min){
  var E=sahaEst(apo,min),h='<div class="sl-card"><div class="sl-cap" style="margin-top:0">Tahmini yük · oyuncu başına, '+sahaD(Math.round(min*10)/10)+' dk</div>';
  if(!E.rows||!E.rows.length)return h+'<p class="dim" style="margin:4px 0 0">Tahmin için GPS bölümünde en az 3 küçük oyun kaydı gerekiyor (şu an '+E.n+'). Kayıtlar arttıkça tahmin kendi takımının verisinden hesaplanır.</p><div class="row" style="margin-top:8px"><button class="btn small ghost" onclick="mnGo(\'gpsssg\')">Küçük oyun kaydı ekle</button></div></div>';
  h+='<div class="sl-grid">'+E.rows.map(function(r){
    var v=r.u==='adet'?Math.round(r.tot):r.tot<100?Math.round(r.tot):Math.round(r.tot/5)*5;
    return '<div class="sl-m"><span>'+r.n+'</span><b data-cnt="'+v+'" data-k="m'+r.k+'">'+v.toLocaleString('tr')+'</b><i> '+r.u+'</i>'+(r.den!=null?'<em>Maç yoğunluğu %<span data-cnt="'+Math.round(r.den)+'" data-k="d'+r.k+'">'+Math.round(r.den)+'</span></em>':'')+'</div>';}).join('')+'</div>';
  var r0=E.rows[0],out=apo<r0.lo*0.9||apo>r0.hi*1.1;
  h+='<p class="dim" style="margin:8px 0 0;font-size:13px">Takımının '+E.n+' küçük oyun kaydından ('+(E.same?(sahaC.gk?'kaleli':'kalesiz')+' oyunlar':'kaleli ve kalesiz birlikte')+') saha oyuncusu başına alan ile dakika başı değerler arasındaki doğrusal ilişkiyle tahmin edildi. Kayıtlardaki alan aralığı '+Math.round(r0.lo)+'–'+Math.round(r0.hi)+' m², bu oyunda saha oyuncusu başına '+Math.round(apo)+' m² (kaleci ve joker hariç, kayıtlarla aynı yöntem).'+(out?' <b style="color:var(--warn)">Bu değer kayıt aralığının dışında, tahmin daha az güvenilir.</b>':'')+' Maç yoğunluğu yüzdesi, sporcuların maç referansına (dakika başı) göre ortalamadır.</p></div>';
  return h;
}
function sahaCalcTab(){
  var c=sahaC,h='<div class="sl-card"><b>Oyun kurulumu</b><p class="dim" style="margin:4px 0 0;font-size:13px">Takımlar, saha ölçüsü, set ve süre.</p>'+
    '<div class="two"><div><label for="sa-a">A takımı</label><input id="sa-a" type="number" min="1" inputmode="numeric" value="'+c.a+'" oninput="sahaRead()"></div><div><label for="sa-b">B takımı</label><input id="sa-b" type="number" min="1" inputmode="numeric" value="'+c.b+'" oninput="sahaRead()"></div></div>'+
    '<div class="two"><div><label for="sa-j">Joker</label><input id="sa-j" type="number" min="0" inputmode="numeric" value="'+c.j+'" oninput="sahaRead()"></div><div style="display:flex;align-items:flex-end"><label class="chk" style="margin:0 0 10px"><input id="sa-gk" type="checkbox"'+(c.gk?' checked':'')+' onchange="sahaRead();render()"> Kaleciler var</label></div></div>'+
    '<label>Saha</label><div class="sl-seg" role="group" aria-label="Saha seçimi">'+[['auto','Ölçü gir'],['half','Yarım saha'],['full','Tam saha'],['man','m² ile']].map(function(x){var on=c.mode===x[0];return '<button type="button" aria-pressed="'+on+'" onclick="sahaSet(\'mode\',\''+x[0]+'\')">'+x[1]+'</button>';}).join('')+'</div>';
  h+='<div id="sl-mb">';
  if(c.mode==='auto')h+='<div class="two"><div><label for="sa-w">En (m)</label><input id="sa-w" inputmode="decimal" value="'+sahaD(c.w)+'" oninput="sahaRead()"></div><div><label for="sa-l">Boy (m)</label><input id="sa-l" inputmode="decimal" value="'+sahaD(c.l)+'" oninput="sahaRead()"></div></div>'+
    '<div class="row" style="margin-top:10px"><button type="button" class="btn small ghost sl-draw" onclick="sahaDrawOpen()">Sahada çiz</button></div>';
  else if(c.mode==='man'){var F=SAHAF[c.f];
    h+='<label>Format</label><div class="sl-seg" role="group" aria-label="Format">'+['SSG','MSG','LSG'].map(function(k){var on=k===c.f;return '<button type="button" aria-pressed="'+on+'" onclick="sahaC.f=\''+k+'\';sahaC.app=SAHAF.'+k+'.lv[1][0];sahaSave();render()">'+k+'</button>';}).join('')+'</div>'+
      '<p class="dim" style="margin:6px 0 0;font-size:13px">'+c.f+' · '+F.n+' · oyuncu '+F.ex+' · alan '+F.ar+' / oyuncu</p>'+
      '<div class="sl-seg" style="margin-top:8px" role="group" aria-label="Hazır m² değerleri">'+F.lv.map(function(x){var on=x[0]===c.app;return '<button type="button" aria-pressed="'+on+'" title="'+esc(x[1])+'" onclick="sahaSet(\'app\','+x[0]+')">'+x[0]+' m²</button>';}).join('')+'</div>'+
      '<div class="two"><div><label for="sa-ap">Oyuncu başına alan (m²)</label><input id="sa-ap" inputmode="decimal" value="'+sahaD(c.app)+'" oninput="sahaRead()"></div><div><label for="sa-r">Boy / en oranı</label><input id="sa-r" inputmode="decimal" value="'+sahaD(c.r)+'" oninput="sahaRead()"></div></div>';}
  else h+='<p class="dim" style="margin:8px 0 0;font-size:13px">'+(c.mode==='half'?'Yarım saha: boy 52,5 × en 68 m':'Tam saha: boy 105 × en 68 m')+'</p>';
  h+='</div>';
  h+='<div class="two"><div><label for="sa-s">Set sayısı</label><input id="sa-s" type="number" min="1" inputmode="numeric" value="'+c.sets+'" oninput="sahaRead()"></div><div><label for="sa-m">Set süresi (dk)</label><input id="sa-m" inputmode="decimal" value="'+sahaD(c.mins)+'" oninput="sahaRead()"></div></div></div>';
  return h+'<div id="sa-out">'+sahaOut()+'</div>';
}
