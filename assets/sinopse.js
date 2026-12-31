/* ATLAS BÍBLICO INTERATIVO · sinopse dos Evangelhos em colunas
   Rotas: #Mt.3.13 abre o episódio que contém o versículo; vazio mostra a lista. */
(function(){
"use strict";
var esc=A.esc, cx=A.$("#conteudo"), S=["Mt","Mc","Lc","Jo"], N={Mt:"Mateus",Mc:"Marcos",Lc:"Lucas",Jo:"João"};
var modo=A.guarda("sinopse")||"texto", filtro="todos", busca="", mudos={}, EPS=[], seq=0;

/* "3:1-6,9;4:2" → [[3,1],[3,2],…] */
function versos(t){var o=[];if(t)t.split(";").forEach(function(p){var q=p.split(":");q[1].split(",").forEach(function(x){var a=x.split("-");for(var i=+a[0];i<=+(a[1]||a[0]);i++)o.push([+q[0],i]);});});return o;}
function ref(t){return t.replace(/;/g,"; ").replace(/-/g,"–");}
SINOPSE.forEach(function(g,gi){g.e.forEach(function(e){var x={i:EPS.length,g:gi,t:e[0],r:{},n:e[5]||"",s:[]};S.forEach(function(s,k){if(e[k+1]){x.r[s]=e[k+1];x.s.push(s);}});EPS.push(x);});});
/* o episódio de um versículo: antes o que começa nele, depois o que reúne mais Evangelhos */
function achar(s,c,v){
  var m=null,p=-1; EPS.forEach(function(e){if(!e.r[s])return;var l=versos(e.r[s]),i=-1;l.forEach(function(q,k){if(i<0&&q[0]===c&&(q[1]===v||!v))i=k;});if(i<0)return;var n=(i===0?10:0)+e.s.length+(S.indexOf(s)===S.indexOf(e.s[0])?.5:0);if(n>p){p=n;m=e;}}); return m;
}
EPS.forEach(function(e){e.s.some(function(s){var q=versos(e.r[s])[0];if(achar(s,q[0],q[1])===e){e.h=s+"."+q[0]+"."+q[1];return true;}});if(!e.h)e.s.some(function(s){return versos(e.r[s]).some(function(q){if(achar(s,q[0],q[1])===e){e.h=s+"."+q[0]+"."+q[1];return true;}});});});

/* ── lista ── */
var FIL=[["todos","Todos",function(){return true;}],["4","Nos quatro",function(e){return e.s.length===4;}],["3","Mateus, Marcos e Lucas",function(e){return e.s.join()==="Mt,Mc,Lc";}],["ml","Só Mateus e Lucas",function(e){return e.s.join()==="Mt,Lc";}],["Mt","Só Mateus",function(e){return e.s.join()==="Mt";}],["Mc","Só Marcos",function(e){return e.s.join()==="Mc";}],["Lc","Só Lucas",function(e){return e.s.join()==="Lc";}],["Jo","Só João",function(e){return e.s.join()==="Jo";}]];
function lista(){
  document.title="Sinopse dos Evangelhos | Atlas Bíblico";
  cx.innerHTML='<div class="cabeca lar"><h1>Os quatro Evangelhos, lado a lado</h1><p class="sub">O mesmo episódio contado por Mateus, Marcos, Lucas e João, com as palavras em comum marcadas em português ou em grego. As semelhanças impressionam. As diferenças ensinam.</p></div><div class="lar sinl"><div class="sinf"><label class="so-leitor" for="sq">Buscar episódio</label><input id="sq" class="campo" type="search" placeholder="Pai-nosso, Pedro, Lc 15…" autocomplete="off"><div id="sfil" role="group" aria-label="Quem conta">'+FIL.map(function(f){return '<button type="button" class="btn min" data-f="'+f[0]+'">'+f[1]+" <small>"+EPS.filter(f[2]).length+"</small></button>";}).join("")+'</div></div><div id="slis"></div></div>';
  var q=A.$("#sq"); q.value=busca; q.addEventListener("input",function(){busca=q.value;linhas();});
  A.$("#sfil").addEventListener("click",function(e){var b=e.target.closest("button");if(b){filtro=b.dataset.f;linhas();}}); linhas();
}
function linhas(){
  A.$$("#sfil button").forEach(function(b){b.setAttribute("aria-pressed",b.dataset.f===filtro);});
  var f=FIL.filter(function(x){return x[0]===filtro;})[0][2], t=A.norm(busca.trim()), r=t&&/\d/.test(t)?A.lerRef(busca):null, h="";
  if(r&&S.indexOf(r.s)<0)r=null;
  SINOPSE.forEach(function(g,gi){
    var l=EPS.filter(function(e){return e.g===gi&&f(e)&&(!t||(r?e.r[r.s]&&versos(e.r[r.s]).some(function(q){return q[0]===r.c&&(!r.v||q[1]===r.v);}):A.norm(e.t+" "+g.t).indexOf(t)>=0));});
    if(l.length)h+="<section><h2>"+g.t+'</h2><ul class="eps">'+l.map(function(e){return '<li><a href="#'+e.h+'"><b>'+e.t+"</b>"+S.map(function(s){return '<span class="'+(e.r[s]?"tem":"")+'">'+(e.r[s]?"<i>"+s+"</i> "+ref(e.r[s]):"")+"</span>";}).join("")+"</a></li>";}).join("")+"</ul></section>";
  });
  A.$("#slis").innerHTML=h||'<p class="vazio">Nenhum episódio com essa busca. Tente outra palavra ou escolha “Todos”.</p>';
}

/* ── palavras em comum ── */
var VAZIAS=" para como este esta isto esse essa isso eles elas dele dela deles delas pelo pela pelos pelas quem quando porque pois entao tambem mais mas nao com sem sobre entre ate depois disse dizendo dizer disseram estava estavam foram sera serao seja sejam havia tinha tendo sido voces lhes minha meus minhas teus tuas seus suas nosso nossa todo toda todos todas aquele aquela aqueles aquelas aquilo qual quais onde assim ainda logo muito muitos ele ela vos eis";
function unid(s,q){ /* palavras de um versículo: {v: visível, l: chave, f: forma, st} */
  if(modo==="grego"){var o=orig[s],l=(o.c[q[0]]||{})[q[1]]||[];return l.map(function(i){var p=o.f[i].split("|"),f=A.norm(p[0]).replace(/[^\u0370-\u03ff\u1f00-\u1fff]/g,"");return {v:p[0],w:p,st:p[2],l:/^(T|P|D|R|X|I|K|Q|S|F|C)-|^(CONJ|PREP|PRT|COND|INJ)/.test(p[3])||p[2]==="G1510"||p[2]==="G3004"?"":p[2],f:f};});}
  return (TEXTO.livro(s).caps[q[0]][q[1]-1]||"").split(/(\s+)/).filter(function(x){return x.trim();}).map(function(x){var f=A.norm(x).replace(/[^a-z]/g,"");return {v:x,l:f.length<4||VAZIAS.indexOf(" "+f+" ")>=0?"":f.slice(0,5),f:f};});
}
var orig={}, GRU=[["tres","Três ou mais"],["MtMc","Mateus e Marcos"],["MtLc","Mateus e Lucas"],["McLc","Marcos e Lucas"],["jo","João e mais um"]];
function grupo(l){return l.length>2?"tres":l.indexOf("Jo")>=0?"jo":l.join("");}

/* ── episódio ── */
function episodio(e){
  var um=e.s.length===1; document.title=e.t+" | Sinopse dos Evangelhos | Atlas Bíblico";
  cx.innerHTML='<div class="lar sin"><nav class="sinn" aria-label="Sinopse"><a href="#">Todos os episódios</a><span>'+SINOPSE[e.g].t+"</span></nav><h1>"+e.t+"</h1>"+(e.n?'<p class="sub">'+e.n+"</p>":um?'<p class="sub">Só '+N[e.s[0]]+" conta este episódio.</p>":"")+
    '<div class="sinb"><div role="group" aria-label="Língua" id="sling"><button type="button" class="btn min" data-m="texto">Português</button><button type="button" class="btn min" data-m="grego">Grego</button></div><div id="sgru" role="group" aria-label="Palavras em comum" aria-live="polite"></div></div>'+
    '<div class="cols c'+e.s.length+'" tabindex="0" role="group" aria-label="Colunas dos Evangelhos">'+e.s.map(function(s){return '<section data-s="'+s+'"><h2>'+N[s]+' <a href="biblioteca.html#'+s+"."+versos(e.r[s])[0].join(".")+'">'+ref(e.r[s])+'</a></h2><div class="ctx"><p class="vazio">Abrindo…</p></div></section>';}).join("")+'</div><p class="fonte" id="sfon"></p><div class="pnav">'+(e.i?'<a class="btn" href="#'+EPS[e.i-1].h+'">'+A.ico("ant")+"<span>"+EPS[e.i-1].t+"</span></a>":"<span></span>")+(e.i<EPS.length-1?'<a class="btn" href="#'+EPS[e.i+1].h+'"><span>'+EPS[e.i+1].t+"</span>"+A.ico("prox")+"</a>":"")+"</div></div>";
  A.$("#sling").onclick=function(ev){var b=ev.target.closest("button");if(b&&b.dataset.m!==modo){modo=b.dataset.m;A.guarda("sinopse",modo);pinta(e);}};
  A.$("#sgru").onclick=function(ev){var b=ev.target.closest("button");if(!b)return;var g=b.dataset.g;mudos[g]=!mudos[g];b.setAttribute("aria-pressed",!mudos[g]);A.$(".cols").classList.toggle("sem-"+g,!!mudos[g]);};
  var c=A.$(".cols"); c.addEventListener("mouseover",junta);c.addEventListener("focusin",junta);c.addEventListener("mouseleave",function(){solta();});
  c.addEventListener("click",function(ev){var b=ev.target.closest("[data-w]");if(!b)return;var p=b.dataset.w.split("|"),f=A.folha('<span class="gre" lang="grc">'+esc(p[0])+"</span>",'<div class="ficha"></div>');Estudo.ficha(A.$(".ficha",f.corpo),p[2],{s:p[0],t:p[1],m:p[3]});});
  pinta(e);
}
function solta(){A.$$(".cols .par").forEach(function(x){x.classList.remove("par");});}
function junta(ev){var m=ev.target.closest("[data-l]");solta();if(m)A.$$('.cols [data-l="'+m.dataset.l+'"]').forEach(function(x){x.classList.add("par");});}
function pinta(e){
  var n=++seq; /* cada pintura vale só até a próxima: trocar de língua ou de episódio descarta a anterior */
  A.$$("#sling button").forEach(function(b){b.setAttribute("aria-pressed",b.dataset.m===modo);});
  Promise.all(e.s.map(function(s){return modo==="grego"?Promise.all([A.original(s),A.texto(s)]).then(function(r){orig[s]=r[0];}):A.texto(s);})).then(function(){
    if(n!==seq)return; var D={},onde={},formas={};
    e.s.forEach(function(s){D[s]=versos(e.r[s]).map(function(q){return {q:q,p:unid(s,q)};});D[s].forEach(function(x){x.p.forEach(function(w){if(!w.l)return;var o=onde[w.l]=onde[w.l]||[];if(o.indexOf(s)<0)o.push(s);var f=formas[w.f]=formas[w.f]||[];if(f.indexOf(s)<0)f.push(s);});});});
    var cont={}; Object.keys(onde).forEach(function(k){if(onde[k].length>1){var g=grupo(onde[k]);cont[g]=(cont[g]||0)+1;}});
    e.s.forEach(function(s){
      var cap=0,ant=0,h=""; D[s].forEach(function(x){
        var salto=ant&&(x.q[0]!==cap||x.q[1]!==ant+1);
        h+=(salto?'</p><p class="salto">':"")+'<a class="vn" href="biblioteca.html#'+s+"."+x.q.join(".")+'" aria-label="'+N[s]+" "+x.q.join(":")+'">'+(x.q[0]!==cap?x.q[0]+":":"")+x.q[1]+"</a>&nbsp;"+x.p.map(function(w){
          var o=w.l&&onde[w.l], c=o&&o.length>1, ig=c&&formas[w.f].length>1, at=c?' data-l="'+w.l+'" class="k '+grupo(o)+(ig?"":" dif")+'"':"";
          return modo==="grego"?'<button type="button" data-w="'+esc(w.w.join("|"))+'"'+at+">"+esc(w.v)+"</button>":c?"<mark"+at+">"+esc(w.v)+"</mark>":esc(w.v);
        }).join(" ")+" "; cap=x.q[0];ant=x.q[1];
      });
      var a=A.$('.cols [data-s="'+s+'"] .ctx'); a.lang=modo==="grego"?"grc":"pt-BR"; a.classList.toggle("gr",modo==="grego"); a.innerHTML="<p>"+(h||"Este trecho não está na edição grega usada aqui.")+"</p>";
    });
    A.$("#sgru").innerHTML=GRU.filter(function(g){return cont[g[0]];}).map(function(g){return '<button type="button" class="btn min k-'+g[0]+'" data-g="'+g[0]+'" aria-pressed="'+!mudos[g[0]]+'"><i></i>'+g[1]+" <small>"+cont[g[0]]+"</small></button>";}).join("");
    GRU.forEach(function(g){A.$(".cols").classList.toggle("sem-"+g[0],!!mudos[g[0]]);});
    A.$("#sfon").textContent=(e.s.length>1?"Fundo colorido: a palavra aparece igual em outro Evangelho. Só sublinhado: é a mesma palavra em outra forma. ":"")+(modo==="grego"?"Texto grego da edição NA28, via STEP Bible. Toque numa palavra para abrir a ficha.":"A comparação em português depende da tradução. Para ver o que os autores escreveram igual, use o grego.");
  }).catch(function(){if(n===seq)A.$$(".ctx").forEach(function(c){c.innerHTML='<p class="vazio">Não foi possível carregar. Verifique a conexão e tente de novo.</p>';});});
}
function rota(){var m=decodeURIComponent(location.hash.slice(1)).match(/^(Mt|Mc|Lc|Jo)\.(\d+)(?:\.(\d+))?$/),e=m&&achar(m[1],+m[2],+(m[3]||0));if(e)episodio(e);else{seq++;lista();}window.scrollTo(0,0);}
window.Sinopse={eps:EPS,achar:achar,versos:versos};
window.addEventListener("hashchange",rota); rota();
})();
