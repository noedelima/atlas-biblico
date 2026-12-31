/* ATLAS BÍBLICO INTERATIVO · Gênesis 1–11 e as longevidades
   O texto conduz três vistas (mapa, tempo, famílias) nas três
   tradições antigas do texto. Dados em dados.js. */
(function(){
"use strict";
var G=window.ATLAS, S=A.svg, esc=A.esc, SO=document.body.dataset.origens==="longevidades", trad="TM", C={TM:G.crono("TM"),LXX:G.crono("LXX"),PS:G.crono("PS")}, cur=null, vista="mapa";
function res(v){return v&&typeof v==="object"?v[trad]:v;}
function leitura(ref){var p=TEXTO.passagem(ref);return p?'<details class="leitura"><summary>Ler o texto completo: '+ref+'</summary><div class="versos">'+A.versosHtml(p)+'<div class="fonte">Bíblia Livre, CC BY 3.0 BR</div></div></details>':"";}
function afs(l){return (l||[]).map(function(id){var a=G.af(id);return a?'<div class="ident">'+A.selo(a.conf)+A.tip(a.txt)+' <span class="fonte">('+G.FONTES[a.fonte].nome+")</span></div>":"";}).join("");}

/* ── fichas ── */
function pessoa(id){
  var p=G.pessoa(id), v=C[trad].pessoas[id], pai=res(p.pai), gera=res(p.gera), h='<p class="nomeh"><span class="'+(/[α-ω]/.test(p.he)?"gre":"heb")+'">'+p.he+"</span> "+p.sig+"</p>";
  if(v) h+='<dl class="dados"><dt>Nasce</dt><dd>ano '+A.num(v.nasce)+"</dd><dt>"+(p.especial?"Tomado por Deus":"Morre")+"</dt><dd>"+(v.morre!=null?"ano "+A.num(v.morre):"o texto conta em Gn 25")+"</dd>"+(v.beget!=null?"<dt>Tinha, ao gerar</dt><dd>"+A.num(v.beget)+" anos</dd><dt>Viveu</dt><dd>"+A.num(v.total)+" anos</dd>":"")+'</dl><p class="fonte">Anos contados desde a Criação, segundo '+({TM:"o texto hebraico",LXX:"a tradução grega antiga",PS:"o texto samaritano"})[trad]+".</p>";
  else if(p.so) h+="<p>"+p.nome+" só existe na tradução grega antiga. Troque a tradição do texto para vê-lo.</p>";
  h+='<div class="ptexto"><p>'+esc(p.txt||"")+"</p></div>"+leitura(p.ref)+afs(p.af)+'<div class="pacoes">'+(pai&&G.pessoa(pai)?'<button type="button" class="btn min" data-p="'+pai+'">Pai: '+G.pessoa(pai).nome+"</button>":"")+(gera&&G.pessoa(gera)?'<button type="button" class="btn min" data-p="'+gera+'">Filho: '+G.pessoa(gera).nome+"</button>":"")+(p.pericope&&!SO?'<button type="button" class="btn min" data-per="'+p.pericope+'">Ver no texto</button>':"")+(p.modulo?'<a class="btn min" href="'+p.modulo.href+'">'+(p.id==="abrao"?"Seguir com Abraão":"Ver os povos no mapa")+"</a>":"")+"</div>";
  liga(A.folha(p.nome,h));
}
function lugar(id){
  var l=G.lugar(id); if(M)M.marcar(id);
  liga(A.folha(l.nome,"<p>"+l.idl+"</p><p>"+A.selo(l.conf)+"</p>"+afs(l.af)+leitura(l.ref)+'<div class="pacoes"><button type="button" class="btn min" data-per="'+l.pericope+'">Ver no texto</button></div>'));
}
function liga(f){f.corpo.addEventListener("click",function(e){var b=e.target.closest("[data-p],[data-per]");if(!b)return;if(b.dataset.p)pessoa(b.dataset.p);else{f.fecha();abre(b.dataset.per,true);}});}

/* ── tempo ── */
var LIN=SO?G.LINHA5:G.LINHA5.concat(G.LINHA11.LXX), tl=A.$("#tl"), X0=112, X1=974, RH=SO?38:27, Y0=66, VAO=SO?0:34, bar=SO?20:15, L={};
function y(i){return Y0+i*RH+(i>=10?VAO:0);} var fundo=y(LIN.length-1)+RH*.7;
var tx={}, eixo, ag, bab, dil;
if(tl){
  tl.setAttribute("viewBox","0 0 1000 "+(fundo+46)); tl.classList.add("graf");
  ag=S("rect",{y:36,height:fundo-36,fill:"var(--lapis)",opacity:.09});tl.appendChild(ag);
  if(!SO){bab=S("rect",{y:36,height:fundo-36,fill:"var(--trigo)",opacity:.14});tl.appendChild(bab);tx.b=S("text",{y:y(10)-20,"text-anchor":"middle",style:"font-weight:700;fill:var(--trigo)"},"Babel, nos dias de Pelegue");}
  eixo=S("g");tl.appendChild(eixo); if(!SO){tl.appendChild(S("text",{x:6,y:Y0-22,class:"tit"},"De Adão a Noé"));tl.appendChild(S("text",{x:6,y:y(10)-20,class:"tit"},"De Sem a Abrão"));}
  LIN.forEach(function(id,i){
    var p=G.pessoa(id), g=S("g",{class:"hit",role:"button",tabindex:0,"aria-label":p.nome+", abrir ficha"}), q={}; q.fd=S("rect",{class:"fx",x:2,y:y(i)-RH/2+1,width:996,height:RH-2,rx:6,fill:"transparent"}); g.appendChild(q.fd);
    g.appendChild(S("text",{x:X0-10,y:y(i)+5,"text-anchor":"end",class:"forte"},p.nome)); q.b=S("rect",{class:"alvo",y:y(i)-bar/2,height:bar,rx:3,fill:p.especial?"var(--roma)":i<10?"var(--oliva)":"var(--lapis)"}); g.appendChild(q.b); q.m=S("circle",{cy:y(i),r:bar/3.4,fill:"var(--papel)"}); g.appendChild(q.m); q.t=S("text",{y:y(i)+5,class:"mudo"}); g.appendChild(q.t); q.g=g; L[id]=q; tl.appendChild(g);
    g.addEventListener("click",function(){pessoa(id);}); g.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();pessoa(id);}});
  });
  if(tx.b)tl.appendChild(tx.b); dil=S("line",{y1:36,y2:fundo,stroke:"var(--lapis)","stroke-width":2.5});tl.appendChild(dil); tx.d=S("text",{y:26,"text-anchor":"middle",style:"font-weight:700;fill:var(--lapis)"});tl.appendChild(tx.d);
}
var agora=null, an=0;
function alvo(k){var c=C[k],o={max:(SO?Math.max.apply(null,G.LINHA5.map(function(i){return C.LXX.pessoas[i].morre;})):c.max)*1.06,d:c.diluvio,b0:c.babel[0],b1:c.babel[1]};LIN.forEach(function(id){var v=c.pessoas[id],r=v||C.LXX.pessoas[id];o[id+"n"]=r.nasce;o[id+"m"]=r.morre==null?r.nasce+175:r.morre;o[id+"g"]=r.gera==null?r.nasce:r.gera;o[id+"o"]=v?1:0;});return o;}
function pinta(o){
  function x(a){return X0+a/o.max*(X1-X0);} LIN.forEach(function(id){var q=L[id],a=x(o[id+"n"]),b=x(o[id+"m"]),v=C[trad].pessoas[id],p=G.pessoa(id);q.b.setAttribute("x",a);q.b.setAttribute("width",Math.max(1,b-a));q.b.setAttribute("opacity",o[id+"o"]*(id==="abrao"?.55:1));q.m.setAttribute("cx",x(o[id+"g"]));q.m.setAttribute("opacity",id==="abrao"?0:o[id+"o"]);
    var t=v?(v.total?A.num(v.total)+(p.especial?" anos, e já não apareceu":""):"175 (Gn 25:7)"):"só na tradução grega", w=t.length*7.2; if(b+8+w>1000){q.t.setAttribute("x",a-8);q.t.setAttribute("text-anchor","end");}else{q.t.setAttribute("x",v?b+8:X0+4);q.t.setAttribute("text-anchor","start");} q.t.textContent=t;});
  var d=x(o.d); dil.setAttribute("x1",d);dil.setAttribute("x2",d);ag.setAttribute("x",d);ag.setAttribute("width",Math.max(0,X1-d));tx.d.setAttribute("x",Math.min(880,d));tx.d.textContent="Dilúvio, ano "+A.num(Math.round(o.d));
  if(bab){bab.setAttribute("x",x(o.b0));bab.setAttribute("width",x(o.b1)-x(o.b0));tx.b.setAttribute("x",Math.min(890,(x(o.b0)+x(o.b1))/2));}
  eixo.textContent=""; for(var a=0;a<=o.max;a+=500){eixo.appendChild(S("line",{x1:x(a),x2:x(a),y1:36,y2:fundo+6,class:"fio"}));eixo.appendChild(S("text",{x:x(a),y:fundo+25,"text-anchor":"middle",class:"mudo"},a?A.num(a):"Criação"));}
}
function anima(){
  if(!tl)return; var para=alvo(trad), de=agora||para, n=++an, t0=performance.now(); if(A.reduz||de===para){agora=para;pinta(para);return;}
  (function passo(t){if(n!==an)return;var q=Math.min(1,Math.max(0,(t-t0)/650)),e=q<.5?2*q*q:1-Math.pow(-2*q+2,2)/2,o={};for(var k in para)o[k]=de[k]+(para[k]-de[k])*e;agora=o;pinta(o);if(q<1)requestAnimationFrame(passo);})(t0);
}

