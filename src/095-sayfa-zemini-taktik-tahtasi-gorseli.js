// ---- Sayfa zemini: nokta matris (CSS ile, hafif; eski taktik tahtası fotoğrafı kaldırıldı)
(function(){
  var st=document.createElement('style');st.id='bgstyle';
  st.textContent=
    "html{background:#060C12}"
   +"body{background:transparent!important}"
   +"body::before{content:'';position:fixed;inset:0;z-index:-2;pointer-events:none;"
     +"background:"
       +"radial-gradient(55% 42% at 50% -6%, rgba(53,224,161,.13), transparent 62%),"
       +"radial-gradient(42% 42% at 90% 108%, rgba(110,168,255,.08), transparent 60%),"
       +"linear-gradient(180deg,#0B1620,#060C12)}"
   +"html::after{content:'';position:fixed;inset:0;z-index:-1;pointer-events:none;"
     +"background-image:radial-gradient(rgba(141,161,173,.16) 1px, transparent 1.5px);"
     +"background-size:22px 22px;"
     +"-webkit-mask-image:linear-gradient(180deg,#000,transparent 88%);"
     +"mask-image:linear-gradient(180deg,#000,transparent 88%)}"
   +":root[data-theme='light']{background:#EDF0F6}"
   +":root[data-theme='light'] body::before{"
     +"background:"
       +"radial-gradient(55% 42% at 50% -6%, rgba(14,122,85,.10), transparent 62%),"
       +"linear-gradient(180deg,#F7F9FA,#E8EDEF)}"
   +":root[data-theme='light']::after{"
     +"background-image:radial-gradient(rgba(91,107,117,.20) 1px, transparent 1.5px)}";
  document.head.appendChild(st);
})();
