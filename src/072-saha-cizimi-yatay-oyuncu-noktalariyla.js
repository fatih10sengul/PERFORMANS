// ---- Saha çizimi (yatay): oyuncu noktalarıyla
function sahaDots(n,x0,x1,y0,y1){
  if(n<=0)return [];var cols=Math.max(1,Math.round(Math.sqrt(n*(x1-x0)/(y1-y0)))),rows=Math.ceil(n/cols),o=[];
  for(var i=0;i<n;i++){var r=Math.floor(i/cols),c=i%cols,inRow=Math.min(cols,n-r*cols);o.push([x0+(x1-x0)*(c+.5)/inRow,y0+(y1-y0)*(r+.5)/rows]);}
  return o;
}
function sahaPitch(L,W,o){
  o=o||{};var ink=o.ink||'currentColor',s=320/Math.max(L,W*1.25),w=L*s,h=W*s,pad=26,gd=6,X=pad+gd,cx=X+w/2,cy=pad+h/2,gw=Math.min(h*0.32,7.32*s*1.3);
  var st='',ns=Math.max(4,Math.round(L/9));for(var i=0;i<ns;i+=2)st+='<rect x="'+(X+w*i/ns)+'" y="'+pad+'" width="'+(w/ns)+'" height="'+h+'" fill="#47653f"/>';
  var c=sahaC,dt='',pr=Math.max(3.2,Math.min(6,h/22));
  sahaDots(c.a,X+w*0.08,X+w*0.46,pad+h*0.1,pad+h*0.9).forEach(function(p){dt+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+pr+'" fill="#c9d88e" stroke="#1c2214" stroke-width="1" class="sl-dot"/>';});
  sahaDots(c.b,X+w*0.54,X+w*0.92,pad+h*0.1,pad+h*0.9).forEach(function(p){dt+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+pr+'" fill="#f1f2ee" stroke="#1c2214" stroke-width="1" class="sl-dot"/>';});
  for(var j=0;j<c.j;j++)dt+='<circle cx="'+(X+w*(j+1)/(c.j+1))+'" cy="'+(j%2?pad+h-pr-2:pad+pr+2)+'" r="'+pr+'" fill="#f2b84b" stroke="#1c2214" stroke-width="1" class="sl-dot"/>';
  if(c.gk)dt+='<circle cx="'+(X+pr+3)+'" cy="'+cy+'" r="'+pr+'" fill="#c9d88e" stroke="#1c2214" stroke-width="2" class="sl-dot"/><circle cx="'+(X+w-pr-3)+'" cy="'+cy+'" r="'+pr+'" fill="#f1f2ee" stroke="#1c2214" stroke-width="2" class="sl-dot"/>';
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+(w+pad*2+gd*2)+' '+(h+pad*2)+'" role="img" aria-label="Saha çizimi: boy '+sahaD(L)+' m, en '+sahaD(W)+' m" style="width:100%;max-width:440px;display:block;margin:6px auto;color:var(--ink)">'+
    '<rect x="'+X+'" y="'+pad+'" width="'+w+'" height="'+h+'" rx="3" fill="#3f5b39"/>'+st+
    '<rect x="'+X+'" y="'+pad+'" width="'+w+'" height="'+h+'" rx="3" fill="none" stroke="rgba(255,255,255,.85)" stroke-width="2"/>'+
    '<line x1="'+cx+'" y1="'+pad+'" x2="'+cx+'" y2="'+(pad+h)+'" stroke="rgba(255,255,255,.8)" stroke-width="1.5"/>'+
    '<circle cx="'+cx+'" cy="'+cy+'" r="'+Math.min(h,w)*0.12+'" fill="none" stroke="rgba(255,255,255,.8)" stroke-width="1.5"/>'+
    (c.gk?'<rect x="'+(X-gd)+'" y="'+(cy-gw/2)+'" width="'+gd+'" height="'+gw+'" fill="none" stroke="#fff" stroke-width="2"/><rect x="'+(X+w)+'" y="'+(cy-gw/2)+'" width="'+gd+'" height="'+gw+'" fill="none" stroke="#fff" stroke-width="2"/>':'')+dt+
    '<text x="'+cx+'" y="'+(pad-8)+'" text-anchor="middle" font-family="IBM Plex Sans,Arial,sans-serif" font-size="13" font-weight="700" fill="'+ink+'">Boy '+sahaD(L)+' m</text>'+
    '<text x="'+(X+w+gd+6)+'" y="'+cy+'" font-family="IBM Plex Sans,Arial,sans-serif" font-size="13" font-weight="700" fill="'+ink+'" transform="rotate(90 '+(X+w+gd+6)+' '+cy+')" text-anchor="middle" dy="-2">En '+sahaD(W)+' m</text></svg>';
}
