// ---- Kulüp renkleri (lacivert-kırmızı-beyaz) ve açık/koyu tema seçeneği
(function(){
  var st=document.createElement('style');
  st.textContent=':root{--bg:#0F1115;--surface:#181B22;--ink:#F2F4F8;--muted:#9AA1AE;--line:#2B303B;--accent:#E0313F;--accent-ink:#fff}'+
   ':root[data-theme="light"]{--bg:#EDF0F6;--surface:#FFFFFF;--ink:#0E1B33;--muted:#55627C;--line:#CBD3E2;--accent:#C8102E;--accent-ink:#fff}'+
   '#mnbar{border-bottom:3px solid var(--accent)!important}'+
   
   '#mndr .mh{font-size:20px;font-weight:800;letter-spacing:.05em;padding:8px 18px 14px}#mndr .mh small{font-size:13px;font-weight:600;margin-top:3px}#mndr .mg{font-size:15px;font-weight:800;letter-spacing:.1em;color:var(--ink);padding:16px 18px}#mndr .mg i{color:var(--muted);font-size:15px}#mndr button.mi{font-size:17px;font-weight:600;padding:12px 18px;line-height:1.25}#mndr button.mi.sub{font-size:16.5px}#mndr button.mi.sub2{font-size:15.5px;font-weight:500}#mndr button.mi[aria-current="page"]{font-weight:800;background:var(--bg)}#mndr #thbtn span:first-child{font-weight:600}.hero{padding:10px 4px 6px}.hero h1{font-size:30px;line-height:1.1}@media(min-width:700px){}.hcard{padding:12px 14px}#mndr button.mi.sub,#mndr button.mi.sub2{font-style:italic}'+
   '#mndr .mh{border-left:5px solid var(--accent);margin:0 0 4px}#mndr #thbtn{display:flex;align-items:center;justify-content:space-between}#thbtn .sw{flex:none;width:52px;height:32px;border-radius:16px;background:#8a94a6;position:relative;transition:background .2s}#thbtn .sw::after{content:"";position:absolute;top:3px;left:3px;width:26px;height:26px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.4);transition:transform .2s}#thbtn[aria-checked="true"] .sw{background:var(--accent)}#thbtn[aria-checked="true"] .sw::after{transform:translateX(20px)}@media(prefers-reduced-motion:reduce){#thbtn .sw,#thbtn .sw::after{transition:none}}';
  document.head.appendChild(st);
})();
function themeGet(){var t='dark';try{t=localStorage.getItem('pp_theme')||'dark';}catch(x){}return t==='light'?'light':'dark';}
function themeApply(t){
  var r=document.documentElement;if(!r||!r.removeAttribute)return;
  if(t==='light')r.setAttribute('data-theme','light');else r.removeAttribute('data-theme');
  var m=document.querySelector&&document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',t==='light'?'#EDF0F6':'#0F1115');
  var b=document.getElementById('thbtn');if(b){b.setAttribute('aria-checked',t==='dark'?'true':'false');}
}
function themeToggle(){var t=themeGet()==='light'?'dark':'light';try{localStorage.setItem('pp_theme',t);}catch(x){}themeApply(t);}
themeApply(themeGet());
var _mnbTh=mnBuild;
mnBuild=function(){
  _mnbTh.apply(this,arguments);
  var dr=document.getElementById('mndr');
  if(dr&&!document.getElementById('thbtn')){
    var out=[].slice.call(dr.querySelectorAll('button')).filter(function(x){return /Çıkış/.test(x.textContent);})[0];
    var b=document.createElement('button');b.id='thbtn';b.type='button';b.className='mi';b.setAttribute('role','switch');b.innerHTML='<span>Koyu tema</span><span class="sw"></span>';b.onclick=themeToggle;
    if(out)out.parentNode.insertBefore(b,out);else dr.appendChild(b);
  }
  themeApply(themeGet());
};

