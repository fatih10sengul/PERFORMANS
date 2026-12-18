// ---- Çekme
var ORD={athletes:['id'],injuries:['athlete_id'],test_records:['id'],gps_sessions:['id'],surveys:['id'],drills:['id'],program_days:['day'],program_exercises:['id'],exercise_done:['athlete_id','d','exercise_id'],permissions:['athlete_id'],settings:['key']};
async function fetchAll(table){
  var out=[],from=0;
  for(;;){
    var q=SBC.from(table).select('*');ORD[table].forEach(function(c){q=q.order(c)});
    var r=await q.range(from,from+999);
    if(r.error)throw r.error;
    out=out.concat(r.data||[]);
    if(!r.data||r.data.length<1000)break;
    from+=1000;
  }
  return out;
}
function mapRec(r){return {id:r.id,a:r.athlete_id,d:r.d,v:r.v||{}};}
var GPS_GIZLI={'2026-12-14':1}; // sporcuya gizlenen GPS tarihleri (antrenör görür)
function gpsAcik(g){return ROLE!=='athlete'||!GPS_GIZLI[g.d];}
function mapGps(r){var o={id:r.id,a:r.athlete_id,d:r.d};GK.forEach(function(k){if(r[k]!=null)o[k]=Number(r[k])});return o;}
function num(v){return v==null?null:Number(v);}
function mapSurvey(r){return {id:r.id,a:r.athlete_id,d:r.d,rpe:num(r.rpe),dur:num(r.dur),sleep:num(r.sleep),fat:r.fat==null?null:r.fat,sore:r.sore==null?null:r.sore,pain:r.pain||[],seen:!!r.seen,ct:r.created_at||null};}
function mapProg(days,ex){
  var pr={};(days||[]).forEach(function(r){pr[r.day]={title:r.title||'',ex:[]}});
  (ex||[]).slice().sort(function(a,b){return a.day-b.day||a.sort_order-b.sort_order}).forEach(function(r){
    if(!pr[r.day])pr[r.day]={title:'',ex:[]};
    pr[r.day].ex.push({id:r.id,n:r.name,sets:r.sets||'',reps:r.reps||'',url:r.video_url||'',g:r.target||'all',note:r.note||''});
  });
  return pr;
}
function mapDone(rows){var d={};(rows||[]).forEach(function(r){d[r.athlete_id+'|'+r.d+'|'+r.exercise_id]=true});return d;}
var HT_ON=false;
function mapPerm(rows){var pm={},hs={};(rows||[]).forEach(function(r){var o={};PK.forEach(function(k){o[k]=!!r[k]});pm[r.athlete_id]=o;if(Array.isArray(r.hidden_tests)){HT_ON=true;r.hidden_tests.forEach(function(k){hs[k]=1})}});db.hideT=Object.keys(hs);return pm;}
function applyRows(T){
  db.athletes=(T.athletes||[]).map(function(r){var a={id:r.id,n:r.name,p:r.position||'Orta saha',y:r.birth_year,invite:r.invite_code,uid:r.user_id};if(r.birth_date)a.bd=String(r.birth_date).slice(0,10);if(r.photo_path)a.ph=r.photo_path;return a;});
  (T.injuries||[]).forEach(function(r){var a=ath(r.athlete_id);if(a)a.inj=r.data;});
  db.records=(T.test_records||[]).map(mapRec);
  db.gps=(T.gps_sessions||[]).map(mapGps).filter(gpsAcik);
  db.surveys=(T.surveys||[]).map(mapSurvey);
  db.drills=(T.drills||[]).map(function(r){return Object.assign({id:r.id,d:r.d},r.data||{})});
  db.prog=mapProg(T.program_days,T.program_exercises);
  db.done=mapDone(T.exercise_done);
  db.perm=mapPerm(T.permissions);
  (T.settings||[]).forEach(function(r){db[r.key]=r.value;});
  trimpUnpack();
  db.v=6;
}
async function loadAll(){
  var T={},names=Object.keys(ORD);
  var res=await Promise.all(names.map(function(n){return fetchAll(n)}));
  names.forEach(function(n,i){T[n]=res[i];});
  applyRows(T);
  snapAll();
}
// Arka planda yeni anket, tamamlama ve GPS verisini çek (kaydedilmemiş değişiklik varsa dokunma)
async function softRefresh(){
  if(!SBC||!ROLE||SYNC.busy||SYNC.dirty||document.hidden)return;
  try{
    var names=ROLE==='coach'?['surveys','exercise_done','gps_sessions','test_records','permissions']:['surveys','exercise_done','program_days','program_exercises','permissions','test_records'];
    var res=await Promise.all(names.map(function(n){return fetchAll(n)}));
    if(SYNC.busy||SYNC.dirty)return;
    var T={};names.forEach(function(n,i){T[n]=res[i];});
    var sig=function(){return JSON.stringify([db.surveys,db.done,db.gps.length,db.records.length,db.athletes.map(function(a){return a.uid}),db.prog,db.perm]);};
    var before=sig();
    if(T.surveys)db.surveys=T.surveys.map(mapSurvey);
    if(T.exercise_done)db.done=mapDone(T.exercise_done);
    if(T.gps_sessions){db.gps=T.gps_sessions.map(mapGps).filter(gpsAcik);trimpUnpack();}
    if(T.test_records)db.records=T.test_records.map(mapRec);
    if(T.program_days&&T.program_exercises)db.prog=mapProg(T.program_days,T.program_exercises);
    if(T.permissions)db.perm=mapPerm(T.permissions);
    if(ROLE==='coach'){await refreshAthleteMeta();SYNC.n=(SYNC.n||0)+1;if(SYNC.n%5===0)await refreshPhotos();}
    snapAll();
    if(before!==sig()){
      var t=document.activeElement&&document.activeElement.tagName;
      if(t!=='INPUT'&&t!=='SELECT'&&t!=='TEXTAREA')render();
    }
  }catch(e){}
}

