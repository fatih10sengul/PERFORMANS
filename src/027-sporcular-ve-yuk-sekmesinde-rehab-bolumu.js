// ---- Sporcular ve Yük sekmesinde rehab bölümü
function rehabList(){
  var inj=db.athletes.filter(isInj);if(!inj.length)return '';
  return '<div class="grp" style="margin-top:20px"><h2>Rehabilitasyonda</h2>'+inj.map(function(a){var c=injCalc(a),n=c.crit.filter(function(x){return x.ok}).length;return '<button class="item" onclick="go(\'profile\',\''+a.id+'\')"><div class="who">'+av(a)+'<div><b>'+esc(a.n)+'</b><br><span>'+esc(a.inj.type)+', '+STG[a.inj.stage]+'</span></div></div><span class="chip '+(n===c.crit.length?'c-ok':'c-warn')+'">'+n+'/'+c.crit.length+' kriter</span></button>'}).join('')+'<p class="note" style="margin-top:8px">Sakat sporcular takım ortalamalarına, risk uyarılarına ve yüzdeliklere dahil edilmez.</p></div>';
}
var _va3=vAthletes;
vAthletes=function(){
  var h=_va3();
  db.athletes.filter(isInj).forEach(function(a){h=h.replace('<b>'+esc(a.n)+'</b>','<b>'+esc(a.n)+'</b> <span class="chip c-bad" style="font-size:11px">Sakat</span>');});
  var rl=rehabList();return rl&&h.indexOf('<div class="list">')>-1?h.replace('<div class="list">',rl.replace('class="grp" style="margin-top:20px"','class="grp" style="margin:20px 0 4px"')+'<div class="list" style="border-top-width:1px">'):h;
};
var _vl=vLoad;
vLoad=function(){
  var h=_vl();if(!db.gps.length)return h;
  var ts=teamSeries(loadKey).slice(-60);
  if(ts.length>1)h=h.replace('<div class="list">','<h3 class="ct">Takım yük trendi (sakatlar hariç)</h3>'+lc({series:[{color:'var(--accent)',pts:ts.map(function(r){return [r.t,r.ac]})},{color:'var(--muted)',pts:ts.map(function(r){return [r.t,r.ch]})}],dec:0,xl:[trDate(ts[0].d),trDate(ts[ts.length-1].d)],label:'Takım yük trendi'})+lg([['Akut','var(--accent)'],['Kronik','var(--muted)']])+'<div class="list">');
  return h.replace('<p class="note">',rehabList()+'<p class="note">');
};

