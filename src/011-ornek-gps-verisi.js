// ---- Örnek GPS verisi
var _ld=loadDemo;
loadDemo=function(){
  if(!db.athletes.length)_ld();
  var seed=11;function rnd(){seed=(seed*9301+49297)%233280;return seed/233280;}
  var F={0:.3,1:0,2:1.1,3:1.0,4:.8,5:.5,6:1.8};
  db.gps=[];
  db.athletes.forEach(function(a,ix){
    for(var i=44;i>=0;i--){
      var d=daysAgo(i),w=new Date(d+'T12:00:00Z').getUTCDay(),f=F[w];if(!f)continue;
      if(ix===2&&i<7)f*=1.8; if(ix===4&&i<14)f*=.6; if(ix===1&&i<7)f*=1.35;
      f*=1+(rnd()-.5)*.2;
      db.gps.push({id:uid(),a:a.id,d:d,td:Math.round(5600*f),hsr:Math.round(420*f),spr:Math.round(95*f),pl:Math.round(460*f)});
    }
  });
  save();render();toast('Örnek veri yüklendi');
};
render();
