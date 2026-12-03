// ---- Gelen kutusu (antrenör)
var inboxAll=false,inboxDay=null;
function flags(s){var f=[];if(s.pain.some(function(p){return p.v>=7}))f.push('Yüksek şiddet');var lim=dnum(s.d)-7;if(s.pain.some(function(p){return SV().filter(function(x){return x.a===s.a&&dnum(x.d)>lim&&dnum(x.d)<=dnum(s.d)&&x.pain.some(function(q){return q.k===p.k})}).length>=3}))f.push('Tekrarlayan');return f;}
function unseenN(){return SV().filter(function(s){return s.pain.length&&!s.seen}).length;}
function markSeen(id){SV().forEach(function(s){if(s.id===id)s.seen=true});save();render();}
function markAll(){SV().forEach(function(s){s.seen=true});save();render();toast('Hepsi görüldü olarak işaretlendi');}
function svScores(s){
  var rows=[['Uyku',s.sleep,' sa',null],['Yorgunluk',s.fat,'/10',s.fat],['Kas ağrısı',s.sore,'/10',s.sore]].filter(function(r){return r[1]!=null;});
  if(s.rpe!=null||s.dur)rows.unshift(['Seans',(s.rpe!=null?'RPE '+s.rpe:'')+(s.rpe!=null&&s.dur?' · ':'')+(s.dur?s.dur+' dk':''),'',null]);
  if(!rows.length)return '';
  return '<div class="svsc">'+rows.map(function(r){var c=r[3]==null?'':(r[3]>=7?'c-bad':r[3]>=4?'c-warn':'c-low');return '<div class="svr"><span>'+r[0]+'</span><b class="'+c+'">'+esc(String(r[1]).replace('.',','))+'<small>'+r[2]+'</small></b></div>';}).join('')+'</div>';
}
function svTime(t){var d=new Date(t);return isNaN(d)?'':d.toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'});}
function svpHtml(day,aid){
  var L=SV().filter(function(s){return s.d===day&&ath(s.a)&&(!aid||s.a===aid);});
  var mx=function(s){return s.pain.reduce(function(m,p){return Math.max(m,p.v);},0);};
  L.sort(function(x,y){return (mx(y)-mx(x))||String(ath(x.a).n).localeCompare(String(ath(y.a).n));});
  var col=function(v){return v>=7?'#c62828':v>=4?'#b7791f':'#1d6fb8';};
  var val=function(v,u,c){return v==null?'-':'<b style="color:'+(c==null?'#111':col(c))+'">'+esc(String(v).replace('.',','))+'</b><i>'+u+'</i>';};
  var h='<div class="svp-h"><b>FETHİYESPOR U19</b><span>'+(aid?'Kişisel Anket Raporu':'Takım Anket Raporu')+'</span><em>'+esc(dlabel(day))+'</em></div>';
  if(!aid){
    h+='<p class="svp-s">'+L.length+' anket · '+L.filter(function(s){return s.pain.length;}).length+' ağrı bildirimi</p>';
    if(!L.length)return h+'<p>Bu gün anket yok.</p>';
    return h+'<table class="svp-t"><thead><tr><th>Sporcu</th><th>Uyku</th><th>Yorgunluk</th><th>Kas ağrısı</th><th>Ağrı bölgeleri</th></tr></thead><tbody>'+L.map(function(s){
      return '<tr><td><b>'+esc(ath(s.a).n)+'</b></td><td>'+val(s.sleep,' sa',null)+'</td><td>'+val(s.fat,'/10',s.fat)+'</td><td>'+val(s.sore,'/10',s.sore)+'</td><td>'+(s.pain.length?s.pain.map(function(p){return '<span>'+esc(regLabel(p.k))+' <b style="color:'+col(p.v)+'">'+p.v+'/10</b></span>';}).join(''):'<em>Yok</em>')+'</td></tr>';}).join('')+'</tbody></table>';
  }
  if(!L.length)return h+'<p>Bu gün bu sporcunun anketi yok.</p>';
  return h+'<div class="svp-g one">'+L.map(function(s){var a=ath(s.a),sc=[['Uyku',s.sleep,' sa',null],['Yorgunluk',s.fat,'/10',s.fat],['Kas ağrısı',s.sore,'/10',s.sore]];
    return '<div class="svp-c"><div class="svp-n">'+esc(a.n)+'</div><div class="svp-r">'+sc.map(function(r){return '<div><small>'+r[0]+'</small>'+val(r[1],r[2],r[3])+'</div>';}).join('')+'</div>'
      +(s.pain.length?painMaps(s)+'<ul>'+s.pain.map(function(p){return '<li><span>'+esc(regLabel(p.k))+'</span><b style="color:'+col(p.v)+'">'+p.v+'/10</b></li>';}).join('')+'</ul>':'<p class="svp-0">Ağrı bildirimi yok</p>')+'</div>';}).join('')+'</div>';
}
function inboxPdf(aid){
  var d=document.getElementById('svp');if(d)d.remove();d=document.createElement('div');d.id='svp';d.innerHTML=svpHtml(inboxDay||today(),aid);document.body.appendChild(d);
  var t=document.title,an=aid&&ath(aid);document.title='Fethiyespor U19 '+(an?an.n+' ':'Takım ')+'Anket Raporu '+trDate(inboxDay||today());document.body.classList.add('pr-sv');
  var done=function(){document.body.classList.remove('pr-sv');var e=document.getElementById('svp');if(e)e.remove();document.title=t;};
  window.addEventListener('afterprint',done,{once:true});
  try{window.print();}catch(e){toast('Yazdırma açılamadı. Bilgisayardan dene.');done();}
}
function painMaps(s){
  if(!s.pain||!s.pain.length)return '';
  var d={},sd=[];s.pain.forEach(function(p){d[p.k]=Math.max(.15,p.v/10);var v=String(p.k).charAt(0);if((v==='F'||v==='B')&&sd.indexOf(v)<0)sd.push(v);});
  sd.sort().reverse();
  if(!sd.length)return '';
  return '<div class="'+(sd.length>1?'two':'')+'" style="margin:8px 0;'+(sd.length>1?'':'max-width:48%;margin-left:auto;margin-right:auto')+'">'+sd.map(function(v){return '<div>'+bodySvg(v,'heat',d)+'</div>';}).join('')+'</div>';
}
function vInbox(){
  var h='<h1>Gelen kutusu</h1>';
  var n=unseenN();
  if(!inboxDay)inboxDay=today();
  var dayAll=SV().filter(function(s){return s.d===inboxDay;}),dayPain=dayAll.filter(function(s){return s.pain.length;});
  var cnt={},seen={};
  dayAll.forEach(function(s){s.pain.forEach(function(p){var u=s.a+'|'+p.k;if(!seen[u]){seen[u]=1;cnt[p.k]=(cnt[p.k]||0)+1;}});});
  var mx=Math.max.apply(null,Object.keys(cnt).map(function(k){return cnt[k]}).concat([1])),heat={};Object.keys(cnt).forEach(function(k){heat[k]=cnt[k]/mx});
  var top=Object.keys(cnt).sort(function(a,b){return cnt[b]-cnt[a]}).slice(0,5);
  function avg(k){var v=dayAll.map(function(s){return s[k]}).filter(function(x){return x!=null&&!isNaN(x)});return v.length?{m:v.reduce(function(a,b){return a+b},0)/v.length,n:v.length}:null;}
  function fmt(x){return (Math.round(x*10)/10).toString().replace('.',',');}
  var hm='';
  if(dayAll.length){
    var av1=[['Yorgunluk',avg('fat'),'/10'],['Kas ağrısı',avg('sore'),'/10'],['Uyku',avg('sleep'),' sa']].filter(function(r){return r[1];});
    hm+='<h3 class="ct">'+esc(dlabel(inboxDay))+' ağrı haritası</h3>';
    if(top.length)hm+='<div class="two"><div>'+bodySvg('F','heat',heat)+'</div><div>'+bodySvg('B','heat',heat)+'</div></div>'+top.map(function(k){return '<div class="rank"><div class="top"><span>'+esc(regLabel(k))+'</span><b>'+cnt[k]+' sporcu</b></div></div>'}).join('');
    else hm+='<p class="dim">Bu gün ağrı işaretlenmemiş.</p>';
    if(av1.length)hm+='<h3 class="ct" style="margin-top:14px">Günün ortalaması</h3><div class="svsc">'+av1.map(function(r){var c=r[0]==='Uyku'?'':(r[1].m>=7?'c-bad':r[1].m>=4?'c-warn':'c-low');return '<div class="svr"><span>'+r[0]+' <small class="dim">('+r[1].n+' sporcu)</small></span><b class="'+c+'">'+fmt(r[1].m)+'<small>'+r[2]+'</small></b></div>';}).join('')+'</div>';
  }
  var other=SV().filter(function(s){return s.d!==inboxDay&&s.pain.length&&!s.seen;}),oLast=other.reduce(function(m,s){return s.d>m?s.d:m;},'');
  h+='<div class="dbar"><button class="btn small ghost" aria-label="Önceki gün" onclick="inboxDay=dAdd(inboxDay,-1);render()">◀</button><label class="dpick"><b>'+esc(dlabel(inboxDay))+'</b><input type="date" value="'+inboxDay+'" onchange="if(this.value){inboxDay=this.value;render();}"></label><button class="btn small ghost" aria-label="Sonraki gün" onclick="inboxDay=dAdd(inboxDay,1);render()">▶</button>'+(inboxDay!==today()?'<button class="btn small" onclick="inboxDay=today();render()">Bugün</button>':'')+'</div>';
  h+='<div class="row" style="margin:8px 0 0"><button class="btn small ghost" onclick="inboxPdf()">Takım raporu PDF</button></div>';
  h+='<p class="dim" style="margin:6px 0">'+dayAll.length+' anket · '+dayPain.length+' ağrı</p>';
  h+=noSurveyBlock(inboxDay);
  if(other.length)h+='<button class="btn small ghost" style="margin:0 0 8px" onclick="inboxDay=\''+oLast+'\';render()">Başka günde '+other.length+' yeni ağrı var</button>';
  h+='<div class="row" style="margin:12px 0 6px"><button class="btn small'+(inboxAll?' ghost':'')+'" onclick="inboxAll=false;render()">Ağrı bildirimleri</button><button class="btn small'+(inboxAll?'':' ghost')+'" onclick="inboxAll=true;render()">Tüm anketler</button>'+(n?'<button class="btn small ghost" onclick="markAll()">Hepsini görüldü yap</button>':'')+'</div>';
  var list=dayAll.filter(function(s){return inboxAll||s.pain.length}).sort(function(x,y){return (x.seen-y.seen)||(String(ath(x.a)&&ath(x.a).n).localeCompare(String(ath(y.a)&&ath(y.a).n)))});
  if(!list.length)return h+'<div class="empty"><p>'+(inboxAll?'Bu gün anket gelmemiş.':'Bu gün ağrı bildirimi yok.')+'</p></div>'+hm;
  h+='<div class="list">'+list.map(function(s){var a=ath(s.a);if(!a)return '';var fl=flags(s),load=s.rpe!=null&&s.dur?Math.round(s.rpe*s.dur):null;
    return '<div class="rank" style="'+(s.seen?'':'border-left:4px solid var(--bad);padding-left:10px')+'"><div class="top"><span class="who">'+av(a,36)+'<span><b>'+esc(a.n)+'</b><br><span class="dim">'+dlabel(s.d)+'</span></span></span>'+'<span style="text-align:right">'+(s.ct?'<span class="dim" style="font-size:12px">'+svTime(s.ct)+'</span><br>':'')+(s.seen?'<span class="dim">Görüldü</span>':'<span class="chip c-bad">Yeni</span>')+'</span></div>'
    +painMaps(s)+svScores(s)
    +(s.pain.length?'<div class="row" style="gap:6px">'+s.pain.map(function(p){return '<span class="chip '+(p.v>=7?'c-bad':p.v>=4?'c-warn':'c-low')+'">'+esc(regLabel(p.k))+' '+p.v+'/10</span>'}).join('')+'</div>':'')
    +(fl.length?'<p style="margin:6px 0 0"><b class="c-bad">'+fl.join(', ')+'</b></p>':'')
    +'<div class="row" style="margin-top:8px">'+(s.seen?'':'<button class="btn small" onclick="markSeen(\''+s.id+'\')">Görüldü</button>')+'<button class="btn small ghost" onclick="go(\'profile\',\''+a.id+'\')">Profile git</button><button class="btn small ghost" onclick="inboxPdf(\''+a.id+'\')">Kişisel PDF</button></div></div>';}).join('')+'</div>'+hm;
  return h;
}

