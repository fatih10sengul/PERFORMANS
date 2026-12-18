
// ===== Faz 2: fotoğraf, GPS içe aktarma, ACWR =====
db.gps=db.gps||[];
var imp=null, showImp=false, loadKey='td';
var LK={td:['Total Distance','m'],hsr:['HSR','m'],spr:['Sprint','m'],pl:['Player load',''],trimp:['TRIMP (Edwards, nabız)','']};
function ini(n){return n.split(' ').map(function(x){return x[0]||''}).slice(0,2).join('').toUpperCase();}
function av(a,s){s=s||44;return a.ph?'<img class="av" style="width:'+s+'px;height:'+s+'px" src="'+a.ph+'" alt="">':'<span class="av" style="width:'+s+'px;height:'+s+'px;font-size:'+Math.round(s*.38)+'px">'+esc(ini(a.n))+'</span>';}
function setPhoto(id,inp){var f=inp.files[0];if(!f)return;var r=new FileReader();r.onload=function(){var i=new Image();i.onload=function(){var c=document.createElement('canvas');c.width=c.height=160;var m=Math.min(i.width,i.height);c.getContext('2d').drawImage(i,(i.width-m)/2,(i.height-m)/2,m,m,0,0,160,160);var a=db.athletes.find(function(x){return x.id===id});a.ph=c.toDataURL('image/jpeg',.8);save();render();};i.src=r.result;};r.readAsDataURL(f);}

function ewma(aid,key){
  var m={};db.gps.filter(function(g){return g.a===aid&&g[key]!=null}).forEach(function(g){m[g.d]=(m[g.d]||0)+g[key]});
  var ds=Object.keys(m).sort(); if(!ds.length)return null;
  var d=new Date(ds[0]+'T00:00:00Z'),end=new Date(ds[ds.length-1]+'T00:00:00Z'),la=2/8,lc=2/29,ac=null,ch=null,days=[];
  while(d<=end){var x=m[d.toISOString().slice(0,10)]||0;days.push(x);ac=ac==null?x:la*x+(1-la)*ac;ch=ch==null?x:lc*x+(1-lc)*ch;d.setUTCDate(d.getUTCDate()+1);}
  return {ac:ac,ch:ch,r:ch>0?ac/ch:null,n:days.length,last:ds[ds.length-1],days:days.slice(-28)};
}
function band(e){
  if(!e||e.r==null)return ['Veri yok','c-na'];
  if(e.n<28)return ['Veri az ('+e.n+' gün)','c-na'];
  if(e.r<0.8)return ['Düşük yük','c-low'];
  if(e.r<=1.3)return ['Hedef bölge','c-ok'];
  if(e.r<=1.5)return ['Dikkat','c-warn'];
  return ['Yüksek risk','c-bad'];
}
function bars(days){
  var mx=Math.max.apply(null,days)||1,w=160/days.length;
  return '<svg viewBox="0 0 160 44" width="100%" height="52" preserveAspectRatio="none" aria-hidden="true">'+days.map(function(v,i){var h=Math.max(1,v/mx*40);return '<rect x="'+(i*w+.5).toFixed(1)+'" y="'+(44-h).toFixed(1)+'" width="'+(w-1.5).toFixed(1)+'" height="'+h.toFixed(1)+'" rx="1" fill="var(--accent)" opacity="'+(i>=days.length-7?1:.45)+'"/>';}).join('')+'</svg>';
}

