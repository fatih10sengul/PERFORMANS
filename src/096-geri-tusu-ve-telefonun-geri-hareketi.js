// ---- Geri tuşu ve telefonun geri hareketi
var NAVS=[],NAVIN=0,NAVH=true;
function navSnap(){return {v:view,a:selA,m:meSec,g:gpsMode,l:loadMode,x:typeof mxMode!=='undefined'?mxMode:null};}
function navSame(a,b){return a.v===b.v&&a.a===b.a&&a.m===b.m&&a.g===b.g&&a.l===b.l&&a.x===b.x;}
function navPush(p){
  NAVS.push(p);if(NAVS.length>40)NAVS.shift();
  if(NAVH){try{history.pushState({pp:NAVS.length},'');}catch(e){NAVH=false;}}
}
function navHome(){return ROLE==='athlete'?meSec==='home':view==='home';}
function navApply(s){
  NAVIN++;
  try{view=s.v;selA=s.a;meSec=s.m;gpsMode=s.g;loadMode=s.l;if(s.x!==null&&typeof mxMode!=='undefined')mxMode=s.x;render();window.scrollTo(0,0);}
  finally{NAVIN--;}
}
function navBack(){
  var s=NAVS.pop();
  if(s){navApply(s);return;}
  if(!navHome()){NAVIN++;try{if(ROLE==='athlete')meSec='home';else view='home';render();window.scrollTo(0,0);}finally{NAVIN--;}}
}
function navClick(){
  if(NAVH&&NAVS.length){try{history.back();return;}catch(e){NAVH=false;}}
  navBack();
}
window.addEventListener('popstate',function(){if(NAVS.length)navBack();});
var _goNav=go;
go=function(){
  var p=navSnap(),r=_goNav.apply(this,arguments);
  if(!NAVIN){var c=navSnap();if(!navSame(p,c))navPush(p);}
  return r;
};
var _mgNav=mnGo;
mnGo=function(){
  var p=navSnap();NAVIN++;
  try{var r=_mgNav.apply(this,arguments);}finally{NAVIN--;}
  if(!NAVIN){var c=navSnap();if(!navSame(p,c))navPush(p);}
  return r;
};
(function(){var st=document.createElement('style');st.textContent='#bkbtn{background:none;color:var(--accent);border:0;padding:6px 0;margin:0 0 4px;font-size:13px;font-weight:700;cursor:pointer;display:none;align-items:center;gap:3px}#bkbtn.on{display:inline-flex}#bkbtn b{font-size:17px;line-height:1;margin-top:-2px}';document.head.appendChild(st);})();
var _mnbBk=mnBuild;
mnBuild=function(){
  _mnbBk.apply(this,arguments);
  var bar=document.getElementById('mnbar');
  if(bar){
    var b=document.getElementById('bkbtn');
    if(!b){b=document.createElement('button');b.id='bkbtn';b.type='button';b.setAttribute('aria-label','Geri');b.innerHTML='<b aria-hidden="true">‹</b>Geri';b.onclick=navClick;}
    var ap=document.getElementById('app');if(ap&&b.parentNode!==ap)ap.insertBefore(b,ap.firstChild);
    else if(ap&&ap.firstChild!==b)ap.insertBefore(b,ap.firstChild);
    b.classList.toggle('on',!navHome());
  }
};



