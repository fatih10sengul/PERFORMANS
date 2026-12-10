// ---- Mikro-animasyonlar: fare üzerine gelince tepki + sayaç artışı (mevcut görünüm korunur)
(function(){
  var st=document.createElement('style');
  st.textContent='@media(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference){'
    +'.ptile,.hcard,.lr,.item,.rank,.pst,.chip{transition:transform .14s ease,box-shadow .14s ease,border-color .14s ease,filter .14s ease}'
    +'.ptile:hover{transform:translateY(-2px);box-shadow:0 7px 18px rgba(0,0,0,.38)}'
    +'.ptile:hover::before{height:4px}'
    +'.hcard:hover{transform:translateY(-2px);border-color:var(--accent);box-shadow:0 7px 18px rgba(0,0,0,.32)}'
    +'.lr:hover,.item:hover{border-color:var(--accent);transform:translateX(2px)}'
    +'.pst:hover{transform:translateY(-1px);border-color:var(--st)}'
    +'.btn:hover{filter:brightness(1.08)}.btn.ghost:hover{border-color:var(--accent);color:var(--accent)}'
    +'.chip:hover{filter:brightness(1.12)}'
    +'}';
  document.head.appendChild(st);
})();
function countUp(){
  var still=window.matchMedia&&window.matchMedia('(prefers-reduced-motion:reduce)').matches;
  [].forEach.call(document.querySelectorAll('[data-cu]'),function(el){
    var to=parseInt(el.getAttribute('data-cu'),10)||0;
    if(still||!window.requestAnimationFrame||to<=0){el.textContent=to;return;}
    var dur=620,t0=null;
    function step(ts){if(t0==null)t0=ts;var p=Math.min(1,(ts-t0)/dur);el.textContent=Math.round(to*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(step);else el.textContent=to;}
    requestAnimationFrame(step);
  });
}
var _renderCU=render,_cuView;
render=function(){var r=_renderCU.apply(this,arguments);if(view!==_cuView){_cuView=view;if(window.requestAnimationFrame)requestAnimationFrame(countUp);}return r;};

