// ---- PDF raporuna sakatlık ve ACWR trendi
var _athRep=athRep;
athRep=function(a){
  var h=_athRep(a),es=ewmaSeries(a.id,'td'),rr=es.slice(28).slice(-60).filter(function(r){return r.r!=null});
  if(rr.length>1)h=h.replace('(koyu çubuklar son 7 gün)</div></div>','(koyu çubuklar son 7 gün)</div></div><h2>ACWR trendi</h2>'+lineChart({series:[{color:'#0E7A55',pts:rr.map(function(r){return [r.t,r.r]})}],band:[0.8,1.3,'#17794F'],dec:2,grid:'#C9D3D8',ink:'#12212B',xl:[trDate(rr[0].d),trDate(rr[rr.length-1].d)],label:'ACWR trendi'}));
  if(isInj(a))h=h.replace('<div class="ft">',injHtml(a,true)+'<div class="ft">');
  return h;
};