/* ── famílias ── */
var gn=A.$("#gene"), N={};
if(gn){
  var gl=S("g",{fill:"none",stroke:"var(--linha)","stroke-width":2}); gn.setAttribute("viewBox","0 0 820 640"); gn.classList.add("graf"); gn.appendChild(gl);
  var yy=function(i){return 14+i*56;}, no=function(id,x,y,w){var p=G.pessoa(id),g=S("g",{class:"hit",role:"button",tabindex:0,"aria-label":p.nome+", abrir ficha"}),r=S("rect",{class:"alvo",x:x,y:y,width:w,height:42,rx:8,fill:"var(--papel)",stroke:"var(--linha)","stroke-width":1.5}),s=S("text",{x:x+w/2,y:y+35,"text-anchor":"middle",class:"mudo"});g.appendChild(r);g.appendChild(S("text",{x:x+w/2,y:y+18,"text-anchor":"middle",class:"tit"},p.nome));g.appendChild(s);gn.appendChild(g);N[id]={g:g,r:r,s:s};g.addEventListener("click",function(){pessoa(id);});g.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();pessoa(id);}});}, li=function(d){gl.appendChild(S("path",{d:d}));};
  G.LINHA5.forEach(function(id,i){if(i)li("M255,"+(yy(i)-14)+"V"+yy(i));no(id,170,yy(i),170);}); li("M170,35H140 M170,49C150,60 150,150 140,161 M170,49C150,60 150,205 140,217"); no("eva",10,14,130);no("caim",10,140,130);no("abel",10,196,130);
  li("M340,539H400C420,539 420,35 440,35H590 M412,435H440 M412,491H440"); G.LINHA11.LXX.forEach(function(id,i){if(i)li("M675,"+(yy(i)-14)+"V"+yy(i));no(id,590,yy(i),170);}); no("jafe",440,414,120);no("cam",440,470,120);
}
function familias(){for(var id in N){var v=C[trad].pessoas[id],p=G.pessoa(id),l=cur?(G.pericope(cur).pessoas||[]).indexOf(id)>=0:false;N[id].s.textContent=v?(v.morre!=null?A.num(v.nasce)+" a "+A.num(v.morre):"nasce em "+A.num(v.nasce)):p.so?"só na tradução grega":p.ref;N[id].g.setAttribute("opacity",p.so&&!v?.5:1);N[id].r.setAttribute("fill",l?"var(--oliva-c)":"var(--papel)");N[id].r.setAttribute("stroke",l?"var(--oliva)":"var(--linha)");}}

