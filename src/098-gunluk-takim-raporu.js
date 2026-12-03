// ---- Günlük takım raporu
var TRDAY=['Pazar','Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi'];
function pFind(a){
  var td=today(),lim=dnum(td)-2,e=null,rv=null,pains=[],mx=0,f=[];
  try{e=ewma(a.id,'td');}catch(er){}
  if(e&&e.r!=null&&e.n>=28)rv=e.r;
  SV().forEach(function(x){if(x.a!==a.id||dnum(x.d)<lim)return;(x.pain||[]).forEach(function(p){pains.push(p);if(p.v>mx)mx=p.v;});});
  if(isInj(a))f.push('Aktif sakatlık'+(a.inj&&a.inj.type?': '+a.inj.type:''));
  if(pains.length){var ks=[];pains.forEach(function(p){if(p.k){var lb=regLabel(p.k);if(ks.indexOf(lb)<0)ks.push(lb);}});f.push('Ağrı bildirimi '+mx+'/10'+(ks.length?' ('+ks.slice(0,2).join(', ')+')':''));}
  if(rv!=null&&rv>1.45)f.push('Yük oranı yüksek (ACWR '+rv.toFixed(2).replace('.',',')+') → bu hafta yükü gözden geçir');
  else if(rv!=null&&rv<0.8)f.push('Eksik yük (ACWR '+rv.toFixed(2).replace('.',',')+') → yük hedefini artır');
  var seen=false;SV().forEach(function(x){if(x.a===a.id&&x.d===td)seen=true;});
  if(!seen)f.push('Bugün anket doldurmadı');
  return {f:f,e:e,rv:rv};
}
function vRep(){
  var act=db.athletes.filter(function(a){return !a.arch;}),td=today(),J=db.jersey||{},L=act.map(function(a){return {a:a,s:pStat(a),r:pFind(a)};});
  var cnt={m:0,i:0,s:0,h:0},full=0;L.forEach(function(x){cnt[x.s]++;if(x.r.e&&x.r.e.n>=28)full++;});
  var dt=new Date(td+'T00:00:00Z');
  var h='<h1>Günlük takım raporu</h1><p class="sub">'+TRDAY[dt.getUTCDay()]+' '+trDate(td)+'</p>';
  h+=rGps()+'<h2 style="margin:22px 0 8px">Durum ve anket</h2>';
  h+='<div class="ptiles hsm rep4">'+[['m','Müdahale',cnt.m],['i','İzle',cnt.i],['h','Hazır',cnt.h],['s','Sakat',cnt.s]].map(function(c){return '<div class="ptile" style="--st:'+PSTAT[c[0]][1]+';cursor:default"><span class="pt-no">'+c[2]+'</span><span class="pt-nm">'+c[1].toUpperCase()+'</span></div>';}).join('')+'</div>';
  h+='<p class="dim" style="margin:6px 0 0">Veri güveni: '+full+'/'+act.length+' oyuncuda 28+ günlük GPS verisi var.</p>';
  var pri=L.filter(function(x){return x.s!=='h';}).sort(function(x,y){return PSTAT[x.s][2]-PSTAT[y.s][2]||pSur(x.a).localeCompare(pSur(y.a),'tr');});
  h+='<div class="grp" style="margin-top:16px"><h2 style="margin:0 0 8px">Öncelikli oyuncular</h2>';
  if(!pri.length)h+='<p class="dim">Bugün öncelikli oyuncu yok.</p>';
  h+=pri.map(function(x){return '<button type="button" class="rrow" style="--st:'+PSTAT[x.s][1]+'" onclick="pCard(\''+x.a.id+'\')"><span class="rr-no">'+esc(J[x.a.id]||pIni(x.a))+'</span><span class="rr-b"><b>'+esc(x.a.n)+'</b><i class="rr-s">'+PSTAT[x.s][0]+'</i>'+(x.r.f.length?'<span class="rr-f">'+x.r.f.map(esc).join('<br>')+'</span>':'')+'</span></button>';}).join('');
  var hz=L.filter(function(x){return x.s==='h';}).sort(function(x,y){return pSur(x.a).localeCompare(pSur(y.a),'tr');});
  h+='</div><div class="grp" style="margin-top:16px"><h2 style="margin:0 0 8px">Hazır · '+hz.length+'</h2><p class="dim" style="margin:0 0 8px">'+hz.map(function(x){return esc(x.a.n);}).join(' · ')+'</p>';
  var miss=hz.filter(function(x){return x.r.f.some(function(t){return t.indexOf('anket')>-1;});});
  if(miss.length)h+='<p class="dim" style="margin:0">Bugün anket doldurmayan: '+miss.map(function(x){return esc(pSur(x.a));}).join(', ')+'</p>';
  return h+'</div>';
}
(function(){var st=document.createElement('style');st.textContent='.rep4{grid-template-columns:repeat(4,1fr)!important;margin-top:12px}.rrow{display:flex;gap:12px;align-items:flex-start;width:100%;text-align:left;font:inherit;color:var(--ink);background:linear-gradient(180deg,var(--surface),var(--bg));border:1px solid var(--line);border-left:4px solid var(--st);border-radius:10px;padding:10px 12px;margin-bottom:8px}.rr-no{font-size:22px;font-weight:800;min-width:34px;text-align:center}.rr-b{flex:1;font-size:14px}.rr-s{font-style:normal;float:right;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--st);font-weight:700}.rr-f{display:block;margin-top:4px;font-size:12.5px;color:var(--muted);line-height:1.45}';document.head.appendChild(st);})();

