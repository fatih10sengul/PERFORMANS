// ---- Maçlar ekranı (antrenör)
var mxSel=null,mxMode='list',mxSort='min',mxDir=-1;
function mxGo(id){mxSel=(mxSel===id?null:id);render();}
function mxMode_(v){mxMode=v;render();}
function mxSortBy(k){if(mxSort===k)mxDir=-mxDir;else{mxSort=k;mxDir=k==='n'?1:-1;}render();}
function mxPlayerRows(m){
  var st=[],sb=[],dn=[];
  (m.pl||[]).forEach(function(p,i){var o={p:p,i:i};if(p.s)st.push(o);else if((p.o||0)>(p.i||0))sb.push(o);else dn.push(o);});
  return {st:st,sb:sb,dn:dn};
}
function mxDetail(m){
  var g=mxPlayerRows(m);
  function tr(o){
    var p=o.p,dk=Math.max(0,(p.o||0)-(p.i||0)),durum=p.s?(p.o<90?'İlk 11, '+p.o+'\'de çıktı':'İlk 11'):'Yedek, '+p.i+'\'de girdi';
    return '<tr><td>'+esc(p.n)+'</td><td>'+durum+'</td><td>'+dk+'</td><td>'+(p.g||0)+'</td><td><input type="number" min="0" max="9" value="'+(p.a||0)+'" style="width:56px" aria-label="Asist '+esc(p.n)+'" onchange="setAst(\''+m.id+'\','+o.i+',this.value)"></td><td>'+(p.y||0)+'</td></tr>';
  }
  var rows=g.st.concat(g.sb).map(tr).join('');
  return '<div class="tw" style="margin-top:12px"><table class="tb" style="min-width:520px"><thead><tr><th>Oyuncu</th><th>Durum</th><th>Dk</th><th>Gol</th><th>Asist</th><th>Sarı</th></tr></thead><tbody>'+rows+'</tbody></table></div>'+
    '<p class="dim" style="margin:6px 0 0">Kaynak: TFF. Asist bilgisini TFF yayınlamaz, buradan elle girebilirsin.</p>';
}
function mxList(){
  var ms=(db.matches||[]).slice().sort(function(a,b){return a.d<b.d?1:-1;});
  return '<div class="list">'+ms.map(function(m){
    var c=mResCls(m),cl=c==='G'?'c-ok':c==='M'?'c-bad':'c-warn',on=mxSel===m.id;
    return '<button class="item" onclick="mxGo(\''+m.id+'\')" aria-expanded="'+on+'"><div><b>'+esc(mTitle(m))+'</b><br><span>'+trDate(m.d)+'</span></div><span><b style="font-size:20px;color:var(--ink)">'+mScore(m)+'</b> <span class="chip '+cl+'">'+c+'</span></span></button>'+(on?'<div style="padding:4px 2px 14px;border-bottom:1px solid var(--line)">'+mxDetail(m)+'</div>':'');
  }).join('')+'</div>';
}
var mxP=null;
(function(){var st=document.createElement('style');st.textContent='.mxin{font-size:11.5px}.mxin .sub,.mxin .dim{font-size:11px}.mxin table{min-width:0!important;width:100%}.mxin .tw{overflow:visible}.mxin th,.mxin td{padding:5px 3px!important;font-size:11.5px!important}.mxin td b{font-size:12px}.mxin input{width:40px!important;padding:3px 4px!important;font-size:12px!important;min-height:0!important;height:26px}.mxin .chip{font-size:10px;padding:0 5px}';document.head.appendChild(st);})();
function mxPl(id){mxP=(mxP===id?null:id);render();}
function mxPlayer(a){
  var st=mStat(a),t=st.t,rows=st.rows.slice().reverse();
  var tr=rows.map(function(x){
    var m=x.m,p=x.p,c=mResCls(m),cl=c==='G'?'c-ok':c==='M'?'c-bad':'c-warn';
    var head='<td><b>'+esc(m.opp)+'</b><br><span class="dim">'+trDate(m.d)+' · '+(m.h?'İç saha':'Deplasman')+' · '+mScore(m)+'</span> <span class="chip '+cl+'">'+c+'</span></td>';
    if(!p)return '<tr>'+head+'<td colspan="5" class="dim">Kadroda yok</td></tr>';
    var dk=Math.max(0,(p.o||0)-(p.i||0)),du=p.s?(p.o<90?'İlk 11 ↓'+p.o+'\'':'İlk 11'):(dk>0?'Yedek ↑'+p.i+'\'':'Yedek');
    return '<tr>'+head+'<td>'+du+'</td><td>'+dk+'</td><td>'+(p.g||0)+'</td><td><input type="number" min="0" max="9" value="'+(p.a||0)+'" style="width:56px" aria-label="Asist" onchange="setAst(\''+m.id+'\','+x.pi+',this.value)"></td><td>'+(p.y||0)+'</td></tr>';
  }).join('');
  return '<p class="sub" style="margin:4px 0 8px">'+t.m+' maçta oynadı · '+t.s+' ilk 11 · '+t.min+' dk · '+t.g+' gol · '+t.a+' asist · '+t.y+' sarı</p>'+
    '<div class="tw"><table class="tb" style="min-width:430px"><thead><tr><th>Maç</th><th>Durum</th><th>Dk</th><th>Gol</th><th>Asist</th><th>Sarı</th></tr></thead><tbody>'+tr+'</tbody></table></div>'+
    '<p class="dim" style="margin:6px 0 0">↓ çıktı, ↑ girdi. Asist bilgisini TFF yayınlamaz, buradan elle girebilirsin.</p>';
}
(function(){var st=document.createElement('style');st.textContent=".mxp th,.mxp td{text-align:center!important;padding-left:6px!important;padding-right:6px!important}.mxp th:first-child,.mxp td:first-child{text-align:left!important}.mxp th button{display:block!important;width:100%;text-align:inherit!important}";document.head.appendChild(st);})();
function mxTable(){
  var rows=db.athletes.map(function(a){var t=mStat(a).t;return {a:a,n:a.n,m:t.m,s:t.s,min:t.min,g:t.g,as:t.a,y:t.y};});
  rows.sort(function(x,y){var u=x[mxSort],v=y[mxSort];var c=mxSort==='n'?String(u).localeCompare(String(v),'tr'):(u-v);return (c*mxDir)||x.n.localeCompare(y.n,'tr');});
  var th=function(k,l){return '<th><button class="item" style="padding:0;border:0;font-weight:600;color:var(--muted);display:inline" onclick="mxSortBy(\''+k+'\')">'+l+(mxSort===k?(mxDir>0?' ▲':' ▼'):'')+'</button></th>';};
  return '<div class="tw"><table class="tb mxp" style="min-width:340px"><thead><tr>'+th('n','Sporcu')+th('m','Maç')+th('s','İlk 11')+th('min','Dk')+th('g','Gol')+th('as','Asist')+th('y','Sarı')+'</tr></thead><tbody>'+
    rows.map(function(r){return '<tr><td><button class="item" style="padding:0;border:0;display:inline;font-weight:600;text-decoration:underline" onclick="mxPl(\''+r.a.id+'\')">'+esc(r.n)+'</button></td><td>'+r.m+'</td><td>'+r.s+'</td><td>'+r.min+'</td><td>'+r.g+'</td><td>'+r.as+'</td><td>'+r.y+'</td></tr>'+(mxP===r.a.id?'<tr><td colspan="7" style="padding:4px 2px 10px"><div class="mxin">'+mxPlayer(r.a)+'</div></td></tr>':'');}).join('')+'</tbody></table></div>'+
    (rows.length?'':'<p class="dim">Sporcu listesi boş.</p>');
}
function vMatches(){
  var ms=db.matches||[];
  if(!ms.length)return '<h1>Maçlar</h1><div class="empty"><p>Henüz maç verisi yok.</p></div>';
  var w=0,d=0,l=0;ms.forEach(function(m){var c=mResCls(m);if(c==='G')w++;else if(c==='M')l++;else d++;});
  var gf=0,ga=0;ms.forEach(function(m){gf+=m.gf;ga+=m.ga;});
  return '<h1>Maçlar</h1><p class="sub">'+ms.length+' maç · '+w+' galibiyet, '+d+' beraberlik, '+l+' mağlubiyet · averaj '+gf+'-'+ga+'</p>'+
    '<div class="row" style="margin-bottom:8px"><button class="btn small'+(mxMode==='list'?'':' ghost')+'" onclick="mxMode_(\'list\')">Maçlar</button><button class="btn small'+(mxMode==='table'?'':' ghost')+'" onclick="mxMode_(\'table\')">Sporcu tablosu</button></div>'+
    (mxMode==='list'?mxList():mxTable());
}
var _rdMx=render;
render=function(){
  if(ROLE==='coach'&&view==='matches'){document.getElementById('app').innerHTML=vMatches();if(typeof setNav==='function')setNav();return;}
  _rdMx();
};
var _snMx=setNav;
setNav=function(){_snMx();var b=document.getElementById('n-matches');if(b){if(view==='matches')b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');}};

