/* ATLAS BÍBLICO INTERATIVO · a leitura: a Bíblia inteira com ferramentas de estudo */
(function(){
"use strict";
var B=window.BIBLIOTECA, esc=A.esc, GR={tora:"Torá",hist:"Livros históricos",poet:"Poesia e sabedoria",prof:"Profetas",evan:"Evangelhos e Atos",cart:"Cartas",apoc:"Apocalipse"};
var shelf=A.$("#shelf"), txt=A.$("#rtexto"), tit=A.$("#rtitle"), caps=A.$("#rcaps"), est=A.$("#estudo"), cx=A.$("#estcorpo"), abas=A.$("#estabas");
var S="Gn",C="1",V=null,aba="original",modo=A.guarda("modo")||"texto",tam=A.guarda("tam")||20,seq=0,M=null;
/* o Novo Testamento não tem Septuaginta; os deuterocanônicos têm só ela */
function modoDe(){return modo==="lxx"&&Estudo.ehNT(S)?"original":modo==="original"&&info(S).d?"lxx":modo;}
function botoes(){A.$$("#modos button").forEach(function(b){b.hidden=b.dataset.m==="lxx"?Estudo.ehNT(S):b.dataset.m==="original"&&!!info(S).d;b.setAttribute("aria-pressed",b.dataset.m===modoDe());});}
function info(s){return B.filter(function(b){return b.s===s;})[0];}
function chaves(b){if(b.ks)return b.ks.map(String);var o=[];for(var i=1;i<=b.c;i++)o.push(String(i));return o;}

/* estante */
var ult=null,h="";
B.forEach(function(b){if(b.g!==ult){if(ult)h+="</div>";h+='<h3>'+GR[b.g]+'</h3><div class="bks">';ult=b.g;}h+='<button type="button" class="bk" data-s="'+b.s+'" title="'+esc(b.n)+'">'+esc(b.n.replace("adições gregas","adições"))+(b.d?' <i title="deuterocanônico">dc</i>':"")+"</button>";});
shelf.innerHTML=h+"</div>";
shelf.addEventListener("click",function(e){var b=e.target.closest(".bk");if(b){location.hash="#"+b.dataset.s+"."+chaves(info(b.dataset.s))[0];fechaEst();}});
var bEst=A.$("#babre"); function fechaEst(){document.body.classList.remove("estante-on");bEst.setAttribute("aria-expanded","false");}
bEst.addEventListener("click",function(){var on=document.body.classList.toggle("estante-on");bEst.setAttribute("aria-expanded",on);});

/* aparência */
function aplicaTam(){txt.style.fontSize=tam+"px";A.guarda("tam",tam);} aplicaTam();
A.$("#tmais").onclick=function(){tam=Math.min(30,tam+2);aplicaTam();}; A.$("#tmenos").onclick=function(){tam=Math.max(16,tam-2);aplicaTam();};
A.$$("#modos button").forEach(function(b){b.addEventListener("click",function(){poeModo(b.dataset.m);});});

function poeModo(m){modo=m;A.guarda("modo",m);botoes();pinta();}

/* capítulo */
function vizinho(d){var b=info(S),k=chaves(b),i=k.indexOf(C)+d;if(k[i])return S+"."+k[i];var j=B.indexOf(b)+d;if(!B[j])return null;var q=chaves(B[j]);return B[j].s+"."+(d>0?q[0]:q[q.length-1]);}
function rot(r){if(!r)return "";var p=r.split(".");return info(p[0]).n+" "+p[1];}
function abrir(s,c,v){
  var b=info(s)||B[0]; s=b.s; var k=chaves(b); c=k.indexOf(String(c))>=0?String(c):k[0]; var novo=s!==S||c!==C||!txt.children.length; S=s;C=c;V=v||null; botoes(); var n=++seq;
  tit.textContent=b.n; document.title=b.n+" "+c+" | Atlas Bíblico";
  A.$$(".bk",shelf).forEach(function(q){var on=q.dataset.s===s;q.classList.toggle("on",on);if(on){q.setAttribute("aria-current","true");shelf.scrollTop=Math.max(0,q.offsetTop-shelf.clientHeight/3);}else q.removeAttribute("aria-current");});
  caps.innerHTML=k.map(function(x){return '<option value="'+x+'"'+(x===c?" selected":"")+">"+(s==="Sl"?"Salmo ":"Capítulo ")+x+"</option>";}).join("");
  [["#bprev",-1],["#bnext",1],["#bprev2",-1],["#bnext2",1]].forEach(function(q){var e=A.$(q[0]),r=vizinho(q[1]);e.disabled=!r;e.dataset.r=r||"";if(q[0].slice(-1)==="2")e.lastElementChild.textContent=rot(r);else e.setAttribute("aria-label",r?"Ir para "+rot(r):"");});
  A.guarda("ultimo",{s:s,c:c,n:b.n}); leitura();
  if(!novo){marca();estudo();return;}
  txt.innerHTML='<p class="vazio">Abrindo '+esc(b.n)+"…</p>";
  A.texto(s).then(function(){if(n===seq)pinta();},function(){if(n===seq)txt.innerHTML='<p class="vazio">Não foi possível carregar este livro. Verifique a conexão e tente de novo.</p>';});
}
caps.addEventListener("change",function(){location.hash="#"+S+"."+caps.value;});
["#bprev","#bnext","#bprev2","#bnext2"].forEach(function(q){A.$(q).addEventListener("click",function(){var r=this.dataset.r;if(r){location.hash="#"+r;window.scrollTo({top:0});}});});
function pinta(){
  var b=info(S), ar=TEXTO.livro(S).caps[C], ns=Estudo.notas(), n=seq;
  var md=modoDe();
  if(md==="lxx"){
    txt.innerHTML='<p class="vazio">Abrindo a Septuaginta…</p>'; var g=A.el("div");
    Estudo.capituloGrego(g,S,C,ar).then(function(){if(n!==seq||modoDe()!=="lxx")return;txt.textContent="";txt.appendChild(g);if(!g.querySelector(".aviso-num"))fonte(b);marca();lugares();}).catch(function(){if(n===seq)txt.innerHTML='<p class="vazio">Não foi possível carregar. Verifique a conexão e tente de novo.</p>';});
    return;
  }
  if(md==="original"){
    txt.innerHTML='<p class="vazio">Abrindo o original…</p>'; var d=A.el("div"), vs=ar.map(function(_,i){return {c:C,v:i+1,mostra:1};}); if(S==="Sl")vs.unshift({c:C,v:0,titulo:1});
    A.original(S).then(function(o){if(S==="Sl"&&!(o.c[C]&&o.c[C][0]))vs.shift();return Estudo.interlinear(d,S,vs);}).then(function(){if(n!==seq||modoDe()!=="original")return;txt.textContent="";txt.appendChild(d);
      A.$$(".vnum",d).forEach(function(e,i){var q=vs[i];e.innerHTML=q.v?'<button type="button" class="vsel" data-v="'+q.v+'">'+q.v+'</button><span class="lin">'+esc(ar[q.v-1])+"</span>":"<span>Título do salmo</span>";}); fonte(b);marca();lugares();});
    return;
  }
  txt.innerHTML='<div class="corrido">'+ar.map(function(t,i){var v=i+1,q=ns[S+" "+C+":"+v];return '<span class="vs'+(q&&q.cor?" m-"+q.cor:"")+'" data-v="'+v+'" role="button" tabindex="0"><sup>'+v+"</sup>"+esc(t)+(q&&q.t?' <b class="tem" title="'+esc(q.t)+'">✎</b>':"")+"</span> ";}).join("")+"</div>";
  fonte(b);marca();lugares();
}
function fonte(b){var m=TEXTO.META; txt.appendChild(A.el("p",{class:"fonte"},esc(b.n)+" "+C+". "+(b.fonte?"Tradução do Pe. Antônio Pereira de "+esc(b.fonte):esc(m.nome)+", "+esc(m.licenca)+", "+esc(m.nota))+"."));}
/* capítulos lidos e marcador */
function lidos(s){var L=A.guarda("lidos")||{};return Array.isArray(L[s])?L[s]:[];}
function rotM(m){return m.n+" "+m.c+(m.v?":"+m.v:"");}
function estante(s){var b=info(s),n=lidos(s).length,t=chaves(b).length,e=A.$('.bk[data-s="'+s+'"]',shelf),i=A.$("em",e);if(i)i.remove();if(n)e.appendChild(A.el("em",{title:n===t?"livro lido":n+" de "+t+" capítulos lidos"},n===t?"lido":n+"/"+t));}
function leitura(){
  var l=lidos(S), on=l.indexOf(C)>=0, t=chaves(info(S)).length, m=A.guarda("marcador"), aqui=!!m&&m.s===S&&m.c===C, b=A.$("#rlido"), f=A.$("#rfita"), vt=A.$("#rvolta");
  b.setAttribute("aria-pressed",on); b.classList.toggle("cheio",!on); b.textContent=on?"Capítulo lido. Desmarcar":"Terminei este capítulo";
  A.$("#rprog").textContent=l.length?l.length===t?"Você leu "+info(S).n+" inteiro.":l.length+" de "+t+" capítulos de "+info(S).n+".":"";
  f.setAttribute("aria-pressed",aqui); A.$("span",f).textContent=aqui?"Marcador em "+C+(m.v?":"+m.v:""):"Marcar onde parei"; f.title=aqui?"Tirar o marcador":"";
  vt.hidden=!m||aqui; if(m&&!aqui){var a=A.$("a",vt);a.href="#"+m.s+"."+m.c+(m.v?"."+m.v:"");a.textContent="Voltar ao marcador: "+rotM(m);}
}
function guardaM(m){if(A.guarda("marcador",m))return true;A.avisar("O navegador não permitiu salvar.");return false;}
A.$("#rfita").addEventListener("click",function(){
  var m=A.guarda("marcador"), n={s:S,c:C,v:V,n:info(S).n};
  if(m&&m.s===S&&m.c===C&&(m.v===V||!V)){A.guarda("marcador",null);A.avisar("Marcador retirado");}else if(guardaM(n))A.avisar("Marcador em "+rotM(n)); leitura();
});
A.$("#rlido").addEventListener("click",function(){
  var L=A.guarda("lidos")||{}, l=lidos(S), i=l.indexOf(C), m=A.guarda("marcador"), r=vizinho(1);
  if(i>=0)l.splice(i,1);else l.push(C); if(l.length)L[S]=l;else delete L[S]; if(!A.guarda("lidos",L)){A.avisar("O navegador não permitiu salvar.");return;}
  /* o marcador anda junto, a não ser que esteja guardando lugar em outro livro */
  if(i<0&&r&&(!m||m.s===S)){var q=r.split("."),n={s:q[0],c:q[1],v:null,n:info(q[0]).n};if(guardaM(n))A.avisar("Capítulo lido. Marcador em "+rotM(n));}
  estante(S); leitura();
});
Object.keys(A.guarda("lidos")||{}).forEach(function(s){if(info(s))estante(s);});
function escolhe(v){if(String(getSelection())!=="")return; if(V===v&&est.classList.contains("on")&&innerWidth>1180)v=null; history.replaceState(null,"","#"+S+"."+C+(v?"."+v:""));V=v;marca(true);estudo(true);}
txt.addEventListener("click",function(e){var q=e.target.closest(".vs,.vsel");if(q)escolhe(+q.dataset.v);});
txt.addEventListener("keydown",function(e){var q=e.target.closest(".vs");if(q&&(e.key==="Enter"||e.key===" ")){e.preventDefault();escolhe(+q.dataset.v);}});
function marca(quieto){A.$$("[data-v]",txt).forEach(function(q){q.classList.toggle("on",+q.dataset.v===V);if(+q.dataset.v===V&&!quieto)setTimeout(function(){q.scrollIntoView({block:innerWidth>1180?"center":"start",behavior:"auto"});},30);}); estudo();}

/* coluna de estudo */
var ABAS=[["original","Original"],["lxx","Septuaginta"],["refs","Ligados"],["nota","Anotar"]];
abas.innerHTML=ABAS.map(function(a){return '<button type="button" role="tab" data-a="'+a[0]+'">'+a[1]+"</button>";}).join("");
abas.addEventListener("click",function(e){var b=e.target.closest("button");if(b){aba=b.dataset.a;estudo(true);}});
A.$("#estfecha").addEventListener("click",function(){V=null;history.replaceState(null,"","#"+S+"."+C);marca(true);});
var assin="";
function estudo(){
  est.classList.toggle("on",!!V); A.$("#estvazio").hidden=!!V; A.$("#estcheio").hidden=!V; if(!V){assin="";return;}
  A.$$("button",abas).forEach(function(b){b.hidden=b.dataset.a==="lxx"?Estudo.ehNT(S):b.dataset.a==="original"&&!!info(S).d;}); if(aba==="lxx"&&Estudo.ehNT(S))aba="original"; if(aba==="original"&&info(S).d)aba="lxx";
  var ref=S+" "+C+":"+V, as=ref+aba; A.$("#estref").textContent=info(S).n+" "+C+":"+V; A.$$("button",abas).forEach(function(b){b.setAttribute("aria-selected",b.dataset.a===aba);}); if(as===assin)return; assin=as; cx.scrollTop=0;
  if(aba==="nota"){
    var q=Estudo.notas()[ref]||{t:"",cor:""}; cx.innerHTML='<p>Destaque</p><div class="cores" role="group" aria-label="Cor do destaque">'+[["","nenhum"],["trigo","trigo"],["oliva","oliva"],["romã","romã"],["céu","céu"]].map(function(c){var k=A.norm(c[0]);return '<button type="button" data-c="'+k+'" class="m-'+k+'" aria-pressed="'+((q.cor||"")===k)+'">'+c[1]+"</button>";}).join("")+'</div><label for="ntxt">Sua nota</label><textarea id="ntxt" class="campo" rows="8" placeholder="O que chamou sua atenção? O que você quer pesquisar depois?">'+esc(q.t)+'</textarea><p class="fonte">Fica salva só neste aparelho. Veja e exporte todas no <a href="caderno.html">Caderno</a>.</p>';
    var cor=q.cor||"",ta=A.$("#ntxt",cx),tm; function salva(){Estudo.anotar(ref,{t:ta.value.trim(),cor:cor});var e=A.$('.vs[data-v="'+V+'"]',txt);if(e){e.className="vs on"+(cor?" m-"+cor:"");}}
    ta.addEventListener("input",function(){clearTimeout(tm);tm=setTimeout(salva,350);}); ta.addEventListener("blur",salva);
    A.$(".cores",cx).addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;cor=b.dataset.c;A.$$(".cores button",cx).forEach(function(x){x.setAttribute("aria-pressed",x===b);});salva();}); return;
  }
  cx.innerHTML='<p class="vazio">Abrindo…</p>'; var d=A.el("div");
  var p=aba==="lxx"?Estudo.septuaginta(d,S,C,V,function(){poeModo("lxx");window.scrollTo({top:0});if(innerWidth<=1180)A.$("#estfecha").click();}):aba==="original"?Estudo.interlinear(d,S,[{c:C,v:V}]):Estudo.ligados(d,S,[{c:C,v:V}]).then(function(){if(/^(Mt|Mc|Lc|Jo)$/.test(S))d.insertBefore(A.el("a",{class:"btn min lado",href:"sinopse.html#"+S+"."+C+"."+V},"Comparar com os outros Evangelhos"),d.firstChild);});
  setTimeout(function(){if(as===assin&&d.children.length&&!d.parentNode){cx.textContent="";cx.appendChild(d);}},250);
  p.then(function(){if(as===assin&&!d.parentNode){cx.textContent="";cx.appendChild(d);}}).catch(function(){if(as===assin)cx.innerHTML='<p class="vazio">Não foi possível carregar. Verifique a conexão e tente de novo.</p>';});
}
A.$("#estcopia").addEventListener("click",function(){A.copiar("“"+TEXTO.livro(S).caps[C][V-1]+"” ("+info(S).n+" "+C+":"+V+", Bíblia Livre)");});

