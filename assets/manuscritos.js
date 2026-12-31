/* ATLAS BÍBLICO INTERATIVO · como a Bíblia chegou até nós */
(function(){
"use strict";
var esc=A.esc, M=window.MANUSCRITOS, cx=A.$("#conteudo"), n=0, FX=[["heb","Hebraico"],["gre","Grego"],["lat","Latim"],["por","Português"]], INI=-700, FIM=2050;
function pc(a){return (100*(a-INI)/(FIM-INI)).toFixed(2)+"%";}
function ano(a){return a<0?-a+" a.C.":String(a);}
function botoes(b){return (b||[]).map(function(k){return '<button type="button" class="btn min" data-r="'+esc(k[1])+'" data-a="'+k[2]+'">'+k[0]+"</button>";}).join("");}
function fora(f){return '<a href="'+esc(f[1])+'" rel="noopener">'+f[0]+"</a>";}

/* ── linha do tempo: uma faixa por língua ── */
function linha(){
  return '<figure class="mslinha"><div class="mseixo" aria-hidden="true">'+[-500,1,500,1000,1500,2000].map(function(a){return '<i style="left:'+pc(a)+'">'+(a===1?"ano 1":ano(a))+"</i>";}).join("")+"</div>"+
    FX.map(function(f){return '<div class="msfx '+f[0]+'"><b>'+f[1]+"</b><div>"+M.linha.filter(function(l){return l[1]===f[0];}).map(function(l){return '<a href="#'+l[2]+'" style="left:'+pc(l[0])+'" title="'+l[3]+", "+ano(l[0])+'"><span class="so-leitor">'+l[3]+", "+ano(l[0])+"</span></a>";}).join("")+"</div></div>";}).join("")+
    "<figcaption>Cada marca é uma das quinze paradas desta página. Toque para ir até ela.</figcaption></figure>";
}

/* ── as peças na mesma escala, em centímetros ── */
function escala(){
  var x=6, chao=52, h="", W=184;
  M.escala.forEach(function(p){
    var w=p[1], a=p[2], y=chao-a, mg=w*.1, k=p[4], cw=k?(w-mg*2-(k-1)*w*.05)/k:0, i, j, L="", passo=Math.max(.62,a/42);
    h+='<g><rect class="pc '+p[3]+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+a+'" rx="'+(p[3]==="cartao"?.5:.2)+'"/>';
    for(i=0;i<k;i++)for(j=y+a*.09;j<chao-a*.09;j+=passo)L+="M"+(x+mg+i*(cw+w*.05)).toFixed(2)+" "+j.toFixed(2)+"h"+(cw*(.86+.14*Math.abs(Math.sin(j*7+i)))).toFixed(2);
    if(k)h+='<path class="tx" d="'+L+'" stroke-width="'+(passo*.42).toFixed(2)+'"/>'; else h+='<path class="tarja" d="M'+x+" "+(y+1.4)+"h"+w+'"/>';
    var rx=x+w/2, pal=p[0].split(" "), meio=Math.ceil(pal.length/2);
    h+='<text x="'+rx+'" y="'+(chao+3.4)+'">'+(pal.length>2?'<tspan x="'+rx+'">'+pal.slice(0,meio).join(" ")+'</tspan><tspan x="'+rx+'" dy="2.6">'+pal.slice(meio).join(" ")+"</tspan>":p[0])+"</text></g>";
    x+=Math.max(w,7)+6;
  });
  var yr=64, c, cols=""; for(c=2.5;c<W;c+=13.6)for(var q=yr+3;q<yr+22;q+=.75)cols+="M"+c.toFixed(2)+" "+q.toFixed(2)+"h"+(11.6*(.88+.12*Math.abs(Math.sin(q*9+c)))).toFixed(2);
  h+='<rect class="pc couro" x="0" y="'+yr+'" width="'+(W+2)+'" height="25"/><path class="tx" d="'+cols+'" stroke-width=".3"/>';
  return '<figure class="msescala"><div class="rol" tabindex="0" role="region" aria-label="Peças desenhadas na mesma escala"><svg viewBox="0 0 '+W+' 91" role="img" aria-label="'+esc("Desenho das peças na mesma escala, ao lado de um cartão de banco: "+M.escala.filter(function(p){return p[4];}).map(function(p){return p[0]+", "+String(p[1]).replace(".",",")+" por "+String(p[2]).replace(".",",")+" cm";}).join("; ")+". Embaixo, o começo do rolo de Isaías.")+'">'+h+"</svg></div>"+
    "<figcaption>Tudo na mesma escala, com um cartão de banco para comparar. A faixa de baixo é o rolo de Isaías: aberto, ele ocuparia quatro vezes a largura deste desenho.</figcaption></figure>";
}

/* ── Isaías 40:7-8 no grande rolo ── */
var IS={a:"יבש חציר נבל ציץ",b:["כי רוח","נשבה בו אכן חציר העם יבש חציר נבל ציץ"],c:"ודבר אלהינו יקום לעולם",pa:"A erva se seca, as flores caem,",pb:"porque o Espírito do SENHOR nelas sopra; verdadeiramente o povo é erva. A erva se seca, as flores caem;",pc:"porém a palavra do nosso Deus continua firme para sempre."};
function isaias(){
  return '<section class="msisa" aria-labelledby="isat"><h4 id="isat">O que o copista não escreveu</h4><div class="grupo" role="group" aria-label="Ver o rolo"><button type="button" class="btn min" data-isa="0" aria-pressed="true">Primeiro copista</button><button type="button" class="btn min" data-isa="1" aria-pressed="false">Com o acréscimo</button></div>'+
    '<div class="msrolo" data-mao="0"><p class="heb" lang="he" dir="rtl">'+IS.a+' <ins>'+IS.b[0]+' <b aria-label="quatro pontos no lugar do nome de Deus">••••</b> '+IS.b[1]+"</ins> "+IS.c+'</p><p class="pt">'+IS.pa+" <ins>"+IS.pb+"</ins> "+IS.pc+"</p></div>"+
    '<p class="msexp" aria-live="polite"></p><div class="pacoes">'+botoes([["Isaías 40:7-8 em hebraico","Is 40:7-8","original"],["Na Septuaginta","Is 40:7-8","lxx"]])+'</div><p class="fonte">Isaías 40:7-8, com a grafia do códice de 1008, sem as vogais. A do rolo varia um pouco.</p></section>';
}
var EXP=["O primeiro copista passou direto do primeiro “as flores caem” para “a palavra do nosso Deus”. A Septuaginta traz o mesmo texto curto.","Tempos depois, outra mão escreveu a frase entre as linhas e pela margem abaixo. No lugar do nome de Deus, pôs quatro pontos. O olho do primeiro copista pode ter pulado de um “as flores caem” para o outro, ou o texto curto pode ser o mais antigo. Os estudiosos se dividem."];

/* ── “Jó” em paleo-hebraico: álef, iode, vav, bet, da direita para a esquerda ── */
function jo(){
  var L=["M37 7 6 21 37 34M25 2V39","M33 5H12M33 5 24 36H36M29 20H12","M8 4C9 17 31 17 32 4M20 14V39","M31 5 10 13 29 22M31 5 27 34 6 37"];
  return '<figure class="msjo"><div><svg viewBox="0 0 190 42" role="img" aria-label="O nome Jó em letras paleo-hebraicas">'+L.map(function(d,i){return '<path transform="translate('+(146-i*48)+' 0)" d="'+d+'"/>';}).join("")+'</svg><span class="heb" lang="he">איוב</span></div><figcaption>O nome Jó nas letras antigas e nas letras quadradas. Lê-se da direita para a esquerda.</figcaption></figure>';
}

function parada(i){
  n++;
  return '<article class="msp" id="'+i.id+'" tabindex="-1"><header><b>'+i.q+"</b>"+A.selo(i.c)+"<small>"+i.o+"</small></header><div><h3>"+i.t+"</h3><p>"+i.x+"</p>"+(i.jo?jo():"")+(i.isa?isaias():"")+
    (i.v?'<blockquote>“'+esc(i.v[1])+'”<cite>'+esc(i.v[0])+"</cite></blockquote>":"")+(i.n?'<p class="msn">'+i.n+"</p>":"")+
    (i.b||i.l?'<div class="pacoes">'+botoes(i.b)+(i.l?'<a class="btn min" href="'+i.l[0]+'">'+i.l[1]+"</a>":"")+"</div>":"")+'<p class="msm">'+i.m+'</p><p class="fonte">Para conferir: '+i.f.map(fora).join(" · ")+"</p></div></article>";
}
cx.innerHTML='<div class="cabeca lar"><h1>Como a Bíblia chegou até nós</h1><p class="sub">Nenhum livro da Bíblia sobreviveu na folha em que foi escrito pela primeira vez. O que chegou até nós são cópias de cópias, feitas à mão por mais de dois mil anos, em prata, couro e papiro. Esta é a história delas.</p></div>'+
  '<div class="lar">'+linha()+"</div>"+'<section class="lar mstam"><h2>Do tamanho de um dedo ao peso de uma mala</h2>'+escala()+"</section>"+
  M.partes.map(function(p){return '<section class="lar mspt" style="--c:var(--'+p.cor+')"><header><h2>'+p.t+"</h2><p>"+p.s+"</p></header>"+p.i.map(parada).join("")+"</section>";}).join("")+
  '<section class="lar msdif" id="discordam"><h2>Onde as cópias discordam</h2><p class="guia">Quase todas as diferenças são de grafia ou de ordem das palavras. Estas cinco mudam o que se lê, e você pode abrir cada uma.</p><div>'+M.dif.map(function(d){return '<article class="cartao"><h3>'+d.t+'</h3><p class="livros">'+d.r+"</p><p>"+d.x+'</p><div class="pacoes">'+botoes(d.b)+'</div><p class="fonte">Para conferir: '+fora(d.f)+"</p></article>";}).join("")+"</div></section>"+
  '<section class="lar msfim"><h2>Continue pelo texto</h2><div class="adiante"><a class="btn cheio" href="biblioteca.html">Abrir a Bíblia</a><a class="btn" href="trilhas.html#setenta">A Bíblia que os apóstolos liam</a><a class="btn" href="alfabetos.html">Aprender a ler hebraico e grego</a></div></section>';

A.$(".msexp").textContent=EXP[0];
cx.addEventListener("click",function(e){
  var b=e.target.closest("button"); if(!b)return;
  if(b.dataset.isa){var v=b.dataset.isa; A.$$("[data-isa]",cx).forEach(function(k){k.setAttribute("aria-pressed",k===b);}); A.$(".msrolo",cx).dataset.mao=v; A.$(".msexp",cx).textContent=EXP[v]; return;}
  if(b.dataset.r){b.disabled=true; A.texto(b.dataset.r.split(" ")[0]).then(function(){b.disabled=false;b.focus();Estudo.abrir(b.dataset.r,b.dataset.a);},function(){b.disabled=false;A.avisar("Não foi possível carregar o texto. Verifique a conexão.");});}
});
/* a página nasce no script: o navegador precisa de ajuda para achar a âncora */
if(location.hash.length>1){var al=document.getElementById(location.hash.slice(1)); if(al)al.scrollIntoView();}
})();
