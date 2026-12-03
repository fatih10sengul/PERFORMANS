// ---- Hedef sekmesi
function sahaTgtRow(){var c=sahaC;return SAHAL.find(function(x){return x[3]===c.mt&&x[1]===c.lv&&(x[2]===''||x[2]===c.tt);})||null;}
function sahaTgtRead(){
  var c=sahaC,v=sahaNum('st-n');if(v!=null&&v>0)c.tp=Math.round(v);v=sahaNum('st-r');if(v!=null&&v>=1)c.r=v;
  var e=document.getElementById('st-ow'),f=document.getElementById('st-ol');if(e)c.ow=e.value;if(f)c.ol=f.value;
  sahaSave();clearTimeout(SART);SART=setTimeout(function(){var o=document.getElementById('st-out');if(o){o.innerHTML=sahaTgtOut();sahaFxOut();}},180);
}
function sahaTgtOut(){
  var c=sahaC,T=sahaTgtRow(),h='';
  if(!T){var av=SAHAL.filter(function(x){return x[1]===c.lv;}).map(function(x){return SAHAM[x[3]];}).filter(function(x,i,a){return a.indexOf(x)===i;});
    return '<div class="sl-card"><p style="margin:0">Bu seçim için literatürde değer yok. '+SAHALV[c.lv]+' için olanlar: '+esc(av.join(', '))+'.</p></div>';}
  var A=T[4]*c.tp,d=sahaDim(A,c.r),L=sahaR5(d.L),W=sahaR5(d.W);
  h+='<div class="sl-card sl-hero" data-ck="tgt" data-cat="'+T[0]+'"><div class="sl-big"><span data-cnt="'+T[4]+'" data-k="tapp">'+T[4]+'</span><small> m² / oyuncu</small></div><div class="dim">'+SAHAM[T[3]]+' · '+SAHALV[T[1]]+(T[2]?' · '+SAHAT[T[2]]:'')+(T[5]?' · ±'+T[5]+' m²':'')+' · '+T[6]+' · <span class="chip">'+sahaCat(T[4])+'</span></div></div>';
  h+='<div class="sl-card"><div class="sl-cap" style="margin-top:0">Önerilen saha ölçüsü</div><div class="sl-mid">Boy <span data-cnt="'+L+'" data-k="tl" data-dec>'+sahaD(L)+'</span> × en <span data-cnt="'+W+'" data-k="tw" data-dec>'+sahaD(W)+'</span> m</div><p class="dim" style="margin:4px 0 0;font-size:13px">'+c.tp+' oyuncu × '+T[4]+' m² = '+Math.round(A).toLocaleString('tr')+' m² · boy/en oranı '+sahaD(c.r)+(T[5]?' · aralık (±SS): '+Math.round((T[4]-T[5])*c.tp).toLocaleString('tr')+'–'+Math.round((T[4]+T[5])*c.tp).toLocaleString('tr')+' m²':'')+'</p>';
  if(c.own){var ow=parseFloat(String(c.ow).replace(',','.')),ol=parseFloat(String(c.ol).replace(',','.'));
    if(ow>0&&ol>0){var ap=ow*ol/c.tp,pc=ap/T[4]*100;h+='<p style="margin:10px 0 0">Senin sahan: <b>'+Math.round(ap)+' m² / oyuncu</b> · hedefin <b>%'+Math.round(pc)+'</b>\'i · <span class="chip">'+sahaCat(ap)+'</span>'+(pc<90?' · hedefe ulaşmak için alanı büyüt':pc>110?' · hedefin üstünde, alan küçültülebilir':' · hedefe uygun')+'</p>';}}
  h+='<div class="row" style="margin-top:10px"><button class="btn small" onclick="sahaUse('+L+','+W+')">Bu ölçüyle oyun kur</button></div></div>';
  return h;
}
function sahaUse(L,W){var c=sahaC,o=c.tp-(c.gk?2:0);c.a=Math.max(1,Math.ceil(o/2));c.b=Math.max(1,Math.floor(o/2));c.j=0;c.mode='auto';c.l=L;c.w=W;c.tab='calc';sahaSave();render();window.scrollTo(0,0);}
function sahaTgtTab(){
  var c=sahaC,sel=function(id,k,opts){return '<select id="'+id+'" onchange="sahaSet(\''+k+'\',this.value)">'+opts.map(function(o){return '<option value="'+o[0]+'"'+(o[0]===c[k]?' selected':'')+'>'+esc(o[1])+'</option>';}).join('')+'</select>';};
  var mets=SAHAL.filter(function(x){return x[1]===c.lv;}).map(function(x){return x[3];}).filter(function(x,i,a){return a.indexOf(x)===i;});
  var h='<div class="sl-card"><b>Hedef belirleme</b><p class="dim" style="margin:4px 0 0;font-size:13px">Seçilen ölçütte maç yoğunluğunu kopyalamak için gereken oyuncu başına alan.</p>'+
    '<label for="st-lv">Oyuncu seviyesi</label>'+sel('st-lv','lv',[['y',SAHALV.y+' · Riboli 2022'],['a',SAHALV.a+' · Riboli 2020/2023']])+
    '<label for="st-mt">Hedef ölçüt</label>'+sel('st-mt','mt',mets.map(function(m){return [m,SAHAM[m]];}))+
    (c.lv==='a'&&c.mt!=='tec'?'<label for="st-tt">Oyun türü</label>'+sel('st-tt','tt',[['G',SAHAT.G],['P',SAHAT.P]]):'')+
    '<div class="two"><div><label for="st-n">Toplam oyuncu</label><input id="st-n" type="number" min="2" inputmode="numeric" value="'+c.tp+'" oninput="sahaTgtRead()"></div><div><label for="st-r">Boy / en oranı</label><input id="st-r" inputmode="decimal" value="'+sahaD(c.r)+'" oninput="sahaTgtRead()"></div></div>'+
    '<label class="chk"><input type="checkbox"'+(c.own?' checked':'')+' onchange="sahaSet(\'own\',this.checked)"> Kendi saha ölçümü gir (isteğe bağlı)</label>'+
    (c.own?'<div class="two" id="sl-own"><div><label for="st-ol">Boy (m)</label><input id="st-ol" inputmode="decimal" value="'+esc(c.ol)+'" oninput="sahaTgtRead()"></div><div><label for="st-ow">En (m)</label><input id="st-ow" inputmode="decimal" value="'+esc(c.ow)+'" oninput="sahaTgtRead()"></div></div>':'')+
    '<p class="dim" style="margin:10px 0 0;font-size:13px">Değerler tüm mevkilerin ortalamasıdır. Literatürde merkez orta sahalar daha fazla, stoperler daha az alanla maç yüküne ulaşır.</p></div>';
  return h+'<div id="st-out">'+sahaTgtOut()+'</div>';
}
function sahaRefs(){
  var lv={y:[],a:[]};SAHAL.forEach(function(x){lv[x[1]].push(SAHAM[x[3]]+(x[2]?' ('+(x[2]==='G'?'kaleli':'kalesiz')+')':'')+' '+x[4]+(x[5]?' ±'+x[5]:''));});
  return '<details class="pk-t sl-ref" ontoggle="sahaRefT(this)"><summary>Literatür özeti ve kaynaklar</summary>'+
    '<p style="margin:6px 0"><b>Oyuncu sayısına göre</b> (Owen ve ark. 2014): SSG 2v2–4v4 · MSG 5v5–8v8 · LSG 9v9–11v11.</p>'+
    '<p style="margin:6px 0"><b>Oyuncu başına alana göre</b> (Front Sports Act Living 2023): SSG &lt; 100 m² · MSG 100–200 m² · LSG &gt; 200 m². Fizyolojik eşik değil, ortak kabuldür.</p>'+
    '<p style="margin:6px 0"><b>Maç yükünü kopyalamak için gereken alan</b> (m²/oyuncu, ort. ±SS)</p><p class="dim" style="margin:4px 0"><b>'+SAHALV.y+'</b>: '+esc(lv.y.join(' · '))+'</p><p class="dim" style="margin:4px 0"><b>'+SAHALV.a+'</b>: '+esc(lv.a.join(' · '))+'</p>'+
    '<p style="margin:8px 0 0">Sprint &gt; yüksek hızlı koşu &gt; toplam mesafe ≈ metabolik güç sırasıyla daha büyük alan gerekir. Kaleli oyunlar top saklamadan daha fazla alan ister (sprint hariç). Teknik aksiyon sayısı alan büyüdükçe azalır. Çalışmalar kalecileri alan hesabına katıp katmamada farklıdır; karşılaştırırken aynı yöntemi kullan.</p>'+
    '<ul class="dim" style="font-size:13px;padding-left:18px;margin:6px 0 10px">'+
    '<li>Owen AL ve ark. (2014). Physical and technical comparisons between various-sided games within professional soccer. Int J Sports Med.</li>'+
    '<li>Lacome M ve ark. (2018). Small-sided games in elite soccer: does one size fit all? Int J Sports Physiol Perform.</li>'+
    '<li>Riboli A ve ark. (2020). Area per player in small-sided games to replicate the external load and estimated physiological match demands in elite soccer players. PLoS One.</li>'+
    '<li>Riboli A ve ark. (2022). Training elite youth soccer players: area per player in small-sided games to replicate the match demands. Biol Sport 39(3).</li>'+
    '<li>Riboli A, Esposito F, Coratella G (2023). Technical and locomotor demands in elite soccer: manipulating area per player during small-sided games to replicate official match demands. Biol Sport 40(3).</li>'+
    '<li>Training load comparison between small, medium, and large-sided games in professional football (2023). Front Sports Act Living.</li>'+
    '<li>Position-specific external load between official matches and small-, medium- and large-sided games in professional football (2026). J Funct Morphol Kinesiol 11(3).</li></ul></details>';
}
function vSaha(){
  var c=sahaC;
  var h='<button class="back" onclick="go(\'prog\')">Programa dön</button><div class="sl-head"><small>TRAIN · MONITOR · PERFORM</small><h1>Saha ve oyun yükü</h1><p class="sub">SSG · MSG · LSG planlama</p></div>'+
    '<div class="sl-tabs" role="group" aria-label="Bölüm">'+[['calc','Oyun hesapla','Saha, alan ve tahmini yük'],['tgt','Hedef belirle','Literatüre göre gereken alan']].map(function(x){var on=c.tab===x[0];return '<button type="button" class="sl-tab" aria-pressed="'+on+'" onclick="sahaTab(\''+x[0]+'\')">'+x[1]+'<small>'+x[2]+'</small></button>';}).join('')+'</div>';
  h+='<div id="sl-body">'+(c.tab==='tgt'?sahaTgtTab():sahaCalcTab())+'</div>';
  return h+sahaRefs();
}
