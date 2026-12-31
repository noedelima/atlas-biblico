/* ═══════════════════════════════════════════════════════════════════
   ATLAS BÍBLICO INTERATIVO · base comum das páginas
   Cabeçalho, rodapé, tema, busca geral (Ctrl+K), carga sob demanda,
   referências, notas guardadas no aparelho. Sem dependências.
   ═══════════════════════════════════════════════════════════════════ */
window.A=(function(){
"use strict";
var A={}, D=document, NS="http://www.w3.org/2000/svg";
A.$=function(s,r){return (r||D).querySelector(s);};
A.$$=function(s,r){return [].slice.call((r||D).querySelectorAll(s));};
A.esc=function(t){return String(t==null?"":t).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});};
A.el=function(tag,attrs,html){var e=D.createElement(tag);for(var k in attrs||{})if(attrs[k]!=null)e.setAttribute(k,attrs[k]);if(html!=null)e.innerHTML=html;return e;};
A.svg=function(tag,attrs,txt){var e=D.createElementNS(NS,tag);for(var k in attrs||{})if(attrs[k]!=null)e.setAttribute(k,attrs[k]);if(txt!=null)e.textContent=txt;return e;};
A.reduz=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
A.norm=function(t){return String(t).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();};
A.num=function(n){return Number(n).toLocaleString("pt-BR");};
var ICO={
  lupa:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/>', sol:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
  lua:'<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/>', menu:'<path d="M4 7h16M4 12h16M4 17h16"/>', x:'<path d="M6 6l12 12M18 6 6 18"/>',
  mais:'<path d="M12 5v14M5 12h14"/>', menos:'<path d="M5 12h14"/>', casa:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', seta:'<path d="m7 10 5 5 5-5"/>',
  play:'<path d="M8 5v14l11-7z"/>', pausa:'<path d="M8 5v14M16 5v14"/>', ant:'<path d="m14 6-6 6 6 6"/>', prox:'<path d="m10 6 6 6-6 6"/>', olho:'<path d="M12 3 3 8l9 5 9-5zM3 13l9 5 9-5"/>',
  copia:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>', lapis:'<path d="M4 20l1-5L16 4l4 4L9 19z"/>', pino:'<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.300"/>'
};
A.ico=function(n){return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">'+ICO[n]+"</svg>";};

/* ── páginas ── */
A.JORNADAS=[
  ["atlas.html","Gênesis 1–11","Da criação a Babel"],["patriarcas.html","Os Patriarcas","Abraão, Jacó e José"],["exodo.html","O Êxodo","A rota do deserto"],
  ["conquista.html","Conquista e Juízes","De Jericó a Sansão"],["monarquia.html","Rute, Samuel e Davi","De Belém ao trono"],["reis.html","Salomão e os dois reinos","Do Templo ao exílio"],
  ["exilio.html","Exílio e retorno","De Babilônia aos muros"],["evangelhos.html","Os Evangelhos","De Belém à ascensão"],["atos.html","Atos e Apocalipse","De Jerusalém a Patmos"],["cartas.html","As cartas","De onde e para quem"],
  ["escritos.html","Os Escritos","Jó, Salmos e a sabedoria"],["profetas.html","Os profetas","Treze vozes na linha dos reis"]];
A.REFER=[["panorama.html","Panorama","A Bíblia inteira numa linha"],["manuscritos.html","Como a Bíblia chegou até nós","Dos rolos de prata e couro à sua tela"],["tabua-nacoes.html","Tábua das Nações","52 povos em cinco épocas"],["genesis5.html","Longevidades","De Adão a Noé, em três tradições"]];
A.COMECO=["comecar.html","Comece aqui","Trinta leituras curtas para quem nunca leu a Bíblia"];
A.ESTUDO=[["biblioteca.html","Ler","A Bíblia inteira, com hebraico e grego"],["palavras.html","Palavras","Concordância em português, hebraico e grego"],["lugares.html","Lugares","O mapa de todos os lugares da Bíblia"],["sinopse.html","Sinopse","Os quatro Evangelhos lado a lado"],["trilhas.html","Trilhas","Percursos de estudo com perguntas"],["alfabetos.html","Alfabetos","Aprenda a ler hebraico e grego"],["caderno.html","Caderno","Suas notas e destaques"]];
var aqui=(location.pathname.split("/").pop()||"index.html");
function atual(h){return h===aqui?' aria-current="page"':"";}

/* ── armazenamento local (nada sai do aparelho) ── */
/* `mudou` guarda desde quando há leitura ou nota fora da última cópia em arquivo */
var CONTA=/^(notas|respostas|plano|trilhas|lidos|marcador)$/, pediu=false, QUINZENA=14*864e5;
function mudou(){
  if(!localStorage.getItem("atlas.mudou"))localStorage.setItem("atlas.mudou",String(Date.now()));
  /* pede ao navegador que não descarte estes dados; o Firefox abriria uma pergunta, então fica de fora */
  if(!pediu&&navigator.storage&&navigator.storage.persist&&!/Firefox/.test(navigator.userAgent)){pediu=true;navigator.storage.persist().catch(function(){});}
}
A.copiado=function(){A.guarda("mudou",null);A.guarda("adiado",null);A.guarda("copia",Date.now());};
/* lembrete de cópia: só depois de duas semanas, e volta a esperar se a pessoa adiar */
A.lembrete=function(alvo){
  /* leitura de antes de o lembrete existir: o prazo começa agora */
  if(!A.guarda("mudou")&&!A.guarda("copia")&&["notas","respostas","plano","trilhas"].some(function(k){var v=A.guarda(k);return v&&Object.keys(v).length;}))A.guarda("mudou",Date.now());
  var m=A.guarda("mudou"), a=A.guarda("adiado"), h=Date.now(); if(!alvo||!m||h-m<QUINZENA||(a&&h-a<QUINZENA))return;
  alvo.innerHTML='<div class="lembrete" role="note"><p><b>Sua leitura só existe neste aparelho.</b> Salve uma cópia para não perder o que você leu e anotou.</p><a class="btn min cheio" href="caderno.html#levar">Salvar uma cópia</a><button type="button" class="btn min leve">Agora não</button></div>';
  A.$("button",alvo).onclick=function(){A.guarda("adiado",Date.now());alvo.textContent="";};
};
A.guarda=function(k,v){try{if(v===undefined){var s=localStorage.getItem("atlas."+k);return s?JSON.parse(s):null;} if(v===null)localStorage.removeItem("atlas."+k); else{localStorage.setItem("atlas."+k,JSON.stringify(v));if(CONTA.test(k))mudou();}return true;}catch(e){return v===undefined?null:false;}};

/* ── carga sob demanda ── */
var cargas={};
A.carregar=function(src){
  if(!cargas[src]) cargas[src]=new Promise(function(ok,erro){
    var s=D.createElement("script"); s.src=src; s.onload=ok; s.onerror=function(){delete cargas[src];s.remove();erro(new Error("Não foi possível carregar "+src));}; D.head.appendChild(s);
  });
  return cargas[src];
};
var ORIG={}, REF={}, GREGA={}; window.ATLAS_LXX=function(s,d){GREGA[s]=d;};
window.ATLAS_ORIG=function(s,d){ORIG[s]=d;}; window.ATLAS_REF=function(s,d){REF[s]=d;};
A.manifesto=function(){return window.BIBLIOTECA?Promise.resolve(window.BIBLIOTECA):A.carregar("dados-biblioteca.js").then(function(){return window.BIBLIOTECA;});};
A.livroInfo=function(sig){return (window.BIBLIOTECA||[]).filter(function(b){return b.s===sig;})[0]||null;};
A.texto=function(sig){
  if(window.TEXTO&&TEXTO.livro(sig)) return Promise.resolve(TEXTO.livro(sig));
  return A.manifesto().then(function(){var b=A.livroInfo(sig); if(!b) throw new Error("Livro desconhecido: "+sig);
    return (window.TEXTO?Promise.resolve():A.carregar("texto/core.js")).then(function(){return A.carregar("texto/"+b.f+".js");}).then(function(){return TEXTO.livro(sig);});});
};
A.arquivo=function(sig){var b=A.livroInfo(sig);return b&&b.f;};
function parte(dir,mapa,todos){return function(sig){return mapa[sig]?Promise.resolve(mapa[sig]):A.manifesto().then(function(){var b=A.livroInfo(sig);if(!b||(b.d&&!todos))return null;return A.carregar("dados/"+dir+"/"+b.f+".js").then(function(){return mapa[sig];});});};}
A.original=parte("orig",ORIG); A.referencias=parte("ref",REF); A.septuaginta=parte("lxx",GREGA,true);
A.lexico=function(){return window.ATLAS_LEX?Promise.resolve(ATLAS_LEX):A.carregar("dados/lexico.js").then(function(){return ATLAS_LEX;});};
/* léxico com a Septuaginta: [lema, translit, pt, en, vezes no texto original, vezes na Septuaginta] */
var lexG=null;
A.lexicoGrego=function(){return lexG||(lexG=Promise.all([A.lexico(),A.carregar("dados/lexico-lxx.js")]).then(function(r){var L=r[0],X=window.ATLAS_LEXL;for(var k in X){if(typeof X[k]==="number")L[k][5]=X[k];else L[k]=X[k];}return L;}).catch(function(e){lexG=null;throw e;}));};
A.equivalencias=function(){return window.ATLAS_EQ?Promise.resolve(ATLAS_EQ):A.carregar("dados/equivalencias.js").then(function(){return ATLAS_EQ;});};
A.lugares=function(){return window.ATLAS_LUGARES?Promise.resolve(ATLAS_LUGARES):A.carregar("dados/lugares.js").then(function(){return ATLAS_LUGARES;});};
A.usos=function(l){var g="ATLAS_USOS_"+l;return window[g]?Promise.resolve(window[g]):A.carregar("dados/usos-"+l+".js").then(function(){return window[g];});};

/* ── referências ── */
var ALIAS={genesis:"Gn",gen:"Gn",ge:"Gn",exodo:"Êx",exo:"Êx",ex:"Êx",levitico:"Lv",lev:"Lv",numeros:"Nm",num:"Nm",deuteronomio:"Dt",deut:"Dt",josue:"Js",jos:"Js",juizes:"Jz",juiz:"Jz",rute:"Rt",rut:"Rt",esdras:"Ed",esd:"Ed",neemias:"Ne",nee:"Ne",ester:"Et",est:"Et",salmo:"Sl",sal:"Sl",sa:"Sl",proverbio:"Pv",prov:"Pv",pr:"Pv",eclesiastes:"Ec",ecl:"Ec",cantico:"Ct",canticos:"Ct",cant:"Ct",isaias:"Is",isa:"Is",jeremias:"Jr",jer:"Jr",lamentacoes:"Lm",lam:"Lm",ezequiel:"Ez",eze:"Ez",daniel:"Dn",dan:"Dn",oseias:"Os",ose:"Os",amos:"Am",obadias:"Ob",oba:"Ob",abdias:"Ob",jonas:"Jn",jon:"Jn",miqueias:"Mq",miq:"Mq",naum:"Na",habacuque:"Hc",habacuc:"Hc",hab:"Hc",sofonias:"Sf",sof:"Sf",ageu:"Ag",zacarias:"Zc",zac:"Zc",malaquias:"Ml",mal:"Ml",mateus:"Mt",mat:"Mt",marcos:"Mc",mar:"Mc",lucas:"Lc",luc:"Lc",joao:"Jo",atos:"At",ato:"At",romanos:"Rm",rom:"Rm",ro:"Rm",galatas:"Gl",gal:"Gl",efesios:"Ef",efe:"Ef",filipenses:"Fp",fil:"Fp",fl:"Fp",colossenses:"Cl",col:"Cl",tito:"Tt",tit:"Tt",filemom:"Fm",filemon:"Fm",hebreus:"Hb",heb:"Hb",tiago:"Tg",tia:"Tg",judas:"Jd",apocalipse:"Ap",apo:"Ap",sirac:"Eclo",siracida:"Eclo"};
var NUMER={samuel:"Sm",sam:"Sm",reis:"Rs",cronicas:"Cr",cron:"Cr",corintios:"Co",cor:"Co",tessalonicenses:"Ts",tess:"Ts",timoteo:"Tm",tim:"Tm",pedro:"Pe",ped:"Pe",joao:"Jo",macabeus:"Mc",mac:"Mc"};
A.lerRef=function(t){
  t=String(t).trim().replace(/^(i{1,3})\s+(?=[a-zà-ÿ])/i,function(x,r){return r.length+" ";}); var m=t.match(/^([1-3])?\s*([A-Za-zÀ-ÿ]+)\.?\s*(\d+)?(?:\s*[:.,]\s*(\d+)(?:\s*[-–]\s*(\d+))?)?$/); if(!m) return null;
  var n=A.norm(m[2]), sig=null, B=window.BIBLIOTECA||[];
  B.forEach(function(b){if(!b.ad&&(A.norm(b.s)===(m[1]||"")+n||A.norm(b.n)===((m[1]?m[1]+" ":"")+n))) sig=sig&&b.s!==(m[1]||"")+m[2]?sig:b.s;});
  if(!m[1]&&n==="jo") sig=/ó/i.test(m[2])?"Jó":"Jo";
  if(!sig&&!m[1]) sig=ALIAS[n]; if(!sig&&m[1]&&NUMER[n]) sig=m[1]+NUMER[n];
  if(!sig) return null;
  return {s:sig,c:m[3]?+m[3]:1,v:m[4]?+m[4]:null,v2:m[5]?+m[5]:null};
};
A.urlRef=function(ref){var m=String(ref).match(/^(\S+)\s+(\d+)(?::(\d+))?/);return m?"biblioteca.html#"+m[1]+"."+m[2]+(m[3]?"."+m[3]:""):"biblioteca.html";};
A.passagem=function(ref){var s=String(ref).split(/\s/)[0];return A.texto(s).then(function(){return TEXTO.passagem(ref);});};
A.versosHtml=function(p,titulos){
  return p.map(function(g){return (titulos||p.length>1?"<h4>"+A.esc(g.nome)+" "+g.cap+"</h4>":"")+"<p>"+g.versos.map(function(x){return "<sup>"+x.v+"</sup>"+A.esc(x.t);}).join(" ")+"</p>";}).join("");
};
A.CONF={att:"atestado",prob:"provável",deb:"debatido",der:"derivado"};
A.selo=function(c){return '<span class="selo '+c+'">'+A.CONF[c]+"</span>";};
/* "Gn:1.1 2.3;Êx:4.5" → [{s,c,v}] */
A.expandir=function(t){var o=[],s="";t.split(/[ ;]+/).forEach(function(x){var i=x.indexOf(":");if(i>=0){s=x.slice(0,i);x=x.slice(i+1);}var q=x.split(".");if(q[1])o.push({s:s,c:+q[0],v:+q[1]});});return o;};

/* ── avisos ── */
A.avisar=function(t){var e=A.el("div",{class:"torrada",role:"status"}); e.textContent=t; D.body.appendChild(e); setTimeout(function(){e.remove();},2600);};
A.copiar=function(t){
  function velho(){var a=D.createElement("textarea");a.value=t;a.style.position="fixed";a.style.opacity=0;D.body.appendChild(a);a.select();var ok=false;try{ok=D.execCommand("copy");}catch(e){}a.remove();A.avisar(ok?"Copiado":"Não foi possível copiar");}
  if(navigator.clipboard&&window.isSecureContext) navigator.clipboard.writeText(t).then(function(){A.avisar("Copiado");},velho); else velho();
};
/* foco preso em janelas */
A.janela=function(cx,fechar){
  var antes=D.activeElement;
  function tecla(e){
    if(e.key==="Escape"){e.preventDefault();fechar();return;}
    if(e.key!=="Tab") return;
    var f=A.$$('a[href],button:not([disabled]),input,textarea,select,[tabindex="0"]',cx).filter(function(x){return x.offsetParent!==null||x.getClientRects().length;});
    if(!f.length) return; var a=f[0],z=f[f.length-1];
    if(e.shiftKey&&D.activeElement===a){e.preventDefault();z.focus();} else if(!e.shiftKey&&D.activeElement===z){e.preventDefault();a.focus();}
  }
  cx.addEventListener("keydown",tecla);
  return function(){if(antes&&antes.focus&&D.contains(antes))antes.focus({preventScroll:true});};
};

/* ── folha lateral genérica: título, conteúdo; devolve o corpo para preencher ── */
var folha=null;
A.folha=function(titulo,html,aoFechar){
  if(folha)folha(true); var veu=A.el("div",{class:"veu"}), cx=A.el("aside",{class:"painel",role:"dialog","aria-modal":"true","aria-labelledby":"pname"},'<header><h2 id="pname">'+titulo+'</h2><button type="button" class="btn leve" id="pclose" aria-label="Fechar">'+A.ico("x")+'</button></header><div class="corpo">'+(html||"")+"</div>");
  D.body.appendChild(veu);D.body.appendChild(cx); function fecha(troca){veu.remove();cx.remove();folha=null;D.body.style.overflow="";volta();if(aoFechar)aoFechar(troca===true);} var volta=A.janela(cx,fecha);
  folha=fecha; veu.addEventListener("click",fecha); A.$("#pclose",cx).addEventListener("click",fecha); D.body.style.overflow="hidden"; A.$("#pclose",cx).focus(); return {corpo:A.$(".corpo",cx),fecha:fecha};
};
/* aspas tipográficas nos textos dos dados */
A.tip=function(t){return t&&t.replace(/(^|[\s(\[—·>])'/g,"$1‘").replace(/'/g,"’").replace(/‘([^‘’]*)’/g,"“$1”");};

/* ── busca geral ── */
var pal=null;
A.buscar=function(){
  if(pal) return;
  var veu=A.el("div",{class:"veu"}), cx=A.el("div",{class:"paleta",role:"dialog","aria-modal":"true","aria-label":"Buscar no atlas"},
    '<input type="search" placeholder="João 3:16, Betel, graça, Êxodo…" aria-label="Referência, lugar, palavra ou página" autocomplete="off" spellcheck="false"><ul></ul>');
  D.body.appendChild(veu); D.body.appendChild(cx); pal=cx;
  var inp=A.$("input",cx), ul=A.$("ul",cx), sel=0, volta=A.janela(cx,fecha);
  function fecha(){veu.remove();cx.remove();pal=null;volta();}
  veu.addEventListener("click",fecha);
  var PG=[A.COMECO].concat(A.ESTUDO,A.JORNADAS,A.REFER);
  function item(h,t,s){return '<li><a href="'+A.esc(h)+'">'+A.esc(t)+(s?"<small>"+A.esc(s)+"</small>":"")+"</a></li>";}
  function pinta(){
    var q=inp.value.trim(), n=A.norm(q), h="";
    if(!q){h=PG.slice(0,6).map(function(p){return item(p[0],p[1],p[2]);}).join("");}
    else{
      var r=A.lerRef(q);
      if(r){var b=A.livroInfo(r.s); h+=item("biblioteca.html#"+r.s+"."+r.c+(r.v?"."+r.v:""),(b?b.n:r.s)+" "+r.c+(r.v?":"+r.v:""),"abrir na leitura");}
      PG.forEach(function(p){if(A.norm(p[1]+" "+p[2]).indexOf(n)>=0)h+=item(p[0],p[1],p[2]);});
      if(window.ATLAS_LUGARES&&n.length>1){ATLAS_LUGARES.filter(function(l){return A.norm(l[1]).indexOf(n)===0||A.norm(l[2]).indexOf(n)===0;}).sort(function(a,b){return b[7]-a[7];}).slice(0,6).forEach(function(l){h+=item("lugares.html#lugar="+l[0],l[1],"lugar · "+l[3]+" · "+l[7]+(l[7]>1?" versículos":" versículo"));});}
      if(!r||!r.v) h+=item("palavras.html#q="+encodeURIComponent(q),"Buscar “"+q+"” na Bíblia inteira","texto em português, hebraico e grego");
    }
    ul.innerHTML=h; sel=0; marca();
  }
  function marca(){A.$$("a",ul).forEach(function(a,i){a.classList.toggle("on",i===sel);if(i===sel)a.scrollIntoView({block:"nearest"});});}
  inp.addEventListener("input",pinta);
  ul.addEventListener("click",function(e){if(e.target.closest("a"))setTimeout(fecha,0);});
  inp.addEventListener("keydown",function(e){var L=A.$$("a",ul);
    if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();sel=(sel+(e.key==="ArrowDown"?1:-1)+L.length)%L.length;marca();}
    else if(e.key==="Enter"&&L[sel]){e.preventDefault();var h=L[sel].getAttribute("href");fecha();location.href=h;}});
  pinta(); inp.focus();
  A.manifesto().then(pinta,function(){}); A.lugares().then(function(){if(pal)pinta();},function(){});
};

/* ── moldura ── */
function montar(){
  var topo=A.$("header.topo");
  if(topo){
    function li(p){return '<a href="'+p[0]+'"'+atual(p[0])+">"+p[1]+"<small>"+p[2]+"</small></a>";}
    var naJ=A.JORNADAS.concat(A.REFER).some(function(p){return p[0]===aqui;});
    topo.innerHTML='<a class="marca" href="./"><img src="assets/icone.svg" alt="" width="34" height="34">Atlas Bíblico</a>'+
      '<nav aria-label="Principal"><a class="comeco" href="comecar.html"'+atual("comecar.html")+'>'+A.COMECO[1]+'</a><a href="biblioteca.html"'+atual("biblioteca.html")+'>Ler</a><div class="menu"><button type="button" aria-expanded="false" aria-controls="mjorn"'+(naJ?' aria-current="page"':"")+">Jornadas "+A.ico("seta")+'</button><div class="menu-caixa" id="mjorn" hidden><b>A história, no mapa</b>'+A.JORNADAS.map(li).join("")+"<b>A visão de conjunto</b>"+A.REFER.map(li).join("")+"</div></div>"+
      A.ESTUDO.slice(1).map(function(p){return '<a href="'+p[0]+'"'+atual(p[0])+">"+p[1]+"</a>";}).join("")+"</nav>"+
      '<div class="fim"><button type="button" class="busca" aria-label="Buscar (Ctrl K)">'+A.ico("lupa")+"<span>Buscar no atlas</span></button>"+
      '<button type="button" class="icb tema" aria-label="Alternar tema claro e escuro"></button><button type="button" class="icb abre-menu" aria-label="Menu" aria-expanded="false">'+A.ico("menu")+"</button></div>";
    var bt=A.$(".tema",topo);
    function pt(){var n=D.documentElement.dataset.tema==="noite";bt.innerHTML=A.ico(n?"sol":"lua");var m=A.$('meta[name="theme-color"]');if(m)m.content=n?"#1f231d":"#fbfbf8";}
    pt(); bt.addEventListener("click",function(){var t=D.documentElement.dataset.tema==="noite"?"dia":"noite";D.documentElement.dataset.tema=t;try{localStorage.setItem("atlas.tema",t);}catch(e){}pt();});
    A.$(".busca",topo).addEventListener("click",A.buscar);
    var mb=A.$(".menu button",topo), mc=A.$("#mjorn",topo);
    function abre(on){mc.hidden=!on;mb.setAttribute("aria-expanded",on);}
    mb.addEventListener("click",function(){abre(mc.hidden);});
    D.addEventListener("click",function(e){if(!e.target.closest(".menu"))abre(false);});
    topo.addEventListener("keydown",function(e){if(e.key==="Escape"){if(!mc.hidden){abre(false);mb.focus();}fechaMob();}});
    var am=A.$(".abre-menu",topo);
    function fechaMob(){topo.classList.remove("aberto");am.setAttribute("aria-expanded","false");am.innerHTML=A.ico("menu");}
    am.addEventListener("click",function(){var on=topo.classList.toggle("aberto");am.setAttribute("aria-expanded",on);am.innerHTML=A.ico(on?"x":"menu");});
  }
  var rod=A.$("footer.rodape");
  if(rod){
    var extra=rod.innerHTML;
    rod.innerHTML='<div class="lar"><div><b>De onde vem o que você lê aqui</b>'+extra+
      '<p>Texto: <a href="https://sites.google.com/site/biblialivre/" rel="noopener">Bíblia Livre</a> (CC BY 3.0 BR); deuterocanônicos do Pe. Antônio Pereira de Figueiredo (domínio público). Hebraico, grego e léxico: <a href="https://www.STEPBible.org" rel="noopener">STEP Bible</a>, Tyndale House (CC BY 4.0), adaptados. Septuaginta: edição de Brenton (domínio público), com lemas do <a href="https://github.com/mattsbennett/lamp-septuagint-strongs" rel="noopener">Lamp Septuagint</a> (CC0). Lugares e referências cruzadas: <a href="https://www.openbible.info" rel="noopener">OpenBible.info</a> (CC BY 4.0). Relevo: <a href="https://registry.opendata.aws/terrain-tiles/" rel="noopener">Terrain Tiles</a>. Costas, lagos e rios: Natural Earth.</p></div>'+
      '<div><b>Continuar</b><ul>'+[A.COMECO].concat(A.ESTUDO).map(function(p){return '<li><a href="'+p[0]+'">'+p[1]+"</a></li>";}).join("")+"</ul></div>"+
      '<div><b>O projeto</b><ul><li><a href="https://github.com/noedelima/atlas-biblico" rel="noopener">Código aberto no GitHub</a></li><li><a href="https://github.com/noedelima/atlas-biblico/issues" rel="noopener">Apontar um erro</a></li></ul><p style="margin-top:8px">Gratuito, sem anúncios e sem rastreamento. Sua leitura e suas notas ficam só neste aparelho. <a href="caderno.html#levar">Levar para outro</a></p></div></div>';
  }
  D.addEventListener("keydown",function(e){if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();A.buscar();}});
  if("serviceWorker" in navigator&&location.protocol==="https:") navigator.serviceWorker.register("sw.js").catch(function(){});
}
if(D.readyState==="loading") D.addEventListener("DOMContentLoaded",montar); else montar();
return A;
})();
