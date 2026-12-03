
// ===== Faz 10: Maksimum sprint hızı testi GPS ile güncellenir (diğer testlere dokunulmaz) =====
var _seriesBase=series;
function lastTest(aid){var s=_seriesBase(aid,'vmax');return s.length?s[s.length-1].v:null;}
series=function(aid,key){
  var s=_seriesBase(aid,key);
  if(key!=='vmax'||!s.length)return s;
  var lastT=s[s.length-1].d,g=vmDays(aid).filter(function(x){return x.d>lastT});
  if(!g.length)return s;
  var by={};g.forEach(function(x){by[wkStartOf(x.d)]=x.d;});
  var pts=Object.keys(by).sort().map(function(w){var d=by[w];return {d:d,v:vmMaxIn(aid,dAdd(d,-27),d),src:'gps'};}).filter(function(p){return p.v!=null});
  return s.concat(pts);
};
var _vpV=vProfile;
vProfile=function(){
  var h=_vpV(),a=ath(selA);if(view!=='profile'||!a)return h;
  var s=series(a.id,'vmax'),l=s.length?s[s.length-1]:null;
  if(l&&l.src==='gps')h=h.replace('<div class="l">Maksimum sprint hızı<br><span class="dim">','<div class="l">Maksimum sprint hızı<br><span class="dim">GPS ile güncel, ');
  return h;
};
render();
