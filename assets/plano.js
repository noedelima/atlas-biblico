/* ATLAS BÍBLICO INTERATIVO · primeira leitura em trinta dias, com progresso no aparelho
   Rotas: #7 abre o dia 7; vazio mostra o plano. */
(function(){
"use strict";
var esc=A.esc, cx=A.$("#conteudo"), D=[], F=(A.guarda("plano")||[]).filter(function(n){return n>=1&&n<=30;}), seq=0;
PLANO.forEach(function(q){q.dias.forEach(function(d){d.q=q;d.n=D.length+1;D.push(d);});});
function feito(n){return F.indexOf(n)>=0;}
function proximo(){for(var i=1;i<=D.length;i++)if(!feito(i))return i;return 0;}
function barra(){return '<div class="dias30" role="img" aria-label="'+F.length+" de "+D.length+' leituras feitas">'+D.map(function(d){return '<i class="'+(feito(d.n)?"ok":"")+'"></i>';}).join("")+"</div>";}

/* ── o plano ── */
function lista(){
  document.title="Comece a ler a Bíblia em 30 dias | Atlas Bíblico"; var p=proximo(), f=F.length;
  cx.innerHTML='<div class="cabeca lar plcab"><h1>'+(f?p?"Bom ter você de volta":"Você leu os trinta dias":"Nunca leu a Bíblia? Comece por aqui.")+'</h1><p class="sub">'+(f?p?"Sua próxima leitura é o dia "+p+", “"+D[p-1].t.replace(/[“”]/g,"")+"”, e leva uns "+D[p-1].m+" minutos.":"Agora você conhece o caminho de Gênesis ao Apocalipse. Escolha para onde ir.":"Trinta leituras de menos de dez minutos, com as grandes histórias na ordem em que se entendem. Cada dia traz o contexto e uma pergunta, quase sempre com o mapa. Não precisa saber nada antes, nem ter fé para começar.")+"</p>"+
    (f?barra():"")+(p?'<a class="btn cheio grande" href="#'+p+'">'+(f?"Ler o dia "+p:"Ler o primeiro dia")+"</a>":depois())+'<p class="guia">'+(f?'Seu progresso fica neste aparelho. <a href="caderno.html#levar">Levar para outro</a>':"Faltou um dia? Nada se perde. É só continuar de onde parou.")+"</p>"+"</div>"+
    '<div class="lar partes">'+PLANO.map(function(q){return '<section style="--c:var(--'+q.cor+')"><h2>'+q.t+"</h2><p>"+q.s+"</p><ol>"+q.dias.map(function(d){return '<li class="'+(feito(d.n)?"ok":"")+'"><a href="#'+d.n+'"><b>'+d.n+"</b><span>"+d.t+"<small>"+d.r.map(livro).filter(function(x,i,l){return l.indexOf(x)===i;}).join(", ")+" · "+d.m+" min"+(feito(d.n)?" · lido":"")+"</small></span></a></li>";}).join("")+"</ol></section>";}).join("")+"</div>";
}
function livro(r){var b=A.livroInfo(r.split(" ")[0]);return b?b.n:r;}
function depois(){return '<div class="adiante"><a class="btn cheio" href="biblioteca.html#Mc.1">Ler Marcos inteiro</a><a class="btn" href="trilhas.html">Seguir uma trilha de estudo</a><a class="btn" href="sinopse.html">Comparar os Evangelhos</a><a class="btn" href="caderno.html#respostas">Reler suas respostas</a></div>';}

/* ── um dia ── */
function dia(d){
  var n=++seq, w=d.w, gr=w[3].charAt(0)==="G", q=d.q; document.title="Dia "+d.n+": "+d.t+" | Atlas Bíblico";
  cx.innerHTML='<article class="lar dia" style="--c:var(--'+q.cor+')"><nav class="dianav" aria-label="Plano"><a href="#">Ver os trinta dias</a><span>'+q.t+"</span></nav>"+barra()+
    '<p class="livros">Dia '+d.n+" · uns "+d.m+" minutos</p><h1>"+d.t+'</h1><p class="sub">'+d.x+"</p>"+
    (d.k?'<figure class="diamapa"><div id="dmapa"></div>'+"<figcaption>No mapa: "+d.k.map(function(k){return k[0];}).join(", ")+"."+(d.k.some(function(k){return k[3]!=="att";})?" Círculo vazado quer dizer que o lugar exato é a melhor hipótese.":"")+"</figcaption>"+"</figure>":"")+
    '<div class="diatx" id="dtexto"><p class="vazio">Abrindo o texto…</p></div>'+
    '<aside class="diapal"><h2>Uma palavra de hoje</h2><div><span class="'+(gr?"gre":"heb")+' gd" lang="'+(gr?"grc":"he")+'">'+w[0]+"</span><p><i>"+w[1]+"</i>"+w[2]+"</p></div><p>"+w[5]+'</p><a href="palavras.html#lema='+w[3]+'">Ver onde mais ela aparece</a></aside>'+
    '<section class="perg"><h2>'+d.p+'</h2><label for="dn">Sua resposta, se quiser escrever</label><textarea id="dn" class="campo" rows="4" placeholder="Não existe resposta certa. Fica só neste aparelho."></textarea></section>'+
    '<div id="dfim"></div></article>';
  var R=A.guarda("respostas")||{}, k="plano."+d.n, ta=A.$("#dn"); ta.value=R[k]||"";
  ta.addEventListener("input",function(){var r=A.guarda("respostas")||{};if(ta.value.trim())r[k]=ta.value;else delete r[k];A.guarda("respostas",r);});
  fim(d); texto(d,n); if(d.k)mapa(d);
}
function fim(d,agora){
  var c=A.$("#dfim"), s=D[d.n], p=proximo(), ir=s&&!feito(s.n)?s.n:p;
  if(!feito(d.n)){c.innerHTML='<div class="pnav fimd"><button type="button" class="btn cheio grande" id="dok">Terminei a leitura</button></div>';
    A.$("#dok").onclick=function(){F.push(d.n);if(!A.guarda("plano",F))A.avisar("O navegador não permitiu salvar.");A.$(".dias30").outerHTML=barra();fim(d,true);};return;}
  c.innerHTML='<section class="feito" tabindex="-1"><h2>'+(!p?"Trinta dias. Você chegou ao fim.":"Dia "+d.n+" lido")+"</h2>"+(!p?"<p>Você foi de Gênesis ao Apocalipse. Daqui em diante, o atlas inteiro está aberto.</p>"+depois():
    "<p>"+(ir===d.n+1?"Na próxima leitura: <b>"+D[ir-1].t+"</b>. Pode ser amanhã.":"Ainda falta o dia "+ir+": <b>"+D[ir-1].t+"</b>.")+'</p><div class="adiante"><a class="btn cheio" href="#'+ir+'">Ler o dia '+ir+"</a>"+(d.l?'<a class="btn" href="'+d.l[0]+'">'+d.l[1]+"</a>":"")+"</div>")+"</section>";
  if(agora)A.$(".feito",c).focus();
}
/* parágrafos: a tradução não os marca, então a página respira onde a cena vira */
var RESPIRO=/^(E aconteceu|E depois|Depois|Então|E então|Mas|Porém|E quando|E ouv|E levant|E saiu|E veio|E falou|E respond|E chegou|Naquel|Agora|Assim|Ouvistes|E eis|Um |E um )/;
function texto(d,n){
  Promise.all(d.r.map(function(r){return A.passagem(r);})).then(function(ps){
    if(n!==seq)return; var h="", ult="";
    ps.forEach(function(p,i){var s=d.r[i].split(" ")[0];
      p.forEach(function(g){var ant=0,q=0;
        h+="<h3>"+(ult===s?"Capítulo "+g.cap:esc(g.nome)+" "+g.cap)+"</h3><p>"+g.versos.map(function(v){var salto=ant&&v.v!==ant+1,par=!salto&&(q>=4&&RESPIRO.test(v.t)||q>=8);ant=v.v;q=salto||par?1:q+1;return (salto?'</p><p class="salto">':par?"</p><p>":"")+'<button type="button" class="nv" data-r="'+s+" "+g.cap+":"+v.v+'" aria-label="Versículo '+v.v+' na língua original">'+v.v+"</button>"+esc(v.t);}).join(" ")+"</p>"; ult=s;});});
    A.$("#dtexto").innerHTML=h+(d.n<4?'<p class="fonte">Toque no número de um versículo para ver as palavras em '+(Estudo.ehNT(ult)?"grego":"hebraico")+".</p>":"");
  }).catch(function(){if(n===seq){A.$("#dtexto").innerHTML='<p class="vazio">Não foi possível carregar o texto. Verifique a conexão.</p><button type="button" class="btn">Tentar de novo</button>';A.$("#dtexto button").onclick=function(){texto(d,n);};}});
}
function mapa(d){
  var M=Mapa.criar(A.$("#dmapa"),{semRegioes:false}), ls=d.k.map(function(k){return [k[1],k[2]];});
  M.pontos(d.k.map(function(k,i){return {id:"k"+i,nome:k[0].charAt(0).toUpperCase()+k[0].slice(1),lon:k[1],lat:k[2],conf:k[3],peso:9,cor:"var(--roma)"};}));
  if(d.rota)M.rotas(ls.slice(1).map(function(b,i){return {pts:[ls[i],b],cor:"var(--roma)",estado:"feito",curva:.12};}));
  function enq(ms){M.enquadrar(ls,{ms:ms,zmax:ls.length>1?9:6.4,margem:54,livre:[0,44,0,0]});} M.aoEnquadrar=function(){enq();}; enq(0);
}
cx.addEventListener("click",function(e){var b=e.target.closest(".nv");if(b)Estudo.abrir(b.dataset.r,"original");});
function rota(){var m=location.hash.match(/^#(\d{1,2})$/),d=m&&D[m[1]-1];if(d)dia(d);else{seq++;lista();}window.scrollTo(0,0);}
window.addEventListener("hashchange",rota); rota();
})();
