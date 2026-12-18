// ---- CSV içe aktarma
function parseCSV(t){
  var f=t.split(/\r?\n/)[0],d=f.split(';').length>f.split(',').length?';':',',rows=[],r=[],c='',q=false;
  function end(){r.push(c);c='';if(r.some(function(x){return x.trim()}))rows.push(r);r=[];}
  for(var i=0;i<t.length;i++){var ch=t[i];
    if(q){if(ch=='"'){if(t[i+1]=='"'){c+='"';i++;}else q=false;}else c+=ch;}
    else if(ch=='"')q=true; else if(ch==d){r.push(c);c='';}
    else if(ch=='\n'||ch=='\r'){if(ch=='\r'&&t[i+1]=='\n')i++;end();} else c+=ch;}
  end();return rows;
}
function guess(h){
  var P=[['trimp',/trimp/i],['ath',/player|athlete|oyuncu|sporcu|name|isim|^ad/i],['date',/date|tarih|day/i],['vm',/max.*(speed|vel)|vmax|top.?speed|maks.*h[ıi]z|peak.*speed/i],['rs',/repeated|tekrarl|rsa|rse|rs.?count/i],['acc',/^acc|accel|akselerasyon|ivme/i],['dec',/^dec|decel|deselerasyon|yavaşlama/i],['hrv',/hrv|rmssd/i],['hr',/heart|hr.?avg|avg.?hr|nabız|^hr$/i],['hml',/hml|metabolic|25.?5/i],['hsr',/high.*speed|hsr|yüksek|hsd/i],['spr',/sprint/i],['pl',/player.?load|load|yük/i],['td',/total.*dist|toplam|distance|mesafe/i],['min',/^min(ute)?s?$|dakika|playing.?time|play.?time|duration|süre|oynama|^dk$/i]],used={},m={};
  P.forEach(function(p){m[p[0]]=-1;for(var i=0;i<h.length;i++){if(!used[i]&&p[1].test(h[i])){m[p[0]]=i;used[i]=1;break;}}});return m;
}
function impPanel(){
  var h='<div class="form"><label for="gf">CSV dosyası seç</label><input id="gf" type="file" accept=".csv,text/csv" onchange="readCSV(this)">';
  if(imp){
    var N={ath:'Sporcu adı',date:'Tarih',td:'Total Distance',hsr:'HSR',spr:'Sprint',pl:'Player load',rs:'Sprint sayısı',acc:'ACC',dec:'DEC',hrv:'HRV (rMSSD)',hr:'Avg HR',vm:'Max Speed (km/h)',min:'Süre (dakika)',trimp:'TRIMP'};
    h+='<p class="dim" style="margin:14px 0 0">'+(imp.rows.length-1)+' satır bulundu. Sütunları kontrol et:</p><div class="map">';
    Object.keys(N).forEach(function(k){h+='<div><label for="m-'+k+'">'+N[k]+'</label><select id="m-'+k+'"><option value="-1">Yok</option>'+imp.rows[0].map(function(x,i){return '<option value="'+i+'"'+(imp.map[k]===i?' selected':'')+'>'+esc(x)+'</option>'}).join('')+'</select></div>';});
    h+='</div><div class="row" style="margin-top:16px"><button class="btn" onclick="doImport()">İçe aktar</button></div>';
  }
  return h+'<p class="dim" style="margin-top:12px">Şimdilik CSV. Excel dosyasını "Farklı kaydet, CSV" ile dönüştür. Aynı sporcu ve tarih tekrar yüklenirse üzerine yazılır.</p></div>';
}
function readCSV(inp){var f=inp.files[0];if(!f)return;var r=new FileReader();r.onload=function(){var rows=parseCSV(String(r.result).replace(/^\uFEFF/,''));if(rows.length<2){toast('Dosyada veri satırı bulunamadı.');return;}imp={rows:rows,map:guess(rows[0])};render();};r.readAsText(f);}
function pDate(s){s=(s||'').trim();var m=s.match(/^(\d{4})-(\d{2})-(\d{2})/);if(m)return m[1]+'-'+m[2]+'-'+m[3];m=s.match(/^(\d{1,2})[.\/-](\d{1,2})[.\/-](\d{4})/);if(m)return m[3]+'-'+('0'+m[2]).slice(-2)+'-'+('0'+m[1]).slice(-2);return null;}
function pNum(s){var n=parseFloat(String(s==null?'':s).replace(/\s/g,'').replace(',','.'));return isFinite(n)?n:null;}
function doImport(){
  var mp={};['ath','date','td','hsr','spr','pl','rs','acc','dec','hrv','hr','hml','vm','min','trimp'].forEach(function(k){mp[k]=parseInt(document.getElementById('m-'+k).value,10);});
  if(mp.ath<0||mp.date<0){toast('Sporcu adı ve tarih sütunları gerekli.');return;}
  if(['td','hsr','spr','pl','rs','acc','dec','hrv','hr','hml','vm'].every(function(k){return mp[k]<0})){toast('En az bir yük sütunu seç.');return;}
  var ok=0,skip=0,made=0;
  imp.rows.slice(1).forEach(function(r){
    var nm=(r[mp.ath]||'').trim(),d=pDate(r[mp.date]);if(!nm||!d){skip++;return;}
    var a=db.athletes.find(function(x){return x.n.toLowerCase()===nm.toLowerCase()});
    if(!a){a={id:uid(),n:String(nm).toLocaleUpperCase('tr'),p:'Orta saha',y:null};db.athletes.push(a);made++;}
    var g={id:uid(),a:a.id,d:d};['td','hsr','spr','pl','rs','acc','dec','hrv','hr','hml','vm','min','trimp'].forEach(function(k){if(mp[k]>=0){var v=pNum(r[mp[k]]);if(v!=null)g[k]=v;}});
    db.gps=db.gps.filter(function(x){return !(x.a===a.id&&x.d===d)});db.gps.push(g);ok++;
  });
  imp=null;showImp=false;save();render();toast(ok+' satır aktarıldı'+(made?', '+made+' yeni sporcu':'')+(skip?', '+skip+' atlandı':''));
}

