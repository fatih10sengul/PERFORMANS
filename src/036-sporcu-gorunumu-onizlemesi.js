// ---- Sporcu görünümü önizlemesi
/* Sporcu: Testlerim sekmeli. Sekmeden test seçilir, son değer + değişim + geçmiş gösterilir. */
var athOp={},athSec='Sprint';
function athTg(k,o){athOp[k]=!!o;}
var ATH6=[['Sprint',['Sprint 10-20-30 m']],['Sıçrama',['CMJ','SJ','DJ','Hop test','Tek bacak uzun atlama (hop)','Tek bacak hop','Çift ayak uzun atlama (hop)']],['Çeviklik',['5-0-5 çeviklik']],['Hız ve dayanıklılık',['Maksimum sprint hızı','30-15 IFT','MAS (aerobik hız)']],['RSA',['Tekrarlı sprint 12×20 m']],['Vücut ölçüleri',['Vücut ölçüleri']]];
function athTests(a){
  var byG={};T.forEach(function(g){var ks=g.m.filter(function(k){return !(typeof hideK==='function'&&hideK(k))&&series(a.id,k).length;});if(ks.length)byG[g.n]=ks;});
  var used={},secs=[];
  ATH6.forEach(function(h){var ks=[];h[1].forEach(function(n){if(byG[n]){used[n]=1;ks=ks.concat(byG[n]);}});secs.push([h[0],ks]);});
  var rest=[];Object.keys(byG).forEach(function(n){if(!used[n])rest=rest.concat(byG[n]);});if(rest.length)secs.push(['Diğer',rest]);
  if(!secs.some(function(x){return x[1].length;}))return '<p class="dim">Henüz test sonucu yok.</p>';
  var cur=secs.filter(function(x){return x[0]===athSec;})[0]||secs[0];athSec=cur[0];
  var h='<label for="ath-tsel" class="dim" style="display:block;margin:12px 0 6px;font-size:13px">Test bölümü</label><select id="ath-tsel" class="tsel" onchange="athSec=this.value;render()">'+secs.map(function(x){return '<option value="'+esc(x[0])+'"'+(x[0]===cur[0]?' selected':'')+'>'+esc(x[0])+'</option>';}).join('')+'</select>';
  if(!cur[1].length)return h+'<p class="dim" style="margin-top:14px">Bu bölümde henüz test sonucun yok.</p>';
  var _ds={};cur[1].forEach(function(k){var q=series(a.id,k);_ds[q[q.length-1].d]=1;});
  var sameD=Object.keys(_ds).length===1?Object.keys(_ds)[0]:null;
  if(sameD)h+='<div class="dim" style="margin:12px 0 0;font-size:12px">Test tarihi: <b>'+trDate(sameD)+'</b></div>';
  h+='<div class="ah" style="margin-top:8px">'+cur[1].map(function(k){
      var sr=series(a.id,k),last=sr[sr.length-1],prev=sr.length>1?sr[sr.length-2]:null,dh='';
      if(prev){var dl=last.v-prev.v,good=M[k][2]==='high'?dl>0:M[k][2]==='low'?dl<0:null,cls=Math.abs(dl)<1e-9||good===null?'flat':good?'good':'bad',pc=prev.v?dl/prev.v*100:0;
        dh='<span class="d '+cls+'">'+(dl>0?'+':'')+dl.toFixed(M[k][3])+' ('+(pc>0?'+':'')+pc.toFixed(1)+'%)</span>';}
      var mk='m:'+k;
      return '<details class="am"'+(athOp[mk]?' open':'')+' ontoggle="athTg(\''+mk+'\',this.open)"><summary><span class="amn">'+esc(M[k][0])+(sameD?'':'<br><small class="dim">'+trDate(last.d)+'</small>')+'</span><span class="amv"><b>'+fmt(k,last.v)+'</b> <small>'+M[k][1]+'</small><br>'+dh+'</span></summary>'+
        '<div class="athh">'+sr.slice().reverse().map(function(x){return '<div class="row" style="justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--line)"><span class="dim">'+trDate(x.d)+'</span><span><b>'+fmt(k,x.v)+'</b> <small class="dim">'+M[k][1]+'</small></span></div>';}).join('')+'</div></details>';
    }).join('')+'</div><p class="dim" style="margin:8px 0 0;font-size:12px">Bir teste dokununca geçmiş değerlerin açılır.</p>';
  return h;
}
(function(){var st=document.createElement('style');st.textContent='.ah{border:1.5px solid var(--line);border-radius:12px;background:var(--surface);margin:0 0 10px;overflow:hidden}.ah>summary{padding:15px 16px;font-weight:700;font-size:16px;cursor:pointer;list-style:none;display:flex;justify-content:space-between;align-items:center}.ah>summary::-webkit-details-marker{display:none}.ah>summary::after{content:"+";font-size:20px;color:var(--muted)}.ah[open]>summary::after{content:"−"}.ah[open]>summary{border-bottom:1px solid var(--line)}.am{border-bottom:1px solid var(--line)}.am:last-child{border-bottom:0}.am>summary{display:flex;justify-content:space-between;gap:10px;padding:12px 16px;list-style:none;cursor:pointer;align-items:center}.am>summary::-webkit-details-marker{display:none}.am .amn{font-size:14px}.am .amv{text-align:right;font-size:15px}.am .amv b{font-size:18px}.am .amv .d{font-size:12px}.am .athh{margin:0;padding:2px 16px 8px}.am .athh>.row{padding:8px 0!important}.am .athh>.row:last-child{border-bottom:0!important}.tsel{width:100%;font:inherit;font-size:15px;padding:12px 14px;border-radius:10px;border:1.5px solid var(--line);background:var(--surface);color:var(--ink);margin-bottom:10px}.ttabs{display:flex;gap:8px;overflow-x:auto;-webkit-overflow-scrolling:touch;margin:12px 0 8px;padding-bottom:4px}.ttabs .btn{white-space:nowrap;flex:0 0 auto}.athh{margin:2px 0 18px;font-size:14px}.athh>b{display:block;font-size:13px;margin:6px 0 2px}';document.head.appendChild(st);})();
function gpsNote(){
  var N=[['Total Dist.','Seansta koştuğun toplam mesafe (metre).'],['HSR','Yüksek hızlı koşu. 20 km/sa üstünde koştuğun mesafe.'],['Sprint','25 km/sa üstünde koştuğun mesafe.'],['PL','Player load. Kaslarına binen toplam yük.'],['ACC / DEC','Ani hızlanma ve yavaşlama sayısı (3 m/sn² üstü).'],['Sprint sayısı','Seansta yaptığın sprint adedi.'],['HRV','Kalp atış değişkenliği. Toparlanma durumunu gösterir.'],['Avg HR','Seans boyunca ortalama nabzın.'],['Max Speed','Seansta ulaştığın en yüksek hız (km/sa).'],['Hafta toplamı','Mesafe ve yük değerleri toplanır. HRV ve Avg HR ortalaması alınır. Max Speed haftanın en yükseğidir.']];
  return '<div style="margin-top:14px;padding-top:10px;border-top:1px solid var(--line)"><div class="dim" style="font-size:12px;font-weight:700;margin-bottom:6px">Tablodaki terimler</div>'+N.map(function(x){return '<div class="dim" style="font-size:12px;line-height:1.5;margin:3px 0"><b style="color:var(--ink)">'+x[0]+':</b> '+x[1]+'</div>';}).join('')+'</div>';
}
function progEx(a,dt,e,i){
  var done=!!DN()[a.id+'|'+dt+'|'+e.id],sets=(e.sets||'').toString().trim(),reps=(e.reps||'').toString().trim(),note=(e.note||'').replace(/Kontrast formatında değil\.?/gi,'').trim().replace(/^[-,\s]+/,'');
  var chips='';
  if(reps.indexOf('→')>-1){chips='<span class="pxc pxf">'+reps.split('→').map(function(x){return esc(x.trim());}).join(' <span class="pxa">→</span> ')+'</span>';}
  else if(sets||reps){chips='<span class="pxc pxs">'+(sets?esc(sets)+(reps?' × ':' set'):'')+(reps?esc(reps):'')+'</span>';}
  var nh='';
  if(note){var parts=note.split(/\s*(Kuvvet|Power):\s*/);
    if(parts.length>2){var pre=parts[0].trim();if(pre)nh+='<div class="pxn">'+esc(pre)+'</div>';for(var k=1;k<parts.length;k+=2)nh+='<div class="pxn"><b class="pxl pxl'+(parts[k]==='Power'?'p':'k')+'">'+parts[k]+'</b> '+esc((parts[k+1]||'').trim())+'</div>';}
    else nh='<div class="pxn">'+esc(note)+'</div>';}
  return '<div class="rank pex'+(done?' pxd':'')+'"><div class="top pxt"><label class="chk" style="margin:0"><input type="checkbox" '+(done?'checked':'')+' onchange="toggleDone(\''+a.id+'\',\''+dt+'\',\''+e.id+'\')"><span class="pxname">'+esc(e.n)+'</span></label><div class="pxv">'+vidLink(e)+'</div></div>'+(chips?'<div class="pxr">'+chips+'</div>':'')+nh+'</div>';
}
(function(){var st=document.createElement('style');st.textContent='.pex{padding:14px;margin-bottom:10px;border-radius:14px}.pxt{display:block!important}.pxname{font-size:15px;font-weight:700;line-height:1.3}.pxv{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0 0 32px}.pxr{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:10px 0 0 32px}.pxc{font-size:12.5px;font-weight:600;padding:4px 10px;border-radius:999px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.12)}.pxs{background:rgba(214,40,57,.18);border-color:rgba(214,40,57,.4)}.pxa{color:var(--muted)}.pxf{border-radius:12px;line-height:1.5;font-weight:500}.pxn{font-size:13px;line-height:1.5;color:var(--muted);margin:8px 0 0 32px}.pxl{font-size:11px;letter-spacing:.06em;text-transform:uppercase;margin-right:4px}.pxlk{color:#e5484d}.pxlp{color:#3ecf8e}.pxd .pxname{opacity:.55;text-decoration:line-through}.pxd .pxn,.pxd .pxr{opacity:.55}';document.head.appendChild(st);})();
function vPrev(){
  var a=ath(selA);if(!a){view='athletes';return vAthletes();}
  var p=perm(a),so=db.athletes.slice().sort(byname),h='<button class="back" onclick="go(\'profile\',\''+a.id+'\')">Profile dön</button><h1>Sporcu erişimi</h1><p class="sub">İzinleri ayarla, sporcunun ne göreceğini aşağıda izle</p>';
  h+='<label for="pa">Sporcu</label><select id="pa" onchange="selA=this.value;painSel={};svState=newSv();render()">'+so.map(function(x){return '<option value="'+x.id+'"'+(x.id===a.id?' selected':'')+'>'+esc(x.n)+'</option>'}).join('')+'</select>';
  h+='<div class="form"><b>Bu sporcunun göreceği veriler</b>'+CAT.map(function(c){return '<label class="chk"><input type="checkbox" '+(p[c[0]]?'checked':'')+' onchange="setPerm(\''+a.id+'\',\''+c[0]+'\',this.checked)">'+c[1]+'</label>'}).join('')+'<p class="dim" style="margin:12px 0 0">Varsayılan: yalnızca program, anket ve testler açık. Risk ve sakatlık bilgisi sen açana kadar kapalı kalır.</p></div>';
  h+='<div class="alert" style="border-color:var(--accent)"><b>Önizleme:</b> '+esc(a.n)+' sporcu girişinde aşağıdakini görür. Bu gerçek bir giriş değildir. Gerçek sürümde izinler veritabanı kuralı olarak uygulanır.</div>';
  var any=false,body='';
  if(p.prog){any=true;var dt=dayDate(prevDay),ex=exFor(a,prevDay),dd=P()[prevDay],dn=ex.filter(function(e){return DN()[a.id+'|'+dt+'|'+e.id]}).length;
    body=dayTabs(prevDay,'setPV')+(ex.length?ex.map(function(e,ei){return progEx(a,dt,e,ei);}).join('')+'<p class="dim" style="margin:8px 0 0">'+dn+' / '+ex.length+' tamamlandı</p>':'<p class="dim">'+DF[prevDay]+' için program yok.</p>');
    h+=sec('Programım ('+DF[prevDay]+')',body);}
  if(p.survey){any=true;h+=sec('Günlük anket',surveyForm(a));var rr=readiness(a.id);if(rr){var rb=rdyBand(rr.score);h+=sec('Hazır-olma skorum','<div class="m" style="grid-template-columns:1fr auto"><div class="l"><span class="chip '+rb[1]+'">'+rb[0]+'</span> <span class="dim">'+trDate(rr.d)+'</span></div><div class="v"><span class="num">'+rr.score+'</span><small>/100</small></div></div>');}}
  if(p.tests){any=true;h+=sec('Testlerim',athTests(a));}
  if(p.gps){any=true;var lg2=db.gps.filter(function(g){return g.a===a.id}).sort(function(x,y){return x.d<y.d?1:-1}),l7=lg2.filter(function(g){return dnum(g.d)>dnum(today())-7&&g.td!=null}).reduce(function(x,g){return x+g.td},0);
    h+=sec('GPS özetim',lg2.length?'<p style="margin:6px 0">Son 7 günde Total Distance: <b>'+n0(l7)+' m</b></p>'+gtab(lg2.slice(0,3))+gpsNote():'<p class="dim">Henüz GPS verisi yok.</p>');}
  if(p.load){any=true;var e1=ewma(a.id,'td');h+=sec('Yük ve risk',e1&&e1.r!=null?'<div class="m" style="grid-template-columns:1fr auto"><div class="l">ACWR (Total Distance)<br><span class="chip '+band(e1)[1]+'">'+band(e1)[0]+'</span></div><div class="v"><span class="num">'+(e1.n<28?'-':e1.r.toFixed(2))+'</span></div></div>':'<p class="dim">Henüz yük verisi yok.</p>');}
  if(p.inj){any=true;if(isInj(a)){var ic=injCalc(a);h+=sec('Sakatlık ve rehabilitasyon','<p style="margin:6px 0">'+esc(a.inj.type)+', '+trDate(a.inj.date)+'. Aşama: <b>'+STG[a.inj.stage]+'</b></p><div class="tw"><table class="tb" style="min-width:300px"><tbody>'+ic.crit.map(function(x){return '<tr><td>'+x.n+'</td><td class="'+(x.ok?'c-ok':x.ok===false?'c-warn':'dim')+'">'+(x.ok?'Sağlandı':x.ok===false?'Bekliyor':'Veri yok')+'</td></tr>'}).join('')+'</tbody></table></div>');}else h+=sec('Sakatlık ve rehabilitasyon','<p class="dim">Aktif sakatlık kaydı yok.</p>');}
  if(!any)h+='<div class="empty"><p>Bu sporcuya henüz hiçbir veri izni verilmedi.</p></div>';
  return h;
}

