
// ===== Faz 3: çarşamba maçı, yeni GPS alanları, karşılaştırma, PDF =====
LK.acc=['ACC',''];LK.dec=['DEC',''];LK.rs=['Repeated Sprint (RS)',''];
function byname(a,b){return a.n.localeCompare(b.n,'tr');}
var _ld5=loadDemo;
loadDemo=function(){
  _ld5();
  var seed=33;function rnd(){seed=(seed*9301+49297)%233280;return seed/233280;}
  var F={3:1.8,4:.3,5:.6,6:1.0,0:0,1:1.1,2:.5},HF={4:.82,5:.92};
  db.gps=[];
  db.athletes.forEach(function(a,ix){
    var q=(rnd()-.5)*2,gk=a.p==='Kaleci',pf=gk?.45:a.p==='Orta saha'?1.1:a.p==='Forvet'?.95:1,hb=66+12*q;
    for(var i=60;i>=0;i--){
      var d=daysAgo(i),w=wd(d),f=F[w];if(!f)continue;
      var sp=0;f*=pf;
      if((ix===3||ix===9)&&i<7){f*=1.75;sp=1;} if(ix===5&&i<14)f*=.6; if(ix===12&&i<7){f*=1.38;sp=1;}
      var nz=function(){return 1+(rnd()-.5)*.16};
      db.gps.push({id:uid(),a:a.id,d:d,td:Math.round(5600*f*nz()),hsr:Math.round(420*f*nz()),spr:Math.round(95*f*nz()),pl:Math.round(460*f*nz()),rs:Math.round(3.6*f*nz()),acc:Math.round(38*f*nz()),dec:Math.round(34*f*nz()),hrv:Math.round(hb*(HF[w]||1)*(sp&&i<4?.8:1)*(1+(rnd()-.5)*.1)),hr:Math.round(112+17*Math.min(f,1.9)*(1+(rnd()-.5)*.04))});
    }
  });
  db.v=2;save();render();toast('Örnek veri yüklendi');
};

