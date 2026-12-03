
// ===== Faz 5: program, anket ve ağrı haritası, gelen kutusu, sporcu önizlemesi =====
(function(){var st=document.createElement('style');st.textContent='nav button{font-size:12.5px;padding:15px 1px}.chk{display:flex;gap:10px;align-items:center;color:var(--ink);font-size:16px;margin:10px 0 0}.chk input{width:22px;height:22px;min-height:0;padding:0;flex:none}a.chip{text-decoration:none}';document.head.appendChild(st);})();
function P(){db.prog=db.prog||{};return db.prog;} function SV(){db.surveys=db.surveys||[];return db.surveys;} function DN(){db.done=db.done||{};return db.done;} function PM(){db.perm=db.perm||{};return db.perm;}
var DK=[1,2,3,4,5,6,0],DS={1:'Pzt',2:'Sal',3:'Çar',4:'Per',5:'Cum',6:'Cmt',0:'Paz'},DF={1:'Pazartesi',2:'Salı',3:'Çarşamba',4:'Perşembe',5:'Cuma',6:'Cumartesi',0:'Pazar'};
var POS=['Kaleci','Defans','Orta saha','Forvet'];
var CAT=[['prog','Antrenman programı'],['survey','Günlük anket ve ağrı haritası'],['tests','Testlerim'],['gps','GPS özetim'],['load','Yük ve risk (ACWR)'],['inj','Sakatlık ve rehabilitasyon']];
var PDEF={prog:true,survey:true,tests:true,gps:false,load:false,inj:false};
function perm(a){return Object.assign({},PDEF,PM()[a.id]||{});}
function setPerm(id,k,v){var p=PM();p[id]=Object.assign({},PDEF,p[id]||{});p[id][k]=!!v;save();render();}
function dayDate(k){var tw=wd(today()),off=(k===0?7:k)-(tw===0?7:tw),d=new Date(today()+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+off);return d.toISOString().slice(0,10);}
function exFor(a,k){var dd=P()[k];return dd&&dd.ex?dd.ex.filter(function(e){return e.g==='all'||e.g===a.p||e.g===a.id}):[];}
function gLabel(g){return g==='all'?'Tüm takım':ath(g)?ath(g).n:g;}
function dayTabs(cur,fn){return '<div class="row" style="gap:6px;margin:12px 0">'+DK.map(function(k){return '<button class="btn small'+(k===cur?'':' ghost')+'" style="min-width:44px;padding:6px 8px" aria-pressed="'+(k===cur)+'" onclick="'+fn+'('+k+')">'+DS[k]+'</button>'}).join('')+'</div>';}
function sec(t,b){return '<div class="grp"><h2>'+t+'</h2>'+b+'</div>';}
function vidLink(e){
  if(!e.url)return '<span class="dim">Video yok</span>';
  var u=String(e.url).split('|').map(function(x){return x.trim()}).filter(function(x){return /^https?:\/\//i.test(x)});
  if(!u.length)return '<span class="dim">Video yok</span>';
  var lb=u.length>1?['Kuvvet videosu','Power videosu']:['Video'];
  return u.slice(0,2).map(function(x,i){return '<a class="chip c-ok" href="'+esc(x)+'" target="_blank" rel="noopener noreferrer">'+lb[i]+'</a>'}).join(' ');
}

