// ---- Çizgi ve sütun grafik
function lineChart(o){
  var W=340,H=o.h||150,L=40,Rr=10,Tp=10,B=22,all=[],xs=[];
  o.series.forEach(function(s){s.pts.forEach(function(p){all.push(p[1]);xs.push(p[0]);})});
  if(o.band)all.push(o.band[0],o.band[1]); if(o.hline!=null)all.push(o.hline);
  var mn=Math.min.apply(null,all),mx=Math.max.apply(null,all);if(mn===mx){mn-=1;mx+=1;}var pd=(mx-mn)*.1;mn-=pd;mx+=pd;
  var x0=Math.min.apply(null,xs),x1=Math.max.apply(null,xs);if(x1===x0)x1=x0+1;
  function X(x){return L+(x-x0)/(x1-x0)*(W-L-Rr);} function Y(y){return Tp+(1-(y-mn)/(mx-mn))*(H-Tp-B);}
  var s='<svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="'+esc(o.label||'Grafik')+'" style="display:block">';
  for(var g=0;g<=3;g++){var v=mn+(mx-mn)*g/3,y=Y(v);s+='<line x1="'+L+'" x2="'+(W-Rr)+'" y1="'+y.toFixed(1)+'" y2="'+y.toFixed(1)+'" style="stroke:'+o.grid+'"/><text x="'+(L-5)+'" y="'+(y+3).toFixed(1)+'" text-anchor="end" style="font-size:10px;fill:'+o.ink+'">'+v.toFixed(o.dec==null?1:o.dec)+'</text>';}
  if(o.band)s+='<rect x="'+L+'" width="'+(W-L-Rr)+'" y="'+Y(o.band[1]).toFixed(1)+'" height="'+(Y(o.band[0])-Y(o.band[1])).toFixed(1)+'" style="fill:'+o.band[2]+';fill-opacity:.16"/>';
  if(o.hline!=null)s+='<line x1="'+L+'" x2="'+(W-Rr)+'" y1="'+Y(o.hline).toFixed(1)+'" y2="'+Y(o.hline).toFixed(1)+'" style="stroke:'+o.ink+';stroke-dasharray:4 3"/>';
  o.series.forEach(function(se){
    if(se.pts.length>1)s+='<polyline points="'+se.pts.map(function(p){return X(p[0]).toFixed(1)+','+Y(p[1]).toFixed(1)}).join(' ')+'" style="fill:none;stroke:'+se.color+';stroke-width:2;stroke-linejoin:round;stroke-linecap:round"/>';
    (se.dots?se.pts:[se.pts[se.pts.length-1]]).forEach(function(p){s+='<circle cx="'+X(p[0]).toFixed(1)+'" cy="'+Y(p[1]).toFixed(1)+'" r="3.2" style="fill:'+se.color+'"/>';});
  });
  if(o.xl)s+='<text x="'+L+'" y="'+(H-5)+'" style="font-size:10px;fill:'+o.ink+'">'+o.xl[0]+'</text><text x="'+(W-Rr)+'" y="'+(H-5)+'" text-anchor="end" style="font-size:10px;fill:'+o.ink+'">'+o.xl[1]+'</text>';
  return s+'</svg>';
}
function colChart(vals,labels,col,ink,grid){
  var W=340,H=170,mx=Math.max.apply(null,vals)||1,bw=(W-20)/vals.length,s='<svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="Sütun grafik" style="display:block"><line x1="10" x2="'+(W-10)+'" y1="'+(H-26)+'" y2="'+(H-26)+'" style="stroke:'+grid+'"/>';
  vals.forEach(function(v,i){var h=v/mx*(H-60),x=10+i*bw+bw*.15;s+='<rect x="'+x.toFixed(1)+'" y="'+(H-26-h).toFixed(1)+'" width="'+(bw*.7).toFixed(1)+'" height="'+Math.max(h,0.5).toFixed(1)+'" rx="3" style="fill:'+col+'"/><text x="'+(x+bw*.35).toFixed(1)+'" y="'+(H-26-h-5).toFixed(1)+'" text-anchor="middle" style="font-size:10px;fill:'+ink+'">'+n0(v)+'</text><text x="'+(x+bw*.35).toFixed(1)+'" y="'+(H-9)+'" text-anchor="middle" style="font-size:10px;fill:'+ink+'">'+labels[i]+'</text>';});
  return s+'</svg>';
}
var CC={grid:'var(--line)',ink:'var(--muted)'};
function lc(o){o.grid=CC.grid;o.ink=CC.ink;return lineChart(o);}

