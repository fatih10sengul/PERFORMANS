// ---- Program (antrenör)
var progDay=wd(today()),progFilter='',prevDay=wd(today());
function setPD(k){progDay=k;render();} function setPV(k){prevDay=k;render();}
function vProg(){
  var dd=P()[progDay]||(P()[progDay]={title:'',ex:[]}),h='<h1>Program</h1><p class="sub">Antrenman öncesi fitness, haftalık tekrar eden plan</p>'+dayTabs(progDay,'setPD');
  h+='<label for="pt">'+DF[progDay]+' bloğunun adı</label><input id="pt" value="'+esc(dd.title||'')+'" placeholder="Örn. Antrenman öncesi fitness, 20 dk" onchange="P()[progDay].title=this.value;save()">';
  h+='<label for="pf">Görünüm</label><select id="pf" onchange="progFilter=this.value;render()"><option value="">Tüm egzersizler</option>'+POS.map(function(x){return '<option'+(x===progFilter?' selected':'')+'>'+x+'</option>'}).join('')+'</select>';
  var list=dd.ex.filter(function(e){return !progFilter||e.g==='all'||e.g===progFilter||(ath(e.g)&&ath(e.g).p===progFilter)});
  h+='<div class="list" style="margin-top:14px">'+(list.length?list.map(function(e){return '<div class="rank"><div class="top"><span><b>'+esc(e.n)+'</b><br><span class="dim">'+((e.sets?esc(e.sets)+(e.reps?' x ':''):'')+(e.reps?esc(e.reps):(e.sets?'':'-')))+', '+esc(gLabel(e.g))+'</span></span><span class="vch">'+vidLink(e)+'</span></div>'+(e.note?'<div class="dim" style="margin-top:4px">'+esc(e.note)+'</div>':'')+'<div style="margin-top:8px"><button class="btn small danger" onclick="delEx(\''+e.id+'\')">'+(pendingDel==='ex'+e.id?'Silmeyi onayla':'Sil')+'</button></div></div>'}).join(''):'<div class="empty"><p>Bu gün için egzersiz yok.</p></div>')+'</div>';
  h+='<div class="form"><b>Egzersiz ekle</b><label for="ex-n">Egzersiz adı</label><input id="ex-n"><div class="two"><div><label for="ex-s">Set</label><input id="ex-s" inputmode="numeric" placeholder="3"></div><div><label for="ex-r">Tekrar veya süre</label><input id="ex-r" placeholder="12 ya da 30 sn"></div></div><label for="ex-u">Video bağlantısı (isteğe bağlı)</label><input id="ex-u" inputmode="url" placeholder="https://..."><label for="ex-g">Kime</label><select id="ex-g"><option value="all">Tüm takım</option>'+POS.map(function(x){return '<option>'+x+'</option>'}).join('')+db.athletes.slice().sort(byname).map(function(a){return '<option value="'+a.id+'">'+esc(a.n)+' (kişiye özel)</option>'}).join('')+'</select><label for="ex-t">Not</label><input id="ex-t"><div class="row" style="margin-top:14px"><button class="btn" onclick="addEx()">Egzersizi ekle</button></div></div>';
  var tdy=today(),tk=wd(tdy),rows=db.athletes.map(function(a){var ex=exFor(a,tk);return {a:a,n:ex.length,d:ex.filter(function(e){return DN()[a.id+'|'+tdy+'|'+e.id]}).length}}).filter(function(r){return r.n>0}).sort(function(x,y){return x.d/x.n-y.d/y.n});
  if(rows.length)h+=sec('Bugünün tamamlanması ('+DF[tk]+')',rows.map(function(r){return '<div class="rank"><div class="top"><span>'+esc(r.a.n)+'</span><span><b>'+r.d+' / '+r.n+'</b></span></div><div class="bar"><i style="width:'+(r.d/r.n*100).toFixed(0)+'%"></i></div></div>'}).join(''));
  return h;
}
function addEx(){
  var n=document.getElementById('ex-n').value.trim(),u=document.getElementById('ex-u').value.trim();
  if(!n){toast('Egzersiz adı gerekli.');return;} if(u&&!/^https?:\/\//i.test(u)){toast('Bağlantı https:// ile başlamalı.');return;}
  var dd=P()[progDay]||(P()[progDay]={title:'',ex:[]});
  dd.ex.push({id:uid(),n:n,sets:document.getElementById('ex-s').value.trim(),reps:document.getElementById('ex-r').value.trim(),url:u,g:document.getElementById('ex-g').value,note:document.getElementById('ex-t').value.trim()});
  save();render();toast('Egzersiz eklendi');
}
function delEx(id){if(pendingDel!=='ex'+id){pendingDel='ex'+id;render();return;}var dd=P()[progDay];dd.ex=dd.ex.filter(function(e){return e.id!==id});pendingDel=null;save();render();toast('Egzersiz silindi');}
function toggleDone(aid,d,eid){var k=aid+'|'+d+'|'+eid;DN()[k]=!DN()[k];save();render();}

