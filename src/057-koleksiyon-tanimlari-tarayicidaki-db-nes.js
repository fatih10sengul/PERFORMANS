// ---- Koleksiyon tanımları: tarayıcıdaki db nesnesi <-> Supabase tabloları
var GK=['td','hsr','spr','pl','rs','acc','dec','hrv','hr','hml','vm','min'];
/* TRIMP veritabanında sütun olmadığı için ayrı anahtarda (db.trimpD) saklanır: 'sporcu|tarih' -> değer */
function trimpPack(){db.trimpD=db.trimpD||{};(db.gps||[]).forEach(function(g){if(g.trimp!=null)db.trimpD[g.a+'|'+g.d]=g.trimp;});}
function trimpUnpack(){var m=db.trimpD;if(!m)return;(db.gps||[]).forEach(function(g){var v=m[g.a+'|'+g.d];if(g.trimp==null&&v!=null)g.trimp=v;});}
var SETK=['targets','wkTargets','wkType','refNorm','minTh','refPos','tgAdj'];
var PK=['prog','survey','tests','gps','load','inj'];
function nn(v){return v==null||v===''?null:v;}
function HASBD(){return db.athletes.some(function(a){return a.bd});}
var COLS=[
  {name:'athletes',table:'athletes',conflict:'id',
    list:function(){return db.athletes.map(function(a){return {id:a.id,row:(function(){var o={id:a.id,name:a.n,position:nn(a.p),birth_year:nn(a.y)};if(HASBD())o.birth_date=a.bd||null;return o;})()}});},
    del:function(q,id){return q.eq('id',id);}},
  {name:'photos',table:'athletes',conflict:'id',
    list:function(){return db.athletes.filter(function(a){return a.ph}).map(function(a){return {id:a.id,row:{id:a.id,photo_path:a.ph}}});},
    up:function(rows){return Promise.all(rows.map(function(r){return SBC.from('athletes').update({photo_path:r.photo_path}).eq('id',r.id)})).then(function(rs){var e=rs.filter(function(x){return x.error})[0];return e?{error:e.error}:{error:null};});},
    delRun:function(id){return SBC.from('athletes').update({photo_path:null}).eq('id',id);}},
  {name:'injuries',table:'injuries',conflict:'athlete_id',
    list:function(){return db.athletes.filter(function(a){return a.inj}).map(function(a){return {id:a.id,row:{athlete_id:a.id,data:a.inj}}});},
    del:function(q,id){return q.eq('athlete_id',id);}},
  {name:'records',table:'test_records',conflict:'id',
    list:function(){return db.records.map(function(r){return {id:r.id,row:{id:r.id,athlete_id:r.a,d:r.d,v:r.v}}});},
    del:function(q,id){return q.eq('id',id);}},
  {name:'gps',table:'gps_sessions',conflict:'id',
    list:function(){trimpPack();return db.gps.map(function(g){var o={id:g.id,athlete_id:g.a,d:g.d};GK.forEach(function(k){o[k]=g[k]==null?null:g[k]});return {id:g.id,row:o};});},
    del:function(q,id){return q.eq('id',id);}},
  {name:'surveys',table:'surveys',conflict:'id',
    list:function(){return SV().map(function(s){return {id:s.id,row:{id:s.id,athlete_id:s.a,d:s.d,rpe:nn(s.rpe),dur:nn(s.dur),sleep:nn(s.sleep),fat:nn(s.fat),sore:nn(s.sore),pain:s.pain||[],seen:!!s.seen}}});},
    del:function(q,id){return q.eq('id',id);}},
  {name:'drills',table:'drills',conflict:'id',
    list:function(){return DR().map(function(x){var r=Object.assign({},x);delete r.id;delete r.d;return {id:x.id,row:{id:x.id,d:x.d,data:r}}});},
    del:function(q,id){return q.eq('id',id);}},
  {name:'progdays',table:'program_days',conflict:'day',
    list:function(){return Object.keys(P()).map(function(k){return {id:k,row:{day:parseInt(k,10),title:P()[k].title||''}}});},
    del:function(q,id){return q.eq('day',parseInt(id,10));}},
  {name:'progex',table:'program_exercises',conflict:'id',
    list:function(){var o=[];Object.keys(P()).forEach(function(k){(P()[k].ex||[]).forEach(function(e,i){o.push({id:e.id,row:{id:e.id,day:parseInt(k,10),sort_order:i,name:e.n,sets:nn(e.sets),reps:nn(e.reps),video_url:nn(e.url),target:e.g||'all',note:nn(e.note)}})});});return o;},
    del:function(q,id){return q.eq('id',id);}},
  {name:'done',table:'exercise_done',conflict:'athlete_id,d,exercise_id',
    list:function(){
      var ex={};Object.keys(P()).forEach(function(k){(P()[k].ex||[]).forEach(function(e){ex[e.id]=1})});
      var o=[];Object.keys(DN()).forEach(function(k){if(!DN()[k])return;var p=k.split('|');if(p.length!==3||!ex[p[2]])return;o.push({id:k,row:{athlete_id:p[0],d:p[1],exercise_id:p[2]}});});return o;},
    del:function(q,id){var p=id.split('|');return q.eq('athlete_id',p[0]).eq('d',p[1]).eq('exercise_id',p[2]);}},
  {name:'perm',table:'permissions',conflict:'athlete_id',
    list:function(){var o=[],ids=HT_ON?db.athletes.map(function(a){return a.id}):Object.keys(PM());ids.forEach(function(aid){if(!ath(aid))return;var pa=Object.assign({},PDEF,PM()[aid]||{}),r={athlete_id:aid};PK.forEach(function(k){r[k]=!!pa[k]});if(HT_ON)r.hidden_tests=(db.hideT||[]).slice().sort();o.push({id:aid,row:r});});return o;},
    del:function(q,id){return q.eq('athlete_id',id);}},
  {name:'settings',table:'settings',conflict:'key',
    list:function(){return SETK.filter(function(k){return db[k]!==undefined&&db[k]!==null}).map(function(k){return {id:k,row:{key:k,value:db[k]}}});},
    del:function(q,id){return q.eq('key',id);}}
];
var WRITE_ATHLETE=['surveys','done'];
function colsFor(){return COLS.filter(function(c){return ROLE==='coach'||WRITE_ATHLETE.indexOf(c.name)>-1});}

function snapAll(){
  SNAP={};
  COLS.forEach(function(c){var m={};c.list().forEach(function(it){m[it.id]=JSON.stringify(it.row)});SNAP[c.name]=m;});
}

