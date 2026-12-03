// ---- Saha ölçüsü ve oyun yükü (SSG / MSG / LSG)
// Sınıflama: oyuncu sayısı Owen ve ark. 2014; oyuncu başına alan (ApP) <100 / 100-200 / >200 m² (Front Sports Act Living 2023).
// Hedef ApP değerleri: Riboli ve ark. 2020 (PLoS One), 2022 (Biol Sport, U15-U19), 2023 (Biol Sport, teknik).
// Yük tahmini: takımın kendi GPS "Küçük oyunlar" kayıtlarından dakika başı değer ~ oyuncu başına alan doğrusal regresyonu.
var SAHAF={
  SSG:{n:'Küçük alan oyunu',ex:'2v2 – 4v4',min:2,max:4,def:4,ar:'100 m² altı',lv:[[50,'Çok dar'],[75,'Dar'],[90,'4v4 tipik (Lacome 2018)'],[100,'SSG üst sınırı']]},
  MSG:{n:'Orta alan oyunu',ex:'5v5 – 8v8',min:5,max:8,def:7,ar:'100 – 200 m²',lv:[[125,'Alt'],[150,'Orta'],[175,'Üst-orta'],[200,'MSG üst sınırı']]},
  LSG:{n:'Büyük alan oyunu',ex:'9v9 – 11v11',min:9,max:11,def:10,ar:'200 m² üstü',lv:[[225,'Alt'],[250,'Orta'],[300,'Geniş'],[320,'Tam saha 11v11 ≈ 320 m²']]}
};
// [anahtar, seviye y/a, tür G/P/'' , metrik, m², ±SS, kaynak]
var SAHAL=[
  ['yTD','y','','td',158,18,'Riboli 2022'],['yAcc','y','','acc',156,25,'Riboli 2022'],['yHSR','y','','hsr',182,32,'Riboli 2022'],['yVH','y','','vhs',197,37,'Riboli 2022'],['ySp','y','','spr',212,42,'Riboli 2022'],
  ['gTD','a','G','td',187,53,'Riboli 2020'],['gPm','a','G','pm',177,42,'Riboli 2020'],['gHI','a','G','hsr',262,72,'Riboli 2020'],['gSp','a','G','spr',316,75,'Riboli 2020'],
  ['pTD','a','P','td',115,35,'Riboli 2020'],['pPm','a','P','pm',94,40,'Riboli 2020'],['pHI','a','P','hsr',166,39,'Riboli 2020'],['pSp','a','P','spr',295,99,'Riboli 2020'],
  ['tTec','a','','tec',243,0,'Riboli 2023']
];
var SAHAM={td:'Toplam mesafe',acc:'İvmelenme / yavaşlama',hsr:'Yüksek hızlı koşu',vhs:'Çok yüksek hızlı koşu',spr:'Sprint',pm:'Metabolik güç',tec:'Teknik aksiyon sayısı'};
var SAHALV={y:'Elit genç (U15–U19)',a:'Elit yetişkin'},SAHAT={G:'Kaleli oyun (SSG-G)',P:'Top saklama, kalesiz (SSG-P)'};
var SAHAX={
  SSG:'Dar alan: ivmelenme-yavaşlama ve top teması maçın üstünde; yüksek hızlı koşu ve sprint maçın belirgin altında. Teknik-taktik yoğunluk ve kısa mesafeli patlayıcı yük için uygun.',
  MSG:'Orta alan: toplam mesafe ve ivmelenme-yavaşlama maç seviyesinde ya da üstünde; yüksek hızlı koşu özellikle kanat ve forvetlerde hâlâ maçın altında kalabilir.',
  LSG:'Büyük alan: yüksek hızlı koşu ve sprint maça en çok yaklaşır; ivmelenme-yavaşlama maç seviyesine iner. Sprinte yaklaşmak için 250–320 m² gerekir.'
};
var sahaC=(function(){var d={tab:'calc',a:5,b:5,gk:true,j:0,mode:'auto',w:37,l:48,f:'MSG',app:150,r:1.5,sets:4,mins:3,lv:'y',tt:'G',mt:'td',tp:10,own:false,ow:'',ol:''};
  try{var s=JSON.parse(localStorage.getItem('pp_saha2')||'null');if(s&&typeof s==='object')return Object.assign(d,s);}catch(e){}return d;})();
function sahaSave(){try{localStorage.setItem('pp_saha2',JSON.stringify(sahaC));}catch(e){}}
function sahaSet(k,v){sahaC[k]=v;sahaSave();render();}
function sahaCat(a){return a<100?'SSG':a<=200?'MSG':'LSG';}
function sahaCatP(p){return p<=SAHAF.SSG.max?'SSG':p<=SAHAF.MSG.max?'MSG':'LSG';}
function sahaD(x){return String(x).replace('.',',');}
function sahaR5(x){return Math.round(x*2)/2;}
function sahaDim(area,r){var L=Math.sqrt(area*r);return {L:L,W:area/L};}
function sahaNum(id){var v=document.getElementById(id);if(!v)return null;var n=parseFloat(String(v.value).replace(',','.'));return isFinite(n)?n:null;}
function sahaN(){var c=sahaC;return c.a+c.b+c.j+(c.gk?2:0);}
// Seçili moda göre saha: {L: boy, W: en}
function sahaGeo(){
  var c=sahaC,N=sahaN();
  if(c.mode==='half')return {L:52.5,W:68};
  if(c.mode==='full')return {L:105,W:68};
  if(c.mode==='man'){var d=sahaDim(c.app*N,c.r);return {L:sahaR5(d.L),W:sahaR5(d.W)};}
  return {L:c.l,W:c.w};
}
