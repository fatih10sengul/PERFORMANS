
// ===== Faz 4: grafikler, sakatlık ve dönüş planı =====
var st=document.createElement('style');st.textContent='h3.ct{font-size:15px;margin:20px 0 6px;font-weight:600}.stg{margin-top:10px}';document.head.appendChild(st);
function ath(id){return db.athletes.find(function(x){return x.id===id});}
function isInj(a){return !!(a&&a.inj&&!a.inj.end);}
function act(){return db.athletes.filter(function(a){return !isInj(a)});}
function dnum(d){return Date.parse(d+'T00:00:00Z')/864e5;}
function lg(items){return '<div class="row" style="gap:14px;margin:6px 0">'+items.map(function(i){return '<span class="dim"><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:'+i[1]+';margin-right:5px"></span>'+i[0]+'</span>'}).join('')+'</div>';}
function ewmaSeries(aid,key){
  var m={};db.gps.filter(function(g){return g.a===aid&&g[key]!=null}).forEach(function(g){m[g.d]=(m[g.d]||0)+g[key]});
  var ds=Object.keys(m).sort();if(!ds.length)return [];
  var d=new Date(ds[0]+'T00:00:00Z'),end=new Date(ds[ds.length-1]+'T00:00:00Z'),la=2/8,lc=2/29,ac=null,ch=null,out=[];
  while(d<=end){var k=d.toISOString().slice(0,10),x=m[k]||0;ac=ac==null?x:la*x+(1-la)*ac;ch=ch==null?x:lc*x+(1-lc)*ch;out.push({d:k,t:d.getTime()/864e5,ac:ac,ch:ch,r:ch>0?ac/ch:null});d.setUTCDate(d.getUTCDate()+1);}
  return out;
}
function teamSeries(key){var by={};act().forEach(function(a){ewmaSeries(a.id,key).forEach(function(r){var o=by[r.d]||(by[r.d]={t:r.t,ac:0,ch:0,n:0});o.ac+=r.ac;o.ch+=r.ch;o.n++;});});return Object.keys(by).sort().map(function(d){var o=by[d];return {d:d,t:o.t,ac:o.ac/o.n,ch:o.ch/o.n};});}

