// ---- Örnek sakat oyuncu
var _ld6=loadDemo;
loadDemo=function(){
  _ld6();
  var a=db.athletes[6];
  if(a){
    var d0=daysAgo(21),st=daysAgo(14),wk=daysAgo(7);
    a.inj={type:'Hamstring zorlanması (sağ)',date:d0,start:st,stage:2,end:null};
    db.gps=db.gps.filter(function(g){return g.a!==a.id||g.d<=d0||g.d>st});
    db.gps.forEach(function(g){if(g.a===a.id&&g.d>st){var k=g.d<=wk?.35:.6;['td','hsr','spr','pl','acc','dec','rs'].forEach(function(x){g[x]=Math.round(g[x]*k)});if(g.d<=wk){g.hsr=0;g.spr=0;g.rs=0;}}});
    var r=db.records.filter(function(x){return x.a===a.id}).sort(function(x,y){return x.d<y.d?1:-1})[0];
    if(r){r.v.slR=192;r.v.slL=165;r.v.cmjH=Math.round(r.v.cmjH*.90*10)/10;r.v.vmax=Math.round(r.v.vmax*.91*10)/10;r.v.s30=Math.round(r.v.s30*1.04*100)/100;}
  }
  db.v=3;save();render();toast('Örnek veri yüklendi (1 sakat oyuncu dahil)');
};
if(!(db.v>=3))loadDemo();
render();
