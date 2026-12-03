// ---- Yönlendirme
var _r7=render;
setNav=function(){['athletes','load','gps','prog','inbox','team'].forEach(function(k){var b=document.getElementById('n-'+k);if(!b)return;var on=(view===k)||(k==='athletes'&&(view==='profile'||view==='prev'||view==='entry'));if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});var n=unseenN(),bi=document.getElementById('n-inbox');if(bi)bi.textContent='Gelen'+(n?' ('+n+')':'');};
render=function(){
  var app=document.getElementById('app'),m={prog:vProg,inbox:vInbox,prev:vPrev};
  if(m[view]){app.innerHTML=m[view]();setNav();return;}
  _r7();
};
var _va7=vAthletes;
vAthletes=function(){return _va7().replace('<div class="row"><button class="btn" onclick="showAdd=!showAdd;render()">','<div class="row"><button class="btn ghost" onclick="go(\'entry\')">Test girişi</button><button class="btn" onclick="showAdd=!showAdd;render()">');};
var _vp7=vProfile;
vProfile=function(){var h=_vp7(),a=ath(selA);return view==='profile'&&a?h.replace('PDF rapor</button></div>','PDF rapor</button><button class="btn ghost" onclick="go(\'prev\',\''+a.id+'\')">Sporcu erişimi</button></div>'):h;};

