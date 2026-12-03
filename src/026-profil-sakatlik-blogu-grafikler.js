// ---- Profil: sakatlık bloğu + grafikler
function profCharts(a){
  var es=ewmaSeries(a.id,'td'),h='';
  if(es.length>1){
    var last=es.slice(-60),rr=es.slice(28).slice(-60).filter(function(r){return r.r!=null});
    if(rr.length>1)h+='<h3 class="ct">ACWR trendi</h3>'+lc({series:[{color:'var(--accent)',pts:rr.map(function(r){return [r.t,r.r]})}],band:[0.8,1.3,'var(--good)'],dec:2,xl:[trDate(rr[0].d),trDate(rr[rr.length-1].d)],label:'ACWR trendi'})+'<p class="dim" style="margin:0">Yeşil bant 0,8-1,3 hedef bölgesi.</p>';
    h+='<h3 class="ct">Akut ve kronik yük (Total Distance)</h3>'+lc({series:[{color:'var(--accent)',pts:last.map(function(r){return [r.t,r.ac]})},{color:'var(--muted)',pts:last.map(function(r){return [r.t,r.ch]})}],dec:0,xl:[trDate(last[0].d),trDate(last[last.length-1].d)],label:'Akut ve kronik yük'})+lg([['Akut (7 gün)','var(--accent)'],['Kronik (28 gün)','var(--muted)']]);
  }
  var ks=[];T.forEach(function(g){g.m.forEach(function(k){if(series(a.id,k).length)ks.push(k)})});
  if(ks.length){
    if(!profKey||ks.indexOf(profKey)<0)profKey=ks[0];
    var sr=series(a.id,profKey),tv=act().map(function(x){return lastV(x.id,profKey)}).filter(function(v){return v!=null}),tm=tv.length?tv.reduce(function(x,y){return x+y},0)/tv.length:null;
    h+='<h3 class="ct">Gelişim grafiği</h3><select id="pk" aria-label="Ölçüm seç" onchange="profKey=this.value;render()">'+ks.map(function(k){return '<option value="'+k+'"'+(k===profKey?' selected':'')+'>'+M[k][0]+'</option>'}).join('')+'</select><div style="margin-top:8px">'+lc({series:[{color:'var(--accent)',pts:sr.map(function(p){return [dnum(p.d),p.v]}),dots:true}],hline:tm,dec:M[profKey][3],xl:[trDate(sr[0].d),trDate(sr[sr.length-1].d)],label:'Gelişim grafiği'})+'</div><p class="dim" style="margin:0">Kesikli çizgi: takım ortalaması (sakatlar hariç, son değerler).</p>';
  }
  return h;
}
var _vp5=vProfile;
vProfile=function(){
  var h=_vp5();if(view!=='profile')return h;var a=ath(selA);if(!a)return h;
  var A1='<div class="grp"><h2>Yük ve risk</h2>';
  h=h.replace(A1,(isInj(a)?injHtml(a,false):injAdd(a))+A1);
  var A2='<span class="dim">Son 28 gün, parlak çubuklar son 7 gün</span></div>';
  if(h.indexOf(A2)>-1)h=h.replace(A2,A2+profCharts(a));
  return h;
};

