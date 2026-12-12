// ---- Excel / CSV'den toplu test ekleme
var txOpen=false,txRows=null,txMap=null,txNm=-1,txSn=-1,txDt=-1,txPs=-1,txBd=-1,txAdd=true;
M.boy=['Boy','cm','none',0];M.kilo=['Kilo','kg','none',1];M.vki=['VKİ (BMI)','kg/m²','none',1];
var KALOFF=2; // kaliper düzeltmesi: her bölgeye +mm (hesapta); ham değerler değişmez, 0 yapınca kapanır
M.skG=['Göğüs kıvrımı','mm','none',1];M.skK=['Karın kıvrımı','mm','none',1];M.skU=['Uyluk kıvrımı','mm','none',1];M.yag=['Yağ oranı','%','none',1];
T.push({n:'Vücut ölçüleri',f:[['boy','Boy','cm'],['kilo','Kilo','kg'],['skG','Göğüs kıvrımı (kaliper)','mm'],['skK','Karın kıvrımı (kaliper)','mm'],['skU','Uyluk kıvrımı (kaliper)','mm']],m:['boy','kilo','vki','yag']});
var _dvB=derive;
derive=function(v){var o=_dvB(v);if(v.boy&&v.kilo){var m=v.boy/100;o.vki=v.kilo/(m*m);}
  if(v.skG>0&&v.skK>0&&v.skU>0){var S=v.skG+v.skK+v.skU+3*KALOFF,ag=v.yas||17,bdn=1.10938-0.0008267*S+0.0000016*S*S-0.0002574*ag;o.yag=495/bdn-450;}return o;};
