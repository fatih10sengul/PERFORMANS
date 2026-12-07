// ---- Çözümleme ve önizleme
function cid(c){return c.id||c.nk;}
function txPrep(){
  var recs=[],defDate=document.getElementById('tx-d')?document.getElementById('tx-d').value:'',bad=0,badv=0;
  txFiles.forEach(function(f){if(!f.recs)return;f.recs.forEach(function(r){recs.push({nm:r.nm,d:r.d||f.date||defDate||today(),v:r.v||{},sv:{},pr:r.pr||'',bi:r.bi||null});});});
  if(txRows&&txMap){
    txRows.slice(1).forEach(function(r){
      var nm=txNm>=0?String(r[txNm]==null?'':r[txNm]).trim():'';
      if(txSn>=0&&r[txSn])nm=(nm+' '+String(r[txSn]).trim()).trim();
      nm=nm.replace(/\s+/g,' ');if(!nm)return;
      var pr=txPs>=0?String(r[txPs]==null?'':r[txPs]).trim():'',bi=txBd>=0?txBirth(r[txBd]):null;
      var dr=txDt>=0?r[txDt]:'',d=(dr==null||String(dr).trim()==='')?(defDate||today()):txDate(dr);
      var v={},sv={};
      txMap.forEach(function(f,i){if(!f)return;
        if(SVK[f]){var y=svNum(r[i]);if(y==null)return;if(y<SVK[f][2]||y>SVK[f][3]){badv++;return;}sv[f.slice(3)]=y;return;}
        var x=txNum(r[i]);if(x==null)return;if(f==='boy'&&x<3)x=Math.round(x*1000)/10;if(v[f]!=null&&M[f]&&M[f][2]!=='none')x=M[f][2]==='low'?Math.min(v[f],x):Math.max(v[f],x);v[f]=x;});
      var n=Object.keys(v).length+Object.keys(sv).length;
      if(n&&!d){bad++;return;}
      recs.push({nm:nm,d:d,v:v,sv:sv,pr:pr,bi:bi});
    });
  }
  var cans=db.athletes.map(function(a){return {id:a.id,a:a,tok:nTok(a.n),isNew:false};});
  var raw={};
  recs.forEach(function(r){var tk=nTok(r.nm);if(!tk.length)return;r.tk=tk;r.k=tk.join(' ');if(!raw[r.k])raw[r.k]={tk:tk,nm:r.nm};});
  var keys=Object.keys(raw).sort(function(x,y){return raw[y].tk.length-raw[x].tk.length;});
  var map={},amb=[],unk={};
  keys.forEach(function(k){
    var tk=raw[k].tk,hit=cans.filter(function(c){return c.tok.join(' ')===k});
    if(!hit.length)hit=cans.filter(function(c){return nMatch(tk,c.tok)});
    if(hit.length===1)map[k]=hit[0];
    else if(hit.length>1){
      var ch=txAmb[k];
      if(ch==='skip')map[k]=null;
      else if(ch){var c=cans.filter(function(x){return cid(x)===ch})[0];if(c)map[k]=c;else amb.push({k:k,nm:raw[k].nm,c:hit});}
      else amb.push({k:k,nm:raw[k].nm,c:hit});
    }else if(txAdd){var nc={id:null,nk:'n:'+k,tok:tk,isNew:true,name:nTitle(raw[k].nm)};cans.push(nc);map[k]=nc;}
    else{map[k]=null;unk[raw[k].nm.trim()]=1;}
  });
  var rowsM={},order=[],newM={},upA={},vals=0,bodyM={};
  recs.forEach(function(r){
    if(!r.k)return;var c=map[r.k];if(!c)return;
    var pos=r.pr?normPos(r.pr):'';
    if(c.isNew){
      var e=newM[c.nk]||(newM[c.nk]={n:c.name,p:'Orta saha',y:null,bd:'',unkPos:'',nk:c.nk});
      if(pos)e.p=pos;else if(r.pr&&pos===null)e.unkPos=r.pr;
      if(r.bi&&!e.y){e.y=r.bi.y;e.bd=r.bi.bd;}
    }else{
      var u=upA[c.id]||(upA[c.id]={a:c.a});
      if(pos&&pos!==c.a.p)u.p=pos;
      if(r.bi&&(r.bi.bd?r.bi.bd!==c.a.bd:r.bi.y!==c.a.y))u.bi=r.bi;
      if(r.tk.length>c.tok.length&&tokSub(c.tok,r.tk)&&(!u.nt||r.tk.length>u.nt)){u.n=nTitle(r.nm);u.nt=r.tk.length;}
      if(!u.p&&!u.bi&&!u.n)delete upA[c.id];
    }
    if(r.v.kilo!=null||r.v.boy!=null){
      var cb=bodyM[cid(c)]||(bodyM[cid(c)]={c:c});
      ['kilo','boy'].forEach(function(f){if(r.v[f]!=null&&(!cb[f+'d']||r.d>=cb[f+'d'])){cb[f]=r.v[f];cb[f+'d']=r.d;}});
      var vv=Object.assign({},r.v);delete vv.kilo;delete vv.boy;r.v=vv;
    }
    var n=Object.keys(r.v).length+Object.keys(r.sv).length;
    if(!n)return;
    var rk=cid(c)+'|'+r.d,x=rowsM[rk];
    if(!x){x=rowsM[rk]={a:c.a||null,nk:c.nk||null,nm:c.name||c.a.n,d:r.d,v:{},sv:{},n:0};order.push(rk);}
    Object.assign(x.v,r.v);Object.assign(x.sv,r.sv);
  });
  Object.keys(bodyM).forEach(function(id){
    var cb=bodyM[id],c=cb.c;
    ['kilo','boy'].forEach(function(f){
      if(cb[f]==null)return;
      var rk=id+'|'+cb[f+'d'],x=rowsM[rk];
      if(!x){x=rowsM[rk]={a:c.a||null,nk:c.nk||null,nm:c.name||c.a.n,d:cb[f+'d'],v:{},sv:{},n:0};order.push(rk);}
      x.v[f]=cb[f];});});
  var have={},skd={};
  db.records.forEach(function(r){if(r.v)Object.keys(r.v).forEach(function(k){if(r.v[k]!=null)have[k+'|'+r.d]=1;});});
  order.forEach(function(k){var x=rowsM[k];Object.keys(x.v).forEach(function(f){if(have[f+'|'+x.d]){delete x.v[f];var lb=txFieldLabel(f).split(' · ')[0];(skd[x.d]=skd[x.d]||{})[lb]=1;}});});
  order=order.filter(function(k){return Object.keys(rowsM[k].v).length+Object.keys(rowsM[k].sv).length>0;});
  var skl=Object.keys(skd).sort().map(function(d){return trDate(d)+' ('+Object.keys(skd[d]).join(', ')+')';});
  var out=order.map(function(k){var x=rowsM[k];x.n=Object.keys(x.v).length+Object.keys(x.sv).length;vals+=x.n;return x;});
  var conf=0;
  out.forEach(function(x){if(!x.a)return;
    var ex=db.records.filter(function(r){return r.a===x.a.id&&r.d===x.d})[0];
    if(ex)Object.keys(x.v).forEach(function(k){if(k!=='kilo'&&k!=='boy'&&ex.v[k]!=null&&Math.abs(ex.v[k]-x.v[k])>1e-9)conf++;});
    var es=SV().filter(function(r){return r.a===x.a.id&&r.d===x.d})[0];
    if(es)Object.keys(x.sv).forEach(function(k){if(es[k]!=null&&Math.abs(es[k]-x.sv[k])>1e-9)conf++;});});
  return {skl:skl,conf:conf,rows:out,badv:badv,unk:Object.keys(unk),bad:bad,vals:vals,amb:amb,newA:Object.keys(newM).map(function(k){return newM[k]}),upA:Object.keys(upA).map(function(k){return upA[k]})};
}
function collapseBody(){
  var ch=false,by={};
  db.records.forEach(function(r){if(r.v.kilo!=null||r.v.boy!=null)(by[r.a]=by[r.a]||[]).push(r);});
  Object.keys(by).forEach(function(aid){
    var rs=by[aid].slice().sort(function(x,y){return x.d<y.d?-1:x.d>y.d?1:0}),kr=null,br=null;
    rs.forEach(function(r){if(r.v.kilo!=null)kr=r;if(r.v.boy!=null)br=r;});
    var tg=kr||br,kg=kr?kr.v.kilo:null,by2=br?br.v.boy:null;
    rs.forEach(function(r){
      if(r===tg)return;
      if(r.v.kilo!=null){delete r.v.kilo;ch=true;}
      if(r.v.boy!=null){delete r.v.boy;ch=true;}
    });
    if(kg!=null&&tg.v.kilo!==kg){tg.v.kilo=kg;ch=true;}
    if(by2!=null&&tg.v.boy!==by2){tg.v.boy=by2;ch=true;}
  });
  var n0=db.records.length;
  db.records=db.records.filter(function(r){return Object.keys(r.v).length>0;});
  if(db.records.length!==n0)ch=true;
  return ch;
}
var _seC=saveEntry;
saveEntry=function(){_seC();if(collapseBody()){save();render();}};
function txReset(){txFiles=[];txAmb={};txRows=null;txMap=null;txOver=false;}
function txToggle(){txOpen=!txOpen;if(!txOpen)txReset();render();}
async function txReadOne(f){
  var nm=f.name.toLowerCase(),rows;
  if(/\.(xlsx|xlsm|xls)$/.test(nm)){
    if(!window.XLSX)await loadScript('https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js');
    var wb=XLSX.read(await f.arrayBuffer(),{type:'array',cellDates:true});
    rows=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,raw:true,defval:''});
  }else{rows=parseCSV((await f.text()).replace(/^﻿/,''));}
  return rows.filter(function(r){return r.some(function(c){return String(c).trim()!==''})});
}
async function txRead(inp){
  var fl=Array.prototype.slice.call(inp.files||[]);if(!fl.length)return;
  txReset();var generic=null;
  for(var i=0;i<fl.length;i++){
    var f=fl[i],rows;
    try{rows=await txReadOne(f);}catch(e){txFiles.push({name:f.name,kind:'',label:'Dosya okunamadı'});continue;}
    if(rows.length<2){txFiles.push({name:f.name,kind:'',label:'Veri satırı bulunamadı'});continue;}
    var d=null;try{d=txDetect(rows,f.name);}catch(e){d=null;}
    if(d&&d.kind==='weekly'){var wk=/cmj/.test(fold(f.name))?'cmjH':'sjH',have={};db.records.forEach(function(x){if(x.v&&x.v[wk]!=null)have[x.d]=1;});
      var sk=[];d.recs=d.recs.filter(function(r){if(r.d&&have[r.d]){if(sk.indexOf(r.d)<0)sk.push(r.d);return false;}return true;});
      var nd=[];d.recs.forEach(function(r){if(r.d&&nd.indexOf(r.d)<0)nd.push(r.d);});
      d.label='Haftalık '+(wk==='cmjH'?'CMJ':'SJ')+' · '+(nd.length?'yeni: '+nd.map(trDate).join(', '):'yeni tarih yok')+(sk.length?' · zaten kayıtlı, atlandı: '+sk.sort().map(trDate).join(', '):'');}
    if(d){d.name=f.name;d.date=fnDate(f.name);d.own=d.recs.some(function(r){return r.d});txFiles.push(d);}
    else if(fl.length===1)generic=rows;
    else txFiles.push({name:f.name,kind:'',label:'Düzen tanınmadı (tek başına seçip eşleştir)'});
  }
  if(generic){var hh=0;for(var q=0;q<Math.min(generic.length,15);q++){var hits=generic[q].filter(function(c){var f=fold(c);return f&&(txGuessField(c)||SVK_has(f)||/^(adisoyadi|adsoyad|adi|ad|isim|soyad|soyadi|soyisim|tarih|testtarihi|pozisyon|mevki|dogumtarihi|dogum)$/.test(f))}).length;if(hits>=2){hh=q;break;}}generic=generic.slice(hh);var g=txGuess(generic[0].map(String));txRows=generic;txMap=g.map;txNm=g.nm;txSn=g.sn;txDt=g.dt;}
  if(!txFiles.length&&!txRows){toast('Dosya okunamadı. .xlsx ya da .csv dene.');return;}
  render();
}
function txSet(w,i,v){
  if(w==='m')txMap[i]=v;else{var n=parseInt(v,10);if(w==='n')txNm=n;else if(w==='s')txSn=n;else if(w==='p')txPs=n;else if(w==='b')txBd=n;else txDt=n;
    txMap=txMap.map(function(k,j){return (j===txNm||j===txSn||j===txDt||j===txPs||j===txBd)?'':k;});}
  render();
}
function txAmbSet(i,v){var a=txAmbKeys[i];if(a){if(v)txAmb[a]=v;else delete txAmb[a];}render();}
function txFileDate(i,v){if(txFiles[i])txFiles[i].date=v;render();}
function txDo(){
  var P=txPrep();if(!P||(!P.rows.length&&!P.newA.length&&!P.upA.length)){toast('Eklenecek veri yok.');return;}
  var ids={};
  P.newA.forEach(function(x){var a={id:uid(),n:x.n,p:x.p,y:x.y||null};if(x.bd)a.bd=x.bd;db.athletes.push(a);ids[x.nk]=a;});
  P.upA.forEach(function(u){if(u.n)u.a.n=u.n;if(u.p)u.a.p=u.p;if(u.bi){u.a.y=u.bi.y;if(u.bi.bd)u.a.bd=u.bi.bd;}});
  var ins=0,upd=0,svN=0,svU=0,kept=0;
  P.rows.forEach(function(x){
    var a=x.a||ids[x.nk];if(!a)return;
    if(Object.keys(x.v).length){
      var ex=db.records.filter(function(r){return r.a===a.id&&r.d===x.d})[0];
      if(ex){Object.keys(x.v).forEach(function(k){if(ex.v[k]==null||txOver||k==='kilo'||k==='boy'||Math.abs(ex.v[k]-x.v[k])<=1e-9)ex.v[k]=x.v[k];else kept++;});upd++;}
      else{db.records.push({id:uid(),a:a.id,d:x.d,v:x.v});ins++;}
      var _rr=db.records.filter(function(r){return r.a===a.id&&r.d===x.d})[0];if(_rr&&_rr.v.skG&&_rr.v.skK&&_rr.v.skU)_rr.v.yas=ageAt(a,x.d);
    }
    if(Object.keys(x.sv).length){
      var es=SV().filter(function(r){return r.a===a.id&&r.d===x.d})[0];
      if(es){Object.keys(x.sv).forEach(function(k){if(es[k]==null||txOver||Math.abs(es[k]-x.sv[k])<=1e-9)es[k]=x.sv[k];else kept++;});svU++;}
      else{SV().push(Object.assign({id:uid(),a:a.id,d:x.d,rpe:null,dur:null,sleep:null,fat:null,sore:null,pain:[],seen:true},x.sv));svN++;}
    }
  });
  collapseBody();
  txOpen=false;txReset();save();render();
  toast((P.newA.length?P.newA.length+' yeni sporcu, ':'')+ins+' test kaydı'+(svN+svU?', '+(svN+svU)+' anket kaydı':'')+' eklendi'+(upd?' ('+upd+' kayıt aynı güne eklendi)':'')+(kept?'; '+kept+' mevcut değer korundu':'')+'.');
}
function txSample(){
  var ks=txFieldKeys(),n=db.athletes.slice().sort(byname).slice(0,3).map(function(a){return a.n});
  if(!n.length)n=['Ali Yılmaz','Can Demir'];
  var rows=n.map(function(x){return x+';Orta saha;15.03.2007;'+today()+';'+ks.map(function(){return ''}).join(';');});
  dlFile('sporcu-test-sablonu.csv','Ad Soyad;Pozisyon;Doğum tarihi;Tarih;'+ks.map(function(k){return TPL[k]||SVK[k][0]}).join(';')+'\r\n'+rows.join('\r\n')+'\r\n');
}
function txPanel(){
  var h='<div class="form"><b>Excel aktar</b><p class="dim" style="margin:6px 0">Testlerini olduğu gibi seçebilirsin: SJ/CMJ/DJ, hop, sprint 10-20-30, 5-0-5, MSS, haftalık CMJ, tekrarlı sprint (12×20 RSA) ve kilo-boy dosyaları tanınır. Birden fazla dosyayı aynı anda seçebilirsin. Sporcu adları dosyalar arasında farklı yazılsa da (yalnız soyad, yalnız ad) otomatik eşleşir. Pozisyon, doğum tarihi ve anket içeren basit bir tablo da yükleyebilirsin (ilk satır başlık).</p>'+
    '<label for="tx-f">Dosya seç (.xlsx, .xls, .csv)</label><input id="tx-f" type="file" multiple accept=".xlsx,.xls,.csv,text/csv" onchange="txRead(this)">'+
    '<div class="row" style="margin-top:8px"><button class="btn small ghost" onclick="txSample()">Boş şablon indir</button></div>';
  if(!txFiles.length&&!txRows)return h+'</div>';
  if(txFiles.length){
    h+='<div class="tw" style="margin-top:12px"><table class="tb" style="min-width:300px"><thead><tr><th>Dosya</th><th>Tanınan düzen</th><th>Tarih</th></tr></thead><tbody>'+txFiles.map(function(f,i){
      return '<tr><td>'+esc(f.name.replace(/^\d{1,2}\.\d{1,2}\.\d{4}_/,'').slice(0,34))+'</td><td class="'+(f.kind?'c-ok':'c-warn')+'">'+esc(f.label)+(f.recs?' · '+f.recs.length+' kayıt':'')+'</td><td>'+(f.kind&&!f.own?'<input type="date" aria-label="Test tarihi" value="'+esc(f.date||'')+'" onchange="txFileDate('+i+',this.value)">':(f.own?'<span class="dim">dosyada</span>':'-'))+'</td></tr>';}).join('')+'</tbody></table></div>';
  }
  if(txRows){
    var hd=txRows[0].map(String),col=function(i){return esc(hd[i]||('Sütun '+(i+1)))};
    var opt=function(sel){return '<option value="-1"'+(sel<0?' selected':'')+'>Yok</option>'+hd.map(function(x,i){return '<option value="'+i+'"'+(i===sel?' selected':'')+'>'+col(i)+'</option>'}).join('')};
    var okAuto=txNm>=0&&(txMap.some(function(k){return k})||txPs>=0||txBd>=0);
    h+='<details'+(okAuto?'':' open')+' style="margin-top:12px"><summary>'+(okAuto?'Sütunlar otomatik algılandı (değiştirmek için aç)':'Sütunları eşleştir')+'</summary><div class="map" style="margin-top:12px"><div><label for="tx-n">Ad (ya da Ad Soyad)</label><select id="tx-n" onchange="txSet(\'n\',0,this.value)">'+opt(txNm)+'</select></div><div><label for="tx-s">Soyad (ayrı sütunsa)</label><select id="tx-s" onchange="txSet(\'s\',0,this.value)">'+opt(txSn)+'</select></div><div><label for="tx-t">Tarih (ölçüm / test günü)</label><select id="tx-t" onchange="txSet(\'t\',0,this.value)">'+opt(txDt)+'</select></div><div><label for="tx-p">Pozisyon</label><select id="tx-p" onchange="txSet(\'p\',0,this.value)">'+opt(txPs)+'</select></div><div><label for="tx-b">Doğum tarihi (ya da yılı)</label><select id="tx-b" onchange="txSet(\'b\',0,this.value)">'+opt(txBd)+'</select></div></div>';
    if(txDt<0)h+='<label for="tx-d">Dosyada tarih yok, tüm testler bu tarihe yazılsın</label><input id="tx-d" type="date" value="'+today()+'" onchange="render()">';
    h+='<p style="margin:14px 0 6px"><b>Sütun eşleştirme</b></p><div class="tw"><table class="tb" style="min-width:300px"><thead><tr><th>Excel sütunu</th><th>Test alanı</th></tr></thead><tbody>';
    hd.forEach(function(x,i){
      if(i===txNm||i===txSn||i===txDt||i===txPs||i===txBd)return;
      h+='<tr><td>'+col(i)+'</td><td><select aria-label="'+col(i)+' sütunu" onchange="txSet(\'m\','+i+',this.value)"><option value="">Kullanma</option>'+txFieldKeys().map(function(k){return '<option value="'+k+'"'+(txMap[i]===k?' selected':'')+'>'+esc(txFieldLabel(k))+'</option>'}).join('')+'</select></td></tr>';
    });
    h+='</tbody></table></div></details>';
  }
  h+='<label style="display:flex;gap:8px;align-items:center;margin-top:12px;color:var(--ink)"><input type="checkbox" id="tx-a"'+(txAdd?' checked':'')+' onchange="txAdd=this.checked;render()" style="width:auto"> Listede olup uygulamada olmayan sporcuları da ekle</label>';
  var P=txPrep(),dup=0;
  txAmbKeys=P.amb.map(function(a){return a.k});
  P.rows.forEach(function(x){if(x.a&&db.records.some(function(r){return r.a===x.a.id&&r.d===x.d}))dup++;});
  if(P.conf)h+='<p class="c-warn" style="margin:10px 0 4px">'+P.conf+' değer, aynı sporcu ve aynı tarihte zaten farklı bir değerle kayıtlı. Varsayılan olarak mevcut değerler korunur.</p><label style="display:flex;gap:8px;align-items:center;color:var(--ink)"><input type="checkbox"'+(txOver?' checked':'')+' onchange="txOver=this.checked;render()" style="width:auto"> Bu değerlerin üzerine yaz</label>';
  if(P.skl.length)h+='<p class="dim" style="margin:10px 0 4px">Zaten kayıtlı olduğu için atlandı: '+esc(P.skl.join(', '))+'</p>';
  if(P.amb.length){
    h+='<p class="c-warn" style="margin:12px 0 4px"><b>'+P.amb.length+' ismin hangi sporcu olduğu belirsiz.</b> Seç ya da atla:</p>'+P.amb.map(function(a,i){
      return '<div class="row" style="margin:4px 0"><span style="min-width:110px"><b>'+esc(a.nm.trim())+'</b></span><select aria-label="'+esc(a.nm)+' kim" onchange="txAmbSet('+i+',this.value)"><option value="">Seç…</option>'+a.c.map(function(c){return '<option value="'+esc(cid(c))+'"'+(txAmb[a.k]===cid(c)?' selected':'')+'>'+esc(c.a?c.a.n:c.name)+'</option>'}).join('')+'<option value="skip"'+(txAmb[a.k]==='skip'?' selected':'')+'>Atla</option></select></div>';}).join('');
  }
  h+='<p style="margin:12px 0 6px">'+(P.newA.length?'<b>'+P.newA.length+'</b> yeni sporcu eklenecek, ':'')+(P.upA.length?'<b>'+P.upA.length+'</b> sporcunun ad/pozisyon/doğum bilgisi güncellenecek, ':'')+'<b>'+P.rows.length+'</b> ölçüm/test satırı, '+P.vals+' değer eklenecek'+(dup?' ('+dup+' satır aynı gün kaydı olan sporcuya ait, değerler o kayda işlenir)':'')+'.</p>';
  if(P.newA.length)h+='<p class="dim" style="margin:4px 0">Yeni sporcular: '+esc(P.newA.map(function(x){return x.n}).join(', '))+'</p>';
  if(P.unk.length)h+='<p class="c-warn" style="margin:6px 0">Uygulamada bulunmayan isimler atlandı ('+P.unk.length+'): '+esc(P.unk.slice(0,8).join(', '))+(P.unk.length>8?'…':'')+'. Sporcu ekleme kutusunu işaretle ya da ismi düzelt.</p>';
  if(P.newA.length&&!txRows&&!P.newA.some(function(x){return x.p!=='Orta saha'}))h+='<p class="dim" style="margin:4px 0">Bu dosyalarda pozisyon yok, yeni sporcular "Orta saha" olarak eklenir. Sonra Sporcular sayfasındaki "Pozisyonları düzenle" bölümünden ayarlayabilirsin.</p>';
  var uk=P.newA.filter(function(x){return x.unkPos}).length;if(uk)h+='<p class="c-warn" style="margin:6px 0">'+uk+' sporcunun pozisyonu tanınmadı, "Orta saha" olarak eklenir.</p>';
  if(P.badv)h+='<p class="c-warn" style="margin:6px 0">'+P.badv+' anket değeri geçerli aralığın dışında olduğu için atlandı (RPE 0-10, yorgunluk ve kas ağrısı 1-10).</p>';
  if(P.bad)h+='<p class="c-warn" style="margin:6px 0">'+P.bad+' satırın tarihi okunamadı, atlandı.</p>';
  if(txRows&&!txMap.some(function(k){return k})&&!P.newA.length&&!P.upA.length)h+='<p class="c-warn" style="margin:6px 0">Hiçbir test sütunu eşleşmedi. Yukarıdaki tabloda her sütun için test alanını seç.</p>';
  h+='<div class="tw"><table class="tb" style="min-width:300px"><thead><tr><th>Sporcu</th><th>Tarih</th><th>Değer</th><th>VKİ</th></tr></thead><tbody>'+P.rows.slice(0,40).map(function(x){return '<tr><td>'+esc(x.nm)+(x.a?'':' <span class="c-ok">(yeni)</span>')+'</td><td>'+trDate(x.d)+'</td><td>'+x.n+'</td><td>'+(x.v.boy&&x.v.kilo?(x.v.kilo/Math.pow(x.v.boy/100,2)).toFixed(1):'-')+'</td></tr>'}).join('')+(P.rows.length>40?'<tr><td colspan="4" class="dim">… ve '+(P.rows.length-40)+' satır daha</td></tr>':'')+'</tbody></table></div>';
  h+='<div class="row" style="margin-top:14px"><button class="btn"'+(P.rows.length||P.newA.length||P.upA.length?'':' disabled')+' onclick="txDo()">Verileri ekle</button><button class="btn ghost" onclick="txToggle()">Vazgeç</button></div>';
  return h+'</div>';
}
function txBlock(){
  return '<div class="row" style="margin:12px 0"><button class="btn ghost" onclick="txToggle()">'+(txOpen?'Excel aktarımını kapat':'Excel aktar')+'</button></div>'+(txOpen?txPanel():'');
}
var toolsOpen=false;
function toolsToggle(el){toolsOpen=!!(el&&el.open);}
var _vaX2=vAthletes;
vAthletes=function(){
  var h=_vaX2();if(ROLE!=='coach')return h;
  if(!STAFF)return h.replace('<button class="btn ghost" onclick="go(\'entry\')">Test girişi</button>','');
  // hoca: ekleme düğmesi ve formu çıkar
  var i=h.indexOf('<div class="row">'),j=i>-1?h.indexOf('</div>',i)+6:-1;
  var e=h.indexOf('<div class="list">');if(e<0)e=h.indexOf('<div class="empty">');
  if(i>-1&&j>i)h=h.slice(0,i)+h.slice(e>j?e:j);
  return h;
};
var _ttSt=txToggle;
txToggle=function(){if(view==='testup'){txReset();render();return;}return _ttSt();};
function vTestUp(){
  var h='<h1>Veri yükle</h1><p class="sub">Test dosyalarını seç, tanınan düzeni ve tarihi kontrol et, onayla.</p>'+txPanel();
  var by={};db.records.forEach(function(x){(by[x.d]=by[x.d]||{})[x.a]=1;});
  var ds=Object.keys(by).sort().reverse().slice(0,10);
  h+='<div class="grp"><h2>Son test günleri</h2>'+(ds.length?'<div class="list">'+ds.map(function(d){return '<div class="item" style="cursor:default"><div><b>'+trDate(d)+'</b></div><span>'+Object.keys(by[d]).length+' sporcu</span></div>';}).join('')+'</div>':'<p class="dim">Henüz test verisi yok.</p>')+'</div>';
  h+='<div class="grp"><h2>Elle giriş</h2><p class="dim" style="margin-top:0">Tek bir sporcunun değerini hızlıca girmek istersen:</p><button class="btn ghost" onclick="go(\'entry\')">Tek sporcu için elle gir</button></div>';
  return h;
}
var _veSt=vEntry;
vEntry=function(){return '<button class="back" onclick="go(\'testup\')">Veri yüklemeye dön</button>'+_veSt().replace('<h1>Test girişi</h1>','<h1>Elle test girişi</h1>');};
function vTools(){
  var has=db.athletes.length>0;
  var h='<h1>Veri ve araçlar</h1><p class="sub">Veri girişi, düzenleme ve dışa aktarma</p>';
  h+='<div class="grp"><h2>Veri girişi</h2><div class="row" style="margin:10px 0 8px">'+
    '<button class="btn ghost" onclick="go(\'testup\')">Veri yükle</button>'+
    (has?'<button class="btn ghost" onclick="posToggle()">'+(posOpen?'Pozisyonları kapat':'Pozisyonları düzenle')+'</button>':'')+'</div>'+
    (posOpen&&has?posPanel():'')+'</div>';
  if(has)h+='<div class="grp"><h2>Dışa aktar</h2><div class="row" style="margin:10px 0 8px"><button class="btn ghost" onclick="testsCsv()">Testleri indir (CSV)</button><button class="btn ghost" onclick="backupJson()">Yedek indir</button><button class="btn ghost" onclick="inviteCsv()">Davet kodlarını indir</button>'+(ROLE==='coach'&&!STAFF&&db.migSnap&&db.migSnap.records?'<button class="btn ghost" onclick="migUndo()">Son düzeltmeyi geri al</button>':'')+'</div></div>';
  return h;
}

