// ---- Sporcu raporu: testler gruplu ve sayfa kırılmasına dayanıklı tablo
var TAKIMK=false; // GEÇİCİ: false yapınca eski Önceki/Değişim görünümü döner
var _arT=athRep;
athRep=function(a){
  var h=_arT(a),i=h.indexOf('<h2>Testler</h2>');if(i<0)return h;
  var j=h.indexOf('</table>',i);if(j<0)return h;j+=8;
  var sec='<style>.r .tt{table-layout:fixed}.r .tt th:first-child{width:28%}.r .tt th:nth-child(2){width:14%}.r .tt th:nth-child(3){width:15%}.r .tt th:nth-child(4){width:30%;white-space:nowrap}.r .tt td:nth-child(4){white-space:nowrap;font-size:10.5px}.r .tt th,.r .tt td{padding:3px 4px;font-size:11px}.r h3.tg{font-size:13px;margin:14px 0 4px;color:#12212B}.r .keep{margin:0}</style>',first=true;
  T.forEach(function(g){
    var rows=g.m.map(function(k){
      var s=series(a.id,k);if(!s.length)return '';
      var l=s[s.length-1],pv=s.length>1?s[s.length-2]:null,dl='-',col='#5B6B75';
      if(TAKIMK){
        var xs=[];db.athletes.forEach(function(q){var v=lastV(q.id,k);if(v!=null)xs.push(v);});
        var av=xs.length?xs.reduce(function(p,q){return p+q;},0)/xs.length:null,tv='-',tc='#5B6B75',tl='-';
        if(av!=null){tv=fmt(k,av)+' <small style="color:#889">('+xs.length+')</small>';var df=l.v-av,pc=av?df/av*100:0;
          tl=(df>0?'+':'')+df.toFixed(M[k][3])+' <small>('+(pc>0?'+':'')+pc.toFixed(1)+'%)</small>';
          if(M[k][2]!=='none'&&Math.abs(pc)>=2){var gd2=M[k][2]==='high'?df>0:df<0;tc=gd2?'#0E7A55':'#B3261E';tl+=' '+(gd2?'Takım üstü':'Takım altı');}
          else if(M[k][2]!=='none')tl+=' Ortalama';}
        return '<tr><td style="text-align:left">'+esc(M[k][0])+'</td><td><b>'+fmt(k,l.v)+'</b> '+esc(M[k][1]||'')+'</td><td>'+tv+'</td><td style="color:'+tc+'">'+tl+'</td><td>'+trDate(l.d)+'</td></tr>';
      }
      if(pv){var d=l.v-pv.v;dl=(d>0?'+':'')+d.toFixed(M[k][3]);if(Math.abs(d)>1e-9&&M[k][2]!=='none'){var gd=M[k][2]==='high'?d>0:d<0;col=gd?'#0E7A55':'#B3261E';}}
      return '<tr><td style="text-align:left">'+esc(M[k][0])+'</td><td><b>'+fmt(k,l.v)+'</b> '+esc(M[k][1]||'')+'</td><td>'+(pv?fmt(k,pv.v):'-')+'</td><td style="color:'+col+'">'+dl+'</td><td>'+trDate(l.d)+'</td></tr>';
    }).join('');
    if(!rows)return;
    sec+='<div class="keep">'+(first?'<h2>Testler</h2>':'')+'<h3 class="tg">'+esc(g.n)+'</h3><table class="tt"><thead><tr><th style="text-align:left">Ölçüm</th><th>Son değer</th><th>'+(TAKIMK?'Takım ort.':'Önceki')+'</th><th>'+(TAKIMK?'Takıma göre':'Değişim')+'</th><th>Test tarihi</th></tr></thead><tbody>'+rows+'</tbody></table></div>';
    first=false;
  });
  if(first)return h;
  var rest=h.slice(j),k=rest.indexOf('</svg></div>');
  if(rest.indexOf('<div style="margin-top:10px">')===0&&k>-1)rest='<div class="keep">'+rest.slice(0,k+12)+'</div>'+rest.slice(k+12);
  var r=h.slice(0,i)+sec+rest,y=r.indexOf('<h2>Yük ve risk</h2>');
  if(y>-1){var y2=r.indexOf('</table>',y);if(y2>-1)r=r.slice(0,y)+'<div class="keep">'+r.slice(y,y2+8)+'</div>'+r.slice(y2+8);}
  r=r.replace(/<svg viewBox="0 0 340 330"[^>]*>([\s\S]*?)<\/svg>/,function(m,inner){
    var sv='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 330" width="380" height="369"><style>text{font-family:Helvetica,Arial,sans-serif}</style>'+inner+'</svg>';
    return '<div style="text-align:center"><img alt="Radar" width="380" height="369" style="display:inline-block;width:380px;height:369px" src="data:image/svg+xml;charset=utf-8,'+encodeURIComponent(sv)+'"></div>';});
  return r;
};

