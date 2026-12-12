// ---- Vücut haritası
var REG=[];
function reg1(v,key,l,cx,cy,rx,ry){REG.push({k:v+key,l:l,v:v,cx:cx,cy:cy,rx:rx,ry:ry});}
function reg2(v,key,l,cx,cy,rx,ry){var a=v==='F'?'R':'L',b=v==='F'?'L':'R';REG.push({k:v+key+'_'+a,l:(a==='R'?'Sağ ':'Sol ')+l,v:v,cx:cx,cy:cy,rx:rx,ry:ry});REG.push({k:v+key+'_'+b,l:(b==='R'?'Sağ ':'Sol ')+l,v:v,cx:200-cx,cy:cy,rx:rx,ry:ry});}
reg1('F','neck','Boyun (ön)',100,56,13,9);reg2('F','omuz','omuz (ön)',62,78,16,12);reg2('F','gogus','göğüs',84,100,16,15);reg1('F','karin','Karın',100,140,22,22);reg2('F','biseps','üst kol (biseps)',48,114,10,22);reg2('F','onkol','önkol',40,162,8,22);reg2('F','quad','ön uyluk (kuadriseps)',80,232,14,32);reg2('F','kasik','kasık (adduktör)',89,188,9,15);reg2('F','diz','diz',80,277,11,9);reg2('F','kaval','kaval (ön baldır)',79,313,9,22);reg2('F','ayak','ayak bileği',78,347,8,8);
reg1('B','trap','Trapez ve boyun',100,64,24,12);reg1('B','ustsirt','Üst sırt',100,100,30,20);reg2('B','omuz','omuz (arka)',62,80,16,12);reg2('B','triseps','arka kol (triseps)',48,114,10,22);reg1('B','bel','Bel',100,144,22,16);reg2('B','kalca','kalça (gluteal)',86,186,16,16);reg2('B','hamstring','arka uyluk (hamstring)',80,240,14,32);reg2('B','baldir','baldır',79,306,11,24);reg2('B','asil','aşil',78,346,6,9);
function regLabel(k){var r=REG.filter(function(x){return x.k===k})[0];return r?r.l:k;}
function bodySvg(v,mode,data){
  var s='<svg viewBox="0 0 200 360" width="100%" role="img" aria-label="'+(v==='F'?'Ön':'Arka')+' vücut haritası" style="display:block;max-width:260px;margin:0 auto"><g style="fill:var(--surface);stroke:var(--line);stroke-width:1.5"><circle cx="100" cy="28" r="18"/><rect x="68" y="50" width="64" height="126" rx="20"/><rect x="36" y="64" width="22" height="116" rx="10"/><rect x="142" y="64" width="22" height="116" rx="10"/><rect x="70" y="168" width="28" height="186" rx="13"/><rect x="102" y="168" width="28" height="186" rx="13"/></g>';
  REG.forEach(function(r){if(r.v!==v)return;
    var on=mode==='pick'?data[r.k]!=null:(data[r.k]||0)>0,op=mode==='pick'?(on?.28+data[r.k]/10*.4:.02):(on?.15+data[r.k]*.7:.02);
    s+='<ellipse cx="'+r.cx+'" cy="'+r.cy+'" rx="'+r.rx+'" ry="'+r.ry+'" style="fill:var(--bad);fill-opacity:'+op.toFixed(2)+';stroke:'+(on?'var(--bad)':'var(--line)')+';stroke-width:1;'+(mode==='pick'?'cursor:pointer':'')+'"'+(mode==='pick'?' tabindex="0" role="button" aria-pressed="'+on+'" aria-label="'+esc(r.l)+'" onclick="togglePain(\''+r.k+'\')" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();togglePain(\''+r.k+'\')}"':'')+'/>';
    if(mode==='pick'&&on)s+='<circle cx="'+r.cx+'" cy="'+r.cy+'" r="5" style="fill:var(--bad);pointer-events:none"/>';
  });
  return s+'</svg>';
}
var painSel={},painV='F';
function newSv(){return {rpe:null,dur:'',sleep:'',fat:null,sore:null};}
var svState=newSv();
function togglePain(k){if(painSel[k]!=null)delete painSel[k];else painSel[k]=5;render();}
function setPain(k,v){painSel[k]=parseInt(v,10);render();}
function svSet(n,v){svState[n]=svState[n]===v?null:v;render();}
function scale(n,a,b){var o='<div class="svg5">';for(var i=a;i<=b;i++)o+='<button class="btn small'+(svState[n]===i?'':' ghost')+'" aria-pressed="'+(svState[n]===i)+'" onclick="svSet(\''+n+'\','+i+')">'+i+'</button>';return o+'</div>';}
function surveyForm(a){
  var td=SV().filter(function(x){return x.a===a.id&&x.d===today()})[0],h='';
  function card(t,hint,body){return '<div class="svc"><div class="svt">'+t+'</div>'+(hint?'<div class="svh">'+hint+'</div>':'')+body+'</div>';}
  if(td)h+='<div class="svok"><i class="svck">✓</i><div><b>Teşekkürler, anketin kaydedildi</b><span>Antrenörüne iletildi. İyi antrenmanlar!</span></div></div>';
  h+=card('Uyku','Dün gece kaç saat uyudun? Örn. 7,5','<input id="sv-s" inputmode="decimal" placeholder="Saat" value="'+esc(svState.sleep)+'" onchange="svState.sleep=this.value">');
  h+=card('Yorgunluk','1 az, 10 çok',scale('fat',1,10));
  h+=card('Genel kas ağrısı','1 az, 10 çok',scale('sore',1,10));
  var pb='<div class="svseg"><button class="btn small'+(painV==='F'?'':' ghost')+'" onclick="painV=\'F\';render()">Ön</button><button class="btn small'+(painV==='B'?'':' ghost')+'" onclick="painV=\'B\';render()">Arka</button></div><div class="svmap">'+bodySvg(painV,'pick',painSel)+'</div>';
  var ks=Object.keys(painSel);
  if(ks.length)pb+='<div style="margin-top:10px">'+ks.map(function(k){return '<div class="row" style="justify-content:space-between;border-bottom:1px solid var(--line);padding:8px 0"><span>'+esc(regLabel(k))+'</span><span class="row" style="gap:6px"><select aria-label="Ağrı şiddeti" style="width:80px;min-height:38px" onchange="setPain(\''+k+'\',this.value)">'+[1,2,3,4,5,6,7,8,9,10].map(function(i){return '<option'+(i===painSel[k]?' selected':'')+'>'+i+'</option>'}).join('')+'</select><button class="btn small ghost" onclick="togglePain(\''+k+'\')">Kaldır</button></span></div>'}).join('')+'<p class="dim" style="margin:6px 0 0">Şiddet: 1 hafif, 10 çok şiddetli.</p></div>';
  h+=card('Ağrı hissettiğin yerler','Ağrılı bölgeye dokun',pb);
  return h+'<div style="margin-top:16px"><button class="btn svsend" onclick="submitSurvey()">Anketi gönder</button></div>';
}
(function(){var st=document.createElement('style');st.textContent='.svc{padding:14px;margin:0 0 12px;border-radius:14px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.09)}.svt{font-size:15px;font-weight:700}.svh{font-size:12px;color:var(--muted);margin:2px 0 10px}.svg5{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}.svg5 .btn{min-width:0;padding:10px 0}.svg5 .btn:not(.ghost){background:var(--accent);color:#fff;border-color:var(--accent)}.svseg{display:flex;gap:8px;margin-bottom:8px}.svmap{display:flex;justify-content:center}.svmap svg,.svmap>div{max-width:210px!important}.svok{display:flex;align-items:center;gap:14px;padding:16px;margin:0 0 12px;border-radius:14px;background:rgba(62,207,142,.12);border:1px solid rgba(62,207,142,.35)}.svck{flex:none;width:36px;height:36px;border-radius:50%;background:#3ecf8e;color:#0b1f17;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:20px;font-weight:800}.svok b{display:block;color:#3ecf8e;font-size:15px}.svok span{display:block;font-size:12px;color:var(--muted);margin-top:2px;line-height:1.4}.svsend{width:100%;padding:14px 0;font-size:15px!important;font-weight:700!important}';document.head.appendChild(st);})();
function submitSurvey(){
  var a=ath(selA),s=svState,dur=NaN,sl=parseFloat(String(s.sleep).replace(',','.')),pain=Object.keys(painSel).map(function(k){return {k:k,v:painSel[k]}});
  if(!isFinite(sl)&&s.fat==null&&s.sore==null&&!pain.length){toast('En az bir alanı doldur.');return;}
  var rec={id:uid(),a:a.id,d:today(),ct:new Date().toISOString(),rpe:null,dur:null,sleep:isFinite(sl)?sl:null,fat:s.fat,sore:s.sore,pain:pain,seen:false};
  db.surveys=SV().filter(function(x){return !(x.a===a.id&&x.d===rec.d)});db.surveys.push(rec);
  svState=newSv();painSel={};save();render();try{window.scrollTo({top:0,behavior:'smooth'});}catch(e){}toast('Anket gönderildi, antrenörüne iletildi');
}

