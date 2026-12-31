/* ═══════════════════════════════════════════════════════════════════
   ATLAS BÍBLICO INTERATIVO · o mapa
   Relevo real em Web Mercator, com zoom, arrasto, pinça e teclado.
   var m = Mapa.criar(elemento, {roda:bool});
   m.pontos([{id,nome,lon,lat,cor,conf,peso,rot,aoClicar}])
   m.rotas([{pts:[[lon,lat]…],cor,estado:"feito|futuro",curva,seta}])
   m.textos([{t,lon,lat}]) · m.enquadrar([[lon,lat]…]) · m.voar(lon,lat,z)
   ═══════════════════════════════════════════════════════════════════ */
window.Mapa=(function(){
"use strict";
var TAM=256;
var FOLHAS=[
  {n:"mundo-leve",b:[-12,9,63,49],z:0},{n:"mundo",b:[-12,9,63,49],z:0},{n:"crescente",b:[28.5,27,40.5,38],z:5.9},{n:"egeu",b:[19,34,33,42],z:5.9},{n:"canaa",b:[34,30.4,36.6,33.6],z:7.7}];
var AGUAS=[["Mar Grande (Mediterrâneo)",18.5,34.6,3.2,6.6],["Mar Grande",33.6,32.7,7,10],["Mar Negro",34.5,43.2,3.2,8],["Mar Vermelho",37.6,22.6,3.4,7],["Mar Egeu",25.1,38.6,4.8,8.5],["Adriático",16.2,42.6,4.4,8],["Golfo Pérsico",51.2,27.2,3.8,8],["Mar Cáspio",51,41.5,3.6,8],["Mar da Galileia",35.59,32.82,8.7,13],["Mar Salgado (Morto)",35.48,31.5,7.6,13],["Golfo de Ácaba",34.68,28.9,6.6,11],["Golfo de Suez",32.95,28.9,6.6,11],["Rio Nilo",31.1,26.6,4.8,9],["Rio Eufrates",40.6,35.05,4.8,9],["Rio Tigre",43.6,35.4,4.8,9],["Rio Jordão",35.56,32.3,8.3,13]];
var REGIOES=[["EGITO",29.8,26.2,3.4,6.8],["SINAI",33.85,29.55,5.6,8.4],["ARÁBIA",43,26,3.2,6.6],["MESOPOTÂMIA",43.2,33.9,4,6.8],["ÁSIA MENOR",31.9,39.1,3.6,6.6],["GRÉCIA",22,39.4,4.3,7],["ITÁLIA",13.4,42.4,3.8,7],["PÉRSIA",54,32.3,3.2,6.6],["CUXE",32.5,17.5,3.2,6.6],["LÍBIA",19,28.8,3.2,6],["GALILEIA",35.3,32.86,8.1,10.6],["SAMARIA",35.18,32.24,8.1,10.6],["JUDÁ",35.02,31.45,8.1,10.6],["NEGUEBE",34.75,31.0,8.1,10.6],["GILEADE",35.85,32.3,8.1,10.6],["MOABE",35.8,31.35,8.1,10.6],["EDOM",35.6,30.55,7.6,10.6]];
function mx(lon){return (lon+180)/360*TAM;}
function my(lat){var s=Math.sin(lat*Math.PI/180);return (0.5-Math.log((1+s)/(1-s))/(4*Math.PI))*TAM;}
function lonDe(x){return x/TAM*360-180;}
function latDe(y){return Math.atan(Math.sinh(Math.PI*(1-2*y/TAM)))*180/Math.PI;}
var B={x0:mx(-12),x1:mx(63),y0:my(49),y1:my(9)};
var base=(function(){var s=document.currentScript&&document.currentScript.src||"";return s.replace(/mapa\.js.*$/,"mapa/");})();
var serie=0;

function criar(cx,op){
  op=op||{}; var uid="mp"+(++serie), S=A.svg;
  cx.classList.add("mapa"); cx.tabIndex=0; cx.setAttribute("role","application"); if(!cx.getAttribute("aria-label"))cx.setAttribute("aria-label","Mapa do mundo bíblico. Setas movem, mais e menos aproximam.");
  var fl=A.el("div",{class:"folhas"}), sv=S("svg",{class:"tinta"}); cx.appendChild(fl); cx.appendChild(sv);
  var defs=S("defs"), gReg=S("g",{"aria-hidden":"true"}), gExt=S("g"), gRot=S("g",{"aria-hidden":"true"}), gPts=S("g"); [defs,gReg,gExt,gRot,gPts].forEach(function(g){sv.appendChild(g);});
  var W=0,H=0, v={x:mx(35),y:my(32),z:6}, pts=[], rts=[], txs=[], areas=[], alvo=null, anim=0, sujo=false, api=null, mudou=[], vivo=true;
  function zmin(){return Math.max(Math.log2(W/(B.x1-B.x0)),Math.log2(H/(B.y1-B.y0)));}
  function limita(q){q.z=Math.max(zmin(),Math.min(op.zmax||12,q.z));var k=Math.pow(2,q.z),w=W/k/2,h=H/k/2;q.x=Math.max(B.x0+w,Math.min(B.x1-w,q.x));q.y=Math.max(B.y0+h,Math.min(B.y1-h,q.y));return q;}
  function px(lon){return (mx(lon)-v.x)*Math.pow(2,v.z)+W/2;} function py(lat){return (my(lat)-v.y)*Math.pow(2,v.z)+H/2;}

  /* folhas de relevo, trazidas conforme o zoom */
  /* a versão leve do mundo chega primeiro; as folhas detalhadas esperam por ela, para nunca terminarem em azul */
  var imgs={}, chao=false;
  function folhas(){
    var k=Math.pow(2,v.z);
    FOLHAS.forEach(function(f){
      var x0=mx(f.b[0]),x1=mx(f.b[2]),y0=my(f.b[3]),y1=my(f.b[1]);
      var l=(x0-v.x)*k+W/2,t=(y0-v.y)*k+H/2,w=(x1-x0)*k,h=(y1-y0)*k, ve=v.z>=f.z&&l<W&&t<H&&l+w>0&&t+h>0, im=imgs[f.n];
      if(ve&&!im&&(chao||f===FOLHAS[0])){im=imgs[f.n]=A.el("img",{alt:"",draggable:"false",decoding:"async"});im.style.opacity=0;
        if(f.n.indexOf("mundo")){var g="linear-gradient(to right,transparent,#000 4%,#000 96%,transparent),linear-gradient(transparent,#000 4%,#000 96%,transparent)";im.style.maskImage=g;im.style.maskComposite="intersect";im.style.webkitMaskImage=g;im.style.webkitMaskComposite="source-in";}
        im.onload=function(){im._w=im.naturalWidth;im._h=im.naturalHeight;im.style.transition="opacity .35s";im.style.opacity=1;if(f===FOLHAS[0])chao=true;pede();}; im.onerror=function(){chao=true;pede();}; im.src=base+f.n+".webp"; fl.appendChild(im);
        /* mantém a ordem: a folha mais detalhada por cima */
        FOLHAS.forEach(function(q){if(imgs[q.n])fl.appendChild(imgs[q.n]);});}
      if(im&&im._w){im.style.display=ve?"":"none"; if(ve)im.style.transform="translate("+l+"px,"+t+"px) scale("+w/im._w+","+h/im._h+")";}
    });
  }

  /* desenho */
  function caixaTexto(t,tam){return t.length*tam*0.5+8;}
  function desenha(){
    sujo=false; if(!W||!H) return; folhas();
    var ocup=[];
    function livre(b){for(var i=0;i<ocup.length;i++){var o=ocup[i];if(b[0]<o[2]&&b[2]>o[0]&&b[1]<o[3]&&b[3]>o[1])return false;}return true;}
    ocup.push([W-64,0,W,160]); (api&&api.reservas||[]).forEach(function(e){var r=e.getBoundingClientRect(),c=cx.getBoundingClientRect();if(r.width)ocup.push([r.left-c.left-6,r.top-c.top-6,r.right-c.left+6,r.bottom-c.top+6]);});
    /* rotas */
    rts.forEach(function(r){
      var p=r.pts.map(function(q){return [px(q[0]),py(q[1])];}), d;
      if(p.length===2){var a=p[0],b=p[1],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1,c=(r.curva==null?.1:r.curva)*L;
        d="M"+a[0].toFixed(1)+","+a[1].toFixed(1)+" Q"+((a[0]+b[0])/2+dy/L*c).toFixed(1)+","+((a[1]+b[1])/2-dx/L*c).toFixed(1)+" "+b[0].toFixed(1)+","+b[1].toFixed(1);}
      else{d="M"+p[0].map(f1);for(var i=0;i<p.length-1;i++){var p0=p[i-1]||p[i],p1=p[i],p2=p[i+1],p3=p[i+2]||p2;d+=" C"+[p1[0]+(p2[0]-p0[0])/6,p1[1]+(p2[1]-p0[1])/6,p2[0]-(p3[0]-p1[0])/6,p2[1]-(p3[1]-p1[1])/6,p2[0],p2[1]].map(f1);}}
      r._c.setAttribute("d",d); r._p.setAttribute("d",d);
      if(r.entra&&!A.reduz){r.entra=false;var n=r._p.getTotalLength();[r._c,r._p].forEach(function(e){if(e.animate)e.animate([{strokeDasharray:n+" "+n,strokeDashoffset:n},{strokeDasharray:n+" "+n,strokeDashoffset:0}],{duration:Math.min(1500,500+n*1.6),easing:"ease-in-out"});});}
    });
    /* áreas (contornos simples) */
    areas.forEach(function(a){a._e.setAttribute("d","M"+a.pts.map(function(q){return px(q[0]).toFixed(1)+","+py(q[1]).toFixed(1);}).join("L")+(a.aberta?"":"Z"));});
    /* pontos: primeiro o selecionado, depois por peso */
    var fila=pts.filter(function(p){p._x=px(p.lon);p._y=py(p.lat);var ok=p._x>-20&&p._x<W+20&&p._y>-20&&p._y<H+20&&!p.oculto&&(p.zmin==null||v.z>=p.zmin||p.id===alvo);p._g.style.display=ok?"":"none";return ok;});
    fila.sort(function(a,b){return (b.id===alvo)-(a.id===alvo)||(b.peso||0)-(a.peso||0);});
    fila.forEach(function(p){p._g.setAttribute("transform","translate("+p._x.toFixed(1)+","+p._y.toFixed(1)+")");var r=p.r||7;if((p.peso||0)>0||p.id===alvo)ocup.push([p._x-r,p._y-r,p._x+r,p._y+r]);});
    fila.forEach(function(p){
      var on=p.id===alvo, t=on?18:p.tam||16, w=caixaTexto(p.nome,t), r=(p.r||7)+4, x=p._x,y=p._y, posto=false;
      if(!p.semNome){
        var ops=[[r,5,"start",x+r-2,x+r+w],[-r,5,"end",x-r-w,x-r+2],[0,-r-3,"middle",x-w/2,x+w/2],[0,r+13,"middle",x-w/2,x+w/2]];
        for(var i=0;i<4&&!posto;i++){var o=ops[i],yy=y+o[1],b=[o[3],yy-t*.8,o[4],yy+t*.28];
          if((on&&i===0&&x+r+w<W)||(livre(b)&&b[0]>2&&b[2]<W-2)){ocup.push(b);posto=true;p._t.setAttribute("x",o[0]);p._t.setAttribute("y",o[1]);p._t.setAttribute("text-anchor",o[2]);p._t.setAttribute("font-size",t);}}
      }
      p._t.style.display=posto?"":"none"; p._g.classList.toggle("on",on);
    });
    /* rótulos livres e geografia */
    txs.forEach(function(q){q._e.setAttribute("x",px(q.lon));q._e.setAttribute("y",py(q.lat));var w=caixaTexto(q.t,q.tam||16);ocup.push([px(q.lon)-w/2,py(q.lat)-14,px(q.lon)+w/2,py(q.lat)+4]);});
    GEO.forEach(function(g){
      var a=g.d,ve=v.z>=a[3]&&v.z<=a[4],x=px(a[1]),y=py(a[2]),w=a[0].length*(g.r?10.5:8.4),b=[x-w/2,y-13,x+w/2,y+4];
      ve=ve&&!(g.r&&op.semRegioes)&&b[0]>4&&b[2]<W-4&&b[1]>4&&b[3]<H-4&&livre(b); g.e.style.display=ve?"":"none"; if(ve){ocup.push(b);g.e.setAttribute("x",x);g.e.setAttribute("y",y);}
    });
    /* escala */
    var k=Math.pow(2,v.z), kmpx=40075/(TAM*k)*Math.cos(latDe(v.y)*Math.PI/180), max=110*kmpx, pot=Math.pow(10,Math.floor(Math.log10(max))), km=[5,2,1].map(function(n){return n*pot;}).filter(function(n){return n<=max;})[0]||pot;
    esc.firstChild.nodeValue=(km<1?Math.round(km*1000)+" m":km+" km"); esc.lastChild.style.width=km/kmpx+"px";
    mudou.forEach(function(f){f(v);});
  }
  function f1(n){return n.toFixed(1);}
  function pede(){if(!sujo){sujo=true;requestAnimationFrame(desenha);}}
  var GEO=AGUAS.map(function(d){return {d:d};}).concat(REGIOES.map(function(d){return {d:d,r:1};}));
  GEO.forEach(function(g){g.e=S("text",{class:g.r?"regiao":"agua","font-size":g.r?14:16,"text-anchor":"middle"},g.d[0]);gReg.appendChild(g.e);});

  /* movimento de câmera */
  function para(){anim++;}
  function vai(d,ms){
    limita(d); var n=++anim;
    if(A.reduz||ms===0||!W){v=d;pede();return;}
    var a={x:v.x,y:v.y,z:v.z}, dist=Math.hypot(d.x-a.x,d.y-a.y)*Math.pow(2,Math.min(a.z,d.z)), salto=Math.min(1.6,Math.max(0,Math.log2(dist/Math.max(W,1)+.0001))), t0=performance.now();
    ms=ms||Math.min(1600,650+dist*.45);
    (function passo(t){
      if(n!==anim) return; var q=Math.min(1,Math.max(0,(t-t0)/ms)), e=q<.5?4*q*q*q:1-Math.pow(-2*q+2,3)/2;
      v=limita({x:a.x+(d.x-a.x)*e,y:a.y+(d.y-a.y)*e,z:a.z+(d.z-a.z)*e-Math.sin(Math.PI*e)*salto}); desenha(); if(q<1) requestAnimationFrame(passo);
    })(t0);
  }
  function caixa(ls,o){
    o=o||{}; var x0=1e9,x1=-1e9,y0=1e9,y1=-1e9; ls.forEach(function(q){var x=mx(q[0]),y=my(q[1]);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);});
    var m=o.margem==null?Math.min(110,W*.16):o.margem, mt=Math.min(m,H*.18), p=o.livre||[0,0,0,0], z=Math.min(o.zmax||9.2,Math.log2(Math.max(60,W-p[1]-p[3]-2*m)/Math.max(1e-6,x1-x0)),Math.log2(Math.max(60,H-p[0]-p[2]-2*mt)/Math.max(1e-6,y1-y0))), k=Math.pow(2,z);
    return {x:(x0+x1)/2+(p[1]-p[3])/2/k,y:(y0+y1)/2+(p[2]-p[0])/2/k,z:z}; /* livre: bordas cobertas por painéis, [cima, direita, baixo, esquerda] */
  }
  function zoom(dz,sx,sy,suave){
    var k0=Math.pow(2,v.z), cxm=v.x+((sx==null?W/2:sx)-W/2)/k0, cym=v.y+((sy==null?H/2:sy)-H/2)/k0, z=Math.max(zmin(),Math.min(op.zmax||12,v.z+dz)), k=Math.pow(2,z);
    var d={x:cxm-((sx==null?W/2:sx)-W/2)/k,y:cym-((sy==null?H/2:sy)-H/2)/k,z:z}; if(suave)vai(d,260);else{para();v=limita(d);pede();}
  }

  /* gestos */
  var ded={}, arr=null, moveu=false;
  cx.addEventListener("pointerdown",function(e){if(e.button||e.target.closest(".ferr"))return;para();ded[e.pointerId]=[e.clientX,e.clientY];moveu=false;arr=estado();});
  function estado(){var l=Object.keys(ded).map(function(k){return ded[k];});if(!l.length)return null;var r=cx.getBoundingClientRect(),x=0,y=0;l.forEach(function(p){x+=p[0]/l.length;y+=p[1]/l.length;});return {x:x-r.left,y:y-r.top,d:l.length>1?Math.hypot(l[0][0]-l[1][0],l[0][1]-l[1][1]):0,v:{x:v.x,y:v.y,z:v.z}};}
  window.addEventListener("pointermove",mv); window.addEventListener("pointerup",up); window.addEventListener("pointercancel",up);
  function mv(e){
    if(!ded[e.pointerId]||!arr) return; ded[e.pointerId]=[e.clientX,e.clientY]; var n=estado(), k0=Math.pow(2,arr.v.z);
    if(Math.hypot(n.x-arr.x,n.y-arr.y)>5||Math.abs(n.d-arr.d)>5) moveu=true; if(!moveu) return;
    var z=arr.d&&n.d?arr.v.z+Math.log2(n.d/arr.d):arr.v.z; z=Math.max(zmin(),Math.min(op.zmax||12,z)); var k=Math.pow(2,z), wx=arr.v.x+(arr.x-W/2)/k0, wy=arr.v.y+(arr.y-H/2)/k0;
    v=limita({x:wx-(n.x-W/2)/k,y:wy-(n.y-H/2)/k,z:z}); pede();
  }
  function up(e){if(!ded[e.pointerId])return;delete ded[e.pointerId];arr=estado();}
  cx.addEventListener("click",function(e){if(moveu){e.stopPropagation();e.preventDefault();moveu=false;}},true);
  cx.addEventListener("dblclick",function(e){if(e.target.closest(".ferr"))return;var r=cx.getBoundingClientRect();zoom(1,e.clientX-r.left,e.clientY-r.top,true);});
  var dica=A.el("div",{class:"dica","aria-hidden":"true"}), td=0; dica.textContent=/Mac/.test(navigator.platform)?"Segure ⌘ e role para aproximar":"Segure Ctrl e role para aproximar"; cx.appendChild(dica);
  cx.addEventListener("wheel",function(e){
    if(!op.roda&&!e.ctrlKey&&!e.metaKey){dica.classList.add("on");clearTimeout(td);td=setTimeout(function(){dica.classList.remove("on");},900);return;}
    e.preventDefault(); var r=cx.getBoundingClientRect(); zoom(-e.deltaY*(e.deltaMode?.05:.0032)*(e.ctrlKey&&Math.abs(e.deltaY)<30?3:1),e.clientX-r.left,e.clientY-r.top);
  },{passive:false});
  cx.addEventListener("keydown",function(e){
    if(e.target.closest(".ferr")||e.ctrlKey||e.metaKey||e.altKey) return; var k=Math.pow(2,v.z), p=90/k, d={ArrowLeft:[-p,0],ArrowRight:[p,0],ArrowUp:[0,-p],ArrowDown:[0,p]}[e.key];
    if(d){e.preventDefault();vai({x:v.x+d[0],y:v.y+d[1],z:v.z},180);} else if(e.key==="+"||e.key==="="){e.preventDefault();zoom(.7,null,null,true);} else if(e.key==="-"){e.preventDefault();zoom(-.7,null,null,true);}
  });
  var ferr=A.el("div",{class:"ferr"},'<button type="button" aria-label="Aproximar">'+A.ico("mais")+'</button><button type="button" aria-label="Afastar">'+A.ico("menos")+'</button><button type="button" aria-label="Enquadrar tudo">'+A.ico("casa")+"</button>");
  cx.appendChild(ferr); var fb=ferr.children; fb[0].onclick=function(){zoom(1,null,null,true);}; fb[1].onclick=function(){zoom(-1,null,null,true);}; fb[2].onclick=function(){if(api.aoEnquadrar)api.aoEnquadrar();else if(pts.length)api.enquadrar(pts.map(function(p){return [p.lon,p.lat];}));};
  var esc=A.el("div",{class:"escala","aria-hidden":"true"}); esc.appendChild(document.createTextNode("")); esc.appendChild(A.el("i")); cx.appendChild(esc);

  var pend=null;
  function mede(){var r=cx.getBoundingClientRect(), novo=r.width&&!W; W=r.width;H=r.height; if(!W)return; if(novo&&pend){v=limita(caixa(pend[0],pend[1]));pend=null;} else limita(v); pede();}
  new ResizeObserver(mede).observe(cx);

  api={
    pontos:function(l){
      pts=l; gPts.textContent="";
      l.forEach(function(p){
        var g=S("g",{class:"ponto"}), r=p.r||7, cor=p.cor||"var(--roma)", cheio=!p.conf||p.conf==="att";
        if(p.aoClicar){g.setAttribute("role","button");g.setAttribute("tabindex",p.semFoco?"-1":"0");g.setAttribute("aria-label",p.rot||p.nome);g.appendChild(S("circle",{r:Math.max(17,r+8),fill:"transparent"}));}
        p._h=S("circle",{class:"halo",r:r+6,fill:"none",stroke:cor,"stroke-width":3,opacity:0}); g.appendChild(p._h);
        var fx={class:"bola",fill:cheio?cor:"#fbfbf6",stroke:cheio?"#fbfbf6":cor,"stroke-width":cheio?2:2.6,"stroke-dasharray":p.conf==="deb"?"7.4 3.6":null}, l=r*.9;
        g.appendChild(p.forma==="quadrado"?S("rect",Object.assign(fx,{x:-l,y:-l,width:2*l,height:2*l,rx:1.5})):p.forma==="triangulo"?S("path",Object.assign(fx,{d:"M0,"+-r*1.25+"L"+r*1.15+","+r*.85+"L"+-r*1.15+","+r*.85+"Z"})):p.forma==="losango"?S("path",Object.assign(fx,{d:"M0,"+-r*1.3+"L"+r*1.3+",0L0,"+r*1.3+"L"+-r*1.3+",0Z"})):S("circle",Object.assign(fx,{r:r})));
        if(p.anel)g.appendChild(S("circle",{class:"papel-ring",r:r+5,fill:"none",stroke:p.anel,"stroke-width":3}));
        p._t=S("text",{"font-size":16},p.nome); g.appendChild(p._t); p._g=g; gPts.appendChild(g);
        if(p.aoClicar){g.addEventListener("click",function(){p.aoClicar(p);});g.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();e.stopPropagation();p.aoClicar(p);}});}
      }); api.marcar(alvo);
    },
    marcar:function(id){alvo=id;pts.forEach(function(p){p._h.setAttribute("opacity",p.id===id?1:0);});var p=pts.filter(function(q){return q.id===id;})[0];if(p)gPts.appendChild(p._g);pede();},
    rotas:function(l){
      rts=l; gRot.textContent=""; A.$$("marker",defs).forEach(function(m){m.remove();}); var cores={};
      l.forEach(function(r){
        var id=uid+"-"+String(r.cor).replace(/\W/g,""); if(!cores[id]){cores[id]=1;var m=S("marker",{id:id,viewBox:"0 0 10 10",refX:8.5,refY:5,markerWidth:4.4,markerHeight:4.4,orient:"auto-start-reverse"});m.appendChild(S("path",{d:"M0,0L10,5L0,10L2.500,5Z",fill:r.cor}));defs.appendChild(m);}
        var fut=r.estado==="futuro";
        r._c=S("path",{fill:"none",stroke:"var(--halo)","stroke-width":fut?4:7,"stroke-linecap":"round","stroke-linejoin":"round",opacity:fut?.55:.9});
        r._p=S("path",{fill:"none",stroke:r.cor,"stroke-width":fut?2:3.6,"stroke-linecap":"round","stroke-linejoin":"round","stroke-dasharray":fut?"2 6":null,opacity:fut?.8:1,"marker-end":fut?null:"url(#"+id+")"});
        gRot.appendChild(r._c);gRot.appendChild(r._p);
      }); pede();
    },
    textos:function(l){gExt.textContent="";txs=l;areas=[];l.forEach(function(q){q._e=S("text",{"text-anchor":"middle","font-size":q.tam||16,"font-weight":700},q.t);gExt.appendChild(q._e);});pede();},
    areas:function(l){areas=l;l.forEach(function(a){a._e=S("path",{fill:a.aberta?"none":a.cor,"fill-opacity":.22,stroke:a.cor,"stroke-width":3,"stroke-dasharray":"9 6","stroke-linejoin":"round"});gExt.insertBefore(a._e,gExt.firstChild);});pede();},
    enquadrar:function(ls,o){if(!ls.length)return;if(!W){pend=[ls,o];return;}vai(caixa(ls,o),o&&o.ms);},
    voar:function(lon,lat,z,ms){if(!W){pend=[[[lon,lat]],{zmax:z}];return;}vai({x:mx(lon),y:my(lat),z:z==null?v.z:z},ms);},
    aoMudar:function(f){mudou.push(f);}, vista:function(){return {z:v.z,lon:lonDe(v.x),lat:latDe(v.y),w:W,h:H};}, redesenhar:pede, caixaVisivel:function(){var k=Math.pow(2,v.z);return [lonDe(v.x-W/2/k),latDe(v.y+H/2/k),lonDe(v.x+W/2/k),latDe(v.y-H/2/k)];}
  };
  mede(); return api;
}
return {criar:criar};
})();
