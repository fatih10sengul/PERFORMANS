// ---- Sporcu listesi: avatar ekle
var _va=vAthletes;
vAthletes=function(){
  return _va().replace(/<button class="item" onclick="go\('profile','(\w+)'\)"><div>/g,function(m,id){var a=db.athletes.find(function(x){return x.id===id});return '<button class="item" onclick="go(\'profile\',\''+id+'\')"><div class="who">'+av(a)+'<div>';}).replace(/<\/span><\/div><span>/g,'</span></div></div><span>');
};
