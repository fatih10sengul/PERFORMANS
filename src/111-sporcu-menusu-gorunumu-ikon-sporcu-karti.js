// ---- Sporcu menüsü görünümü (ikon, sporcu kartı, rozet, seçili vurgu)
(function(){
  var IC={
    home:'<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',
    prog:'<path d="M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12"/>',
    survey:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>',
    tests:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',
    gps:'<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    matches:'<circle cx="12" cy="12" r="9"/><path d="M12 8l3.5 2.5-1.3 4h-4.4l-1.3-4zM12 3v5M3.5 9.5L8.5 10.5M20.5 9.5L15.5 10.5M6.5 18l3.3-3.5M17.5 18l-3.3-3.5"/>'
  };
  function svg(k){return '<svg class="mic" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(IC[k]||'')+'</svg>';}
  var st=document.createElement('style');
  st.textContent='#mndr.ath .mh{display:flex;align-items:center;gap:12px;border-left:0;margin:4px 12px 10px;padding:14px;border-radius:16px;background:linear-gradient(135deg,rgba(214,40,57,.22),rgba(255,255,255,.05));border:1px solid rgba(255,255,255,.10)}'+
  '#mndr.ath .mh b{display:block;font-size:13.5px;line-height:1.2;letter-spacing:.02em}#mndr.ath .mh small{margin-top:2px;font-size:11px}'+
  '#mndr.ath button.mi{display:flex;align-items:center;gap:14px;border-left:0;margin:3px 12px;width:auto;border-radius:12px;padding:11px 14px;font-size:13px}'+
  '#mndr.ath button.mi .mic{flex:none;opacity:.85}#mndr.ath button.mi[aria-current="page"]{background:rgba(214,40,57,.20);box-shadow:inset 3px 0 0 var(--accent)}'+
  '#mndr.ath button.mi[aria-current="page"] .mic{color:var(--accent);opacity:1}'+
  '#mndr.ath .mbd{margin-left:auto;width:10px;height:10px;border-radius:50%;background:#e5484d;box-shadow:0 0 0 3px rgba(229,72,77,.25)}'+
  '#mndr.ath .mft{margin:14px 18px 8px;text-align:center;font-size:10px;letter-spacing:.12em;color:var(--muted);text-transform:uppercase}';
  document.head.appendChild(st);
  var _mnAth=mnBuild;
  mnBuild=function(){
    _mnAth.apply(this,arguments);
    var dr=document.getElementById('mndr');if(!dr)return;
    if(ROLE!=='athlete'){dr.classList.remove('ath');return;}
    dr.classList.add('ath');
    var a=ath(ME),mh=dr.querySelector('.mh');
    if(mh&&a)mh.innerHTML=av(a,46)+'<div><b>'+esc(a.n)+'</b><small>'+esc(a.p||'Sporcu')+'</small></div>';
    var doneToday=false;try{doneToday=SV().some(function(x){return x.a===ME&&x.d===today();});}catch(e){}
    dr.querySelectorAll('button.mi').forEach(function(b){
      var m=(b.getAttribute('onclick')||'').match(/mnGo\('(\w+)'\)/);
      if(!m){if(/doSignOut/.test(b.getAttribute('onclick')||''))b.innerHTML='<svg class="mic" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4H5v16h4M16 8l4 4-4 4M20 12H9"/></svg>'+b.textContent;return;}
      if(b.querySelector('.mic'))return;
      b.innerHTML=svg(m[1])+'<span>'+b.textContent+'</span>'+(m[1]==='survey'&&!doneToday?'<i class="mbd" title="Bugünkü anket doldurulmadı"></i>':'');
    });
    if(!dr.querySelector('.mft')){var f=document.createElement('div');f.className='mft';f.textContent='Fethiyespor U19';dr.appendChild(f);}
  };
})();

boot();

