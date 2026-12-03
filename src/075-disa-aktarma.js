// ---- Dışa aktarma
function sahaPngData(cb){
  var c=sahaC,G=sahaGeo(),N=sahaN(),app=G.L*G.W/N,t1='Boy '+sahaD(G.L)+' × en '+sahaD(G.W)+' m · '+c.a+'v'+c.b+(c.j?' +'+c.j+' joker':'')+(c.gk?' + kaleci':''),t2=Math.round(app)+' m² / oyuncu · '+sahaCat(app);
  var svg=sahaPitch(G.L,G.W,{ink:'#eceee8'}),m=/viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svg),vw=+m[1],vh=+m[2],S=3,top=62,BW=Math.max(vw,380),ox=(BW-vw)/2,cw=Math.round(BW*S),ch=Math.round((vh+top+22)*S);
  var img=new Image();
  img.onload=function(){var cv=document.createElement('canvas');cv.width=cw;cv.height=ch;var x=cv.getContext('2d');x.fillStyle='#141618';x.fillRect(0,0,cw,ch);
    x.fillStyle='#a4b46a';x.font='800 '+(15*S)+'px "Big Shoulders Display",Arial';x.fillText('FETHİYESPOR U19 · SAHA',12*S,20*S);
    x.fillStyle='#eceee8';x.font='600 '+(9.5*S)+'px "IBM Plex Sans",Arial';x.fillText(t1,12*S,37*S);x.fillStyle='#a4b46a';x.fillText(t2,12*S,51*S);
    x.drawImage(img,ox*S,top*S,vw*S,vh*S);
    x.fillStyle='#8f958a';x.font='500 '+(7.5*S)+'px "IBM Plex Sans",Arial';x.fillText(c.sets+' set × '+sahaD(c.mins)+' dk · '+trDate(today()),12*S,(top+vh+12)*S);
    cb(cv);};
  img.onerror=function(){toast('Görsel oluşturulamadı.');};
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.replace('style="','data-s="'));
}
function sahaPng(){sahaPngData(function(cv){cv.toBlob(function(b){if(!b){toast('Görsel oluşturulamadı.');return;}var u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download='saha-'+today()+'.png';document.body.appendChild(a);a.click();setTimeout(function(){document.body.removeChild(a);URL.revokeObjectURL(u);},1500);},'image/png');});}
function sahaPdf(){
  sahaPngData(function(cv){
    var c=sahaC,G=sahaGeo(),N=sahaN(),A=G.L*G.W,app=A/N,apo=c.a+c.b>0?A/(c.a+c.b):app,min=c.sets*c.mins,E=sahaEst(apo,min);
    var h=RS+'<div class="r"><h1>Saha ve oyun yükü</h1><div class="m">FETHİYESPOR U19 · '+trDate(today())+'</div>'+
      '<h2>Oyun</h2><table><tbody><tr><td>Format</td><td>'+c.a+'v'+c.b+(c.j?' + '+c.j+' joker':'')+(c.gk?' + 2 kaleci':'')+'</td></tr><tr><td>Saha</td><td>Boy '+sahaD(G.L)+' × en '+sahaD(G.W)+' m ('+Math.round(A)+' m²)</td></tr><tr><td>Oyuncu başına alan</td><td>'+Math.round(app)+' m² · '+sahaCat(app)+'</td></tr><tr><td>Süre</td><td>'+c.sets+' × '+sahaD(c.mins)+' dk = '+sahaD(Math.round(min*10)/10)+' dk</td></tr></tbody></table>'+
      '<div style="margin:12px 0;text-align:center"><img src="'+cv.toDataURL('image/png')+'" style="width:100%;max-width:620px"></div>';
    if(E.rows&&E.rows.length)h+='<h2>Tahmini yük (oyuncu başına)</h2><table><thead><tr><th>Ölçüt</th><th>Toplam</th><th>Dakika başı</th><th>Maç yoğunluğu</th></tr></thead><tbody>'+E.rows.map(function(r){return '<tr><td>'+r.n+'</td><td>'+Math.round(r.tot)+' '+r.u+'</td><td>'+sahaD(r.pm.toFixed(1))+'</td><td>'+(r.den!=null?'%'+Math.round(r.den):'-')+'</td></tr>';}).join('')+'</tbody></table><div class="ft">Takımın '+E.n+' küçük oyun kaydından doğrusal tahmin.</div>';
    h+='<div class="ft">'+SAHAX[sahaCat(app)]+'</div></div>';
    makePdf(h,'saha-'+today()+'.pdf');
  });
}
(function(){var st=document.createElement('style');st.textContent=
  ':root.sl-on,:root.sl-on[data-theme]{--bg:#141618!important;--surface:#1d2023!important;--ink:#eceee8!important;--muted:#90968a!important;--line:#33373a!important;--accent:#a4b46a!important;--accent-ink:#151a0e!important;--slin:#26292c;--slsoft:rgba(164,180,106,.13)}'+
  ':root.sl-on[data-theme="light"]{--bg:#eef0ea!important;--surface:#ffffff!important;--ink:#1b1f16!important;--muted:#5c6356!important;--line:#d2d7c9!important;--accent:#5d6d2b!important;--accent-ink:#fff!important;--slin:#f5f6f1;--slsoft:rgba(93,109,43,.1)}'+
  'html.sl-on{background:var(--bg)!important}html.sl-on::after,html.sl-on body::before{display:none!important}'+
  '.sl input,.sl select{background:var(--slin)}.sl label{font-size:11px;letter-spacing:.1em;text-transform:uppercase;font-weight:600}.sl label.chk{font-size:15px;letter-spacing:0;text-transform:none;font-weight:400}'+
  '.sl-head small{display:inline-block;font-size:10px;letter-spacing:.18em;font-weight:700;color:var(--accent-ink);background:var(--accent);border-radius:99px;padding:3px 10px;margin-top:6px}.sl-head h1{margin-top:10px}'+
  '.sl-tabs{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:6px 0 4px}'+
  '.sl-tab,.sl-seg button{border:1.5px solid var(--line);background:var(--surface);color:var(--muted);border-radius:10px;padding:10px;font-size:14px;font-weight:600;text-align:center;min-height:44px}'+
  '.sl-tab small{display:block;font-weight:400;font-size:12px;margin-top:2px}'+
  '.sl-tab[aria-pressed="true"],.sl-seg button[aria-pressed="true"]{color:var(--ink)}.sl-tabs,.sl-seg{position:relative}.sl-gl{position:absolute;z-index:2;pointer-events:none;border:1.5px solid var(--accent);background:var(--slsoft);border-radius:10px;box-shadow:0 0 0 3px var(--slsoft)}.sl-tab,.sl-seg button{transition:color .3s ease,background-color .2s ease}.sl-tab:active,.sl-seg button:active{transform:scale(.97)}[data-cnt]{display:inline-block;font-variant-numeric:tabular-nums}.sl-dot{transform-box:fill-box;transform-origin:center}.sl-m{transition:border-color .3s ease}.sl-m:hover{border-color:var(--accent)}@media(prefers-reduced-motion:reduce){.sl-tab,.sl-seg button,.sl-m{transition:none}}'+
  '.sl-seg{display:flex;gap:6px;flex-wrap:wrap}.sl-seg button{flex:1 1 0;min-width:72px;padding:8px 6px;font-size:13px}'+
  '.sl-card{background:var(--surface);border:1.5px solid var(--line);border-radius:14px;padding:14px 16px;margin:12px 0}'+
  '.sl-cap{font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);font-weight:600;margin:12px 0 6px}'+
  '.sl-big{font-family:"Big Shoulders Display","Arial Narrow",sans-serif;font-size:52px;line-height:1;font-weight:800;color:var(--accent)}.sl-big small{font-family:"IBM Plex Sans",sans-serif;font-size:15px;font-weight:500;color:var(--muted)}'+
  '.sl-hero .dim{margin-top:6px;font-size:13px}.sl-mid{font-family:"Big Shoulders Display","Arial Narrow",sans-serif;font-size:30px;font-weight:800}'+
  '.sl-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}.sl-m{background:var(--slin);border:1px solid var(--line);border-radius:10px;padding:10px 12px}.sl-m span{display:block;font-size:12px;color:var(--muted)}.sl-m b{font-family:"Big Shoulders Display","Arial Narrow",sans-serif;font-size:28px;font-weight:800}.sl-m i{font-style:normal;font-size:11.5px;color:var(--muted)}.sl-m em{display:block;font-style:normal;font-size:12px;color:var(--accent);margin-top:2px}'+
  '.sl-ref{margin-top:14px}'+
  '#sl-dw{position:fixed;inset:0;z-index:70;background:rgba(0,0,0,.6);display:none;align-items:center;justify-content:center;padding:12px}#sl-dw.on{display:flex}'+
  '.sl-dlg{background:var(--surface);color:var(--ink);border:1.5px solid var(--line);border-radius:16px;width:min(440px,100%);max-height:calc(100vh - 24px);overflow:auto;padding:14px 16px 16px}'+
  '.sl-di{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:baseline;margin-top:10px;padding:10px 12px;border:1px solid var(--line);border-radius:10px;background:var(--slin)}.sl-di span{font-size:14px;color:var(--muted)}.sl-acc{color:var(--accent);font-size:18px}';
  document.head.appendChild(st);})();
