// ---- Sporcuya gösterilmeyecek testler (herkes için aynı)
function hideK(k){return (db.hideT||[]).indexOf(k)>-1;}
var htOpen=false;
function htToggle(el){htOpen=!!(el&&el.open);}
function setHide(k,off){
  var l=(db.hideT||[]).filter(function(x){return x!==k});
  if(off)l.push(k);
  db.hideT=l;HT_ON=true;save();render();
}
function hideBlock(){
  var n=(db.hideT||[]).length;
  var h='<details'+(htOpen?' open':'')+' ontoggle="htToggle(this)" style="margin:12px 0"><summary>Sporcuya gösterilmeyecek testler'+(n?' ('+n+' gizli)':'')+'</summary><div class="form"><p class="dim" style="margin:0 0 8px">İşaretlediğin testler tüm sporcuların kendi ekranında görünmez. Senin ekranında ve raporlarda görünmeye devam eder. Kullanmadan önce Supabase içinde supabase-gizli-test.sql dosyasını bir kez çalıştırmış olmalısın.</p>';
  T.forEach(function(g){
    var ks=g.m.filter(function(k){return M[k]});if(!ks.length)return;
    h+='<b style="display:block;margin:10px 0 2px">'+esc(g.n)+'</b>'+ks.map(function(k){return '<label class="chk"><input type="checkbox" '+(hideK(k)?'checked':'')+' onchange="setHide(\''+k+'\',this.checked)">'+esc(M[k][0])+'</label>'}).join('');
  });
  return h+'</div></details>';
}
var _vpvH=vPrev;
vPrev=function(){
  var h=_vpvH();if(ROLE!=='coach')return h;
  var K='<div class="alert" style="border-color:var(--accent)">';
  return h.indexOf(K)>-1?h.replace(K,hideBlock()+K):h;
};

