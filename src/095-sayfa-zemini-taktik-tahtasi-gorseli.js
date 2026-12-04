// ---- Sayfa zemini: düz koyu gri + silik nokta dokusu (CSS, hafif; renkli ışıma yok)
(function(){
  var st=document.createElement('style');st.id='bgstyle';
  st.textContent=
    "html{background:#141517}"
   +"body{background:transparent!important}"
   +"html::after{content:'';position:fixed;inset:0;z-index:-1;pointer-events:none;"
     +"background-image:radial-gradient(rgba(150,160,170,.10) 1px, transparent 1.5px);"
     +"background-size:24px 24px;"
     +"-webkit-mask-image:linear-gradient(180deg,#000,transparent 85%);"
     +"mask-image:linear-gradient(180deg,#000,transparent 85%)}"
   +":root[data-theme='light']{background:#EDF0F6}"
   +":root[data-theme='light']::after{background-image:radial-gradient(rgba(91,107,117,.18) 1px, transparent 1.5px)}";
  document.head.appendChild(st);
})();
