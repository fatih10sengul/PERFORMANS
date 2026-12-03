// ---- Yüzdelik ve radar
var RAX=['s10','s30','cmjH','cmjRsi','djRsi','agR','slLsi','vmax','ift'],RLB={s10:'10 m',s30:'30 m',cmjH:'CMJ',cmjRsi:'RSI mod',djRsi:'DJ RSI',agR:'5-0-5',slLsi:'LSI',vmax:'Vmaks',ift:'IFT'};
function lastV(aid,k){var s=series(aid,k);return s.length?s[s.length-1].v:null;}
function pct(aid,k){var vs=act().map(function(a){return lastV(a.id,k)}).filter(function(v){return v!=null}),me=lastV(aid,k);if(me==null||vs.length<2)return null;var w=vs.filter(function(v){return M[k][2]==='low'?v>me:v<me}).length;return w/(vs.length-1)*100;}
function radar(list,cols,ink,grid){
  var cx=170,cy=165,R=100,n=RAX.length;function pt(i,r){var a=-Math.PI/2+i*2*Math.PI/n;return [cx+Math.cos(a)*r,cy+Math.sin(a)*r];}
  var o='<svg viewBox="0 0 340 330" width="100%" style="max-width:380px;display:block;margin:0 auto" role="img" aria-label="Takım içi yüzdelik radar grafiği">';
  [25,50,75,100].forEach(function(l){o+='<polygon points="'+RAX.map(function(_,i){return pt(i,R*l/100).join(',')}).join(' ')+'" style="fill:none;stroke:'+grid+'"/>';});
  RAX.forEach(function(k,i){var p=pt(i,R),q=pt(i,R+17);o+='<line x1="'+cx+'" y1="'+cy+'" x2="'+p[0]+'" y2="'+p[1]+'" style="stroke:'+grid+'"/><text x="'+q[0]+'" y="'+q[1]+'" text-anchor="middle" dominant-baseline="middle" style="font-size:11px;fill:'+ink+'">'+RLB[k]+'</text>';});
  list.forEach(function(id,j){if(!id)return;o+='<polygon points="'+RAX.map(function(k,i){var v=pct(id,k);return pt(i,R*(v==null?0:v)/100).join(',')}).join(' ')+'" style="fill:'+cols[j]+';fill-opacity:.18;stroke:'+cols[j]+';stroke-width:2"/>';});
  return o+'</svg>';
}
function gLast(aid,k){var r=db.gps.filter(function(g){return g.a===aid&&g[k]!=null}).sort(function(x,y){return x.d<y.d?1:-1});return r.length?r[0][k]:null;}
function hrAvg(aid){var r=db.gps.filter(function(g){return g.a===aid&&g.hr!=null}).sort(function(x,y){return x.d<y.d?1:-1}).slice(0,7);return r.length?r.reduce(function(a,g){return a+g.hr},0)/r.length:null;}

