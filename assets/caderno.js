/* ATLAS BÍBLICO INTERATIVO · caderno de notas (só neste aparelho) */
(function(){
"use strict";
var esc=A.esc, cx=A.$("#notas"), q=A.$("#cq");
function ordem(r){var m=r.match(/^(\S+) (\d+):(\d+)/),i=window.BIBLIOTECA.findIndex(function(b){return b.s===m[1];});return i*1e6+ +m[2]*1e3+ +m[3];}
function lista(){var n=Estudo.notas();return Object.keys(n).filter(function(r){return /^\S+ \d+:\d+$/.test(r)&&A.livroInfo(r.split(" ")[0]);}).sort(function(a,b){return ordem(a)-ordem(b);}).map(function(r){return {r:r,n:n[r]};});}
/* respostas do plano de leitura e das trilhas, na ordem em que aparecem lá */
var PERG=[], np=0; PLANO.forEach(function(p){p.dias.forEach(function(d){np++;PERG.push({k:"plano."+np,h:"comecar.html#"+np,o:"Plano, dia "+np+": "+d.t,p:d.p});});}); TRILHAS.forEach(function(t){t.passos.forEach(function(s,i){PERG.push({k:t.id+"."+(i+1),h:"trilhas.html#"+t.id+"."+(i+1),o:t.t+": "+s.t,p:s.p});});});
function respostas(){var R=A.guarda("respostas")||{};return PERG.filter(function(x){return typeof R[x.k]==="string"&&R[x.k].trim();}).map(function(x){return {k:x.k,h:x.h,o:x.o,p:x.p,t:R[x.k]};});}
function pinta(){
  var l=lista(), rs=respostas(), tem=l.length+rs.length, f=A.norm(q.value.trim()); A.$("#cacoes").hidden=!tem; A.$("#cvazio").hidden=!!tem;
  if(f)rs=rs.filter(function(x){return A.norm(x.o+" "+x.p+" "+x.t).indexOf(f)>=0;}); A.$("#respostas").hidden=!rs.length;
  A.$("#rlista").innerHTML=rs.map(function(x){return '<li><a href="'+x.h+'">'+x.o+"</a><blockquote>"+x.p+"</blockquote><p>"+esc(x.t).replace(/\n/g,"<br>")+"</p></li>";}).join(""); if(f)l=l.filter(function(x){return A.norm(x.n.t+" "+x.r+" "+A.livroInfo(x.r.split(" ")[0]).n).indexOf(f)>=0;});
  cx.innerHTML=l.map(function(x){return '<li class="m-'+esc(x.n.cor||"")+'"><a href="'+esc(A.urlRef(x.r))+'">'+esc(A.livroInfo(x.r.split(" ")[0]).n+" "+x.r.split(" ")[1])+'</a><blockquote data-r="'+esc(x.r)+'"></blockquote>'+(x.n.t?"<p>"+esc(x.n.t).replace(/\n/g,"<br>")+"</p>":"")+'<button type="button" class="btn min leve" data-x="'+esc(x.r)+'">Apagar</button></li>';}).join("")||(f&&!rs.length?'<li class="vazio" role="status">Nenhuma nota com “'+esc(q.value.trim())+'”.</li>':"");
  var ls={};l.forEach(function(x){ls[x.r.split(" ")[0]]=1;}); Object.keys(ls).forEach(function(s){A.texto(s).then(function(){A.$$("blockquote[data-r]",cx).forEach(function(b){if(b.dataset.r.split(" ")[0]===s){var p=TEXTO.passagem(b.dataset.r);b.textContent=p?p[0].versos[0].t:"";}});});});
}
q.addEventListener("input",pinta);
cx.addEventListener("click",function(e){var b=e.target.closest("[data-x]");if(!b)return;if(b.dataset.ok){Estudo.anotar(b.dataset.x,null);pinta();}else{b.dataset.ok=1;b.textContent="Apagar mesmo?";setTimeout(function(){if(b.isConnected){delete b.dataset.ok;b.textContent="Apagar";}},4000);}});
function baixa(nome,tipo,t){var u=URL.createObjectURL(new Blob([t],{type:tipo})),a=A.el("a",{href:u,download:nome});document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u);},4000);}
A.$("#ctxt").onclick=function(){var l=lista(),ss={};l.forEach(function(x){ss[x.r.split(" ")[0]]=1;});Promise.all(Object.keys(ss).map(A.texto)).then(function(){baixa("caderno-biblico.md","text/markdown;charset=utf-8","# Caderno bíblico\n\n"+l.map(function(x){var p=TEXTO.passagem(x.r);return "## "+x.r+"\n\n> "+(p?p[0].versos[0].t:"")+"\n"+(x.n.t?"\n"+x.n.t+"\n":"");}).join("\n")+respostas().map(function(x){return "\n## "+x.o+"\n\n> "+x.p+"\n\n"+x.t+"\n";}).join(""));});};
/* ── o que já foi lido ── */
function plural(n,um,varios){return A.num(n)+"\u00a0"+(n===1?um:varios);}
function resumo(k){return [k.caps&&plural(k.caps,"capítulo lido","capítulos lidos"),k.dias&&plural(k.dias,"dia do plano","dias do plano"),k.passos&&plural(k.passos,"passo das trilhas","passos das trilhas")].filter(Boolean);}
function nomeM(m){return m.n+" "+m.c+(m.v?":"+m.v:"");}
function progresso(){
  var d=Progresso.atual(), k=Progresso.conta(d), tot=BIBLIOTECA.reduce(function(s,b){return s+Progresso.caps(b).length;},0), e=A.$("#cprog"), m=d.marcador, q=A.$("#lqr");
  e.hidden=!k.tem;
  e.innerHTML=k.tem?(resumo(k).length?"<p>"+resumo(k).join(" · ")+"</p>":"")+(k.caps?'<div class="cbarra" role="img" aria-label="'+A.num(k.caps)+" de "+A.num(tot)+' capítulos da Bíblia"><i style="width:'+Math.max(.5,100*k.caps/tot).toFixed(1)+'%"></i></div><small>A Bíblia inteira tem '+A.num(tot)+" capítulos.</small>":"")+(m?'<a class="btn cheio" href="biblioteca.html#'+m.s+"."+m.c+(m.v?"."+m.v:"")+'">Continuar em '+esc(nomeM(m))+"</a>":""):"";
  var c=A.guarda("copia"); A.$("#lcopia").textContent=c?"Última cópia: "+new Date(c).toLocaleDateString("pt-BR",{day:"numeric",month:"long",year:"numeric"})+".":"Você ainda não salvou nenhuma.";
  if(!k.tem){q.innerHTML='<p class="vazio">Marque um capítulo como lido, ou comece o plano ou uma trilha, e o código aparece aqui.</p>';return;}
  var u=Progresso.link(d); q.innerHTML='<div class="lqr"></div><div class="lac"><p>Aponte a câmera do outro aparelho para o código, ou mande o link para você.</p><button type="button" class="btn cheio" id="lcop">Copiar link</button>'+(navigator.share?'<button type="button" class="btn" id="lenv">Enviar link</button>':"")+"</div>";
  A.$("#lcop").onclick=function(){A.copiar(u);}; var en=A.$("#lenv"); if(en)en.onclick=function(){navigator.share({title:"Minha leitura no Atlas Bíblico",url:u}).catch(function(){});};
  A.carregar("assets/qr.js").then(function(){var x=A.$(".lqr",q);if(x)x.innerHTML=QR.svg(u,"QR code com o seu progresso");},function(){});
}

