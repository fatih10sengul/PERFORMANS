// ---- Yedek
function dlRaw(name,text,type){var u=URL.createObjectURL(new Blob([text],{type:type})),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){document.body.removeChild(a);URL.revokeObjectURL(u);},1500);}
function backupJson(){
  var o={yedek_tarihi:new Date().toISOString(),sporcular:db.athletes.map(function(a){var c=Object.assign({},a);delete c.ph;delete c.invite;delete c.uid;return c}),testler:db.records,gps:db.gps,anketler:db.surveys,maclar:db.matches,ayarlar:{hedefler:db.targets,hiit:db.hiit}};
  dlRaw('yedek-'+today()+'.json',JSON.stringify(o),'application/json;charset=utf-8');toast('Yedek indirildi.');
}
function testsCsv(){
  var by={};db.athletes.forEach(function(a){by[a.id]=a});
  var rows=['Sporcu;Pozisyon;Doğum tarihi;Test tarihi;Ölçüm;Değer;Birim'];
  db.records.slice().sort(function(x,y){return x.d<y.d?-1:x.d>y.d?1:0}).forEach(function(r){
    var a=by[r.a];if(!a)return;var dv=derive(r.v);
    Object.keys(M).forEach(function(k){if(dv[k]==null||!isFinite(dv[k]))return;rows.push([a.n,a.p||'',a.bd?trDate(a.bd):(a.y||''),trDate(r.d),M[k][0],String(Math.round(dv[k]*1000)/1000).replace('.',','),M[k][1]].join(';'));});});
  dlFile('tum-testler-'+today()+'.csv',rows.join('\r\n')+'\r\n');
}