/* lugares do capítulo */
function lugares(){
  var cxm=A.$("#caplug"), s=S,c=C; if(info(S).d){cxm.hidden=true;return;}
  Estudo.lugaresDe(S,C).then(function(l){
    if(s!==S||c!==C)return; var pts=Estudo.pontos(l,function(q){location.href="lugares.html#lugar="+q[0];}); cxm.hidden=!pts.length; if(!pts.length)return;
    A.$("#caplugt").textContent=pts.length===1?"Um lugar neste capítulo":pts.length+" lugares neste capítulo"; A.$("#caplink").href="lugares.html#cap="+S+"."+C;
    if(!M)M=Mapa.criar(A.$("#capmapa"),{}); M.pontos(pts); M.enquadrar(pts.map(function(p){return [p.lon,p.lat];}),{zmax:8,ms:0,margem:44});
  },function(){cxm.hidden=true;});
}

document.addEventListener("keydown",function(e){if(e.target.closest("input,textarea,select,.mapa,.paleta")||e.ctrlKey||e.metaKey||e.altKey)return;if(e.key==="ArrowLeft")A.$("#bprev").click();if(e.key==="ArrowRight")A.$("#bnext").click();if(e.key==="Escape"&&V)A.$("#estfecha").click();});
function rota(){var h=decodeURIComponent(location.hash.slice(1)).split("."), u=A.guarda("ultimo"); if(h[0])abrir(h[0],h[1],+h[2]||null); else if(u&&info(u.s))abrir(u.s,u.c); else abrir("Gn","1");}
window.addEventListener("hashchange",rota); rota();
})();
