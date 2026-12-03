// ---- Sıfırlama (iki dokunuşlu)
var _va2=vAthletes;
vAthletes=function(){
  var h=_va2();
  if(!db.athletes.length)return h;
  return h;
};
function resetAll(){
  if(pendingDel!=='reset'){pendingDel='reset';render();return;}
  db={athletes:[],records:[],gps:[],v:6};pendingDel=null;save();render();toast('Tüm veri silindi');
}
