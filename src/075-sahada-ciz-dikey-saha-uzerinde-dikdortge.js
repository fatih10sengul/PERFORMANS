// ---- Sahada çiz (dikey saha üzerinde dikdörtgen)
var sahaDw=null;
function sahaDrawOpen(){
  var c=sahaC,full=c.dwFull!==false,PL=full?105:52.5;
  var w=Math.min(68,c.w||30),l=Math.min(PL,c.l||40);
  sahaDw={full:full,PL:PL,x:(68-w)/2,y:full?(PL-l)/2:PL-l-4,w:w,h:l,drag:null};
  if(sahaDw.y<0)sahaDw.y=0;
  var el=document.getElementById('sl-dw');if(!el){el=document.createElement('div');el.id='sl-dw';document.body.appendChild(el);}
  el.className='on';try{el.getAnimations().forEach(function(a){a.cancel();});}catch(e){}el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Alanı sahada çiz');
  sahaDrawRender(true);sahaGl(null);
  if(sahaMo()){try{el.animate([{opacity:0},{opacity:1}],{duration:240,easing:'ease-out'});el.firstChild.animate([{opacity:0,transform:'translateY(28px) scale(.96)'},{opacity:1,transform:'none'}],{duration:420,easing:SAE});}catch(e){}}
}
function sahaDrawClose(now){
  var el=document.getElementById('sl-dw');sahaDw=null;
  var fin=function(){if(el&&!sahaDw){el.className='';el.innerHTML='';}var b=document.querySelector('.sl-draw');if(b&&now!==true)b.focus();};
  if(el&&el.firstChild&&now!==true&&sahaMo()&&el.animate){try{el.firstChild.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(20px) scale(.97)'}],{duration:200,easing:'ease-in',fill:'forwards'});var a=el.animate([{opacity:1},{opacity:0}],{duration:220,easing:'ease-in',fill:'forwards'});a.onfinish=function(){a.cancel();fin();};return;}catch(e){}}
  fin();
}
function sahaDrawMode(full){sahaC.dwFull=full;sahaSave();var d=sahaDw;d.full=full;d.PL=full?105:52.5;d.h=Math.min(d.h,d.PL);d.y=Math.min(Math.max(0,d.y),d.PL-d.h);var pv=sahaGlSnap();sahaDrawRender(true);sahaGl(pv);var sv=document.getElementById('sl-svg');if(sv&&sahaMo())try{sv.animate([{opacity:0,transform:'scale(.95)'},{opacity:1,transform:'none'}],{duration:380,easing:SAE});}catch(e){}}
function sahaDrawSvg(){
  var d=sahaDw,PL=d.PL,pb=16.5,pw=40.3,gb=5.5,gw=18.3,s='';
  s+='<rect x="0" y="0" width="68" height="'+PL+'" fill="#3f5b39"/>';
  for(var i=0;i<PL;i+=10.5)if((i/10.5)%2===0)s+='<rect x="0" y="'+i+'" width="68" height="'+Math.min(5.25,PL-i)+'" fill="#47653f"/>';
  var ln='fill="none" stroke="rgba(255,255,255,.85)" stroke-width=".35"';
  s+='<rect x="0" y="0" width="68" height="'+PL+'" '+ln+'/>';
  s+='<rect x="'+(34-pw/2)+'" y="'+(PL-pb)+'" width="'+pw+'" height="'+pb+'" '+ln+'/><rect x="'+(34-gw/2)+'" y="'+(PL-gb)+'" width="'+gw+'" height="'+gb+'" '+ln+'/><circle cx="34" cy="'+(PL-11)+'" r=".4" fill="#fff"/>';
  if(d.full)s+='<line x1="0" y1="52.5" x2="68" y2="52.5" stroke="rgba(255,255,255,.85)" stroke-width=".35"/><circle cx="34" cy="52.5" r="9.15" '+ln+'/><rect x="'+(34-pw/2)+'" y="0" width="'+pw+'" height="'+pb+'" '+ln+'/><rect x="'+(34-gw/2)+'" y="0" width="'+gw+'" height="'+gb+'" '+ln+'/>';
  else s+='<path d="M'+(34-9.15)+' 0 A9.15 9.15 0 0 0 '+(34+9.15)+' 0" '+ln+'/>';
  s+='<rect id="sl-r" x="'+d.x+'" y="'+d.y+'" width="'+d.w+'" height="'+d.h+'" fill="rgba(201,216,142,.22)" stroke="#d6e39b" stroke-width=".45" stroke-dasharray="1.4 1"/>';
  [[d.x,d.y,'nw'],[d.x+d.w,d.y,'ne'],[d.x,d.y+d.h,'sw'],[d.x+d.w,d.y+d.h,'se']].forEach(function(p){s+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="1.6" fill="#1c2214" stroke="#d6e39b" stroke-width=".5" data-h="'+p[2]+'"/>';});
  return s;
}
function sahaDrawInfo(){var d=sahaDw,N=sahaN(),A=Math.round(d.w)*Math.round(d.h);return '<b>Boy '+Math.round(d.h)+' × en '+Math.round(d.w)+' m</b><span>Oyuncu başına <b class="sl-acc">'+Math.round(A/N)+' m²</b> · '+sahaCat(A/N)+'</span>';}
function sahaDrawRender(full){
  var d=sahaDw,el=document.getElementById('sl-dw');if(!d||!el)return;
  if(full){
    el.innerHTML='<div class="sl-dlg"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><b>Alanı çiz</b><button type="button" class="btn small ghost" aria-label="Kapat" onclick="sahaDrawClose()">✕</button></div>'+
      '<div class="sl-seg" style="margin:10px 0" role="group" aria-label="Saha görünümü"><button type="button" aria-pressed="'+!d.full+'" onclick="sahaDrawMode(false)">Yarım saha</button><button type="button" aria-pressed="'+d.full+'" onclick="sahaDrawMode(true)">Tam saha</button></div>'+
      '<p class="dim" style="margin:0 0 8px;font-size:13px">Boş yere sürükleyerek dikdörtgen çiz, köşelerden boyutlandır, içinden tutup taşı.</p>'+
      '<svg id="sl-svg" viewBox="-2 -2 72 '+(d.PL+4)+'" style="width:100%;max-height:58vh;display:block;touch-action:none;user-select:none;-webkit-user-select:none">'+sahaDrawSvg()+'</svg>'+
      '<div id="sl-di" class="sl-di" aria-live="polite">'+sahaDrawInfo()+'</div>'+
      '<div class="two" style="margin-top:10px"><button type="button" class="btn ghost" onclick="sahaDrawClose()">Vazgeç</button><button type="button" class="btn" onclick="sahaDrawUse()">Kullan</button></div></div>';
    var sv=document.getElementById('sl-svg');
    sv.addEventListener('pointerdown',sahaDrawDown);sv.addEventListener('pointermove',sahaDrawMove);sv.addEventListener('pointerup',sahaDrawUp);sv.addEventListener('pointercancel',sahaDrawUp);
    el.onclick=function(e){if(e.target===el)sahaDrawClose();};
    el.onkeydown=function(e){if(e.key==='Escape')sahaDrawClose();};
    var f=el.querySelector('.btn');if(f)f.focus();
  }else{document.getElementById('sl-svg').innerHTML=sahaDrawSvg();document.getElementById('sl-di').innerHTML=sahaDrawInfo();}
}
function sahaDrawPt(e){var sv=document.getElementById('sl-svg'),p=sv.createSVGPoint();p.x=e.clientX;p.y=e.clientY;var q=p.matrixTransform(sv.getScreenCTM().inverse());return {x:Math.max(0,Math.min(68,q.x)),y:Math.max(0,Math.min(sahaDw.PL,q.y))};}
function sahaDrawDown(e){
  var d=sahaDw,p=sahaDrawPt(e),hd=e.target.getAttribute&&e.target.getAttribute('data-h');e.preventDefault();
  try{e.currentTarget.setPointerCapture(e.pointerId);}catch(x){}
  if(hd){var ax=hd.indexOf('w')>-1?d.x+d.w:d.x,ay=hd.charAt(0)==='n'?d.y+d.h:d.y;d.drag={t:'r',ax:ax,ay:ay};}
  else if(p.x>=d.x&&p.x<=d.x+d.w&&p.y>=d.y&&p.y<=d.y+d.h)d.drag={t:'m',ox:p.x-d.x,oy:p.y-d.y};
  else d.drag={t:'r',ax:p.x,ay:p.y};
}
function sahaDrawMove(e){
  var d=sahaDw;if(!d||!d.drag)return;var p=sahaDrawPt(e),g=d.drag;
  if(g.t==='m'){d.x=Math.max(0,Math.min(68-d.w,p.x-g.ox));d.y=Math.max(0,Math.min(d.PL-d.h,p.y-g.oy));}
  else{d.x=Math.min(g.ax,p.x);d.y=Math.min(g.ay,p.y);d.w=Math.max(4,Math.abs(p.x-g.ax));d.h=Math.max(4,Math.abs(p.y-g.ay));if(d.x+d.w>68)d.x=68-d.w;if(d.y+d.h>d.PL)d.y=d.PL-d.h;}
  sahaDrawRender(false);
}
function sahaDrawUp(){if(sahaDw)sahaDw.drag=null;}
function sahaDrawUse(){var d=sahaDw;sahaC.mode='auto';sahaC.w=Math.round(d.w);sahaC.l=Math.round(d.h);sahaSave();sahaDrawClose();render();}
