// ---- Gönderme (yalnızca değişenler)
function setStatus(t,cls){var e=document.getElementById('sync-st');if(e){e.textContent=t;e.className=cls||'';}}
var _saveReal=function(){
  SYNC.dirty=true;setStatus('Kaydediliyor...','busy');
  clearTimeout(SYNC.timer);SYNC.timer=setTimeout(pushAll,700);
};
save=_saveReal;
function chunk(a,n){var o=[];for(var i=0;i<a.length;i+=n)o.push(a.slice(i,i+n));return o;}
async function pushAll(){
  if(!SBC||!ROLE||ROLE==='none')return;
  if(SYNC.busy){clearTimeout(SYNC.timer);SYNC.timer=setTimeout(pushAll,500);return;}
  SYNC.busy=true;SYNC.dirty=false;
  try{
    var plan=[];
    colsFor().forEach(function(c){
      var cur={},old=SNAP[c.name]||{},up=[],dl=[];
      c.list().forEach(function(it){cur[it.id]=JSON.stringify(it.row);});
      var byId={};c.list().forEach(function(it){byId[it.id]=it.row});
      Object.keys(cur).forEach(function(id){if(old[id]!==cur[id])up.push({id:id,row:byId[id],sig:cur[id]});});
      Object.keys(old).forEach(function(id){if(cur[id]===undefined)dl.push(id);});
      plan.push({c:c,up:up,dl:dl});
    });
    // önce silmeler (çocuk tablolardan başlayarak), sonra eklemeler
    for(var i=plan.length-1;i>=0;i--){
      var p=plan[i];
      for(var j=0;j<p.dl.length;j++){
        var r=await (p.c.delRun?p.c.delRun(p.dl[j]):p.c.del(SBC.from(p.c.table).delete(),p.dl[j]));
        if(r.error)throw r.error;
        delete SNAP[p.c.name][p.dl[j]];
      }
    }
    var metaNeeded=false;
    for(var i2=0;i2<plan.length;i2++){
      var p2=plan[i2];
      for(var ch of chunk(p2.up,400)){
        var res=await (p2.c.up?p2.c.up(ch.map(function(x){return x.row})):SBC.from(p2.c.table).upsert(ch.map(function(x){return x.row}),{onConflict:p2.c.conflict}));
        if(res.error)throw res.error;
        ch.forEach(function(x){SNAP[p2.c.name][x.id]=x.sig;});
      }
      if(p2.c.name==='athletes'&&p2.up.length)metaNeeded=true;
    }
    if(metaNeeded)await refreshAthleteMeta();
    SYNC.fail=0;SYNC.last=new Date();
    if(SYNC.dirty){clearTimeout(SYNC.timer);SYNC.timer=setTimeout(pushAll,300);}
    else setStatus('Kaydedildi','ok');
  }catch(e){
    SYNC.fail++;SYNC.dirty=true;
    setStatus('Kaydedilemedi, tekrar denenecek','bad');
    if(SYNC.fail===1)toast('Kayıt başarısız: '+trErr(e));
    clearTimeout(SYNC.timer);SYNC.timer=setTimeout(pushAll,Math.min(30000,4000*SYNC.fail));
  }finally{SYNC.busy=false;}
}
window.addEventListener('beforeunload',function(e){if(SYNC.dirty||SYNC.busy){e.preventDefault();e.returnValue='';}});

async function refreshAthleteMeta(){
  var r=await SBC.from('athletes').select('id,invite_code,user_id');
  if(r.error||!r.data)return;
  r.data.forEach(function(x){var a=ath(x.id);if(a){a.invite=x.invite_code;a.uid=x.user_id;}});
}

async function refreshPhotos(){
  var r=await SBC.from('athletes').select('id,photo_path');
  if(r.error||!r.data)return;
  r.data.forEach(function(x){var a=ath(x.id);if(a){if(x.photo_path)a.ph=x.photo_path;else delete a.ph;}});
}

