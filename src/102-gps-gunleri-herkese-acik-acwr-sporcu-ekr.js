// ---- GPS günleri herkese açık, ACWR sporcu ekranından kalktı (ACWR yalnızca antrenör ve hoca ekranlarında)
SETK.push('permGps');
PDEF.gps=true;PDEF.load=false;
function migGps(){
  if(db.permGps)return false;
  var P=PM();
  db.athletes.forEach(function(a){P[a.id]=Object.assign({},PDEF,P[a.id]||{},{gps:true,load:false});});
  db.permGps=1;return true;
}
var _permX=perm;
perm=function(a){var p=_permX(a);p.load=false;return p;};
CAT=CAT.filter(function(c){return c[0]!=='load';});

// ---- Günlük hazır-olma skoru ve CMJ (nöromüsküler) yorgunluk takibi
function rdyScore(s){
  var parts=[],sum=0,wsum=0;
  function add(lbl,val,w,txt){val=Math.max(0,Math.min(100,val));parts.push([lbl,Math.round(val),txt]);sum+=val*w;wsum+=w;}
  if(s.sleep!=null&&isFinite(s.sleep))add('Uyku',(s.sleep-4)/4*100,0.25,String(s.sleep).replace('.',',')+' sa');
  if(s.fat!=null)add('Yorgunluk',(10-s.fat)/9*100,0.30,s.fat+'/10');
  if(s.sore!=null)add('Kas ağrısı',(10-s.sore)/9*100,0.25,s.sore+'/10');
  var mp=0,hasP=(s.pain||[]).length;(s.pain||[]).forEach(function(p){if(p.v>mp)mp=p.v;});
  add('Ağrı',hasP?(10-mp)/9*100:100,0.20,hasP?mp+'/10':'yok');
  if(!wsum)return null;
  return {score:Math.round(sum/wsum),parts:parts};
}
function readiness(aid){
  var lim=dnum(today())-2,best=null;
  SV().forEach(function(x){if(x.a!==aid||dnum(x.d)<lim)return;if(!best||x.d>best.d||(x.d===best.d&&(x.ct||'')>(best.ct||'')))best=x;});
  if(!best)return null;
  var r=rdyScore(best);if(r)r.d=best.d;return r;
}
function rdyBand(sc){
  if(sc==null)return ['Anket yok','c-na'];
  if(sc>=80)return ['İyi','c-ok'];
  if(sc>=65)return ['Orta','c-warn'];
  return ['Düşük','c-bad'];
}
function rdyBlock(a){
  var r=readiness(a.id),h='<div class="grp"><h2>Günlük hazır-olma</h2>';
  if(!r)return h+'<p class="dim">Son 3 günde anket yok.</p></div>';
  var bd=rdyBand(r.score);
  h+='<div class="m" style="grid-template-columns:1fr auto"><div class="l">Hazır-olma skoru<br><span class="chip '+bd[1]+'">'+bd[0]+'</span> <span class="dim">'+trDate(r.d)+'</span></div><div class="v"><span class="num">'+r.score+'</span><small>/100</small></div></div>';
  h+='<div class="tw"><table class="tb" style="min-width:280px"><tbody>'+r.parts.map(function(p){return '<tr><td>'+p[0]+'</td><td class="dim">'+p[2]+'</td><td style="text-align:right">'+p[1]+'</td></tr>';}).join('')+'</tbody></table></div>';
  return h+'<p class="dim" style="margin:6px 0 0">Uyku, yorgunluk, kas ağrısı ve ağrı bildiriminden ağırlıklı ortalama (100 = en hazır).</p></div>';
}
function cmjFx(aid){
  var s=series(aid,'cmjH');
  if(s.length<3)return null;
  var vals=s.map(function(p){return p.v;}).sort(function(x,y){return y-x;}),top=vals.slice(0,3);
  var base=top.reduce(function(x,y){return x+y;},0)/top.length,last=s[s.length-1];
  return {s:s,last:last,base:base,pct:last.v/base*100};
}
function cmjBand(pct){
  if(pct>=97)return ['Taze','c-ok'];
  if(pct>=90)return ['Hafif düşüş','c-warn'];
  return ['Belirgin düşüş','c-bad'];
}
function cmjBlock(a){
  var c=cmjFx(a.id);if(!c)return '';
  var bd=cmjBand(c.pct),h='<div class="grp"><h2>Nöromüsküler hazır-olma (CMJ)</h2>';
  h+='<div class="m" style="grid-template-columns:1fr auto"><div class="l">Son CMJ, taban değere göre<br><span class="chip '+bd[1]+'">'+bd[0]+'</span> <span class="dim">'+trDate(c.last.d)+'</span></div><div class="v"><span class="num">%'+Math.round(c.pct)+'</span></div></div>';
  h+='<div style="padding:10px 0">'+lc({series:[{color:'var(--accent)',pts:c.s.map(function(p){return [dnum(p.d),p.v];}),dots:true}],hline:c.base,dec:1,xl:[trDate(c.s[0].d),trDate(c.last.d)],label:'CMJ yükseklik eğilimi'})+'</div>';
  h+='<p class="dim" style="margin:0">Kesik çizgi: en iyi 3 ölçümün ortalaması (taban). Tabanın %90 altı nöromüsküler yorgunluk işaretidir. Son ölçüm: '+fmt('cmjH',c.last.v)+' '+M.cmjH[1]+'.</p></div>';
  return h;
}
var _vpRdy=vProfile;
vProfile=function(){
  var h=_vpRdy();if(view!=='profile')return h;
  var a=db.athletes.find(function(x){return x.id===selA;});if(!a)return h;
  var ins=rdyBlock(a)+cmjBlock(a);
  return h.indexOf('<div class="grp">')>-1?h.replace('<div class="grp">',ins+'<div class="grp">'):h+ins;
};