/* ── mapa ── */
var M=null, rota=null, mel=A.$("#omapa");
if(mel){
  M=Mapa.criar(mel,{}); M.aoEnquadrar=function(){M.enquadrar(G.LUGARES.map(function(l){return [l.lon,l.lat];}));};
  M.pontos(G.LUGARES.map(function(l){return {id:l.id,nome:l.nome.replace(" (?)","").replace(" · "," e "),lon:l.lon,lat:l.lat,conf:l.conf,cor:"var(--roma)",peso:5,r:8,rot:l.nome+", abrir ficha",aoClicar:function(){lugar(l.id);}};}));
  rota=[{pts:[[46.1,30.96],[43,33.6],[40.5,35.6],[39.03,36.87]],cor:"var(--roma)",estado:"feito"},{pts:[[39.03,36.87],[37,35.9],[36.3,33.9],[35.2,31.8]],cor:"var(--roma)",estado:"futuro"}];
}
function mapear(ms){
  if(!M)return; var pc=cur&&G.pericope(cur), l=pc?pc.lugares||[]:[]; M.marcar(l.length?l[l.length-1]:null); M.rotas(cur==="p12"?rota:[]);
  if(l.length===1){var q=G.lugar(l[0]);M.voar(q.lon,q.lat,6,ms);} else M.enquadrar((l.length?l.map(G.lugar):G.LUGARES).map(function(q){return [q.lon,q.lat];}),{ms:ms,zmax:7});
}

