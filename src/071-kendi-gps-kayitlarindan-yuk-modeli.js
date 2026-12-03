// ---- Kendi GPS kayıtlarından yük modeli
var SAHAK=[['td','Toplam mesafe','m'],['hsr','Yüksek hızlı koşu (HSR)','m'],['spr','Sprint','m'],['hml','Yüksek metabolik güç (HML)','m'],['acc','İvmelenme (>3 m/s²)','adet'],['dec','Yavaşlama (>3 m/s²)','adet']];
function sahaPts(){
  var D=(typeof db!=='undefined'&&db&&db.drills)||[],o=[];
  D.forEach(function(d){if(!d||!d.p||!d.p.length)return;try{var c=drillCalc(d);if(c.apo&&c.min)o.push({apo:c.apo,gk:!!d.gk,s:c.sums});}catch(e){}});
  return o;
}
function sahaFit(P,k,f){
  var q=P.filter(function(p){return p.s[k]&&p.s[k][f]!=null&&isFinite(p.s[k][f]);});
  if(q.length<3)return null;
  var n=q.length,mx=0,my=0;q.forEach(function(p){mx+=p.apo;my+=p.s[k][f];});mx/=n;my/=n;
  var sxx=0,sxy=0,syy=0;q.forEach(function(p){var dx=p.apo-mx,dy=p.s[k][f]-my;sxx+=dx*dx;sxy+=dx*dy;syy+=dy*dy;});
  if(sxx<1)return null;
  var b=sxy/sxx,a=my-b*mx;
  return {a:a,b:b,n:n,r2:syy>0?sxy*sxy/(sxx*syy):0,lo:Math.min.apply(null,q.map(function(p){return p.apo})),hi:Math.max.apply(null,q.map(function(p){return p.apo}))};
}
function sahaEst(apo,min){
  var P=sahaPts(),g=P.filter(function(p){return p.gk===sahaC.gk;}),use=g.length>=3?g:P,res=[];
  if(use.length<3)return {n:P.length,rows:null};
  SAHAK.forEach(function(t){
    var m=sahaFit(use,t[0],'pm');if(!m)return;var d=sahaFit(use,t[0],'den');
    var pm=Math.max(0,m.a+m.b*apo),den=d?Math.max(0,d.a+d.b*apo):null;
    res.push({k:t[0],n:t[1],u:t[2],tot:pm*min,pm:pm,den:den,r2:m.r2,lo:m.lo,hi:m.hi,cnt:m.n});
  });
  return {n:use.length,same:use===g,rows:res};
}
