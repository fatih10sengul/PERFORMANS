// ---- Karşılaştırma (Takım sekmesinde)
var teamMode='rank',cmpIds=[null,null,null],_vt=vTeam;
function okId(id){return id&&db.athletes.some(function(x){return x.id===id});}
vTeam=function(){
  var tog='<div class="row" style="margin-bottom:8px"><button class="btn small'+(teamMode==='rank'?'':' ghost')+'" onclick="teamMode=\'rank\';render()">Sıralama</button><button class="btn small'+(teamMode==='cmp'?'':' ghost')+'" onclick="teamMode=\'cmp\';render()">Karşılaştırma</button><button class="btn small ghost" onclick="teamPdfCur()">'+(teamMode==='cmp'?'Karşılaştırma PDF':M[teamKey][0]+' PDF')+'</button><button class="btn small ghost" onclick="teamPdf()">Tüm testler PDF</button></div>';
  if(teamMode==='cmp')return '<h1>Takım</h1><p class="sub">Sporcuları yan yana karşılaştır</p>'+tog+vCmp();
  return _vt().replace('</p>','</p>'+tog);
};
function vCmp(){
  if(db.athletes.length<2)return '<div class="empty"><p>Karşılaştırma için en az 2 sporcu gerekli.</p></div>';
  var so=db.athletes.slice().sort(byname);
  if(!okId(cmpIds[0]))cmpIds[0]=so[0].id; if(!okId(cmpIds[1])||cmpIds[1]===cmpIds[0])cmpIds[1]=so.filter(function(x){return x.id!==cmpIds[0]})[0].id; if(!okId(cmpIds[2]))cmpIds[2]=null;
  var h='';
  [0,1,2].forEach(function(j){h+='<label for="cs'+j+'">Sporcu '+(j+1)+(j===2?' (isteğe bağlı)':'')+'</label><select id="cs'+j+'" onchange="cmpIds['+j+']=this.value||null;render()">'+(j===2?'<option value="">Yok</option>':'')+so.map(function(a){return '<option value="'+a.id+'"'+(a.id===cmpIds[j]?' selected':'')+'>'+esc(a.n)+'</option>'}).join('')+'</select>';});
  var cols=['var(--accent)','var(--warn)','var(--low)'],ids=cmpIds.filter(Boolean);
  h+='<div style="margin-top:18px">'+radar(cmpIds,cols,'var(--muted)','var(--line)')+'</div><div class="row" style="justify-content:center;margin:4px 0">'+cmpIds.map(function(id,j){return id?'<span class="chip" style="color:'+cols[j]+'">'+esc(db.athletes.find(function(x){return x.id===id}).n)+'</span>':''}).join('')+'</div><p class="dim" style="text-align:center">Eksenler takım içi yüzdelik dilimdir (100 = takımın en iyisi).</p>';
  function row(lbl,vals,unit,dir,d){var best=-1;if(dir!=='none'){var nn=vals.filter(function(v){return v!=null});if(nn.length>1){var t=dir==='low'?Math.min.apply(null,nn):Math.max.apply(null,nn);best=vals.indexOf(t);}}return '<tr><td>'+lbl+'</td>'+vals.map(function(v,i){return '<td'+(i===best?' class="good" style="font-weight:600"':'')+'>'+(v==null?'-':v.toFixed(d))+'</td>'}).join('')+'</tr>';}
  var t='<div class="tw"><table class="tb" style="min-width:300px"><thead><tr><th>Ölçüm</th>'+ids.map(function(id){return '<th>'+esc(db.athletes.find(function(x){return x.id===id}).n.split(' ')[0])+'</th>'}).join('')+'</tr></thead><tbody>';
  T.forEach(function(g){g.m.forEach(function(k){var v=ids.map(function(id){return lastV(id,k)});if(v.some(function(x){return x!=null}))t+=row(M[k][0]+(M[k][1]?' ('+M[k][1]+')':''),v,M[k][1],M[k][2],M[k][3]);});});
  t+=row('ACWR (Total Distance)',ids.map(function(id){var e=ewma(id,'td');return e&&e.n>=28?e.r:null}),'','none',2)+row('HRV son değer (ms)',ids.map(function(id){return gLast(id,'hrv')}),'','high',0)+row('Ort. nabız, son 7 seans',ids.map(hrAvg),'','none',0);
  return h+t+'</tbody></table></div><p class="dim" style="margin-top:8px">Yeşil kalın değer, seçilenler arasında en iyisidir.</p>';
}

