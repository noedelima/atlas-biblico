/* ATLAS BÍBLICO INTERATIVO · aprender a ler hebraico e grego */
(function(){
"use strict";
var esc=A.esc;
/* letra, forma final, nome, som, valor, exemplo (palavra, leitura, sentido, onde), observação */
var HE=[
["א","","álefe","sem som próprio; leva a vogal",1,"אָב","av","pai","Gn 2:24","Letra muda: só abre passagem para a vogal."],
["ב","","bete","b; v quando não tem ponto",2,"בַּיִת","bayit","casa","Gn 12:1","O ponto dentro (בּ) faz o som de b. A Bíblia começa com esta letra."],
["ג","","guímel","g de gato",3,"גָּמָל","gamal","camelo","Gn 24:10",""],
["ד","","dálete","d",4,"דֶּלֶת","delet","porta","Gn 19:6","Confunde-se com reish (ר): o dálete tem a quina marcada."],
["ה","","he","h aspirado, como em inglês house",5,"הַר","har","monte","Êx 3:1","No fim da palavra costuma ser muda."],
["ו","","vav","v; também marca o e u",6,"וָו","vav","gancho","Êx 26:32","No começo da palavra quase sempre quer dizer “e”."],
["ז","","zain","z",7,"זָהָב","zahav","ouro","Gn 2:11",""],
["ח","","hete","r forte, do fundo da garganta",8,"חֶסֶד","hésed","amor leal","Êx 34:6","Confunde-se com he (ה): o hete é fechado em cima e à esquerda."],
["ט","","tete","t",9,"טוֹב","tov","bom","Gn 1:4",""],
["י","","iode","i, como em iate",10,"יָד","yad","mão","Êx 13:9","A menor letra: o “i” que não passará (Mt 5:18)."],
["כ","ך","cafe","k; r forte quando não tem ponto",20,"כֹּהֵן","kohen","sacerdote","Gn 14:18","Tem forma própria no fim da palavra."],
["ל","","lâmede","l",30,"לֵב","lev","coração","Dt 6:5","A única que sobe acima da linha."],
["מ","ם","mem","m",40,"מֶלֶךְ","mélekh","rei","1Sm 8:5","No fim da palavra vira um quadrado fechado."],
["נ","ן","nun","n",50,"נֶפֶשׁ","néfesh","alma, vida","Gn 2:7","No fim da palavra desce abaixo da linha."],
["ס","","sâmeque","s",60,"סֵפֶר","séfer","livro","Êx 24:7",""],
["ע","","aine","quase muda; leva a vogal",70,"עַיִן","ayin","olho, fonte","Gn 16:7",""],
["פ","ף","pe","p; f quando não tem ponto",80,"פֶּה","pê","boca","Êx 4:11",""],
["צ","ץ","tsade","ts",90,"צֶדֶק","tsédeq","justiça","Dt 16:20",""],
["ק","","cofe","k",100,"קוֹל","qol","voz","Gn 3:8",""],
["ר","","reish","r",200,"רוּחַ","ruach","espírito, vento","Gn 1:2",""],
["ש","","shin","x de xale; s com o ponto à esquerda",300,"שָׁלוֹם","shalom","paz","Nm 6:26","Ponto à direita (שׁ) é x; à esquerda (שׂ), s."],
["ת","","tau","t",400,"תּוֹרָה","torá","instrução, lei","Dt 4:44","A última letra: “de álefe a tau” é “de A a Z”."]];
var GR=[
["Α α","","alfa","a",1,"ἀγάπη","agápē","amor","1Co 13:4",""],["Β β","","beta","b",2,"βίβλος","bíblos","livro","Mt 1:1","Daqui vem a palavra Bíblia."],["Γ γ","","gama","g de gato",3,"γραφή","graphḗ","escritura","2Tm 3:16","Antes de g, k, x ou ch soa como n: ἄγγελος, ángelos."],["Δ δ","","delta","d",4,"δόξα","dóxa","glória","Jo 1:14",""],["Ε ε","","épsilon","e breve",5,"εἰρήνη","eirḗnē","paz","Jo 14:27",""],["Ζ ζ","","zeta","z, dz",7,"ζωή","zōḗ","vida","Jo 1:4",""],["Η η","","eta","ê longo",8,"ἡμέρα","hēméra","dia","Mt 6:34","Parece um n, mas é vogal."],["Θ θ","","teta","t soprado",9,"θεός","theós","Deus","Jo 1:1",""],["Ι ι","","iota","i",10,"Ἰησοῦς","Iēsoûs","Jesus","Mt 1:21",""],["Κ κ","","capa","k",20,"κύριος","kýrios","senhor","Fp 2:11",""],["Λ λ","","lambda","l",30,"λόγος","lógos","palavra, razão","Jo 1:1",""],["Μ μ","","mi","m",40,"μαθητής","mathētḗs","discípulo","Mt 28:16",""],["Ν ν","","ni","n",50,"νόμος","nómos","lei","Rm 3:21","Parece um v, mas soa n."],["Ξ ξ","","csi","ks",60,"ξύλον","xýlon","madeira, árvore","Ap 22:2",""],["Ο ο","","ômicron","o breve",70,"οἶκος","oîkos","casa","Lc 19:9",""],["Π π","","pi","p",80,"πνεῦμα","pneûma","espírito, vento","Jo 3:8",""],["Ρ ρ","","rô","r",100,"ῥῆμα","rhêma","palavra dita","Mt 4:4","Parece um p, mas soa r."],["Σ σ","ς","sigma","s",200,"σάρξ","sárx","carne","Jo 1:14","No fim da palavra escreve-se ς."],["Τ τ","","tau","t",300,"τέλος","télos","fim, alvo","Rm 10:4",""],["Υ υ","","ípsilon","u francês",400,"υἱός","huiós","filho","Mc 1:1",""],["Φ φ","","fi","f",500,"φῶς","phôs","luz","Jo 8:12",""],["Χ χ","","qui","r forte, como em alemão Bach",600,"χάρις","cháris","graça","Ef 2:8",""],["Ψ ψ","","psi","ps",700,"ψυχή","psychḗ","alma, vida","Mt 16:26",""],["Ω ω","","ômega","o longo",800,"ὥρα","hṓra","hora","Jo 12:23","“Eu sou o Alfa e o Ômega” (Ap 1:8)."]];
var VOG=[["בָ","a","qamats"],["בַ","a","patah"],["בֵ","ê","tsere"],["בֶ","é","segol"],["בִ","i","hireq"],["בֹ","o","holam"],["בֻ","u","qubuts"],["בוּ","u","shureq"],["בְ","e breve ou mudo","sheva"]];
var LER={he:[["Gn 1:1","בְּרֵאשִׁית בָּרָא אֱלֹהִים","bereshit bará elohim","No princípio criou Deus"],["Dt 6:4","שְׁמַע יִשְׂרָאֵל","shemá yisrael","Ouve, Israel"],["Sl 23:1","יְהוָה רֹעִי לֹא אֶחְסָר","Adonai ro‘í, lo ehsar","O Senhor é meu pastor, nada me faltará"],["Nm 6:26","וְיָשֵׂם לְךָ שָׁלוֹם","veyasem lekhá shalom","e te dê a paz"],["Is 6:3","קָדוֹשׁ קָדוֹשׁ קָדוֹשׁ","qadosh, qadosh, qadosh","Santo, santo, santo"]],
gr:[["Jo 1:1","Ἐν ἀρχῇ ἦν ὁ λόγος","En archḗ ēn ho lógos","No princípio era a Palavra"],["Jo 11:35","ἐδάκρυσεν ὁ Ἰησοῦς","edákrysen ho Iēsoûs","Jesus chorou"],["Mt 6:9","Πάτερ ἡμῶν ὁ ἐν τοῖς οὐρανοῖς","Páter hēmōn ho en toîs ouranoîs","Pai nosso, que estás nos céus"],["1Jo 4:8","ὁ θεὸς ἀγάπη ἐστίν","ho theòs agápē estín","Deus é amor"]]};
var lg="he", grade=A.$("#letras"), fic=A.$("#letra"), sel=0;
function D(){return lg==="he"?HE:GR;}
function cl(){return lg==="he"?"heb":"gre";}
function lang(){return lg==="he"?"he":"grc";}
function mostra(i){
  sel=i;var l=D()[i]; A.$$("button",grade).forEach(function(b,j){b.setAttribute("aria-pressed",j===i);});
  fic.innerHTML='<div class="grande '+cl()+'" lang="'+lang()+'">'+l[0]+(l[1]?'<small>'+l[1]+"</small>":"")+'</div><div><h2>'+l[2]+"</h2><dl><dt>Som</dt><dd>"+l[3]+"</dd><dt>Vale</dt><dd>"+l[4]+"</dd>"+(l[1]?"<dt>No fim</dt><dd>"+'<span class="'+cl()+'">'+l[1]+"</span></dd>":"")+'</dl><p class="ex"><span class="'+cl()+'" lang="'+lang()+'">'+l[5]+"</span> <i>"+l[6]+"</i>, “"+l[7]+'” <a href="'+A.urlRef(l[8])+'">'+l[8]+"</a></p>"+(l[9]?"<p>"+l[9]+"</p>":"")+"</div>";
}
function monta(){
  grade.className="letras "+(lg==="he"?"rtl":""); grade.innerHTML=D().map(function(l,i){return '<button type="button" aria-label="'+l[2]+'"><span class="'+cl()+'" lang="'+lang()+'">'+l[0]+"</span><small>"+l[2]+"</small></button>";}).join("");
  A.$$("button",grade).forEach(function(b,i){b.onclick=function(){mostra(i);};}); mostra(0);
  A.$("#vogais").hidden=lg!=="he"; A.$("#frases").innerHTML=LER[lg].map(function(f){return '<li><button type="button" class="frase" aria-expanded="false"><span class="'+cl()+'" lang="'+lang()+'">'+f[1]+'</span></button><div class="resp" hidden><i>'+f[2]+"</i><br>"+f[3]+' <a href="'+A.urlRef(f[0])+'">'+f[0]+"</a></div></li>";}).join("");
  A.$$("#frases .frase").forEach(function(b){b.onclick=function(){var r=b.nextElementSibling;r.hidden=!r.hidden;b.setAttribute("aria-expanded",!r.hidden);};});
  A.$$("#idioma button").forEach(function(b){b.setAttribute("aria-pressed",b.dataset.l===lg);}); treino(); soma();
}
A.$("#vogtab").innerHTML=VOG.map(function(v){return '<div><span class="heb" lang="he">'+v[0]+"</span><b>"+v[1]+"</b><small>"+v[2]+"</small></div>";}).join("");
A.$$("#idioma button").forEach(function(b){b.onclick=function(){lg=b.dataset.l;history.replaceState(null,"","#"+(lg==="he"?"hebraico":"grego"));monta();};});

/* treino: as letras erradas voltam mais vezes */
var q=A.$("#quiz"), certo=0;
function treino(){
  var P=A.guarda("letras."+lg)||{}, d=D(), peso=d.map(function(l){return 1/(1+(P[l[2]]||0));}), s=peso.reduce(function(a,b){return a+b;},0), r=Math.random()*s, i=0; while((r-=peso[i])>0&&i<d.length-1)i++;
  var op=[i];while(op.length<4){var k=Math.floor(Math.random()*d.length);if(op.indexOf(k)<0)op.push(k);} op.sort(function(){return Math.random()-.5;}); certo=i;
  var sab=d.filter(function(l){return (P[l[2]]||0)>=3;}).length;
  q.innerHTML='<div class="grande '+cl()+'" lang="'+lang()+'">'+(d[i][1]&&Math.random()<.3?d[i][1]:d[i][0])+'</div><div><p>Que letra é esta?</p><div class="ops">'+op.map(function(k){return '<button type="button" class="btn" data-k="'+k+'">'+d[k][2]+"</button>";}).join("")+'</div><p class="diz" role="status">'+(sab?"Você já firmou "+sab+" de "+d.length+" letras.":"Três acertos firmam uma letra.")+"</p></div>";
  A.$$(".ops button",q).forEach(function(b){b.onclick=function(){
    var ok=+b.dataset.k===certo, n=d[certo][2]; P[n]=ok?(P[n]||0)+1:0; A.guarda("letras."+lg,P); A.$$(".ops button",q).forEach(function(x){x.disabled=true;if(+x.dataset.k===certo)x.classList.add("cheio");});
    A.$(".diz",q).innerHTML=ok?"Isso: "+n+", som de "+d[certo][3]+".":"Esta é "+n+", som de "+d[certo][3]+"."; var p=A.el("button",{type:"button",class:"btn cheio"},"Outra letra"); p.onclick=function(){treino();var f=A.$(".ops button",q);if(f)f.focus({preventScroll:true});}; A.$(".diz",q).after(p); p.focus({preventScroll:true});
  };});
}
/* soma das letras */
var ci=A.$("#calc"), co=A.$("#calcr");
function soma(){
  if(document.activeElement!==ci||!ci.value)ci.value=lg==="he"?"חַי":"Ἰησοῦς"; ci.dir=lg==="he"?"rtl":"ltr"; ci.lang=lang(); calc();
}
var EXH={18:"18 é o valor de חי, “vivo”. Por isso, na tradição judaica, doações costumam ser feitas em múltiplos de 18.",26:"26 é o valor do nome divino, יהוה.",13:"13 é o valor de אחד, “um”, e também de אהבה, “amor”. Somados dão 26, o valor do nome divino: um exemplo clássico desse tipo de leitura.",888:"888 é o valor de Ἰησοῦς em grego, observado já por autores cristãos do século II.",666:"666 aparece em Ap 13:18. Uma das leituras mais citadas soma as letras de “Nero César” escrito em hebraico, נרון קסר.",14:"14 é o valor de דוד, Davi. Muitos leitores ligam isso às três séries de 14 gerações de Mateus 1:17."};
function calc(){var p=Estudo.parcelas(ci.value),v=Estudo.valor(ci.value),c=/[α-ω]/.test(p.map(function(x){return x[0];}).join(""))?"gre":"heb";co.innerHTML=p.length?p.map(function(x){return '<span class="'+c+'">'+x[0]+"</span>&nbsp;"+x[1];}).join(" + ")+" = <b>"+A.num(v)+"</b>"+(EXH[v]?"<p>"+EXH[v]+"</p>":""):"Escreva ou cole uma palavra em hebraico ou grego.";}
ci.addEventListener("input",calc); A.$("#sug").addEventListener("click",function(e){var b=e.target.closest("button");if(b){ci.value=b.dataset.p;ci.dir=/[\u0590-\u05ff]/.test(b.dataset.p)?"rtl":"ltr";calc();}});
if(location.hash==="#grego")lg="gr"; monta();
window.addEventListener("hashchange",function(){var n=location.hash==="#grego"?"gr":"he";if(n!==lg){lg=n;monta();}});
})();