/* ── a história ── */
var spine=A.$("#spine");
if(spine) G.PERICOPES.forEach(function(pc,i){
  var a=A.el("article",{class:"peri","data-peri":pc.id,"data-on":"0",style:"--c:var(--oliva)"}), h=A.el("button",{type:"button",class:"phead","aria-expanded":"false"},'<span class="pref">'+pc.ref+'</span><span class="ptit">'+pc.titulo+'</span><span class="plug">'+pc.resumo+"</span>"), b=A.el("div",{class:"pbody"});
  b.hidden=true; h.addEventListener("click",function(){abre(pc.id===cur?null:pc.id);}); a.appendChild(h);
  var ref1=pc.ref.replace(/–.*/,""), n=G.PERICOPES.length;
  b.innerHTML='<div class="ptexto"><p>'+esc(pc.texto)+"</p></div>"+leitura(pc.ref)+(pc.paralelos.length?'<div class="pnota"><b>Ecoa em</b><ul class="ecos">'+pc.paralelos.map(function(p){return '<li><a href="'+A.urlRef(p.r)+'">'+p.r+"</a> "+p.n+"</li>";}).join("")+"</ul></div>":"")+
   ((pc.pessoas||[]).length+(pc.lugares||[]).length?'<div class="pacoes">'+(pc.lugares||[]).map(function(id){return '<button type="button" class="btn min" data-l="'+id+'">'+A.ico("pino")+G.lugar(id).nome.replace(" (?)","")+"</button>";}).join("")+(pc.pessoas||[]).map(function(id){return '<button type="button" class="btn min" data-p="'+id+'">'+G.pessoa(id).nome+"</button>";}).join("")+"</div>":"")+
   '<div class="pacoes"><button type="button" class="btn min" data-est="original">Ler em hebraico</button><button type="button" class="btn min" data-est="refs">Textos ligados</button>'+(pc.modulo?'<a class="btn min" href="'+pc.modulo.href+'">'+({p5:"Comparar as longevidades",p9:"Abrir a Tábua das Nações",p12:"Seguir com Abraão"}[pc.id]||pc.modulo.label)+"</a>":"")+'</div><div class="pnav"><button type="button" class="btn min" data-ir="-1"'+(i?"":" disabled")+">"+A.ico("ant")+'Anterior</button><button type="button" class="btn min" data-ir="1"'+(i<n-1?"":" disabled")+">Próxima"+A.ico("prox")+"</button></div>";
  b.addEventListener("click",function(e){var q=e.target.closest("button");if(!q)return;var d=q.dataset;if(d.l)lugar(d.l);else if(d.p)pessoa(d.p);else if(d.est)Estudo.abrir(pc.ref,d.est);else if(d.ir)abre(G.PERICOPES[i+ +d.ir].id,true);});
  a.appendChild(b); spine.appendChild(a);
});
var VISTA={p5:"tempo",p6:"tempo",p11:"tempo",p4:"gene",p8:"gene"};
function abre(id,rola,ini){
  cur=id; var ok=false; A.$$(".peri",spine).forEach(function(a){var on=a.dataset.peri===id;a.dataset.on=on?"1":"0";if(on)ok=true;a.dataset.feito=id&&!ok?"1":"0";A.$(".phead",a).setAttribute("aria-expanded",on);A.$(".pbody",a).hidden=!on;});
  if(!ini||location.hash)history.replaceState(null,"",id?"#"+id:location.pathname+location.search); if(rola&&id)A.$('[data-peri="'+id+'"]',spine).scrollIntoView({behavior:A.reduz?"auto":"smooth",block:"start"});
  if(id)ver(VISTA[id]||"mapa"); mapear(ini?0:null); familias(); LIN.forEach(function(q){if(L[q])L[q].fd.setAttribute("fill",id&&(G.pericope(id).pessoas||[]).indexOf(q)>=0&&(G.pericope(id).pessoas||[]).length<8?"var(--oliva-c)":"transparent");});
}

