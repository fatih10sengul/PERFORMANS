// ---- Örnek veri: program, anketler, izinler
var _ld7=loadDemo;
loadDemo=function(){
  _ld7();
  var seed=77;function rnd(){seed=(seed*9301+49297)%233280;return seed/233280;}
  var X=function(n,sets,reps,g,note){return {id:uid(),n:n,sets:sets,reps:reps,url:'',g:g||'all',note:note||''}};
  var rh=db.athletes[6]?db.athletes[6].id:'all';
  db.prog={
    1:{title:'Antrenman öncesi fitness, alt vücut kuvvet (20 dk)',ex:[X('Glute köprüsü','3','12'),X('Nordic hamstring','3','6'),X('Bulgar split squat','3','8'),X('Yan plank','3','30 sn'),X('Kalça mobilite akışı','2','10'),X('Hamstring izometrik (rehabilitasyon)','3','30 sn',rh,'Ağrısız aralıkta')]},
    2:{title:'Antrenman öncesi fitness, hız ve çeviklik hazırlığı (20 dk)',ex:[X('A-skip','3','20 m'),X('Lateral band walk','3','12'),X('Tek bacak RDL','3','8'),X('Pallof press','3','10'),X('Ayak bileği hazırlık','2','15'),X('Reaksiyon topu','3','8','Kaleci')]},
    3:{title:'Maç günü aktivasyonu (15 dk)',ex:[X('Mini band glute aktivasyon','2','15'),X('Yürüyüş lunge','2','10'),X('Pogo sıçrama','2','20'),X('Dinamik esneme','1','5 dk'),X('Hamstring izometrik (rehabilitasyon)','3','30 sn',rh)]},
    4:{title:'Toparlanma (15 dk)',ex:[X('Foam roller','1','8 dk'),X('Mobilite akışı','1','10 dk'),X('Core stabilite','3','30 sn')]},
    5:{title:'Antrenman öncesi fitness, üst vücut ve core (20 dk)',ex:[X('Şınav','3','12'),X('Yardımlı barfiks','3','6'),X('Dead bug','3','10'),X('Copenhagen plank','3','20 sn'),X('Hamstring izometrik (rehabilitasyon)','3','30 sn',rh)]},
    6:{title:'Antrenman öncesi fitness, sprint hazırlığı (20 dk)',ex:[X('Dik koşu drills','3','20 m'),X('Eksantrik squat','3','6'),X('Baldır kaldırma','3','15'),X('Nordic hamstring','2','5')]},
    0:{title:'Dinlenme',ex:[]}
  };
  db.done={};db.surveys=[];
  db.perm={};
  db.athletes.forEach(function(a,ix){
    for(var i=13;i>=0;i--){
      var d=daysAgo(i),w=wd(d);if(w===0||rnd()<.12)continue;
      var ex=exFor(a,w);ex.forEach(function(e){if(i>0&&rnd()<.78)db.done[a.id+'|'+d+'|'+e.id]=true;});
      if(i===0&&rnd()<.5)ex.slice(0,2).forEach(function(e){db.done[a.id+'|'+d+'|'+e.id]=true;});
      if(ix===1&&i<3)continue;
      var pain=[];
      if(ix===7&&i<3)pain.push({k:'Bhamstring_R',v:4+(2-i)});
      if(ix===10&&i===1)pain.push({k:'Fkasik_L',v:8});
      if(ix===4&&i===2)pain.push({k:'Fquad_L',v:3});
      if(ix===11&&i===4)pain.push({k:'Bbaldir_R',v:4});
      if(ix===13&&(i===5||i===0))pain.push({k:'Fdiz_R',v:5});
      db.surveys.push({id:uid(),a:a.id,d:d,rpe:Math.round(4+rnd()*4),dur:Math.round(70+rnd()*25),sleep:Math.round((6.3+rnd()*2.2)*10)/10,fat:1+Math.floor(rnd()*4),sore:1+Math.floor(rnd()*3),pain:pain,seen:i>2});
    }
  });
  db.v=4;save();render();toast('Örnek veri yüklendi (program, anketler dahil)');
};
if(!(db.v>=4))loadDemo();
render();
