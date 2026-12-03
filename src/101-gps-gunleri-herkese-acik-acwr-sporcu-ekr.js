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

