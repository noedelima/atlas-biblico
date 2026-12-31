/* ATLAS BÍBLICO INTERATIVO · a Tábua das Nações: 52 povos em cinco épocas */
(function(){
"use strict";
var X=window.NACOES, ORD=X.PERIODOS.map(function(p){return p.id;}), per="tabua", vis={J:1,C:1,S:1,A:1}, sel=null, tip=A.tip;
var LIN={J:{n:"Jafé",cor:"var(--lapis)",f:"circulo"},C:{n:"Cam",cor:"var(--roma)",f:"quadrado"},S:{n:"Sem",cor:"var(--oliva)",f:"triangulo"},A:{n:"Abraão e Ló",cor:"var(--purpura)",f:"losango"}};
var PAP={coalizao:"var(--roma)",pergunta:"var(--lapis)",bencao:"var(--oliva)",simbolo:"var(--trigo)"};
X.POVOS.forEach(function(p){for(var k in p.per){var e=p.per[k];e.id=tip(e.id);e.txt=tip(e.txt);}}); X.PERIODOS.forEach(function(p){p.intro=tip(p.intro);});
var EPO={tabua:"Depois de Babel",patriarcas:"No tempo de Abraão",reinos:"No tempo dos reis",imperios:"De Ciro a Roma",horizonte:"Nas profecias"};
function estado(p,q){var i=ORD.indexOf(q),s=null;for(var k=0;k<=i;k++){var e=p.per[ORD[k]];if(!e)continue;s=s||{};if(e.nome!==undefined)s.nome=e.nome;if(e.lon!==undefined){s.de=s.lon!==undefined?[s.lon,s.lat]:null;s.em=ORD[k];s.lon=e.lon;s.lat=e.lat;}if(e.conf!==undefined)s.conf=e.conf;}if(s){s.nome=s.nome||p.nome;s.conf=s.conf||p.conf;}return s;}
function vivo(p,q){return q==="horizonte"?!!p.per.horizonte:!(p.fim&&ORD.indexOf(q)>ORD.indexOf(p.fim))&&!!estado(p,q);}
document.documentElement.dataset.palco="1";
var seg=A.$("#perseg"), ins=A.$("#insight"), M=Mapa.criar(A.$("#mapa"),{semRegioes:true}), leg=A.$("#plegend");
seg.innerHTML=X.PERIODOS.map(function(p,i){return '<button type="button" role="radio" data-per="'+p.id+'" style="--c:var(--oliva)"><span class="dot" aria-hidden="true"></span>'+EPO[p.id]+"<small>"+p.sub.split(" · ")[p.id==="tabua"?1:0]+"</small></button>";}).join(""); var sb=A.$$("button",seg);
sb.forEach(function(b,i){b.addEventListener("click",function(){epoca(ORD[i]);});b.addEventListener("keydown",function(e){var d={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();var k=(i+d+5)%5;epoca(ORD[k]);sb[k].focus();}});});
var FOR={circulo:'<circle cx="8" cy="8" r="6"/>',quadrado:'<rect x="2.500" y="2.500" width="11" height="11" rx="1.500"/>',triangulo:'<path d="M8 1.500 15 14H1z"/>',losango:'<path d="M8 1 15 8 8 15 1 8z"/>'};
A.$("#linhagens").innerHTML=Object.keys(LIN).map(function(k){return '<button type="button" class="btn min" data-lin="'+k+'" aria-pressed="true"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" style="fill:'+LIN[k].cor+'">'+FOR[LIN[k].f]+"</svg>"+LIN[k].n+"</button>";}).join("");
A.$("#linhagens").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var k=b.dataset.lin;vis[k]=vis[k]?0:1;b.setAttribute("aria-pressed",!!vis[k]);pinta(true);});
var LONGE={tarsis:1};
function pinta(quieto){
  var pts=[],rot=[]; X.POVOS.forEach(function(p){
    if(!vis[p.lin]||!vivo(p,per))return; var s=estado(p,per),h=p.per.horizonte; pts.push({id:p.id,nome:s.nome,lon:s.lon,lat:s.lat,conf:s.conf,cor:LIN[p.lin].cor,forma:LIN[p.lin].f,peso:3,r:7,rot:s.nome+", povo de "+LIN[p.lin].n+", abrir a história",anel:per==="horizonte"&&h&&h.papel?PAP[h.papel]:null,aoClicar:function(){povo(p.id);}});
    if(s.de&&s.em===per&&(s.de[0]!==s.lon||s.de[1]!==s.lat))rot.push({pts:[s.de,[s.lon,s.lat]],cor:LIN[p.lin].cor,estado:"feito",curva:.14});
  }); M.pontos(pts);M.rotas(rot);M.marcar(sel);
  if(!quieto)M.enquadrar(pts.filter(function(p){return !LONGE[p.id]||p.lon>10;}).map(function(p){return [p.lon,p.lat];}),{margem:50});
}
function epoca(id,ini){
  per=id; var p=X.periodo(id); sb.forEach(function(b){var on=b.dataset.per===id;b.setAttribute("aria-checked",on);b.tabIndex=on?0:-1;}); ins.innerHTML=p.intro; leg.hidden=id!=="horizonte";
  if(!ini||location.hash)history.replaceState(null,"","#"+id); pinta();
}
leg.innerHTML=Object.keys(X.PAPEIS).map(function(k){return '<span><i style="border-color:'+PAP[k]+'"></i>'+X.PAPEIS[k].t+"</span>";}).join("");
function povo(id){
  sel=id;M.marcar(id); var p=X.povo(id), h="<p>Noé › "+p.pai+"</p><div id=\"pevo\">"; ORD.forEach(function(q){var e=p.per[q];if(!e)return;h+='<section class="epo'+(q===per?" on":"")+'"><small>'+EPO[q]+"</small><h3>"+(e.nome||p.nome)+"</h3><p>"+A.selo(e.conf||p.conf)+" "+e.id+"</p><p>"+e.txt+'</p><p class="evorefs">'+e.refs.map(function(r){return '<a href="'+A.urlRef(r)+'">'+r+"</a>";}).join(" ")+"</p></section>";});
  var b=A.$('#arvore [data-p="'+id+'"]'); if(b)b.classList.add("on");
  A.folha(p.nome,h+"</div>",function(){sel=null;M.marcar(null);A.$$("#arvore .on").forEach(function(x){x.classList.remove("on");});});
}
/* a árvore como lista: elos de filho único seguem na mesma linha */
function ramo(n){
  var p=n.p&&X.povo(n.p), o=p?'<button type="button" class="tnode hit" data-p="'+n.p+'" style="--c:'+LIN[p.lin].cor+'">'+p.nome+"</button>":'<span class="tanc">'+n.n+"</span>", k=n.kids||[]; if(!k.length)return "<li>"+o+"</li>";
  return "<li>"+o+"<ul>"+k.map(ramo).join("")+"</ul></li>";
}
A.$("#arvore").innerHTML=X.ARVORE.kids.map(function(n){return '<div class="tronco"><h3>'+n.n+"</h3><ul>"+n.kids.map(ramo).join("")+"</ul></div>";}).join("");
A.$("#arvore").addEventListener("click",function(e){var b=e.target.closest("[data-p]");if(b)povo(b.dataset.p);});
function dh(){var h=location.hash.slice(1);return ORD.indexOf(h)>=0?h:null;} epoca(dh()||"tabua",true); window.addEventListener("hashchange",function(){var h=dh();if(h&&h!==per)epoca(h);});
})();
