// ---- Açılır menü, açılış sayfası, GPS yükleme akışı, sporcu bölümleri
var meSec='home',mnExp={};
(function(){
  var st=document.createElement('style');
  st.textContent='nav{display:none!important}body.side{padding-left:0!important}body.side #toast{left:50%!important;bottom:24px}'+
  'body.hasmenu{padding-top:56px}'+
  '#mnbar{position:fixed;top:0;left:0;right:0;height:52px;z-index:30;display:flex;align-items:center;gap:10px;padding:0 10px;padding-top:env(safe-area-inset-top,0);background:var(--bg);border-bottom:1.5px solid var(--line)}'+
  '#mnbtn{width:44px;height:44px;border-radius:10px;border:1.5px solid var(--line);background:var(--surface);color:var(--ink);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;padding:0;flex:none}'+
  '#mnbtn i{display:block;width:20px;height:2px;background:var(--ink);border-radius:2px}'+
  '#mnttl{font-weight:600;font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}'+
  '@media(max-width:700px){#mnttl{max-width:calc(100vw - 290px)}}'+
  '#topbar{z-index:31;top:max(4px,env(safe-area-inset-top))}'+
  '#mnov{position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:40;display:none}#mnov.on{display:block}'+
  '#mndr{position:fixed;top:0;bottom:0;left:0;width:min(84vw,310px);background:var(--surface);border-right:1.5px solid var(--ink);z-index:41;transform:translateX(-102%);transition:transform .2s;overflow-y:auto;padding:14px 0 24px;visibility:hidden}'+
  '#mndr.on{transform:none;visibility:visible}'+
  '@media(prefers-reduced-motion:reduce){#mndr{transition:none}}'+
  '#mndr .mh{padding:6px 18px 12px;font-weight:700;letter-spacing:.04em}#mndr .mh small{display:block;color:var(--muted);font-weight:500;letter-spacing:0}'+
  '#mndr .mg{display:flex;justify-content:space-between;align-items:center;width:100%;background:none;border:0;border-top:1px solid var(--line);text-align:left;padding:14px 18px;font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);font-weight:600;margin-top:4px}#mndr .mg i{font-style:normal;font-size:14px}#mndr button.mi.sub{padding-left:30px}#mndr button.mi.sub2{padding-left:46px;font-size:15px}#mndr button.mi.subg{display:flex;justify-content:space-between;align-items:center}#mndr button.mi.subg i{font-style:normal;font-size:14px;color:var(--muted)}'+
  '#mndr button.mi{display:block;width:100%;text-align:left;background:none;border:0;border-left:4px solid transparent;color:var(--ink);padding:12px 18px;font-size:16px}'+
  '#mndr button.mi[aria-current="page"]{border-left-color:var(--accent);background:var(--bg);font-weight:600}'+
  '.hgrid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin:16px 0}.hgrid>.hcard:last-child:nth-child(odd){grid-column:1/-1}.hwide{display:block;width:100%;margin:0 0 16px}@media(min-width:700px){.hgrid{grid-template-columns:repeat(3,1fr)}.hgrid>.hcard:last-child:nth-child(odd){grid-column:auto}.hgrid>.hcard:last-child:nth-child(3n+1){grid-column:1/-1}.hgrid>.hcard:last-child:nth-child(3n+2){grid-column:span 2}}'+
  '.hcard{border:1.5px solid var(--line);background:var(--surface);color:var(--ink);padding:14px;text-align:left;border-radius:12px;font:inherit}.hcard b{display:block;font-size:26px;line-height:1.2}.hcard span{font-size:13px;color:var(--muted)}'+
  '.hero{padding:14px 4px 10px;margin:4px 0 6px}.hero small{letter-spacing:.2em;font-weight:700}.hero h1{margin:6px 0 4px}';
  document.head.appendChild(st);
})();
function mnCan(c){if(!c)return true;if(c==='!')return !STAFF&&ROLE==='coach';if(!STAFF)return true;return !!STP[c];}
function mnItems(){
  if(ROLE==='athlete'){
    var a=ath(ME),p=a?perm(a):{},it=[['home','Ana sayfa']];
    if(p.prog)it.push(['prog','Programım']);if(p.survey)it.push(['survey','Günlük anket']);if(p.tests)it.push(['tests','Testlerim']);if(p.gps)it.push(['gps','GPS özetim']);
    it.push(['matches','Maçlarım']);
    return [{t:'',i:it}];
  }
  return [
    {t:'',i:[['home','Ana sayfa']]},
    {t:'Sporcular',i:[['athletes','Sporcu listesi']]},
    {t:'Testler',i:[['testup','Veri yükle','!'],['team','Testler','tests']]},
    {t:'GPS',i:[['gpsup','Veri yükle','!'],['rpt','Rapor','load'],['gpsday','GPS verileri','gps'],['load','ACWR','load'],['tgt','Hedefler','load']]},
    {t:'Antrenman ve takip',i:[['inbox','Gelen (anket ve ağrı)','survey'],['prog','Antrenman programı','prog'],['pool','GYM','prog'],['saha','Saha ölçüsü (SSG/MSG/LSG)','!'],['msg','Mesaj','x']]},
    {t:'Sistem',i:[['staff','Antrenörler','!'],['invites','Davet kodları','!'],['gpsssg','SSG & MSG & LSG','gps'],['plan','Antrenman Planı','plan']]},
    {t:'Maç verileri',i:[['matches','Maçlar','matches'],['mcmp','Karşılaştırma','matches']]}
  ];
}
function mnLeaf(g){var o=[];g.i.forEach(function(x){if(x[3]){x[3].forEach(function(y){if(mnCan(y[2]))o.push(y);});}else if(mnCan(x[2]))o.push(x);});return o;}
function mnDup(l){var n=0;mnItems().forEach(function(g){mnLeaf(g).forEach(function(x){if(x[1]===l)n++;});});return n>1;}
function mnCur(){
  if(ROLE==='athlete')return meSec;
  if(view==='profile'||view==='prev')return 'athletes';
  if(view==='entry')return 'testup';
  if(view==='hiit')return 'prog';
  if(view==='load')return loadMode==='target'||loadMode==='week'?'tgt':'load';
  if(view==='rep'||view==='flow')return 'rpt';
  if(view==='gps')return gpsMode==='ssg'?'gpsssg':'gpsday';
  return view;
}
function mnBuild(){
  if(!ROLE||ROLE==='none')return;
  var bar=document.getElementById('mnbar');
  if(!bar){
    bar=document.createElement('div');bar.id='mnbar';
    bar.innerHTML='<button id="mnbtn" type="button" aria-label="Menüyü aç" aria-expanded="false" aria-controls="mndr" onclick="mnToggle()"><i></i><i></i><i></i></button><span id="mnttl"></span>';
    document.body.appendChild(bar);
    var ov=document.createElement('div');ov.id='mnov';ov.onclick=function(){mnClose(true);};document.body.appendChild(ov);
    var dr=document.createElement('aside');dr.id='mndr';dr.setAttribute('aria-label','Ana menü');document.body.appendChild(dr);
    document.addEventListener('keydown',function(e){if(e.key==='Escape')mnClose(true);});
  }
  try{document.body.classList.add('hasmenu');}catch(e){}
  var cur=mnCur(),ttl='',h='<div class="mh">FETHİYESPOR U19<small>'+(ROLE==='athlete'?'Sporcu paneli':STAFF?'Antrenör (görüntüleme)':'Antrenör paneli')+'</small></div>';
  mnItems().forEach(function(g,gi){
    var its=mnLeaf(g);
    if(!its.length)return;
    var hasCur=its.some(function(x){return x[0]===cur;}),ex=!g.t||(mnExp[g.t]!==undefined?mnExp[g.t]:hasCur),body='';
    function btn(x,cls){var on=x[0]===cur;if(on)ttl=(g.t&&mnDup(x[1]))?g.t+' · '+x[1]:x[1];return '<button type="button" class="mi'+cls+'"'+(on?' aria-current="page"':'')+' onclick="mnGo(\''+x[0]+'\')">'+x[1]+'</button>';}
    g.i.forEach(function(x,si){
      if(x[3]){
        var ch=x[3].filter(function(y){return mnCan(y[2]);});if(!ch.length)return;
        var key=g.t+'/'+x[1],hc=ch.some(function(y){return y[0]===cur;}),ex2=mnExp[key]!==undefined?mnExp[key]:hc;
        body+='<button type="button" class="mi sub subg" data-g="'+gi+'" data-s="'+si+'" aria-expanded="'+(ex2?'true':'false')+'" onclick="mnTogS('+gi+','+si+')"><span>'+x[1]+'</span><i aria-hidden="true">'+(ex2?'▾':'▸')+'</i></button>';
        if(ex2)ch.forEach(function(y){body+=btn(y,' sub2');});
      }else if(mnCan(x[2]))body+=btn(x,g.t?' sub':'');
    });
    if(g.t)h+='<button type="button" class="mg" data-g="'+gi+'" aria-expanded="'+(ex?'true':'false')+'" onclick="mnTog('+gi+')"><span>'+g.t+'</span><i aria-hidden="true">'+(ex?'▾':'▸')+'</i></button>';
    if(ex)h+=body;
  });
  h+='<div style="border-top:1px solid var(--line);margin-top:6px"></div><button type="button" class="mi" onclick="doSignOut()">Çıkış yap</button>';
  document.getElementById('mndr').innerHTML=h;
  document.getElementById('mnttl').textContent=ttl||'FETHİYESPOR U19';
}
function mnTog(gi){
  var g=mnItems()[gi];if(!g||!g.t)return;
  var cur=mnCur(),its=mnLeaf(g),hasCur=its.some(function(x){return x[0]===cur;});
  var ex=mnExp[g.t]!==undefined?mnExp[g.t]:hasCur;mnExp[g.t]=!ex;
  mnBuild();var b=document.querySelector('#mndr [data-g="'+gi+'"]');if(b)b.focus();
}
function mnTogS(gi,si){
  var g=mnItems()[gi],x=g&&g.i[si];if(!x||!x[3])return;
  var cur=mnCur(),key=g.t+'/'+x[1],hc=x[3].some(function(y){return mnCan(y[2])&&y[0]===cur;});
  var ex=mnExp[key]!==undefined?mnExp[key]:hc;mnExp[key]=!ex;
  mnBuild();var b=document.querySelector('#mndr [data-g="'+gi+'"][data-s="'+si+'"]');if(b)b.focus();
}
function mnToggle(){var dr=document.getElementById('mndr');if(dr.classList.contains('on'))mnClose(true);else mnOpen();}
function mnOpen(){
  document.getElementById('mndr').classList.add('on');document.getElementById('mnov').classList.add('on');
  var b=document.getElementById('mnbtn');b.setAttribute('aria-expanded','true');b.setAttribute('aria-label','Menüyü kapat');
  var f=document.querySelector('#mndr button.mi[aria-current="page"]')||document.querySelector('#mndr button.mi');if(f)f.focus();
}
function mnClose(back){
  var dr=document.getElementById('mndr');if(!dr)return;
  var was=dr.classList.contains('on');
  dr.classList.remove('on');document.getElementById('mnov').classList.remove('on');
  var b=document.getElementById('mnbtn');b.setAttribute('aria-expanded','false');b.setAttribute('aria-label','Menüyü aç');
  if(back&&was)b.focus();
}
function mnGo(k){
  mnClose(false);mnExp={};
  if(ROLE==='athlete'){meSec=k;render();window.scrollTo(0,0);return;}
  if(k==='load'||k==='loadtarget'||k==='loadweek'){loadMode=k==='loadtarget'?'target':k==='loadweek'?'week':'acwr';go('load');return;}
  if(k==='tgt'){loadMode=TGTAB==='h'?'week':'target';go('load');return;}
  if(k==='rptw'){RPTAB='w';go('rpt');return;}
  if(k==='gpsday'){gpsMode='day';go('gps');return;}
  if(k==='gpsssg'){gpsMode='ssg';go('gps');return;}
  if(k==='backup'){backupJson();return;}
  go(k);
}

// Antrenör ve hoca açılış sayfası