/* ── chegada por link: mostra o que vem e só grava se a pessoa quiser ── */
function chegada(){
  var h=location.hash.match(/^#trazer=(.*)$/), e=A.$("#trazer"); if(!h){e.hidden=true;return;}
  var d=Progresso.decodifica(h[1]), k=d&&Progresso.conta(d), m=d&&d.marcador, antes=A.guarda("marcador"); e.hidden=false;
  function sai(){history.replaceState(null,"",location.pathname+location.search);e.hidden=true;}
  if(!k||!k.tem){e.innerHTML='<h2>Este link está incompleto</h2><p>Copie o link de novo no outro aparelho, em Caderno, ou use o QR code.</p><button type="button" class="btn">Fechar</button>';A.$("button",e).onclick=sai;}
  else{
    e.innerHTML="<h2>Trazer sua leitura para cá?</h2>"+(resumo(k).length?"<p>O link traz "+resumo(k).join(", ").replace(/, ([^,]*)$/," e $1")+".</p>":"")+(m?"<p>O marcador "+(antes&&(antes.s!==m.s||antes.c!==m.c||(antes.v||null)!==m.v)?"passa de "+esc(nomeM(antes))+" para ":"fica em ")+esc(nomeM(m))+".</p>":"")+'<p>O que você já leu neste aparelho continua marcado.</p><div class="pacoes"><button type="button" class="btn cheio" id="tsim">Trazer</button><button type="button" class="btn" id="tnao">Agora não</button></div>';
    A.$("#tnao").onclick=sai; A.$("#tsim").onclick=function(){if(!Progresso.juntar(d)){A.avisar("O navegador não permitiu salvar.");return;}sai();pinta();progresso();A.avisar("Pronto. Sua leitura está aqui.");var p=A.$("#cprog a");if(p)p.focus();};
  }
  e.focus({preventScroll:true}); window.scrollTo(0,0);
}

/* ── cópia completa em arquivo ── */
A.$("#cjson").onclick=function(){var d=Progresso.atual();baixa("caderno-biblico.json","application/json",JSON.stringify({formato:"atlas-biblico-notas",versao:2,notas:Estudo.notas(),respostas:A.guarda("respostas")||{},plano:d.plano,trilhas:d.trilhas,lidos:d.lidos,marcador:d.marcador},null,1));A.copiado();A.$("#lembra").textContent="";progresso();};
/* quando os dois lados têm texto diferente, ficam os dois */
function une(a,b){a=String(a||"");b=String(b||"").slice(0,20000);return a.indexOf(b)>=0?a:b.indexOf(a)>=0?b:a+"\n\n"+b;}
A.$("#cimp").onchange=function(){
  var a=this.files[0], eu=this; if(!a)return; if(a.size>5e6){A.avisar("Arquivo grande demais.");eu.value="";return;}
  var r=new FileReader(); r.onload=function(){
    var d; try{d=JSON.parse(r.result);if(!d||d.formato!=="atlas-biblico-notas")throw 0;}catch(e){A.avisar("Este arquivo não é uma cópia do atlas.");eu.value="";return;}
    var n=Estudo.notas(), R=A.guarda("respostas")||{}, vn=d.notas||{}, vr=d.respostas||{}, k=0;
    Object.keys(vn).forEach(function(x){var v=vn[x],q=n[x];if(!/^[1-3]?[A-Za-zÀ-ÿ]+ \d+:\d+$/.test(x)||!v)return;var cor=/^(trigo|oliva|roma|ceu)$/.test(v.cor)?v.cor:"";n[x]={t:une(q&&q.t,v.t),cor:q&&q.cor||cor,em:Math.max(+v.em||0,q&&q.em||0)||Date.now()};k++;});
    PERG.forEach(function(x){var v=vr[x.k];if(typeof v==="string"&&v.trim()){R[x.k]=une(R[x.k],v);k++;}});
    var ok=(!Object.keys(n).length||A.guarda("notas",n))&&(!Object.keys(R).length||A.guarda("respostas",R))&&Progresso.juntar(d,true), c=Progresso.conta(Progresso.limpo(d));
    pinta(); progresso(); A.avisar(ok?"Cópia recuperada: "+[k&&plural(k,"anotação","anotações")].concat(resumo(c)).filter(Boolean).join(", "):"O navegador não permitiu salvar tudo."); eu.value="";
  }; r.readAsText(a);
};
window.addEventListener("hashchange",chegada);
A.lembrete(A.$("#lembra")); progresso(); chegada();
pinta(); if(location.hash==="#levar")A.$("#levar").scrollIntoView();
})();
