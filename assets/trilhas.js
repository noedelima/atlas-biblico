/* ATLAS BÍBLICO INTERATIVO · trilhas de estudo com progresso no aparelho */
(function(){
"use strict";
var esc=A.esc, T_=window.TRILHAS, cx=A.$("#conteudo"), P=A.guarda("trilhas")||{};
function feitos(t){return (P[t.id]||[]).filter(function(i){return i<t.passos.length;}).length;}
function lista(){
  document.title="Trilhas de estudo | Atlas Bíblico";
  cx.innerHTML='<div class="cabeca lar"><h1>Trilhas de estudo</h1><p class="sub">Cada trilha segue uma ideia pela Bíblia inteira, passo a passo, sempre com o texto original por perto e uma pergunta sem resposta pronta.</p></div><div class="lar trs">'+T_.map(function(t){var f=feitos(t),n=t.passos.length;return '<a class="tr" href="#'+t.id+'" style="--c:var(--'+t.cor+')"><h2>'+t.t+"</h2><p>"+t.s+'</p><span class="prog"><i style="width:'+100*f/n+'%"></i></span><small>'+(f===n?"Concluída":f?f+" de "+n+" passos":n+" passos")+"</small></a>";}).join("")+"</div>"+(T_.some(feitos)?'<p class="lar guia levar">Seu progresso fica neste aparelho. <a href="caderno.html#levar">Levar para outro</a></p>':"");
}
function trilha(t,i){
  var s=t.passos[i], n=t.passos.length; document.title=s.t+" | Trilhas | Atlas Bíblico"; P[t.id]=P[t.id]||[];
  cx.innerHTML='<div class="lar trilha" style="--c:var(--'+t.cor+')"><nav class="passos" aria-label="Passos da trilha"><a href="#">Todas as trilhas</a><h2>'+t.t+"</h2><ol>"+t.passos.map(function(q,k){return '<li class="'+(P[t.id].indexOf(k)>=0?"ok":"")+'"><a href="#'+t.id+"."+(k+1)+'"'+(k===i?' aria-current="step"':"")+">"+q.t+"<small>"+q.ref+"</small></a></li>";}).join("")+'</ol></nav><article><p class="livros">Passo '+(i+1)+" de "+n+" · "+s.ref+"</p><h1>"+s.t+'</h1><p class="sub">'+s.x+'</p><div class="versos" id="tv"><p class="vazio">Abrindo o texto…</p></div><div class="pacoes"><button type="button" class="btn" id="to">'+(Estudo.ehNT(s.ref.split(" ")[0])?"Ler em grego":s.ref.indexOf("Sb ")===0?"Ler em grego":"Ler em hebraico")+'</button>'+(s.lx&&s.ref.indexOf("Sb ")?'<button type="button" class="btn" id="tl">Ler na Septuaginta</button>':"")+'<button type="button" class="btn" id="tr">Textos ligados</button>'+(s.l?'<a class="btn" href="'+s.l[0]+'">'+s.l[1]+"</a>":"")+'</div><section class="perg"><h2>'+s.p+'</h2><label for="tn">Sua resposta</label><textarea id="tn" class="campo" rows="5" placeholder="Escreva com suas palavras. Fica só neste aparelho."></textarea></section><div class="pnav"><a class="btn" '+(i?'href="#'+t.id+"."+i+'"':'aria-disabled="true" style="visibility:hidden"')+'>Anterior</a><button type="button" class="btn cheio" id="tp">'+(i<n-1?"Concluir e seguir":"Concluir a trilha")+"</button></div></article></div>";
  A.passagem(s.ref).then(function(p){var e=A.$("#tv");if(e)e.innerHTML=p?A.versosHtml(p,true):"";},function(){A.$("#tv").innerHTML='<p class="vazio">Não foi possível carregar o texto. Verifique a conexão.</p>';});
  A.$("#to").onclick=function(){Estudo.abrir(s.ref,s.ref.indexOf("Sb ")===0?"lxx":"original");}; var bl=A.$("#tl");if(bl)bl.onclick=function(){Estudo.abrir(s.ref,"lxx");}; A.$("#tr").onclick=function(){Estudo.abrir(s.ref,"refs");};
  var R=A.guarda("respostas")||{}, k=t.id+"."+(i+1), ta=A.$("#tn"); ta.value=R[k]||""; ta.addEventListener("input",function(){R[k]=ta.value;A.guarda("respostas",R);});
  A.$("#tp").onclick=function(){if(P[t.id].indexOf(i)<0)P[t.id].push(i);A.guarda("trilhas",P);location.hash=i<n-1?"#"+t.id+"."+(i+2):"#";if(i===n-1)A.avisar("Trilha concluída");};
}
function rota(){var m=location.hash.slice(1).match(/^([a-z]+)(?:\.(\d+))?$/),t=m&&T_.filter(function(q){return q.id===m[1];})[0]; if(!t)lista(); else{var i=m[2]?Math.min(t.passos.length,Math.max(1,+m[2]))-1:-1;if(i<0){i=0;var f=P[t.id]||[];while(f.indexOf(i)>=0&&i<t.passos.length-1)i++;if(f.length>=t.passos.length)i=0;}trilha(t,i);} window.scrollTo(0,0);}
window.addEventListener("hashchange",rota); rota();
})();