function trErr(e){
  var m=(e&&e.message)||String(e);
  if(/Invalid login credentials/i.test(m))return 'E-posta veya şifre hatalı.';
  if(/already registered|already been registered/i.test(m))return 'Bu e-posta ile zaten kayıt var, giriş yapmayı dene.';
  if(/at least \d+ char|Password should be/i.test(m))return 'Şifre en az 8 karakter olmalı.';
  if(/Email not confirmed/i.test(m))return 'E-postanı onaylaman gerekiyor. Gelen kutunu kontrol et.';
  if(/valid email|invalid format|Unable to validate email/i.test(m))return 'Geçerli bir e-posta yaz.';
  if(/rate limit|too many/i.test(m))return 'Çok fazla deneme. Biraz bekleyip tekrar dene.';
  if(/Failed to fetch|NetworkError|Load failed/i.test(m))return 'Bağlantı yok. İnternetini kontrol et.';
  if(/Could not find the function|PGRST202|set_my_photo/i.test(m))return 'Fotoğraf özelliği için veritabanı güncellemesi gerekiyor. Antrenörüne haber ver.';
  if(/row-level security/i.test(m))return 'Bu işlem için yetkin yok.';
  if(/JWT expired|jwt|not authenticated|Invalid Refresh Token/i.test(m))return 'Oturum süresi dolmuş. Çıkış yapıp yeniden gir (önce bu ekrandaki değişikliği not al).';
  if(/duplicate key|23505/i.test(m)||(e&&e.code==='23505'))return 'Aynı kayıt zaten var (örneğin aynı sporcu ve aynı gün için ikinci bir kayıt).';
  if(/invalid input syntax|22P02|numeric field overflow|22003/i.test(m)||(e&&(e.code==='22P02'||e.code==='22003')))return 'Girilen değerlerden biri geçersiz ya da çok büyük.';
  if(/violates foreign key|23503/i.test(m)||(e&&e.code==='23503'))return 'Kayıt, silinmiş bir sporcu ya da egzersizle bağlantılı.';
  if(/column .* does not exist|PGRST204|schema cache/i.test(m))return 'Veritabanında bu alan yok, veritabanı güncellemesi gerekiyor.';
  return m;
}