function exactAge(bd){var p=bd.split('-'),n=new Date(),a=n.getFullYear()-parseInt(p[0],10);if(n.getMonth()+1<parseInt(p[1],10)||(n.getMonth()+1===parseInt(p[1],10)&&n.getDate()<parseInt(p[2],10)))a--;return a;}
function txBirth(v){
  if(v==null||v==='')return null;
  var d=txDate(v);
  if(!d){var y=parseYear(v);return y?{y:y,bd:''}:null;}
  var y=parseInt(d.slice(0,4),10);
  if(y>new Date().getFullYear()){y-=100;d=y+d.slice(4);}
  return {y:y,bd:d};
}
var TPL={s10:'10 m sprint (s)',s20:'20 m sprint (s)',s30:'30 m sprint (s)',cmjH:'CMJ yükseklik (cm)',cmjT:'CMJ süre (ms)',sjH:'SJ yükseklik (cm)',djD:'DJ düşüş yüksekliği (cm)',djH:'DJ sıçrama yüksekliği (cm)',djGct:'DJ yer temas (ms)',boy:'Boy (cm)',kilo:'Kilo (kg)',agR:'5-0-5 sağ (s)',agL:'5-0-5 sol (s)',slR:'Tek bacak hop sağ (cm)',slL:'Tek bacak hop sol (cm)',hopH:'Hop yükseklik (cm)',hopGct:'Hop yer temas (ms)',vmax:'Maks hız (km/sa)',ift:'30-15 IFT (km/sa)'};
(function(){for(var i=1;i<=12;i++)TPL['rsa'+i]='RSA '+i+'. sprint (s)';})();
var TALT={s10:['10m','s10','sprint10','10msprint'],s20:['20m','s20','sprint20'],s30:['30m','s30','sprint30'],cmjH:['cmj','cmjh','cmjyukseklik','cmjsicrama','cmjsicramayuksekligi'],cmjT:['cmjt','cmjsure','cmjkalkis'],sjH:['sj','sjh','sjyukseklik','sjsicrama'],djD:['djdusus','djdrop','djd','djdropyuksekligi'],djH:['dj','djh','djyukseklik','djsicrama'],djGct:['djgct','djtemas','djyertemas','djyertemassuresi'],agR:['505sag','505r','ag505sag','505sagbacak'],agL:['505sol','505l','ag505sol','505solbacak'],slR:['tekbacaksag','slsag','slr','singlelegsag','tekbacakhopsag'],slL:['tekbacaksol','slsol','sll','singlelegsol','tekbacakhopsol'],hopH:['hop','hopyukseklik','hopyuksekligi','hopsicrama'],hopGct:['hopgct','hoptemas','hopyertemas'],boy:['boycm','height','boyu'],kilo:['kilokg','kg','agirlik','vucutagirligi','weight','vucutagirligikg'],vmax:['vmax','maxhiz','maxspeed','maksimumhiz','maksimumsprinthizi','maxsprinthizi','maksimumhiz'],ift:['ift','vift','3015','3015ift']};
TPL.skG='Göğüs kıvrımı (mm)';TPL.skK='Karın kıvrımı (mm)';TPL.skU='Uyluk kıvrımı (mm)';TALT.skG=['gogus','goguskivrimi','gogusderi','chest'];TALT.skK=['karin','karinkivrimi','karinderi','abdomen'];TALT.skU=['uyluk','uylukkivrimi','uylukderi','thigh'];
function ageAt(a,d){if(a&&a.bd){var p=a.bd.split('-'),q=d.split('-'),y=parseInt(q[0],10)-parseInt(p[0],10);if(parseInt(q[1],10)<parseInt(p[1],10)||(parseInt(q[1],10)===parseInt(p[1],10)&&parseInt(q[2],10)<parseInt(p[2],10)))y--;return y;}return a&&a.y?parseInt(d.slice(0,4),10)-a.y:17;}
function trAscii(t){return String(t==null?'':t).replace(/\([^)]*\)/g,' ').toLocaleLowerCase('tr').replace(/ı/g,'i').replace(/ç/g,'c').replace(/ğ/g,'g').replace(/ö/g,'o').replace(/ş/g,'s').replace(/ü/g,'u').replace(/[^a-z0-9]/g,'');}
var SVK={sv_rpe:['RPE (0-10)','Anket · RPE (0-10)',0,10,['rpe','borg','algilananzorluk','rpe010','seansrpe']],sv_dur:['Antrenman süresi (dk)','Anket · Antrenman süresi (dk)',1,600,['sure','antrenmansuresi','dk','dakika','suredk','seanssuresi']],sv_sleep:['Uyku (saat)','Anket · Uyku (saat)',0,24,['uyku','uykusaat','uykusuresi','uykusaati']],sv_fat:['Yorgunluk (1-10)','Anket · Yorgunluk (1-10)',1,10,['yorgunluk','fatigue','yorgunluk15']],sv_sore:['Kas ağrısı (1-10)','Anket · Kas ağrısı (1-10)',1,10,['kasagrisi','sore','doms','kasagrisi15','agri']]};
function txFieldKeys(){var o=[];T.forEach(function(g){g.f.forEach(function(f){o.push(f[0]);});});return o.concat(Object.keys(SVK));}
function svNum(v){if(typeof v==='number')return isFinite(v)?v:null;var t=String(v==null?'':v).trim().replace(',','.');if(!t)return null;var n=parseFloat(t);return isFinite(n)?n:null;}
function txFieldLabel(k){if(SVK[k])return SVK[k][1];var r=k;T.forEach(function(g){g.f.forEach(function(f){if(f[0]===k)r=g.n+' · '+f[1]+' ('+f[2]+')';});});return r;}
function txGuessField(h){
  var x=trAscii(h);if(!x)return '';
  var ks=txFieldKeys();
  for(var i=0;i<ks.length;i++){var k=ks[i];if(SVK[k]){if(trAscii(SVK[k][0])===x||SVK[k][4].indexOf(x)>-1)return k;continue;}
    if(trAscii(TPL[k]||'')===x||trAscii(k)===x||(TALT[k]||[]).map(trAscii).indexOf(x)>-1)return k;}
  return '';
}
function txGuess(hd){
  var nm=-1,sn=-1,dt=-1;txPs=-1;txBd=-1;
  hd.forEach(function(h,i){var x=trAscii(h);
    if(dt<0&&/^(tarih|testtarihi|date|testgunu)$/.test(x))dt=i;
    else if(sn<0&&/^(soyad|soyadi|surname|lastname|soyisim)$/.test(x))sn=i;
    else if(txPs<0&&/^(pozisyon|mevki|position|post)$/.test(x))txPs=i;
    else if(txBd<0&&/^(dogum|dogumtarihi|dogumtar|dogumyili|dogumyil|dtarih|dtarihi|dogumtarih|birth|birthdate|birthyear)$/.test(x))txBd=i;
    else if(nm<0&&/^(ad|adi|isim|name|firstname|adsoyad|adisoyadi|sporcu|oyuncu|futbolcu|player)$/.test(x))nm=i;});
  if(nm<0)for(var j=0;j<hd.length;j++){if(j!==sn&&j!==dt&&j!==txPs&&j!==txBd&&!txGuessField(hd[j])){nm=j;break;}}
  var map=hd.map(function(h,i){return (i===nm||i===sn||i===dt||i===txPs||i===txBd)?'':txGuessField(h);});
  return {nm:nm,sn:sn,dt:dt,map:map};
}
function txDate(v){
  if(v==null||v==='')return null;
  if(v instanceof Date&&!isNaN(v)){v=new Date(v.getTime()+12*36e5);return v.getFullYear()+'-'+('0'+(v.getMonth()+1)).slice(-2)+'-'+('0'+v.getDate()).slice(-2);}
  if(typeof v==='number'){if(v>20000&&v<80000){var d=new Date(Date.UTC(1899,11,30)+Math.round(v)*864e5);return d.getUTCFullYear()+'-'+('0'+(d.getUTCMonth()+1)).slice(-2)+'-'+('0'+d.getUTCDate()).slice(-2);}return null;}
  var t=String(v).trim(),m=t.match(/^(\d{4})[-.\/](\d{1,2})[-.\/](\d{1,2})/);
  if(m)return m[1]+'-'+('0'+m[2]).slice(-2)+'-'+('0'+m[3]).slice(-2);
  m=t.match(/^(\d{1,2})[-.\/](\d{1,2})[-.\/](\d{2,4})/);
  if(m){var y=parseInt(m[3],10);if(y<100)y+=2000;var a=parseInt(m[1],10),b=parseInt(m[2],10);if(a<1||a>31||b<1||b>12)return null;return y+'-'+('0'+b).slice(-2)+'-'+('0'+a).slice(-2);}
  if(/^\d{5}$/.test(t))return txDate(Number(t));
  return null;
}
function txNum(v){
  if(typeof v==='number')return isFinite(v)&&v>0?v:null;
  var t=String(v==null?'':v).trim().replace(',','.');if(!t)return null;
  var n=parseFloat(t);return isFinite(n)&&n>0?n:null;
}