/* ── vistas e tradição ── */
var tabs=A.$$('.vistas [role=tab]');
function ver(v){vista=v;tabs.forEach(function(t){var on=t.id==="tab-"+v;t.setAttribute("aria-selected",on);t.tabIndex=on?0:-1;A.$("#pan-"+t.id.slice(4)).hidden=!on;});}
tabs.forEach(function(t,i){t.addEventListener("click",function(){ver(t.id.slice(4));});t.addEventListener("keydown",function(e){var d=e.key==="ArrowRight"?1:e.key==="ArrowLeft"?-1:0;if(d){e.preventDefault();var q=tabs[(i+d+tabs.length)%tabs.length];ver(q.id.slice(4));q.focus();}});});
var ins=A.$("#insight"), tb=A.$$(".seg [data-trad]");
function resumo(){
  var c=C[trad], m=c.pessoas.matusalem.morre-c.diluvio;
  if(SO) ins.innerHTML=trad==="TM"?"No texto hebraico, Matusalém morre <b>exatamente no ano do Dilúvio</b>, o "+A.num(c.diluvio)+" desde a Criação.":trad==="LXX"?"A tradução grega acrescenta cerca de cem anos a quase todas as idades e empurra o Dilúvio para o ano "+A.num(c.diluvio)+". Resultado curioso: <b>Matusalém parece sobreviver "+m+" anos ao Dilúvio</b>.":"No texto samaritano, <b>Jarede, Matusalém e Lameque morrem todos no ano do Dilúvio</b>, o "+A.num(c.diluvio)+".";
  else ins.innerHTML="Nesta tradição, o Dilúvio cai no ano <b>"+A.num(c.diluvio)+"</b> desde a Criação e Abrão nasce no ano <b>"+A.num(c.pessoas.abrao.nasce)+"</b>.";
}
function muda(k){trad=k;tb.forEach(function(b){var on=b.dataset.trad===k;b.setAttribute("aria-checked",on);b.tabIndex=on?0:-1;});resumo();anima();familias();}
tb.forEach(function(b,i){b.addEventListener("click",function(){muda(b.dataset.trad);if(!SO&&vista==="mapa")ver("tempo");});b.addEventListener("keydown",function(e){var d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(d){e.preventDefault();var q=tb[(i+d+3)%3];muda(q.dataset.trad);q.focus();}});});
muda("TM");
if(spine){document.documentElement.dataset.palco="1";var h=function(){var x=location.hash.slice(1);return G.pericope(x)?x:null;};abre(h()||"p1",false,true);window.addEventListener("hashchange",function(){var x=h();if(x&&x!==cur)abre(x,true);});if(h())setTimeout(function(){A.$('[data-peri="'+cur+'"]').scrollIntoView({block:"start"});},60);}
})();
