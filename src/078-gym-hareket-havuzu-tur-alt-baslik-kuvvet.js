// ---- GYM: hareket havuzu (tür > alt başlık; Kuvvet hareket tipine veya kas grubuna göre)
SETK.push('exPool');SETK.push('exCats');SETK.push('poolV');SETK.push('poolSeed');SETK.push('poolRen1');SETK.push('avgEx');
var POOLT=['Aktivasyon egzersizleri','Kuvvet','Upper body','Kontrast','Pliometrik / Power','Core','Mobilite'];
var POOLS={'Kuvvet':['Diz baskın','Kalça baskın'],'Upper body':['İtiş','Çekiş'],'Core':['Stabilizasyon','Kuvvet','Power']};
var POOLM=['Quadriceps','Hamstring','Kalça','Baldır','Groin'];
var POOLOLD=['Diz baskın','Kalça baskın','Upper body','Core','Plyometrik','Mobilite'];
var POOLIMP={
 'Med Ball Çapraz Geri Lunge':['Aktivasyon egzersizleri','',''],'Step-Up + Med Ball Çapraz Kaldırma':['Aktivasyon egzersizleri','',''],'Mini Band Öne Çapraz Yürüyüş':['Aktivasyon egzersizleri','',''],'Copenhagen Adduction':['Aktivasyon egzersizleri','','Groin'],
 'Nordic Hamstring + Topa Topukla Seri Vuruş':['Kontrast','','Hamstring'],'Hip Thrust + Box Jump':['Kontrast','','Kalça'],'Romanian Deadlift + Kettlebell Swing':['Kontrast','','Hamstring'],'Lateral Lunge + Lateral Bound':['Kontrast','','Groin'],'Smith Machine Squat + Büyük Engel Sıçraması':['Kontrast','','Quadriceps'],'Dumbbell Step-Up + Sprinter Start Jump':['Kontrast','','Quadriceps'],'Dumbbell Back Lunge + Jumping Lunge':['Kontrast','','Quadriceps'],'Leg Press + Drop Jump':['Kontrast','','Quadriceps'],
 'Bench Press':['Upper body','İtiş',''],'Seated Row':['Upper body','Çekiş',''],'Smith Machine Shoulder Press':['Upper body','İtiş',''],'Lateral Raise':['Upper body','İtiş',''],'Biceps Curl':['Upper body','Çekiş',''],'Triceps Push Down (Kısa Bar)':['Upper body','İtiş',''],'Landmine Press + Ayak Değiştirme':['Upper body','İtiş',''],'Hip Thrust (Makine)':['Kuvvet','Kalça baskın','Kalça'],'Bantla Dirençli Yana Çıkış':['Kuvvet','',''],
 'Plank':['Core','Stabilizasyon','']
};
var poolOpen='',poolSub='',poolMode='tip',poolForm=null;
function poolList(){if(!Array.isArray(db.exPool))db.exPool=[];return db.exPool;}
function poolTypes(){var x=[];poolList().forEach(function(e){var t=e.t||'Türsüz';if(POOLT.indexOf(t)<0&&x.indexOf(t)<0)x.push(t);});return POOLT.concat(x);}
function poolRen1(){
  if(db.poolRen1)return false;
  poolList().forEach(function(e){if(e.t==='Plyometrik / Power')e.t='Pliometrik / Power';});
  if(db.exCats&&typeof db.exCats==='object'){try{var j=JSON.stringify(db.exCats).split('Plyometrik / Power').join('Pliometrik / Power');db.exCats=JSON.parse(j);}catch(x){}}
  db.poolRen1=1;return true;
}
function poolSetup(){
  if(db.poolV>=4)return false;
  var L=poolList();
  var mp={'Diz baskın':['Kuvvet','Diz baskın'],'Kalça baskın':['Kuvvet','Kalça baskın'],'Upper body':['Upper body',''],'Core':['Core',''],'Plyometrik':['Pliometrik / Power',''],'Mobilite':['Mobilite','']};
  L.forEach(function(e){
    if(e.t===undefined){var m=mp[e.c];if(m){e.t=m[0];e.s=m[1];}else{e.t=e.c||'';e.s='';}e.m=e.m||'';}
    else if(e.t==='Kuvvet'&&e.s===undefined){e.s=e.m==='Quadriceps'?'Diz baskın':e.m==='Kalça'||e.m==='Hamstring'?'Kalça baskın':/^Üst/.test(e.m||'')?'Upper body':'';}
    if(e.s===undefined)e.s='';
    if(e.t==='Kuvvet'&&(e.s==='Upper body'||/^Üst/.test(e.m||''))){var cm=e.m==='Üst vücut çekiş',im=e.m==='Üst vücut itiş';e.t='Upper body';e.s=cm?'Çekiş':im?'İtiş':'';e.m='';}
  });
  var have={};L.forEach(function(e){have[(e.n||'').toLowerCase()]=1;});
  var P=db.prog||{};
  Object.keys(P).sort().forEach(function(d){((P[d]&&P[d].ex)||[]).forEach(function(x){
    var k=(x.n||'').toLowerCase();if(!k||have[k])return;have[k]=1;
    var m=POOLIMP[x.n]||['','',''];
    L.push({id:uid(),n:x.n,t:m[0],s:m[1],m:m[2],sets:x.sets||'',reps:x.reps||'',url:x.url||'',note:x.note||''});
  });});
  db.exCats=undefined;db.poolV=4;return true;
}
var POOLSEED=[["Back Squat","Kuvvet","Diz baskın","Quadriceps"],["Front Squat","Kuvvet","Diz baskın","Quadriceps"],["Goblet Squat (topuk altı plakalı)","Kuvvet","Diz baskın","Quadriceps"],["Bulgarian Split Squat","Kuvvet","Diz baskın","Quadriceps"],["Geri Lunge (dumbbell)","Kuvvet","Diz baskın","Quadriceps"],["Step-Up (yüksek kutu)","Kuvvet","Diz baskın","Quadriceps"],["Tek Bacak Leg Press","Kuvvet","Diz baskın","Quadriceps"],["Spanish Squat (izometrik, bantla)","Kuvvet","Diz baskın","Quadriceps"],["Reverse Nordic Curl","Kuvvet","Diz baskın","Quadriceps"],["Leg Extension (eksantrik yavaş iniş)","Kuvvet","Diz baskın","Quadriceps"],["Romanian Deadlift","Kuvvet","Kalça baskın","Hamstring"],["Tek Bacak Romanian Deadlift","Kuvvet","Kalça baskın","Hamstring"],["B-Stance Romanian Deadlift","Kuvvet","Kalça baskın","Hamstring"],["Nordic Hamstring Curl","Kuvvet","Kalça baskın","Hamstring"],["Lying Leg Curl","Kuvvet","Kalça baskın","Hamstring"],["Seated Leg Curl","Kuvvet","Kalça baskın","Hamstring"],["Slider Leg Curl","Kuvvet","Kalça baskın","Hamstring"],["Stability Ball Leg Curl","Kuvvet","Kalça baskın","Hamstring"],["Good Morning","Kuvvet","Kalça baskın","Hamstring"],["45° Back Extension (hamstring odaklı)","Kuvvet","Kalça baskın","Hamstring"],["Barbell Hip Thrust","Kuvvet","Kalça baskın","Kalça"],["Tek Bacak Hip Thrust","Kuvvet","Kalça baskın","Kalça"],["Tek Bacak Glute Bridge","Kuvvet","Kalça baskın","Kalça"],["Cable Pull-Through","Kuvvet","Kalça baskın","Kalça"],["Kettlebell Swing","Kuvvet","Kalça baskın","Kalça"],["Trap Bar Deadlift","Kuvvet","Kalça baskın","Kalça"],["Sumo Deadlift","Kuvvet","Kalça baskın","Kalça"],["Curtsy Lunge","Kuvvet","Kalça baskın","Kalça"],["Kablo Glute Kickback","Kuvvet","Kalça baskın","Kalça"],["Hip Abduction (makine veya bantlı)","Kuvvet","Kalça baskın","Kalça"],["Standing Calf Raise","Kuvvet","","Baldır"],["Tek Bacak Calf Raise","Kuvvet","","Baldır"],["Seated Calf Raise","Kuvvet","","Baldır"],["Leg Press Calf Raise","Kuvvet","","Baldır"],["Eksantrik Heel Drop (basamak)","Kuvvet","","Baldır"],["Bent-Knee Tek Bacak Calf Raise","Kuvvet","","Baldır"],["İzometrik Calf Hold (ağırlıklı)","Kuvvet","","Baldır"],["Tibialis Raise","Kuvvet","","Baldır"],["Toe Walk (parmak ucu yürüyüş, yüklü)","Kuvvet","","Baldır"],["Hızlı Kısa Yollu Calf Raise","Kuvvet","","Baldır"],["Copenhagen Plank","Kuvvet","","Groin"],["Kısa Kol Copenhagen Plank (dizden)","Kuvvet","","Groin"],["Side-Lying Hip Adduction","Kuvvet","","Groin"],["Kablo Hip Adduction","Kuvvet","","Groin"],["Adductor Makinesi","Kuvvet","","Groin"],["Lateral Lunge","Kuvvet","","Groin"],["Cossack Squat","Kuvvet","","Groin"],["Slider Lateral Lunge","Kuvvet","","Groin"],["Top Sıkıştırma Adduction (sırtüstü, izometrik)","Kuvvet","","Groin"],["Sumo Goblet Squat","Kuvvet","","Groin"],["Incline Dumbbell Press","Upper body","İtiş",""],["Dumbbell Bench Press","Upper body","İtiş",""],["Tek Kol Dumbbell Press","Upper body","İtiş",""],["Push-Up (ağırlıklı yelekli)","Upper body","İtiş",""],["Standing Dumbbell Shoulder Press","Upper body","İtiş",""],["Half-Kneeling Tek Kol Press","Upper body","İtiş",""],["Arnold Press","Upper body","İtiş",""],["Dips (destekli)","Upper body","İtiş",""],["Kablo Chest Press (ayakta tek kol)","Upper body","İtiş",""],["Overhead Triceps Extension (kablo)","Upper body","İtiş",""],["Pull-Up","Upper body","Çekiş",""],["Chin-Up","Upper body","Çekiş",""],["Lat Pulldown","Upper body","Çekiş",""],["Tek Kol Dumbbell Row","Upper body","Çekiş",""],["Chest-Supported Row","Upper body","Çekiş",""],["Inverted Row (TRX)","Upper body","Çekiş",""],["Bent-Over Barbell Row","Upper body","Çekiş",""],["Face Pull","Upper body","Çekiş",""],["Straight-Arm Pulldown","Upper body","Çekiş",""],["Reverse Fly (arka omuz)","Upper body","Çekiş",""],["Side Plank","Core","Stabilizasyon",""],["Dead Bug","Core","Stabilizasyon",""],["Bird Dog","Core","Stabilizasyon",""],["Pallof Press","Core","Stabilizasyon",""],["Stir-the-Pot (stability ball)","Core","Stabilizasyon",""],["Body Saw","Core","Stabilizasyon",""],["Hollow Body Hold","Core","Stabilizasyon",""],["Suitcase Carry","Core","Stabilizasyon",""],["Plank Shoulder Tap","Core","Stabilizasyon",""],["Bear Crawl Hold","Core","Stabilizasyon",""],["Ab Wheel Rollout","Core","Kuvvet",""],["Hanging Leg Raise","Core","Kuvvet",""],["Hanging Knee Raise","Core","Kuvvet",""],["Cable Woodchop (yüksekten alçağa)","Core","Kuvvet",""],["Cable Crunch","Core","Kuvvet",""],["Decline Sit-Up (yüklü)","Core","Kuvvet",""],["Reverse Crunch","Core","Kuvvet",""],["Landmine Rotation","Core","Kuvvet",""],["V-Up","Core","Kuvvet",""],["Dragon Flag (ileri seviye)","Core","Kuvvet",""],["Med Ball Rotational Throw (duvara, yandan)","Core","Power",""],["Med Ball Slam","Core","Power",""],["Med Ball Overhead Throw","Core","Power",""],["Med Ball Scoop Toss","Core","Power",""],["Med Ball Shot-Put Throw","Core","Power",""],["Med Ball Chest Pass (duvara)","Core","Power",""],["Med Ball Rotational Slam","Core","Power",""],["Med Ball Side Toss (adım atarak)","Core","Power",""],["Hızlı Russian Twist (med ball)","Core","Power",""],["Med Ball Tek Bacak Overhead Throw","Core","Power",""]];
function poolSeedAdd(){
  var d=db.poolSeed||[];if(d.indexOf('v1')>-1)return false;
  var L=poolList(),have={};L.forEach(function(e){have[(e.n||'').toLowerCase()]=1;});
  POOLSEED.forEach(function(r){var k=r[0].toLowerCase();if(have[k])return;have[k]=1;L.push({id:uid(),n:r[0],t:r[1],s:r[2],m:r[3],sets:'',reps:'',url:'',note:''});});
  db.poolSeed=d.concat(['v1']);return true;
}
var POOLVID={"Back Squat":"https://youtu.be/ElF-eAVQaz8","Bulgarian Split Squat":"https://youtu.be/_XH6xHasMc4","Front Squat":"https://youtu.be/15h0x0hCmQQ","Geri Lunge (dumbbell)":"https://youtu.be/K-KLl40A1PM","Goblet Squat (topuk altı plakalı)":"https://youtu.be/3dLIa1YljLs","Leg Extension (eksantrik yavaş iniş)":"https://youtu.be/6-cSI7Z9kno","Reverse Nordic Curl":"https://youtu.be/x2K8uH7dcqg","Spanish Squat (izometrik, bantla)":"https://youtu.be/mik90mAS6fU","Step-Up (yüksek kutu)":"https://youtu.be/RhYwWOd87dI","Tek Bacak Leg Press":"https://youtu.be/sxF9BcDt-yY","45° Back Extension (hamstring odaklı)":"https://youtu.be/5_ejbGfdAQE","B-Stance Romanian Deadlift":"https://youtu.be/GK7aZGipTj0","Good Morning":"https://youtu.be/nWyx81AfTos","Lying Leg Curl":"https://youtu.be/ub9YdHWjMgo","Nordic Hamstring Curl":"https://youtu.be/TtnuEiCl7no","Romanian Deadlift":"https://youtu.be/8qGJZ4QPNi8","Seated Leg Curl":"https://youtu.be/2Y0LNLOj9eY","Slider Leg Curl":"https://youtu.be/HaR-vvFwb7A","Stability Ball Leg Curl":"https://youtu.be/d-FBclT8W0g","Tek Bacak Romanian Deadlift":"https://youtu.be/4p1Wj-Qzrxc","Barbell Hip Thrust":"https://youtu.be/2YB8wYrwFWA","Cable Pull-Through":"https://youtu.be/pv8e6OSyETE","Curtsy Lunge":"https://youtu.be/2EyH9MN7hYE","Hip Abduction (makine veya bantlı)":"https://youtu.be/eYGSK4iB-Uc","Kablo Glute Kickback":"https://youtu.be/I0fqE4UqG_o","Kettlebell Swing":"https://youtu.be/hXElA8YE0Ig","Sumo Deadlift":"https://youtu.be/6ddk7z80hxw","Tek Bacak Glute Bridge":"https://youtu.be/CuYYS5wdXDM","Tek Bacak Hip Thrust":"https://youtu.be/6qCtbjfpabo","Trap Bar Deadlift":"https://youtu.be/v709aJKv-gM","Bent-Knee Tek Bacak Calf Raise":"https://youtu.be/_VEku5gTQeU","Eksantrik Heel Drop (basamak)":"https://youtu.be/AZitz8J2AcY","Hızlı Kısa Yollu Calf Raise":"https://youtu.be/1GvgJI4bYB0","Leg Press Calf Raise":"https://youtu.be/c68kloJJs6k","Seated Calf Raise":"https://youtu.be/lsZZwya8rAY","Standing Calf Raise":"https://youtu.be/Km0QS46bTEA","Tek Bacak Calf Raise":"https://youtu.be/hXB5YxfeoDo","Tibialis Raise":"https://youtu.be/WW-V9r487xo","Toe Walk (parmak ucu yürüyüş, yüklü)":"https://youtu.be/YczC5c0_p64","İzometrik Calf Hold (ağırlıklı)":"https://youtu.be/_-nWuVR8ueI","Adductor Makinesi":"https://youtu.be/CjAVezAggkI","Copenhagen Plank":"https://youtu.be/aDsaGBnvDQo","Cossack Squat":"https://youtu.be/iPZNB5GsOnM","Kablo Hip Adduction":"https://youtu.be/1VI_Rmlbleo","Kısa Kol Copenhagen Plank (dizden)":"https://youtu.be/nRwSCZt_Lf0","Lateral Lunge":"https://youtu.be/sY-1wc1z3js","Side-Lying Hip Adduction":"https://youtu.be/-X3sDsQ4QhI","Slider Lateral Lunge":"https://youtu.be/gVZbEbeg_9I","Sumo Goblet Squat":"https://youtu.be/bzkE4JRfgQc","Top Sıkıştırma Adduction (sırtüstü, izometrik)":"https://youtu.be/nuMxlv2i8Aw","Arnold Press":"https://youtu.be/zq2cAbsjB8g","Dips (destekli)":"https://youtu.be/yZ83t4mrPrI","Dumbbell Bench Press":"https://youtu.be/Du8Ml1WOFg8","Half-Kneeling Tek Kol Press":"https://youtu.be/2WoOrh3dqss","Incline Dumbbell Press":"https://youtu.be/ctqZDQg2IjE","Kablo Chest Press (ayakta tek kol)":"https://youtu.be/w6Ar00OUUkg","Overhead Triceps Extension (kablo)":"https://youtu.be/WVKZDEdA-Ko","Push-Up (ağırlıklı yelekli)":"https://youtu.be/-ju8W9343gE","Standing Dumbbell Shoulder Press":"https://youtu.be/amjDfVZ__aw","Tek Kol Dumbbell Press":"https://youtu.be/btu0cxNvwTU","Bent-Over Barbell Row":"https://youtu.be/7Ycp682jgiE","Chest-Supported Row":"https://youtu.be/tZUYS7X50so","Chin-Up":"https://youtu.be/wV-ZLgx42mA","Face Pull":"https://youtu.be/wVIwcw95e_4","Inverted Row (TRX)":"https://youtu.be/yCuSGoe1gjY","Lat Pulldown":"https://youtu.be/JGeRYIZdojU","Pull-Up":"https://youtu.be/BoFSs0YCvkQ","Reverse Fly (arka omuz)":"https://youtu.be/3UxAwgD7MZM","Straight-Arm Pulldown":"https://youtu.be/G9uNaXGTJ4w","Tek Kol Dumbbell Row":"https://youtu.be/BOz7Fitw9Kk","Bear Crawl Hold":"https://youtu.be/VaoNT0BLTqw","Bird Dog":"https://youtu.be/gzsIm_KmRyE","Body Saw":"https://youtu.be/DQWsgWSereE","Dead Bug":"https://youtu.be/7CI7cJBWjag","Hollow Body Hold":"https://youtu.be/EsnM8eBtazU","Pallof Press":"https://youtu.be/x_jZfcH2TCo","Plank Shoulder Tap":"https://youtu.be/hJC-PBwlK2A","Side Plank":"https://youtu.be/z7EVn_-E1Zs","Stir-the-Pot (stability ball)":"https://youtu.be/IfOtFv6zz8I","Suitcase Carry":"https://youtu.be/51gqdYyaqUQ","Ab Wheel Rollout":"https://youtu.be/DA2QGI0NPWU","Cable Crunch":"https://youtu.be/pjloczFVhaw","Cable Woodchop (yüksekten alçağa)":"https://youtu.be/A5Y7XhrAwJM","Decline Sit-Up (yüklü)":"https://youtu.be/QqtEenbyf_U","Dragon Flag (ileri seviye)":"https://youtu.be/MvEfdPOyX1E","Hanging Knee Raise":"https://youtu.be/RD_A-Z15ER4","Hanging Leg Raise":"https://youtu.be/7FwGZ8qY5OU","Landmine Rotation":"https://youtu.be/e5DP6961WEk","Reverse Crunch":"https://youtu.be/XY8KzdDcMFg","V-Up":"https://youtu.be/NxkukiEoh3g","Hızlı Russian Twist (med ball)":"https://youtu.be/5QbnqEk0QyM","Med Ball Chest Pass (duvara)":"https://youtu.be/4Z0mSaTqb04","Med Ball Overhead Throw":"https://youtu.be/hnai2tZC3VA","Med Ball Rotational Slam":"https://youtu.be/-aLc_X_dawc","Med Ball Rotational Throw (duvara, yandan)":"https://youtu.be/hO2tKuMMoFU","Med Ball Scoop Toss":"https://youtu.be/mxf1D3NtxMo","Med Ball Shot-Put Throw":"https://youtu.be/GTK8P0IOCTI","Med Ball Side Toss (adım atarak)":"https://youtu.be/HuluFKb0Ov0","Med Ball Slam":"https://youtu.be/isNZbUec7qg","Med Ball Tek Bacak Overhead Throw":"https://youtu.be/RuGTPtLdgGw"};
function poolVidAdd(){
  var d=db.poolSeed||[];if(d.indexOf('v2')>-1)return false;
  poolList().forEach(function(e){if(!e.url&&POOLVID[e.n])e.url=POOLVID[e.n];});
  db.poolSeed=d.concat(['v2']);return true;
}
function poolAdd3(){
  var d=db.poolSeed||[];if(d.indexOf('v3')>-1)return false;
  var L=poolList(),n='Tek Bacak RDL + Sehpaya Step-Up (bar)',k=n.toLowerCase();
  if(!L.some(function(e){return (e.n||'').toLowerCase()===k;}))L.push({id:uid(),n:n,t:'Kuvvet',s:'Kalça baskın',m:'Hamstring',sets:'',reps:'',url:'https://youtu.be/LlP4tyeqXis',note:''});
  db.poolSeed=d.concat(['v3']);return true;
}
function poolAdd4(){
  var d=db.poolSeed||[];if(d.indexOf('v4')>-1)return false;
  var L=poolList(),R=[["Plakalar Üzerinden Sıçrama (bounding)", "Pliometrik / Power", "", "", "https://drive.google.com/file/d/1O75giOpM8phHEw4TNSOPF9QDX1giIGFQ/view"], ["Box'tan Oturarak Med Ball'lu Sıçrama", "Pliometrik / Power", "", "", "https://drive.google.com/file/d/1huHGPFV3wsZgCxYHUijKzBmhTfEvehN4/view"], ["Box Üzerinde Split Squat Sıçraması", "Pliometrik / Power", "", "", "https://drive.google.com/file/d/1GEZsfsHJYZGPYT-BXygfkUwQBJvSmPAt/view"], ["Box'tan Oturarak Patlayıcı Kalkış", "Pliometrik / Power", "", "", "https://drive.google.com/file/d/1Nt_0YtC-jrKSYBPjHRG1XmeL5XTNpwBO/view"], ["Box'ta Oturarak Goblet + Diz Çekme", "Kuvvet", "Diz baskın", "Quadriceps", "https://drive.google.com/file/d/1CLsxLNY6qbHeIVp741l1TFF_IJfPSe6N/view"], ["Kablolu Reverse Lunge", "Kuvvet", "Diz baskın", "Quadriceps", "https://drive.google.com/file/d/1SeMxBsnMoZJFa6yNF6UFmgWG7l9myg64/view"], ["Ağırlıklı Step-Up Sıçraması", "Pliometrik / Power", "", "", "https://drive.google.com/file/d/1TVs105Xh0r34PfGvNvxq1E5xsEOESQ-L/view"], ["Plaka Üzerinden Sprint Sıçraması", "Pliometrik / Power", "", "", "https://drive.google.com/file/d/1X-BoZg1CqeKzbxD6Q9-9JKoNpN8Po-m0/view"], ["Plakayı Göğüste Tutarak Hop", "Pliometrik / Power", "", "", "https://drive.google.com/file/d/1hm95KaK2_gO-4nucV4c4ItAILIYdNqMi/view"], ["Plaka ile Overhead Press", "Upper body", "İtiş", "", "https://drive.google.com/file/d/1E06aAm378-9x_iYO6-nHoXQ02fSYEldt/view"], ["Lateral Bound", "Pliometrik / Power", "", "", "https://drive.google.com/file/d/15C_1Eq84AK2HtuNyG3_uHgSYYexnvhkx/view"], ["Plaka ile Çok Adımlı Sıçrama", "Pliometrik / Power", "", "", "https://drive.google.com/file/d/14xThX_521OPNsof4bNf0ug9preDLTT87/view"], ["Plaka Üzerinden Lateral Sıçrama", "Pliometrik / Power", "", "", "https://drive.google.com/file/d/1bjwpZKWqmw_hMUoNXmJcIZzpIB9aAjIV/view"], ["Box'a Step-Up + Sıçrama", "Pliometrik / Power", "", "", "https://drive.google.com/file/d/1-b0ukI98fLzDP_P7xl3gHUvu5rZ3J4QN/view"], ["Barbell Squat + Band ile Lunge Sıçraması", "Pliometrik / Power", "", "", "https://drive.google.com/file/d/1C5iOG3r2Bgbxv_VcXAyI_SVbalwz0ubO/view"], ["Barbell RDL + Lunge", "Kuvvet", "Kalça baskın", "Hamstring", "https://drive.google.com/file/d/1VfzNB8J1OIGnKs4oYsk_1SRDUG08hNfX/view"], ["Bandlı Barbell Squat Sıçraması", "Pliometrik / Power", "", "", "https://drive.google.com/file/d/1mO2Og5Q6O273qiMTRg-lFXd0YmySEj2p/view"], ["Bandlı Barbell Squat", "Kuvvet", "Diz baskın", "Quadriceps", "https://drive.google.com/file/d/1bE2BK-AVfcpushVSI5oK-u8ki4bFNt4M/view"], ["Lateral Deadlift to Power Press Rotation", "Kuvvet", "Kalça baskın", "Kalça", "https://drive.google.com/file/d/1262us7JExOmJkhiPbeL7An66z35pCmWj/view"], ["Single-Leg Dynamic Bridge + DB Floor Press", "Kuvvet", "Kalça baskın", "Kalça", "https://drive.google.com/file/d/1UstaOkCQdTCaqTD5lxvRzS_AZGTCRmjm/view"], ["Step Box Med Ball Throw", "Pliometrik / Power", "", "", "https://drive.google.com/file/d/1DtJk1OCdjmVmsjuyCM5Kbv75KBNI7345/view"], ["Half-Kneeling Shoulder Power Press", "Upper body", "İtiş", "", "https://drive.google.com/file/d/1wwk4sNtt56ibsdrGI1egpHvHTFKt33EG/view"], ["Single Arm Landmine Split Jerk", "Pliometrik / Power", "", "", "https://drive.google.com/file/d/17LJYl1V8IYUbNd0N9ORZYTzJYnLy6kGh/view"], ["Split Pallof Press", "Core", "Stabilizasyon", "", "https://drive.google.com/file/d/1lKWSPhPboEEe68oiijccjf-7MWs2XWxo/view"]];
  R.forEach(function(r){var k=r[0].toLowerCase(),h=L.filter(function(e){return (e.n||'').toLowerCase()===k;})[0];
    if(h){if(!h.url)h.url=r[4];return;}
    L.push({id:uid(),n:r[0],t:r[1],s:r[2],m:r[3],sets:'',reps:'',url:r[4],note:''});});
  db.poolSeed=d.concat(['v4']);return true;
}
function poolAdd6(){
  var d=db.poolSeed||[];if(d.indexOf('v6')>-1)return false;
  var L=poolList(),R=[["Bosu Üzerinde Kettlebell Denge", "Kuvvet", "Diz baskın", "Quadriceps", "https://drive.google.com/file/d/1Licn51sCPyhlOkEGXoEeu1n-BSR-i6cB/view"]];
  R.forEach(function(r){var k=r[0].toLowerCase(),h=L.filter(function(e){return (e.n||'').toLowerCase()===k;})[0];
    if(h){if(!h.url){h.url=r[4];h.nw=true;}return;}
    L.push({id:uid(),n:r[0],t:r[1],s:r[2],m:r[3],sets:'',reps:'',url:r[4],note:'',nw:true});});
  db.poolSeed=d.concat(['v6']);return true;
}
function poolAdd5(){
  var d=db.poolSeed||[];if(d.indexOf('v5')>-1)return false;
  var L=poolList(),R=[["Half Kneeling Kettlebell Çekiş", "Core", "Stabilizasyon", "", "https://drive.google.com/file/d/1dE9g-N73pyelOFzOe_LRpP68SeUSts0e/view"], ["Plank Kettlebell Drag", "Core", "Stabilizasyon", "", "https://drive.google.com/file/d/1RKNDeLOnJvMl1IpfEnXwMRjMPusfAZxo/view"], ["Half Kneeling Kettlebell Tutuş", "Core", "Stabilizasyon", "", "https://drive.google.com/file/d/1goY2J1j7pou_0BvQqn2Up42u-QD0PXzu/view"], ["Dumbbell Squat", "Kuvvet", "Diz baskın", "Quadriceps", "https://drive.google.com/file/d/1xHgxzAWtrrrRen2CHtual-hdzzj55MSJ/view"], ["Bosu Üstünde Med Ball Lunge", "Kuvvet", "Diz baskın", "Quadriceps", "https://drive.google.com/file/d/1VlFRqhxP-fzr9OZE2vGG_0ORsAljkJ_j/view"], ["Dumbbell Yürüyüşlü Lunge", "Kuvvet", "Diz baskın", "Quadriceps", "https://drive.google.com/file/d/1CLYwZuEwhRNzwEbuqBgF47ppaoRrN2tu/view"], ["Tek Ayak Kablo Diz Kaldırma", "Aktivasyon egzersizleri", "", "", "https://drive.google.com/file/d/10X09bD3HfQVEi8k8NFJofylIrHy1K0-6/view"], ["Step-Up", "Kuvvet", "Diz baskın", "Quadriceps", "https://drive.google.com/file/d/1epnAQ_9ecU64kIqyyDgX13_tiN-dM7LF/view"], ["Bantlı Dörtlü Pozisyon Kick Back", "Aktivasyon egzersizleri", "", "Kalça", "https://drive.google.com/file/d/1-a1NMbzxU9qxvUng7E7PeMlaCTjTavxY/view"], ["Tek Bacak Box Jump", "Pliometrik / Power", "", "", "https://drive.google.com/file/d/1afi0woSp7EzBsxm7lKxTXDk4T_WQnwEj/view"], ["Tek Kol Dumbbell Row (Kutu Destekli)", "Upper body", "Çekiş", "", "https://drive.google.com/file/d/1XMSbA-3CiWPf7WZjMyqYxqseyZrSwz8j/view"], ["Yan Yatış Dumbbell Copenhagen", "Aktivasyon egzersizleri", "", "Groin", "https://drive.google.com/file/d/1aceL4qD1qL7vDq6969OQrA6j1bgnuaLx/view"], ["Bosu Squat Med Ball", "Kuvvet", "Diz baskın", "Quadriceps", "https://drive.google.com/file/d/1ttiCXFNrK9MazPDQY11f442AHZV-bQ96/view"], ["Dirençli Sprint Sürüşü", "Pliometrik / Power", "", "", "https://drive.google.com/file/d/16YJ_K8IekPwkddFHNg_k-iQcBVWugqXW/view"], ["Split Squat Jump", "Pliometrik / Power", "", "", "https://drive.google.com/file/d/1fZqDGQ6tsEe4D1x2tMoPnZQQ0B7bVffF/view"], ["Plate Overhead Lunge", "Kuvvet", "Diz baskın", "Quadriceps", "https://drive.google.com/file/d/1bhex9PYWJKDa0eKdZZgD5i04O2yN0SI2/view"], ["Med Ball Overhead Diz Kaldırma", "Core", "Power", "", "https://drive.google.com/file/d/1rYvkdtF2RsE3PK48j24so7YidzjPKZSa/view"], ["Banded Trap Bar Deadlift", "Kuvvet", "Kalça baskın", "Hamstring", "https://drive.google.com/file/d/1wvOjBkYxjvVx5KhZ8MDtjWv-ulea-Uq1/view"], ["Box Jump", "Pliometrik / Power", "", "", "https://drive.google.com/file/d/1_rZglrDWkyZl64vIJUDmkHCIQUV9W5s1/view"], ["Dizüstü Lunge Mobilite", "Mobilite", "", "", "https://drive.google.com/file/d/1S7zqlg4l6BXmUVoAigJVKltVERfKuTpY/view"], ["Spiderman Lunge", "Mobilite", "", "", "https://drive.google.com/file/d/1UtWKnG0T0B_lkujhSWfev5WlChzhGWPn/view"], ["Yerde Gövde Rotasyonu", "Mobilite", "", "", "https://drive.google.com/file/d/1JXiuthVSEpHLbDPN39CYOmnS5BQNpkFf/view"], ["Fire Hydrant", "Aktivasyon egzersizleri", "", "Kalça", "https://drive.google.com/file/d/1IksIaTk68E1t5OozaDTyz9qmYcYqAJjP/view"], ["Overhead Dumbbell Lunge", "Kuvvet", "Diz baskın", "Quadriceps", "https://drive.google.com/file/d/1eXtuRVT7r3GNxIxTMIExkohlm1HiDtqv/view"], ["Med Ball Diz Kaldırma", "Core", "Power", "", "https://drive.google.com/file/d/170CBKx2mi4nTv3Wqytksn97mTartGHdD/view"], ["Swiss Ball Hip Extension", "Aktivasyon egzersizleri", "", "Kalça", "https://drive.google.com/file/d/1EJaF9IBYLKAU4SRWSdUEFaIFz60zfbQt/view"], ["Kettlebell Dizüstü Goblet", "Core", "Stabilizasyon", "", "https://drive.google.com/file/d/1DF2SMfU3B9I8KtEk847mRTszb3ZJ7G7i/view"], ["Med Ball Lunge", "Kuvvet", "Diz baskın", "Quadriceps", "https://drive.google.com/file/d/1jyEart8GdBe3SMlqS4h3w-Ao1IJEMwhG/view"], ["Yan Plank Dumbbell Rotasyon", "Core", "Stabilizasyon", "", "https://drive.google.com/file/d/1DONPC9I62wM4MeOgIBTOizraRBizqkt-/view"], ["Dumbbell Tek Bacak Squat", "Kuvvet", "Diz baskın", "Quadriceps", "https://drive.google.com/file/d/1KABtfxzeCnCbumnZ4WDfSOg-CsvLLW88/view"], ["Box Goblet Squat Jump", "Pliometrik / Power", "", "", "https://drive.google.com/file/d/1Wfhg0mbFmUG5v2iIDGQGkUVDpEHUH5Rj/view"], ["Step-Up Diz Kaldırma", "Kuvvet", "Diz baskın", "Quadriceps", "https://drive.google.com/file/d/1AiSaxrtkHllDF_F3y4Gd5lZ1C5ZHfHQb/view"], ["Barbell Box Squat", "Kuvvet", "Diz baskın", "Quadriceps", "https://drive.google.com/file/d/145JBdhmtEBVz5aqNKysSHerxRgdphHrh/view"], ["Bosu Dizüstü Kettlebell Üstten", "Core", "Stabilizasyon", "", "https://drive.google.com/file/d/13mTZUguHQN4Vrcq1dEcVIShEYeFgA7-r/view"], ["Bosu Dizüstü Kettlebell Swing", "Core", "Stabilizasyon", "", "https://drive.google.com/file/d/1aQSrU_Xq6ZpNi042trzsvuWMRcmQXU5_/view"], ["Bosu Dizüstü Barbell", "Core", "Stabilizasyon", "", "https://drive.google.com/file/d/1YQlKRLL0Mg9jwQgbKJN9vyR-0HKEyCLW/view"], ["Plate Slide Hamstring", "Kuvvet", "Kalça baskın", "Hamstring", "https://drive.google.com/file/d/1ujaM-IwvucjbqFj2_9YhbSCgJGjglIYc/view"], ["Bench Oturup Kalkma", "Kuvvet", "Diz baskın", "Quadriceps", "https://drive.google.com/file/d/1nK9G2ctTsBE7ueTNEazQWJWBRtlVMvL9/view"], ["Dumbbell Bulgarian Split Squat", "Kuvvet", "Diz baskın", "Quadriceps", "https://drive.google.com/file/d/1oEbUziJwfns9JWIqzRtNDM6Q4MkQRTeh/view"], ["Box Jump Tek Bacak İniş", "Pliometrik / Power", "", "", "https://drive.google.com/file/d/1u8s0pyKty9QphGjU-4jnrdW7dLMFArL3/view"], ["Side Plank Cable Row", "Core", "Stabilizasyon", "", "https://drive.google.com/file/d/1r864fdmMQeFK8vOrGS3DcE-BTPyw_tCQ/view"], ["Split Pallof Press", "Core", "Stabilizasyon", "", "https://drive.google.com/file/d/1htpO5VU9aCW7S_3Xtrn9mpN02YjMEnHO/view"], ["Bench Split Squat Jump", "Pliometrik / Power", "", "", "https://drive.google.com/file/d/1QztnZ_wFcMKBjS0q6hj5xfpL23ZcC-97/view"], ["Dizüstü Med Ball", "Core", "Power", "", "https://drive.google.com/file/d/1yC8LPLC_ewagGt-m5IX-9m2Zf2007vsN/view"]];
  R.forEach(function(r){var k=r[0].toLowerCase(),h=L.filter(function(e){return (e.n||'').toLowerCase()===k;})[0];
    if(h){if(!h.url){h.url=r[4];h.nw=true;}return;}
    L.push({id:uid(),n:r[0],t:r[1],s:r[2],m:r[3],sets:'',reps:'',url:r[4],note:'',nw:true});});
  db.poolSeed=d.concat(['v5']);return true;
}
function poolVid(e){
  if(!e.url)return '<span class="dim">Video yok</span>';
  return e.url.split('|').map(function(u,i,a){return '<a class="chip c-ok" href="'+esc(u.trim())+'" target="_blank" rel="noopener noreferrer">Video'+(a.length>1?' '+(i+1):'')+'</a>';}).join(' ');
}
function vidEmb(u){
  var m;u=String(u||'').trim();
  if((m=u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/)))return 'https://www.youtube-nocookie.com/embed/'+m[1]+'?rel=0&playsinline=1';
  if((m=u.match(/drive\.google\.com\/file\/d\/([\w-]+)/)))return 'https://drive.google.com/file/d/'+m[1]+'/preview';
  if((m=u.match(/drive\.google\.com\/(?:open|uc)\?(?:[^#]*&)?id=([\w-]+)/)))return 'https://drive.google.com/file/d/'+m[1]+'/preview';
  return '';
}
function vidChips(e){
  if(!e||!e.url)return '<span class="dim">Video yok</span>';
  var u=String(e.url).split('|').map(function(x){return x.trim()}).filter(function(x){return /^https?:\/\//i.test(x)});
  if(!u.length)return '<span class="dim">Video yok</span>';
  var lb=u.length>1?['Kuvvet','Power']:['İzle'];
  return u.slice(0,2).map(function(x,i){
    if(vidEmb(x))return '<button type="button" class="chip c-ok vid-b'+(e.nw?' c-new':'')+'"'+(e.nw&&e.id?' data-pn="'+esc(e.id)+'"':'')+' data-u="'+esc(x)+'" onclick="vidTog(this)">▶ '+lb[i]+'</button>';
    return '<a class="chip c-ok" href="'+esc(x)+'" target="_blank" rel="noopener noreferrer">'+lb[i]+' ↗</a>';
  }).join(' ');
}
var LOCALV={"1dE9g-N73pyelOFzOe_LRpP68SeUSts0e": "01", "1RKNDeLOnJvMl1IpfEnXwMRjMPusfAZxo": "02", "1goY2J1j7pou_0BvQqn2Up42u-QD0PXzu": "03", "1xHgxzAWtrrrRen2CHtual-hdzzj55MSJ": "04", "1VlFRqhxP-fzr9OZE2vGG_0ORsAljkJ_j": "05", "1CLYwZuEwhRNzwEbuqBgF47ppaoRrN2tu": "06", "10X09bD3HfQVEi8k8NFJofylIrHy1K0-6": "07", "1epnAQ_9ecU64kIqyyDgX13_tiN-dM7LF": "08", "1-a1NMbzxU9qxvUng7E7PeMlaCTjTavxY": "09", "1afi0woSp7EzBsxm7lKxTXDk4T_WQnwEj": "10", "1XMSbA-3CiWPf7WZjMyqYxqseyZrSwz8j": "11", "1aceL4qD1qL7vDq6969OQrA6j1bgnuaLx": "12", "1ttiCXFNrK9MazPDQY11f442AHZV-bQ96": "13", "16YJ_K8IekPwkddFHNg_k-iQcBVWugqXW": "14", "1fZqDGQ6tsEe4D1x2tMoPnZQQ0B7bVffF": "15", "1bhex9PYWJKDa0eKdZZgD5i04O2yN0SI2": "16", "1rYvkdtF2RsE3PK48j24so7YidzjPKZSa": "17", "1wvOjBkYxjvVx5KhZ8MDtjWv-ulea-Uq1": "18", "1_rZglrDWkyZl64vIJUDmkHCIQUV9W5s1": "19", "1S7zqlg4l6BXmUVoAigJVKltVERfKuTpY": "20", "1UtWKnG0T0B_lkujhSWfev5WlChzhGWPn": "21", "1JXiuthVSEpHLbDPN39CYOmnS5BQNpkFf": "22", "1IksIaTk68E1t5OozaDTyz9qmYcYqAJjP": "23", "1eXtuRVT7r3GNxIxTMIExkohlm1HiDtqv": "24", "170CBKx2mi4nTv3Wqytksn97mTartGHdD": "25", "1EJaF9IBYLKAU4SRWSdUEFaIFz60zfbQt": "26", "1DF2SMfU3B9I8KtEk847mRTszb3ZJ7G7i": "27", "1jyEart8GdBe3SMlqS4h3w-Ao1IJEMwhG": "28", "1DONPC9I62wM4MeOgIBTOizraRBizqkt-": "29", "1KABtfxzeCnCbumnZ4WDfSOg-CsvLLW88": "30", "1Wfhg0mbFmUG5v2iIDGQGkUVDpEHUH5Rj": "31", "1AiSaxrtkHllDF_F3y4Gd5lZ1C5ZHfHQb": "32", "145JBdhmtEBVz5aqNKysSHerxRgdphHrh": "33", "13mTZUguHQN4Vrcq1dEcVIShEYeFgA7-r": "34", "1aQSrU_Xq6ZpNi042trzsvuWMRcmQXU5_": "35", "1YQlKRLL0Mg9jwQgbKJN9vyR-0HKEyCLW": "36", "1ujaM-IwvucjbqFj2_9YhbSCgJGjglIYc": "37", "1nK9G2ctTsBE7ueTNEazQWJWBRtlVMvL9": "38", "1oEbUziJwfns9JWIqzRtNDM6Q4MkQRTeh": "39", "1u8s0pyKty9QphGjU-4jnrdW7dLMFArL3": "40", "1r864fdmMQeFK8vOrGS3DcE-BTPyw_tCQ": "41", "1htpO5VU9aCW7S_3Xtrn9mpN02YjMEnHO": "42", "1QztnZ_wFcMKBjS0q6hj5xfpL23ZcC-97": "43", "1yC8LPLC_ewagGt-m5IX-9m2Zf2007vsN": "44", "1O75giOpM8phHEw4TNSOPF9QDX1giIGFQ": "o01", "1huHGPFV3wsZgCxYHUijKzBmhTfEvehN4": "o02", "1GEZsfsHJYZGPYT-BXygfkUwQBJvSmPAt": "o03", "1Nt_0YtC-jrKSYBPjHRG1XmeL5XTNpwBO": "o04", "1CLsxLNY6qbHeIVp741l1TFF_IJfPSe6N": "o05", "1SeMxBsnMoZJFa6yNF6UFmgWG7l9myg64": "o06", "1TVs105Xh0r34PfGvNvxq1E5xsEOESQ-L": "o07", "1X-BoZg1CqeKzbxD6Q9-9JKoNpN8Po-m0": "o08", "1hm95KaK2_gO-4nucV4c4ItAILIYdNqMi": "o09", "1E06aAm378-9x_iYO6-nHoXQ02fSYEldt": "o10", "15C_1Eq84AK2HtuNyG3_uHgSYYexnvhkx": "o11", "14xThX_521OPNsof4bNf0ug9preDLTT87": "o12", "1bjwpZKWqmw_hMUoNXmJcIZzpIB9aAjIV": "o13", "1-b0ukI98fLzDP_P7xl3gHUvu5rZ3J4QN": "o14", "1C5iOG3r2Bgbxv_VcXAyI_SVbalwz0ubO": "o15", "1VfzNB8J1OIGnKs4oYsk_1SRDUG08hNfX": "o16", "1mO2Og5Q6O273qiMTRg-lFXd0YmySEj2p": "o17", "1bE2BK-AVfcpushVSI5oK-u8ki4bFNt4M": "o18", "1262us7JExOmJkhiPbeL7An66z35pCmWj": "o19", "1UstaOkCQdTCaqTD5lxvRzS_AZGTCRmjm": "o20", "1DtJk1OCdjmVmsjuyCM5Kbv75KBNI7345": "o21", "1wwk4sNtt56ibsdrGI1egpHvHTFKt33EG": "o22", "17LJYl1V8IYUbNd0N9ORZYTzJYnLy6kGh": "o23", "1lKWSPhPboEEe68oiijccjf-7MWs2XWxo": "o24", "1Licn51sCPyhlOkEGXoEeu1n-BSR-i6cB": "45"};
function vidLoc(u){var m=String(u||'').match(/drive\.google\.com\/file\/d\/([\w-]+)/)||String(u||'').match(/drive\.google\.com\/(?:open|uc)\?(?:[^#]*&)?id=([\w-]+)/);return m&&LOCALV[m[1]]?'v/'+LOCALV[m[1]]+'.mp4':'';}
function vidTog(b){
  var pn=b.getAttribute('data-pn');
  if(pn){var it=poolList().filter(function(x){return x.id===pn;})[0];if(it&&it.nw){delete it.nw;save();}document.querySelectorAll('[data-pn]').forEach(function(x){if(x.getAttribute('data-pn')===pn){x.classList.remove('c-new');x.removeAttribute('data-pn');}});}
  var u=b.getAttribute('data-u'),host=b.closest('.pk-r')||b.closest('.top')||b.parentNode;
  var nx=host.nextElementSibling;
  if(nx&&nx.classList.contains('vbox')){var same=nx.getAttribute('data-u')===u;nx.parentNode.removeChild(nx);if(same)return;}
  var box=document.createElement('div');box.className='vbox';box.setAttribute('data-u',u);
  var loc=vidLoc(u);
  if(loc){
    box.innerHTML='<video controls playsinline preload="metadata" style="display:block;width:100%;max-height:75vh;background:#000;border-radius:10px" src="'+loc+'#t=0.1"></video><div class="vact"><a href="'+loc+'" target="_blank" rel="noopener noreferrer">Yeni sekmede aç</a><button type="button" onclick="this.closest(\'.vbox\').remove()">Kapat</button></div>';
    host.parentNode.insertBefore(box,host.nextSibling);return;
  }
  var dm=u.match(/drive\.google\.com\/file\/d\/([\w-]+)/)||u.match(/drive\.google\.com\/(?:open|uc)\?(?:[^#]*&)?id=([\w-]+)/);
  var ifr='<iframe src="'+esc(vidEmb(u))+'" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>';
  box.innerHTML='<div class="vfr">'+(dm?'<video controls playsinline preload="metadata" style="position:absolute;inset:0;width:100%;height:100%;background:#000" src="https://drive.usercontent.google.com/download?id='+dm[1]+'&export=download"></video>':ifr)+'</div><div class="vact"><a href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">Yeni sekmede aç</a><button type="button" onclick="this.closest(\'.vbox\').remove()">Kapat</button></div>';
  host.parentNode.insertBefore(box,host.nextSibling);
  var vv=box.querySelector('video');
  if(vv){var fb=function(){if(!box.parentNode||box._fb)return;box._fb=1;var f=box.querySelector('.vfr');if(f)f.innerHTML=ifr;};vv.addEventListener('error',fb);setTimeout(function(){if(vv.readyState===0&&!vv.error)fb();},6000);}
}
vidLink=vidChips;poolVid=vidChips;
(function(){var st=document.createElement('style');st.textContent='.vbox{margin:8px 0}.vfr{position:relative;width:100%;padding-top:56.25%;background:#000;border-radius:10px;overflow:hidden}.vfr iframe{position:absolute;inset:0;width:100%;height:100%;border:0}.vact{display:flex;justify-content:space-between;align-items:center;margin-top:6px;font-size:13px}.vact a{color:var(--ink);text-decoration:underline}.vact button{font:inherit;background:none;border:1px solid var(--line);color:var(--ink);border-radius:8px;padding:4px 10px}.vid-b{border:0;font:inherit;cursor:pointer}.pk-r{display:flex;align-items:center;gap:6px;border-top:1px solid var(--line)}.pk-r .pk-i{border-top:0;flex:1}.pk-i.sel{background:rgba(220,40,60,.14);border-radius:8px}';document.head.appendChild(st);})();
function poolRow(e){
  var meta=[e.s&&e.t!=='Core'?esc(e.s):'',e.m?esc(e.m):'',(e.sets||e.reps)?(esc(e.sets||'-')+(e.reps?' x '+esc(e.reps):'')):''].filter(function(x){return x;}).join(' · ');
  return '<div class="rank"><div class="top"><span><b>'+esc(e.n)+'</b>'+(meta?'<br><span class="dim">'+meta+'</span>':'')+'</span><span>'+poolVid(e)+'</span></div>'+(e.note?'<div class="dim" style="margin-top:4px">'+esc(e.note)+'</div>':'')+'<div class="row" style="margin-top:8px;gap:6px"><button class="btn small ghost" onclick="poolEdit(\''+e.id+'\')">Düzenle</button><button class="btn small danger" onclick="poolDel(\''+e.id+'\')">'+(pendingDel==='pl'+e.id?'Silmeyi onayla':'Sil')+'</button></div></div>';
}
function poolHead(label,n,open,fn,sub){
  return '<button type="button" class="hcard" style="width:100%;text-align:left;display:flex;justify-content:space-between;align-items:center;margin:'+(sub?'6px 0 0':'8px 0 0')+';'+(sub?'padding:10px 14px;':'')+'" aria-expanded="'+open+'" onclick="'+fn+'"><b style="font-size:'+(sub?'15':'17')+'px">'+esc(label)+'</b><span class="dim">'+n+' &nbsp;'+(open?'▾':'▸')+'</span></button>';
}
function poolFormH(){
  var f=poolForm,ed=f.id?poolList().filter(function(e){return e.id===f.id;})[0]:null,v=function(k){return ed?esc(ed[k]||''):'';};
  var t=ed?ed.t:f.t,s=ed?ed.s:f.s,m=ed?ed.m:f.m,T=poolTypes();
  return '<div class="form" id="pl-form" style="margin-top:10px"><b>'+(ed?'Hareketi düzenle':'Hareket ekle')+'</b><label for="pl-n">Hareket adı</label><input id="pl-n" value="'+v('n')+'"><label for="pl-c">Tür</label><select id="pl-c" onchange="poolTChg(this.value)">'+T.map(function(c){return '<option'+(c===t?' selected':'')+'>'+esc(c)+'</option>';}).join('')+'</select>'
   +'<div id="pl-sw">'+poolSelS(t,s)+'</div>'
   +'<label for="pl-m">Kas grubu (isteğe bağlı)</label><select id="pl-m"><option value="">-</option>'+POOLM.map(function(x){return '<option'+(x===m?' selected':'')+'>'+esc(x)+'</option>';}).join('')+'</select>'
   +'<div class="two"><div><label for="pl-s">Set</label><input id="pl-s" inputmode="numeric" placeholder="3" value="'+v('sets')+'"></div><div><label for="pl-r">Tekrar veya süre</label><input id="pl-r" placeholder="12 ya da 30 sn" value="'+v('reps')+'"></div></div>'
   +'<label for="pl-u">Video bağlantısı (isteğe bağlı)</label><input id="pl-u" inputmode="url" placeholder="https://..." value="'+v('url')+'"><label for="pl-t">Yapılış notu (isteğe bağlı)</label><input id="pl-t" value="'+v('note')+'">'
   +'<div class="row" style="margin-top:12px;gap:8px"><button class="btn" onclick="poolSave()">'+(ed?'Güncelle':'Havuza ekle')+'</button><button class="btn ghost" onclick="poolForm=null;render()">Vazgeç</button></div></div>';
}
function poolSelS(t,s){
  var o=POOLS[t];if(!o)return '';
  return '<label for="pl-b">'+(t==='Core'?'Core türü':t==='Upper body'?'İtiş / çekiş':'Hareket tipi')+'</label><select id="pl-b"><option value="">-</option>'+o.map(function(x){return '<option'+(x===s?' selected':'')+'>'+esc(x)+'</option>';}).join('')+'</select>';
}
function poolTChg(t){var w=document.getElementById('pl-sw');if(w)w.innerHTML=poolSelS(t,'');}
function vPool(){
  if(!STAFF){var _c1=poolSetup(),_c2=poolSeedAdd(),_c3=poolVidAdd(),_c4=poolAdd3(),_c5=poolAdd4(),_c6=poolRen1(),_c7=poolAdd5(),_c8=poolAdd6();if(_c1||_c2||_c3||_c4||_c5||_c6||_c7||_c8)save();}
  var all=poolList(),h='<h1>GYM</h1><p class="sub">Tüm hareketlerin burada durur. Günlere buradan atanır. Sporcu burayı görmez, yalnızca senin atadıklarını görür.</p>';
  poolTypes().forEach(function(T){
    var L=all.filter(function(e){return (e.t||'Türsüz')===T;}),open=poolOpen===T;
    h+=poolHead(T,L.length,open,"poolTog('"+T.replace(/'/g,'')+"')");
    if(!open)return;
    h+='<div style="padding:4px 0 8px">';
    if(T==='Kuvvet'){
      h+='<div class="row" style="gap:6px;margin:8px 0"><button class="btn small'+(poolMode==='tip'?'':' ghost')+'" onclick="poolMd(\'tip\')">Hareket tipine göre</button><button class="btn small'+(poolMode==='kas'?'':' ghost')+'" onclick="poolMd(\'kas\')">Kas grubuna göre</button></div>';
      var keys=poolMode==='tip'?POOLS.Kuvvet:POOLM,fld=poolMode==='tip'?'s':'m';
      keys.concat(['']).forEach(function(k){
        var X=L.filter(function(e){return (e[fld]||'')===k;});if(!k&&!X.length)return;
        var lab=k||'Belirtilmemiş',op=poolSub===lab;
        h+=poolHead(lab,X.length,op,"poolSb('"+lab+"')",true);
        if(op)h+='<div class="list" style="margin-top:6px">'+(X.length?X.map(poolRow).join(''):'<div class="empty"><p>Henüz hareket yok.</p></div>')+'</div>';
      });
    }else if(POOLS[T]){
      POOLS[T].concat(['']).forEach(function(k){
        var X=L.filter(function(e){return (e.s||'')===k;});if(!k&&!X.length)return;
        var lab=k||'Belirtilmemiş',op=poolSub===lab;
        h+=poolHead(T==='Core'?('Core '+(k?k.toLowerCase():'(belirtilmemiş)')):lab,X.length,op,"poolSb('"+lab+"')",true);
        if(op)h+='<div class="list" style="margin-top:6px">'+(X.length?X.map(poolRow).join(''):'<div class="empty"><p>Henüz hareket yok.</p></div>')+'</div>';
      });
    }else{
      h+='<div class="list">'+(L.length?L.map(poolRow).join(''):'<div class="empty"><p>Henüz hareket yok.</p></div>')+'</div>';
    }
    if(poolForm&&(poolForm.id||poolForm.t===T))h+=poolFormH();
    else h+='<div class="row" style="margin-top:10px"><button class="btn ghost" onclick="poolAdd(\'\')">+ Hareket ekle</button></div>';
    h+='</div>';
  });
  return h;
}
function poolTog(t){poolOpen=poolOpen===t?'':t;poolSub='';poolForm=null;render();}
function poolSb(s){poolSub=poolSub===s?'':s;render();}
function poolMd(m){poolMode=m;poolSub='';render();}
function poolAdd(){poolForm={t:poolOpen,s:(POOLS[poolOpen]&&!(poolOpen==='Kuvvet'&&poolMode==='kas')&&POOLS[poolOpen].indexOf(poolSub)>-1)?poolSub:'',m:(poolOpen==='Kuvvet'&&poolMode==='kas'&&POOLM.indexOf(poolSub)>-1)?poolSub:''};render();var f=document.getElementById('pl-form');if(f&&f.scrollIntoView)f.scrollIntoView();}
function poolSave(){
  var n=document.getElementById('pl-n').value.trim(),u=document.getElementById('pl-u').value.trim();
  if(!n){toast('Hareket adı gerekli.');return;}
  if(u&&!u.split('|').every(function(x){return /^https?:\/\//i.test(x.trim());})){toast('Bağlantı https:// ile başlamalı.');return;}
  var t=document.getElementById('pl-c').value,b=document.getElementById('pl-b'),L=poolList(),o={n:n,t:t,s:b?b.value:'',m:document.getElementById('pl-m').value,sets:document.getElementById('pl-s').value.trim(),reps:document.getElementById('pl-r').value.trim(),url:u,note:document.getElementById('pl-t').value.trim()};
  var id=poolForm&&poolForm.id;
  if(id){L.forEach(function(e){if(e.id===id)Object.assign(e,o);});}
  else{o.id=uid();L.push(o);}
  poolOpen=t;poolSub=t==='Kuvvet'?(poolMode==='tip'?(o.s||'Belirtilmemiş'):(o.m||'Belirtilmemiş')):(POOLS[t]?(o.s||'Belirtilmemiş'):'');
  poolForm=null;save();render();toast(id?'Hareket güncellendi':'Havuza eklendi');
}
function poolEdit(id){poolForm={id:id};render();var f=document.getElementById('pl-form');if(f&&f.scrollIntoView)f.scrollIntoView();}
function poolDel(id){if(pendingDel!=='pl'+id){pendingDel='pl'+id;render();return;}db.exPool=poolList().filter(function(e){return e.id!==id;});pendingDel=null;save();render();toast('Hareket silindi');}
var _rdPl=render;
render=function(){
  if(ROLE==='coach'&&view==='pool'){document.getElementById('app').innerHTML=vPool();if(typeof setNav==='function')setNav();return;}
  if(ROLE==='coach'&&view==='rpt'){document.getElementById('app').innerHTML=vRpt();if(typeof setNav==='function')setNav();return;}
  if(ROLE==='coach'&&view==='flow'){document.getElementById('app').innerHTML=vFlow();if(typeof setNav==='function')setNav();return;}
  if(ROLE==='coach'&&view==='rep'){document.getElementById('app').innerHTML=vRep();if(typeof setNav==='function')setNav();return;}
  _rdPl();
};

