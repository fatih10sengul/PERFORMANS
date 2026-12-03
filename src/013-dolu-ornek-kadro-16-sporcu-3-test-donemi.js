
// ===== Dolu örnek kadro (16 sporcu, 3 test dönemi, 60 gün GPS) =====
loadDemo=function(){
  var seed=21;function rnd(){seed=(seed*9301+49297)%233280;return seed/233280;}
  var names=[['Emre Yıldız','Kaleci'],['Ozan Kaya','Kaleci'],['Kaan Demir','Defans'],['Arda Çelik','Defans'],['Yusuf Arslan','Defans'],['Berk Koç','Defans'],['Mert Aydın','Defans'],['Burak Şahin','Orta saha'],['Efe Polat','Orta saha'],['Alp Güneş','Orta saha'],['Eren Taş','Orta saha'],['Doruk Aksoy','Orta saha'],['Can Öztürk','Forvet'],['Barış Erdem','Forvet'],['Tuna Kurt','Forvet'],['Ali Çınar','Forvet']];
  db.athletes=[];db.records=[];db.gps=[];
  var ds=[70,35,3];
  names.forEach(function(nm,ix){
    var id=uid();db.athletes.push({id:id,n:nm[0],p:nm[1],y:2007+(ix%2)});
    var q=(rnd()-.5)*2,gk=nm[1]==='Kaleci',fw=nm[1]==='Forvet';
    var sp=gk?1.04:fw?.985:1, jm=gk?1.04:1;
    var b={s10:(1.80-.06*q)*sp,s20:(3.00-.1*q)*sp,s30:(4.18-.15*q)*sp,cmjH:(36+4*q)*jm,cmjT:285-18*q,sjH:(33+3.5*q)*jm,djD:30,djH:(32+3.5*q)*jm,djGct:190-14*q,agR:(2.47-.06*q)*sp,agL:(2.49-.06*q)*sp,slR:188+12*q,slL:184+12*q,hopH:30+3*q,hopGct:205-14*q,vmax:30.5+1.2*q-(gk?1.8:0)+(fw?.8:0),ift:19.2+.9*q-(gk?1.2:0)};
    ds.forEach(function(ago,k){
      var v={},imp=[0,.018,.032][k];
      Object.keys(b).forEach(function(key){
        if(key==='djD'){v[key]=30;return;}
        var dir=M[key][2]==='low'?-1:1,x=b[key]*(1+dir*imp+(rnd()-.5)*.012);
        v[key]=Math.round(x*100)/100;
      });
      if(ix===4&&k===2)v.slL=Math.round(v.slR*.84);
      if(ix===7&&k===2)v.agL=Math.round(v.agR*1.07*100)/100;
      db.records.push({id:uid(),a:id,d:daysAgo(ago),v:v});
    });
    var F={0:.3,1:0,2:1.1,3:1.0,4:.8,5:.5,6:1.8},pf=gk?.45:nm[1]==='Orta saha'?1.1:fw?.95:1;
    for(var i=60;i>=0;i--){
      var d=daysAgo(i),w=new Date(d+'T12:00:00Z').getUTCDay(),f=F[w];if(!f)continue;
      f*=pf*(1+q*.05);
      if((ix===3||ix===9)&&i<7)f*=1.75; if(ix===5&&i<14)f*=.6; if(ix===12&&i<7)f*=1.38;
      f*=1+(rnd()-.5)*.2;
      db.gps.push({id:uid(),a:id,d:d,td:Math.round(5600*f),hsr:Math.round(420*f),spr:Math.round(95*f),pl:Math.round(460*f)});
    }
  });
  save();render();toast('16 sporculu örnek veri yüklendi');
};
