// ---- Sporcu kutucukları (ana ekran): forma numarası, soyadı, durum rengi
SETK.push('jersey');
var JERED=false;
var PSTAT={m:['Müdahale','#e5484d',0],i:['İzle','#f5a524',1],s:['Sakat','#6e8bb8',2],h:['Hazır','#30a46c',3]};
function pStat(a){
  if(isInj(a))return 's';
  var td=today(),lim=dnum(td)-2,mx=0;
  SV().forEach(function(x){if(x.a!==a.id||dnum(x.d)<lim)return;(x.pain||[]).forEach(function(p){if(p.v>mx)mx=p.v;});});
  var e=null;try{e=ewma(a.id,'td');}catch(er){}
  var hiL=!!(e&&e.r!=null&&e.n>=28&&e.r>1.45);
  if(mx>=7||hiL)return 'm';
  if(mx>=5)return 'i';
  return 'h';
}
function pSur(a){var p=String(a.n||'').trim().split(/\s+/);return (p.length>1?p[p.length-1]:p[0]||'').toLocaleUpperCase('tr');}
function pIni(a){var p=String(a.n||'').trim().split(/\s+/);return ((p[0]||'').charAt(0)+(p.length>1?p[p.length-1].charAt(0):'')).toLocaleUpperCase('tr');}
function jerSet(id,v){var d=String(v||'').replace(/\D/g,'').slice(0,2);if(!db.jersey||typeof db.jersey!=='object')db.jersey={};if(d)db.jersey[id]=d;else delete db.jersey[id];save();}
function pAssign(act){
  if(STAFF)return;
  if(!db.jersey||typeof db.jersey!=='object')db.jersey={};
  var J=db.jersey,used={},ch=false;
  Object.keys(J).forEach(function(k){used[J[k]]=1;});
  var miss=act.filter(function(a){return !J[a.id];}).sort(function(x,y){return pSur(x).localeCompare(pSur(y),'tr');});
  var gk=[30,40,50],g=0,n=1;
  miss.forEach(function(a){
    var v;
    if(a.p==='Kaleci'){while(g<gk.length&&used[String(gk[g])])g++;v=g<gk.length?String(gk[g]):null;if(v===null){n=Math.max(n,60);}}
    if(!v){while(used[String(n)])n++;v=String(n);}
    J[a.id]=v;used[v]=1;ch=true;
  });
  if(ch)save();
}
function pTiles(){
  var act=db.athletes.filter(function(a){return !a.arch;});if(!act.length)return '';
  pAssign(act);
  var J=db.jersey||{},L=act.map(function(a){return {a:a,s:pStat(a)};});
  var cnt={m:0,i:0,s:0,h:0};L.forEach(function(x){cnt[x.s]++;});
  L.sort(function(x,y){var nx=parseInt(J[x.a.id],10),ny=parseInt(J[y.a.id],10);return (isNaN(nx)?999:nx)-(isNaN(ny)?999:ny)||pSur(x.a).localeCompare(pSur(y.a),'tr');});
  var h='<div class="grp" style="margin-top:18px"><div class="row" style="justify-content:space-between;align-items:center"><h2 style="margin:0">Sporcular</h2>'+(STAFF?'':'<button class="btn small ghost" onclick="JERED=!JERED;render()">'+(JERED?'Bitti':'GPS numaraları')+'</button>')+'</div>';
  h+='<div class="row" style="gap:6px;flex-wrap:wrap;margin:10px 0">'+['m','i','h','s'].map(function(k){return '<span class="pst" style="--st:'+PSTAT[k][1]+'"><i></i><b data-cu="'+cnt[k]+'">0</b> '+PSTAT[k][0]+'</span>';}).join('')+'</div>';
  if(JERED&&!STAFF){
    h+='<div class="list">'+L.slice().sort(function(x,y){return pSur(x.a).localeCompare(pSur(y.a),'tr');}).map(function(x){return '<div class="rank"><div class="top"><span>'+esc(x.a.n)+'</span><input inputmode="numeric" aria-label="GPS numarası" style="width:72px;text-align:center" maxlength="2" value="'+esc(J[x.a.id]||'')+'" onchange="jerSet(\''+x.a.id+'\',this.value)"></div></div>';}).join('')+'</div>';
  }else{
    h+='<div class="ptiles">'+L.map(function(x){var no=J[x.a.id];return '<button type="button" class="ptile" style="--st:'+PSTAT[x.s][1]+'" aria-label="'+esc(x.a.n)+', '+PSTAT[x.s][0]+'" onclick="pCard(\''+x.a.id+'\')"><b class="pt-no">'+esc(no||pIni(x.a))+'</b><span class="pt-nm">'+esc(pSur(x.a))+'</span></button>';}).join('')+'</div>';
    h+='<p class="dim" style="margin:10px 0 0;font-size:12px">Müdahale: son 3 günde 7 ve üstü ağrı ya da ACWR 1,45 üstü (biri yeterli). İzle: son 3 günde 5-6 ağrı. Sakat: aktif sakatlık. Diğerleri hazır.</p>';
  }
  return h+'</div>';
}
(function(){var st=document.createElement('style');st.textContent='.ptiles{display:grid;grid-template-columns:repeat(6,1fr);gap:5px}@media(min-width:700px){.ptiles{grid-template-columns:repeat(10,1fr)}}.ptile{position:relative;overflow:hidden;border:1px solid var(--line);background:linear-gradient(180deg,var(--surface),var(--bg));color:var(--ink);border-radius:9px;padding:7px 2px 6px;text-align:center;font:inherit;min-height:58px;cursor:pointer}.ptile::before{content:"";position:absolute;left:0;right:0;top:0;height:3px;background:var(--st)}.hsm{grid-template-columns:repeat(3,1fr)!important}.hsm .pt-no{font-size:20px}.hsm .pt-nm{font-size:9px}.pt-no{display:block;font-size:22px;font-weight:800;line-height:1.1;letter-spacing:-.02em}.pt-nm{display:block;font-size:8px;letter-spacing:.03em;color:var(--muted);margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:0 2px}.pst{display:inline-flex;align-items:center;gap:6px;border:1.5px solid var(--line);background:var(--surface);border-radius:999px;padding:5px 11px;font-size:13px}.pst i{width:10px;height:10px;border-radius:50%;background:var(--st);display:inline-block}';st.textContent+=['jerSet('].map(function(h){return 'body.ro [onclick*="'+h+'"],body.ro [onchange*="'+h+'"]';}).join(',')+'{display:none!important}';document.head.appendChild(st);})();

