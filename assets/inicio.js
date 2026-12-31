/* ATLAS BÍBLICO INTERATIVO · página inicial */
(function(){
"use strict";
var J=window.INICIO, COR=["var(--roma)","var(--lapis)","var(--purpura)"], M=Mapa.criar(A.$("#capa"),{}), tr=A.$("#rotas"), tx=A.$("#rotatx"), at=0, tm=0, tocou=false;
var pan=A.$(".capa-texto"); M.reservas=[pan,A.$(".capa-rotas")];
tr.innerHTML=J.map(function(j,i){return '<button type="button" data-i="'+i+'">'+j.n+"</button>";}).join("");
function mostra(i,ini){
  at=i; var j=J[i], v={}, pts=[], rot=[]; A.$$("button",tr).forEach(function(b,k){b.setAttribute("aria-pressed",k===i);if(k===i&&!ini)tr.scrollTo({left:b.offsetLeft-20,behavior:A.reduz?"auto":"smooth"});});
  j.r.forEach(function(r,k){r.forEach(function(p,q){if(!v[p[0]]){v[p[0]]=1;pts.push({id:p[0],nome:p[0].charAt(0).toUpperCase()+p[0].slice(1),lon:p[1],lat:p[2],cor:COR[k%3],peso:q===0||q===r.length-1?9:5,r:6.5});}if(q&&(r[q-1][1]!==p[1]||r[q-1][2]!==p[2]))rot.push({pts:[[r[q-1][1],r[q-1][2]],[p[1],p[2]]],cor:COR[k%3],estado:"feito",curva:.12,entra:!ini});});});
  M.pontos(pts);M.rotas(rot); enq(ini?0:null);
  tx.innerHTML="<p>"+j.t+'</p><a class="btn min cheio" href="'+j.id+'.html">Percorrer esta jornada</a>';
}
function enq(ms){
  var ls=[];J[at].r.forEach(function(r){r.forEach(function(p){ls.push([p[1],p[2]]);});}); var larg=innerWidth>1000; M.enquadrar(ls,{ms:ms,zmax:8.6,margem:larg?56:44,livre:larg?[0,60,A.$(".capa-rotas").offsetHeight+26,pan.offsetWidth+28]:[0,40,0,0]});
}
M.aoEnquadrar=function(){enq();};
tr.addEventListener("click",function(e){var b=e.target.closest("button");if(b){tocou=true;mostra(+b.dataset.i);}});
A.$("#capa").addEventListener("pointerdown",function(){tocou=true;}); mostra(1,true);
if(!A.reduz) tm=setInterval(function(){if(tocou||document.hidden||scrollY>innerHeight*.6)return;mostra((at+1)%J.length);},7500);

/* continuar de onde parou */
A.lembrete(A.$("#lembra"));
var u=A.guarda("marcador")||A.guarda("ultimo"), c=A.$("#cont"); if(u&&u.n){c.href="biblioteca.html#"+encodeURIComponent(u.s)+"."+u.c+(u.v?"."+u.v:"");c.textContent="Continuar em "+u.n+" "+u.c+(u.v?":"+u.v:"");}

/* o plano de leitura, de onde parou */
var pl=A.guarda("plano"); if(pl&&pl.length){var dn=1;while(pl.indexOf(dn)>=0)dn++; if(dn<=30){A.$("#plan").href=A.$("#coma").href="comecar.html#"+dn;A.$("#plan").textContent="Plano: dia "+dn;A.$("#comt").textContent="Sua leitura continua";A.$("#coma").textContent="Ler o dia "+dn;}else{A.$("#comt").textContent="Você leu os trinta dias";A.$("#coma").textContent="Ver o plano";A.$("#plan").textContent="Meu plano";}}

/* verso do dia */
var V=[["No princípio criou Deus os céus e a terra.","Gênesis 1:1","Gn.1.1"],["O SENHOR é meu pastor, nada me faltará.","Salmo 23:1","Sl.23.1"],["Tua palavra é lâmpada para meus pés e luz para meu caminho.","Salmo 119:105","Sl.119.105"],["No princípio era a Palavra, e a Palavra estava junto de Deus, e a Palavra era Deus.","João 1:1","Jo.1.1"],["A erva se seca, as flores caem; porém a palavra do nosso Deus continua firme para sempre.","Isaías 40:8","Is.40.8"],["Eu sou a luz do mundo; quem me seguir não andará em trevas, mas terá luz de vida.","João 8:12","Jo.8.12"],["Deus é nosso refúgio e força; socorro oportuno nas angústias.","Salmo 46:1","Sl.46.1"],["Confia no SENHOR com todo o teu coração; e não te apoies em teu próprio entendimento.","Provérbios 3:5","Pv.3.5"],["Vinde a mim todos vós que estais cansados e sobrecarregados, e eu vos farei descansar.","Mateus 11:28","Mt.11.28"],["Não temas, porque eu estou contigo; não te assombres, porque eu sou teu Deus.","Isaías 41:10","Is.41.10"],["Levanto meus olhos aos montes. De onde virá meu socorro?","Salmo 121:1","Sl.121.1"],["Eis que eu faço novas todas as coisas.","Apocalipse 21:5","Ap.21.5"]];
var h=new Date(), d=Math.floor((h-new Date(h.getFullYear(),0,0))/864e5), v=V[d%V.length]; A.$("#vtx").textContent="“"+v[0]+"”"; A.$("#vref").textContent=v[1]; A.$("#vlink").href="biblioteca.html#"+v[2];
})();
