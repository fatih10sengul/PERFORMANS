
// ===== Faz 7: haftalık toplam yük (Deload, Maintaining, Overload) =====
var WT={deload:'Deload',maintain:'Maintaining',overload:'Overload'};
var DEFW={deload:{td:[120,150],hsr:[60,100],spr:[60,100],acc:[200,200],dec:[200,200],pl:[120,150]},maintain:{td:[200,250],hsr:[100,150],spr:[100,150],acc:[300,300],dec:[300,300],pl:[200,250]},overload:{td:[250,300],hsr:[200,200],spr:[200,200],acc:[350,400],dec:[300,400]}};
var WV=TV.filter(function(t){return t[0]!=='hml'});
function WG(){if(!db.wkTargets)db.wkTargets=JSON.parse(JSON.stringify(DEFW));var w=db.wkTargets;Object.keys(DEFW).forEach(function(t){if(!w[t])w[t]={};Object.keys(DEFW[t]).forEach(function(k){if(!w[t][k])w[t][k]=DEFW[t][k].slice();});});return w;}
function wkType(m){return (db.wkType&&db.wkType[m])||'maintain';}
function setWkType(m,t){db.wkType=db.wkType||{};db.wkType[m]=t;save();render();}
var wkM=null,wkAth=null,wkEdit=false,wkEditT='maintain';
function dAdd(d,n){var x=new Date(d+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10);}
function wRange(t,k){var r=WG()[t][k];return r[0]===r[1]?[r[0]-5,r[1]+5]:[r[0],r[1]];}
function wShow(t,k){var r=WG()[t][k];return r[0]===r[1]?String(r[0]):r[0]+'-'+r[1];}
function wkSum(aid,M,k){var a=dAdd(M,-wkN(M)),b=dAdd(M,-1);return db.gps.filter(function(g){return g.a===aid&&g.d>=a&&g.d<=b&&g[k]!=null}).reduce(function(x,g){return x+g[k]},0);}
function wkStat(lo,hi,p,done){return p>hi?'high':p>=lo?'ok':done?'low':'prog';}
var WST={ok:['Hedefte','c-ok'],low:['eksik','c-low'],high:['fazla','c-bad'],prog:['devam','c-na']};
function wcell(st,p){return '<td class="'+WST[st][1]+'"><b>'+Math.round(p)+'</b>'+(st==='ok'?'':'<br><span style="font-size:11px">'+WST[st][0]+'</span>')+'</td>';}
function adjSel(id){return '<select id="'+id+'" onchange="setAdj(this.value)">'+[[0,'Standart'],[5,'Toplam yükü %5 artır'],[10,'Toplam yükü %10 artır'],[-5,'Toplam yükü %5 düşür'],[-10,'Toplam yükü %10 düşür']].map(function(o){return '<option value="'+o[0]+'"'+(tgAdj()===o[0]?' selected':'')+'>'+o[1]+'</option>'}).join('')+([5,10,-5,-10,0].indexOf(tgAdj())<0?'<option value="'+tgAdj()+'" selected>Özel: %'+tgAdj()+'</option>':'')+'</select>';}
function typeSel(m,w){return '<select aria-label="Hafta tipi" style="'+(w?'width:190px;':'')+'" onchange="setWkType(\''+m+'\',this.value)">'+Object.keys(WT).map(function(k){return '<option value="'+k+'"'+(wkType(m)===k?' selected':'')+'>'+WT[k]+'</option>'}).join('')+'</select>';}
