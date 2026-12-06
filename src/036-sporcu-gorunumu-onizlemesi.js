// ---- Sporcu görünümü önizlemesi
/* Sporcu: Testlerim sekmeli. Sekmeden test seçilir, son değer + değişim + geçmiş gösterilir. */
var athTab='';
function athTests(a){
  var gs=[],all=[];
  T.forEach(function(g){var ks=g.m.filter(function(k){return !(typeof hideK==='function'&&hideK(k))&&series(a.id,k).length;});if(ks.length){gs.push({n:g.n,ks:ks});ks.forEach(function(k){all.push(k);});}});
  if(!gs.length)return '<p class="dim">Henüz test sonucu yok.</p>';
  if(all.indexOf(athTab)<0)athTab=all[0];
  var k=athTab;
  var h='<label for="ath-tsel" class="dim" style="display:block;margin:12px 0 6px;font-size:13px">Ölçüm</label><select id="ath-tsel" class="tsel" onchange="athTab=this.value;render()">'+gs.map(function(g){return '<optgroup label="'+esc(g.n)+'">'+g.ks.map(function(x){return '<option value="'+x+'"'+(x===k?' selected':'')+'>'+esc(M[x][0])+'</option>';}).join('')+'</optgroup>';}).join('')+'</select>';
  var sr=series(a.id,k),last=sr[sr.length-1],prev=sr.length>1?sr[sr.length-2]:null,dh='';
  if(prev){var dl=last.v-prev.v,good=M[k][2]==='high'?dl>0:M[k][2]==='low'?dl<0:null,cls=Math.abs(dl)<1e-9||good===null?'flat':good?'good':'bad',pc=prev.v?dl/prev.v*100:0;
    dh='<div class="d '+cls+'">'+(dl>0?'+':'')+dl.toFixed(M[k][3])+' '+M[k][1]+' ('+(pc>0?'+':'')+pc.toFixed(1)+'%) önceki teste göre</div>';}
  h+='<div class="m"><div class="l">'+M[k][0]+'<br><span class="dim">'+trDate(last.d)+'</span></div><div class="v"><span class="num">'+fmt(k,last.v)+'</span><small>'+M[k][1]+'</small></div>'+sparkline(sr,k)+dh+'</div>';
  h+='<div class="athh"><b>Geçmiş</b>'+sr.slice().reverse().map(function(x){return '<div class="row" style="justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--line)"><span class="dim">'+trDate(x.d)+'</span><span><b>'+fmt(k,x.v)+'</b> <small class="dim">'+M[k][1]+'</small></span></div>';}).join('')+'</div>';
  return h;
}
(function(){var st=document.createElement('style');st.textContent='.tsel{width:100%;font:inherit;font-size:15px;padding:12px 14px;border-radius:10px;border:1.5px solid var(--line);background:var(--surface);color:var(--ink);margin-bottom:10px}.ttabs{display:flex;gap:8px;overflow-x:auto;-webkit-overflow-scrolling:touch;margin:12px 0 8px;padding-bottom:4px}.ttabs .btn{white-space:nowrap;flex:0 0 auto}.athh{margin:2px 0 18px;font-size:14px}.athh>b{display:block;font-size:13px;margin:6px 0 2px}';document.head.appendChild(st);})();
function vPrev(){
  var a=ath(selA);if(!a){view='athletes';return vAthletes();}
  var p=perm(a),so=db.athletes.slice().sort(byname),h='<button class="back" onclick="go(\'profile\',\''+a.id+'\')">Profile dön</button><h1>Sporcu erişimi</h1><p class="sub">İzinleri ayarla, sporcunun ne göreceğini aşağıda izle</p>';
  h+='<label for="pa">Sporcu</label><select id="pa" onchange="selA=this.value;painSel={};svState=newSv();render()">'+so.map(function(x){return '<option value="'+x.id+'"'+(x.id===a.id?' selected':'')+'>'+esc(x.n)+'</option>'}).join('')+'</select>';
  h+='<div class="form"><b>Bu sporcunun göreceği veriler</b>'+CAT.map(function(c){return '<label class="chk"><input type="checkbox" '+(p[c[0]]?'checked':'')+' onchange="setPerm(\''+a.id+'\',\''+c[0]+'\',this.checked)">'+c[1]+'</label>'}).join('')+'<p class="dim" style="margin:12px 0 0">Varsayılan: yalnızca program, anket ve testler açık. Risk ve sakatlık bilgisi sen açana kadar kapalı kalır.</p></div>';
  h+='<div class="alert" style="border-color:var(--accent)"><b>Önizleme:</b> '+esc(a.n)+' sporcu girişinde aşağıdakini görür. Bu gerçek bir giriş değildir. Gerçek sürümde izinler veritabanı kuralı olarak uygulanır.</div>';
  var any=false,body='';
  if(p.prog){any=true;var dt=dayDate(prevDay),ex=exFor(a,prevDay),dd=P()[prevDay],dn=ex.filter(function(e){return DN()[a.id+'|'+dt+'|'+e.id]}).length;
    body=dayTabs(prevDay,'setPV')+(dd&&dd.title?'<p class="dim" style="margin:0 0 6px">'+esc(dd.title)+'</p>':'')+(ex.length?ex.map(function(e){return '<div class="rank"><div class="top"><label class="chk" style="margin:0"><input type="checkbox" '+(DN()[a.id+'|'+dt+'|'+e.id]?'checked':'')+' onchange="toggleDone(\''+a.id+'\',\''+dt+'\',\''+e.id+'\')"><span>'+esc(e.n)+'</span></label>'+vidLink(e)+'</div><div class="dim" style="margin-left:32px">'+((e.sets?esc(e.sets)+(e.reps?' x ':''):'')+(e.reps?esc(e.reps):(e.sets?'':'-')))+(e.note?', '+esc(e.note):'')+'</div></div>'}).join('')+'<p class="dim" style="margin:8px 0 0">'+dn+' / '+ex.length+' tamamlandı</p>':'<p class="dim">'+DF[prevDay]+' için program yok.</p>');
    h+=sec('Programım ('+DF[prevDay]+')',body);}
  if(p.survey){any=true;h+=sec('Günlük anket',surveyForm(a));var rr=readiness(a.id);if(rr){var rb=rdyBand(rr.score);h+=sec('Hazır-olma skorum','<div class="m" style="grid-template-columns:1fr auto"><div class="l"><span class="chip '+rb[1]+'">'+rb[0]+'</span> <span class="dim">'+trDate(rr.d)+'</span></div><div class="v"><span class="num">'+rr.score+'</span><small>/100</small></div></div>');}}
  if(p.tests){any=true;h+=sec('Testlerim',athTests(a));}
  if(p.gps){any=true;var lg2=db.gps.filter(function(g){return g.a===a.id}).sort(function(x,y){return x.d<y.d?1:-1}),l7=lg2.filter(function(g){return dnum(g.d)>dnum(today())-7&&g.td!=null}).reduce(function(x,g){return x+g.td},0);
    h+=sec('GPS özetim',lg2.length?'<p style="margin:6px 0">Son 7 günde Total Distance: <b>'+n0(l7)+' m</b></p>'+gtab(lg2.slice(0,3)):'<p class="dim">Henüz GPS verisi yok.</p>');}
  if(p.load){any=true;var e1=ewma(a.id,'td');h+=sec('Yük ve risk',e1&&e1.r!=null?'<div class="m" style="grid-template-columns:1fr auto"><div class="l">ACWR (Total Distance)<br><span class="chip '+band(e1)[1]+'">'+band(e1)[0]+'</span></div><div class="v"><span class="num">'+(e1.n<28?'-':e1.r.toFixed(2))+'</span></div></div>':'<p class="dim">Henüz yük verisi yok.</p>');}
  if(p.inj){any=true;if(isInj(a)){var ic=injCalc(a);h+=sec('Sakatlık ve rehabilitasyon','<p style="margin:6px 0">'+esc(a.inj.type)+', '+trDate(a.inj.date)+'. Aşama: <b>'+STG[a.inj.stage]+'</b></p><div class="tw"><table class="tb" style="min-width:300px"><tbody>'+ic.crit.map(function(x){return '<tr><td>'+x.n+'</td><td class="'+(x.ok?'c-ok':x.ok===false?'c-warn':'dim')+'">'+(x.ok?'Sağlandı':x.ok===false?'Bekliyor':'Veri yok')+'</td></tr>'}).join('')+'</tbody></table></div>');}else h+=sec('Sakatlık ve rehabilitasyon','<p class="dim">Aktif sakatlık kaydı yok.</p>');}
  if(!any)h+='<div class="empty"><p>Bu sporcuya henüz hiçbir veri izni verilmedi.</p></div>';
  return h;
}

