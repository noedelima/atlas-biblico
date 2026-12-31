/* ═══════════════════════════════════════════════════════════════════
   ATLAS BÍBLICO INTERATIVO · ferramentas de estudo
   Interlinear hebraico/grego, ficha da palavra, textos ligados,
   lugares e anotações. Usado no painel lateral e na leitura.
   ═══════════════════════════════════════════════════════════════════ */
window.Estudo=(function(){
"use strict";
var E={}, esc=A.esc, NT=" Mt Mc Lc Jo At Rm 1Co 2Co Gl Ef Fp Cl 1Ts 2Ts 1Tm 2Tm Tt Fm Hb Tg 1Pe 2Pe 1Jo 2Jo 3Jo Jd Ap ";
var ORDEM="Gn Êx Lv Nm Dt Js Jz Rt 1Sm 2Sm 1Rs 2Rs 1Cr 2Cr Ed Ne Et Jó Sl Pv Ec Ct Is Jr Lm Ez Dn Os Jl Am Ob Jn Mq Na Hc Sf Ag Zc Ml Mt Mc Lc Jo At Rm 1Co 2Co Gl Ef Fp Cl 1Ts 2Ts 1Tm 2Tm Tt Fm Hb Tg 1Pe 2Pe 1Jo 2Jo 3Jo Jd Ap".split(" ");
E.ORDEM=ORDEM; E.ehNT=function(s){return NT.indexOf(" "+s+" ")>=0;};
E.grego=function(st){return st.charAt(0)==="G";};

/* ── valor numérico das letras ── */
var VH={"א":1,"ב":2,"ג":3,"ד":4,"ה":5,"ו":6,"ז":7,"ח":8,"ט":9,"י":10,"כ":20,"ך":20,"ל":30,"מ":40,"ם":40,"נ":50,"ן":50,"ס":60,"ע":70,"פ":80,"ף":80,"צ":90,"ץ":90,"ק":100,"ר":200,"ש":300,"ת":400};
var VG={"α":1,"β":2,"γ":3,"δ":4,"ε":5,"ϛ":6,"ζ":7,"η":8,"θ":9,"ι":10,"κ":20,"λ":30,"μ":40,"ν":50,"ξ":60,"ο":70,"π":80,"ϟ":90,"ρ":100,"σ":200,"ς":200,"τ":300,"υ":400,"φ":500,"χ":600,"ψ":700,"ω":800};
E.valor=function(t){var s=0;String(t).normalize("NFD").toLowerCase().split("").forEach(function(c){s+=VH[c]||VG[c]||0;});return s;};
E.parcelas=function(t){return String(t).normalize("NFD").toLowerCase().split("").filter(function(c){return VH[c]||VG[c];}).map(function(c){return [c,VH[c]||VG[c]];});};

/* ── gramática por extenso ── */
var PES={1:"1ª pessoa",2:"2ª pessoa",3:"3ª pessoa"},GEN={m:"masculino",f:"feminino",c:"comum",b:"ambos os gêneros"},NUM={s:"singular",p:"plural",d:"dual"},EST={a:"absoluto",c:"construto",d:"determinado"};
var TRO={q:"qal",N:"nifal",p:"piel",P:"pual",h:"hifil",H:"hofal",t:"hitpael",o:"polel",O:"polal",r:"hitpolel",Q:"qal passivo",v:"hishtafel",D:"nitpael",u:"hotpaal",M:"poal",m:"poel",c:"tifil",a:"afel",e:"shafel",i:"hitpeel"};
var CJ={p:"perfeito",q:"perfeito consecutivo",i:"imperfeito",w:"imperfeito consecutivo",u:"imperfeito com vav",h:"coortativo",j:"jussivo",v:"imperativo",r:"particípio ativo",s:"particípio passivo",a:"infinitivo absoluto",c:"infinitivo construto"};
var PART={d:"artigo definido",i:"partícula interrogativa",o:"marca do objeto direto",n:"negação",r:"relativo",m:"demonstrativo",e:"exortação",j:"interjeição",a:"afirmação",c:"condicional"};
function pgn(t){var o=[];t.split("").forEach(function(c,i){if(PES[c])o.push(PES[c]);else if(i<t.length&&GEN[c]&&!o.g){o.push(GEN[c]);o.g=1;}else if(NUM[c]&&!o.n){o.push(NUM[c]);o.n=1;}else if(EST[c])o.push("estado "+EST[c]);});return o.join(", ");}
function morfHe(m){
  var ar=m.charAt(0)==="A"; m=m.replace(/^[HA]/,"");
  return (ar?"aramaico: ":"")+m.split("/").filter(Boolean).map(function(p){
    var a=p.charAt(0),b=p.charAt(1),r=p.slice(2);
    if(a==="V"){var tr=ar?({q:"peal",p:"pael",h:"hafel"}[b]||""):TRO[b]||"";return "verbo"+(tr?" "+tr:"")+", "+(CJ[p.charAt(2)]||"")+(p.length>3?", "+pgn(p.slice(3)):"");}
    if(a==="N"){if(b==="p")return "nome próprio"+({l:" de lugar",m:"",f:"",t:" (título)"}[p.charAt(2)]||"");if(b==="g")return "gentílico, "+pgn(r);return "substantivo, "+pgn(r);}
    if(a==="A")return ({c:"numeral",o:"ordinal",g:"gentílico"}[b]||"adjetivo")+", "+pgn(r);
    if(a==="P")return ({p:"pronome pessoal",d:"pronome demonstrativo",i:"pronome interrogativo",r:"pronome relativo",f:"pronome indefinido"}[b]||"pronome")+(r?", "+pgn(r):"");
    if(a==="S")return b==="p"?"sufixo pronominal, "+pgn(r):b==="d"?"“he” de direção":"sufixo";
    if(a==="R")return b==="d"?"preposição com artigo":"preposição"; if(a==="C")return "conjunção"; if(a==="c")return "conjunção consecutiva"; if(a==="D")return "advérbio"; if(a==="T")return PART[b]||"partícula"; return "";
  }).filter(Boolean).join(" + ");
}
var CAS={N:"nominativo",G:"genitivo",D:"dativo",A:"acusativo",V:"vocativo"},NG={S:"singular",P:"plural"},GG={M:"masculino",F:"feminino",N:"neutro"};
var TMP={P:"presente",I:"imperfeito",F:"futuro",A:"aoristo",R:"perfeito",L:"mais-que-perfeito"},VOZ={A:"ativa",M:"média",P:"passiva",E:"média ou passiva",D:"média depoente",O:"passiva depoente",N:"média ou passiva depoente"},MOD={I:"indicativo",S:"subjuntivo",O:"optativo",M:"imperativo",N:"infinitivo",P:"particípio"};
var CLG={N:"substantivo",A:"adjetivo",T:"artigo",P:"pronome pessoal",D:"pronome demonstrativo",R:"pronome relativo",C:"pronome recíproco",F:"pronome reflexivo",S:"pronome possessivo",I:"pronome interrogativo",X:"pronome indefinido",K:"pronome correlativo",Q:"pronome correlativo",V:"verbo"},IND={CONJ:"conjunção",PREP:"preposição",ADV:"advérbio",PRT:"partícula",COND:"condicional",INJ:"interjeição",HEB:"palavra hebraica",ARAM:"palavra aramaica"};
function cng(t){var m=t.match(/^([123])?([NGDAV])?([SP])?([MFN])?$/);return m?[m[1]&&PES[m[1]],CAS[m[2]],NG[m[3]],GG[m[4]]].filter(Boolean).join(", "):"";}
function morfGr(m){
  var p=m.split("-"); if(IND[p[0]])return IND[p[0]]+(p[1]==="N"?" negativa":"");
  if(p[0]==="V"){var q=p[1].replace(/^2/,"");return "verbo, "+[TMP[q.charAt(0)],VOZ[q.charAt(1)]&&"voz "+VOZ[q.charAt(1)],MOD[q.charAt(2)],p[2]&&(/^[123]/.test(p[2])?PES[p[2].charAt(0)]+", "+NG[p[2].charAt(1)]:cng(p[2]))].filter(Boolean).join(", ");}
  return (CLG[p[0]]||"palavra")+(p[1]&&cng(p[1])?", "+cng(p[1]):"")+(p[2]==="C"?", comparativo":p[2]==="S"?", superlativo":"");
}
E.morf=function(m,st){return E.grego(st)?morfGr(m):morfHe(m);};

/* ── palavras de um verso ── */
E.verso=function(sig,c,v){
  return A.original(sig).then(function(o){ if(!o)return null; var l=o.c[c]&&o.c[c][v]; if(!l)return []; return {tr:(o.x||[]).indexOf(c+"."+v)>=0,ps:l.map(function(i){var p=o.f[i].split("|");return {s:p[0],t:p[1],st:p[2],m:p[3]};})}; });
};
function glosa(L,st){var e=L[st];return e?(e[2]||e[3]||""):"";}
/* uma fileira de palavras com a ficha embaixo; `lxx` marca o grego da Septuaginta */
E.palavras=function(alvo,o,l,L,he,aoEscolher,lxx){
  var cx=A.el("div",{class:"palavras"+(he?" rtl":""),lang:he?"he":"grc"}); alvo.appendChild(cx);
  l.forEach(function(i){
    var p=o.f[i].split("|"), b=A.el("button",{type:"button",class:"pal"},'<span class="s '+(he?"heb":"gre")+'">'+esc(p[0].replace(/\//g,""))+'</span><span class="t" lang="pt">'+esc(p[1])+'</span><span class="g" lang="pt">'+esc(glosa(L,p[2]))+"</span>");
    b.addEventListener("click",function(){
      var ja=A.$(".pal[aria-pressed=true]",alvo), fi=A.$(".ficha",alvo); if(ja)ja.removeAttribute("aria-pressed"); if(fi)fi.remove(); if(ja===b)return;
      b.setAttribute("aria-pressed","true"); if(aoEscolher){aoEscolher(p);return;} var f=A.el("div",{class:"ficha"}); cx.after(f); E.ficha(f,p[2],{s:p[0],t:p[1],m:p[3],lxx:lxx});
    });
    cx.appendChild(b);
  });
};
function refG(t){return t.replace(/(\d+)\.(\d+)/g,"$1:$2");}
var FONTE_LXX="Septuaginta na edição de Brenton (1851), que segue em geral o Códice Vaticano. Lemas e análise feitos por computador com dados do STEP Bible: a maioria está certa, mas confira antes de citar.";
/* versículo da Septuaginta: {ids, ref, extras} pela numeração do atlas */
E.septuaginta=function(alvo,sig,cap,v,abrirCap){
  return Promise.all([A.septuaginta(sig),A.lexicoGrego()]).then(function(r){
    var o=r[0],L=r[1],k=cap+"."+v,l; alvo.textContent=""; if(!o)return;
    if(o.p&&o.p[cap]){
      alvo.innerHTML='<p>Neste capítulo o português segue a Vulgata latina, e o grego divide os versículos de outro modo. Por isso o atlas não liga um versículo ao outro.</p>'; var b=A.el("button",{type:"button",class:"btn"},"Ler o capítulo em grego"); if(abrirCap)b.addEventListener("click",abrirCap); alvo.appendChild(b); return;
    }
    l=o.c[cap]&&o.c[cap][v];
    if(l&&o.r&&o.r[k])alvo.appendChild(A.el("p",{class:"nota-num"},"Na Septuaginta, este texto está em <b>"+esc(sig)+" "+esc(refG(o.r[k]).replace(/ /g," e "))+"</b>."));
    if(l)E.palavras(alvo,o,l,L,false,null,true); else alvo.appendChild(A.el("p",{class:"vazio"},"A edição grega usada aqui não traz este versículo. A Septuaginta traduz, às vezes, um hebraico mais curto que o das nossas Bíblias."));
    ((o.e||{})[k]||[]).forEach(function(x){alvo.appendChild(A.el("p",{class:"nota-num"},"Só na Septuaginta: <b>"+esc(sig)+" "+esc(refG(x[0]))+"</b>"));E.palavras(alvo,o,x[1],L,false,null,true);});
    alvo.appendChild(A.el("p",{class:"fonte"},FONTE_LXX));
  });
};
E.capituloGrego=function(alvo,sig,cap,port,notas){
  return Promise.all([A.septuaginta(sig),A.lexicoGrego()]).then(function(r){
    var o=r[0],L=r[1]; alvo.textContent="";
    function cab(h){alvo.appendChild(A.el("div",{class:"vnum"},h));}
    function extra(k){((o.e||{})[k]||[]).forEach(function(x){cab('<span class="so-lxx">'+esc(sig)+" "+esc(refG(x[0]))+", só na Septuaginta</span>");E.palavras(alvo,o,x[1],L,false,null,true);});}
    if(o.p&&o.p[cap]){
      alvo.appendChild(A.el("p",{class:"aviso-num"},"Os números abaixo são os da Septuaginta. Neste capítulo o português do atlas segue a Vulgata latina, com outra divisão e, em alguns livros, outra versão do relato."));
      o.p[cap].forEach(function(x){cab("<span>"+esc(x[0])+"</span>");E.palavras(alvo,o,x[1],L,false,null,true);});
    } else {
      if(o.c[cap]&&o.c[cap][0]){cab("<span>Título do salmo</span>");E.palavras(alvo,o,o.c[cap][0],L,false,null,true);}
      extra(cap+".0");
      port.forEach(function(t,i){var v=i+1,k=cap+"."+v,l=o.c[cap]&&o.c[cap][v];
        cab('<button type="button" class="vsel" data-v="'+v+'">'+v+'</button><span class="lin">'+(o.r&&o.r[k]?'<b class="outro">'+esc(refG(o.r[k]).replace(/ /g," e "))+" no grego</b> ":"")+esc(t)+"</span>");
        if(l)E.palavras(alvo,o,l,L,false,null,true); else alvo.appendChild(A.el("p",{class:"vazio"},"Não aparece nesta edição grega.")); extra(k);});
    }
    alvo.appendChild(A.el("p",{class:"fonte"},FONTE_LXX));
  });
};
E.interlinear=function(alvo,sig,versos,aoEscolher){
  /* versos: [{c,v}] */
  return Promise.all([A.original(sig),A.lexico()]).then(function(r){
    var o=r[0],L=r[1]; alvo.textContent="";
    if(!o){alvo.innerHTML='<p class="vazio">Este livro chegou até nós em grego. Abra a aba Septuaginta.</p>';return;}
    var he=!E.ehNT(sig);
    versos.forEach(function(q){
      var l=o.c[q.c]&&o.c[q.c][q.v]; var cab=A.el("div",{class:"vnum"},versos.length>1||q.mostra?"<span>"+sig+" "+q.c+":"+q.v+"</span>":""); alvo.appendChild(cab);
      if(!l){alvo.appendChild(A.el("p",{class:"vazio"},"Este versículo não aparece no texto original usado aqui."));return;}
      if((o.x||[]).indexOf(q.c+"."+q.v)>=0) alvo.appendChild(A.el("p",{class:"fonte"},"Os manuscritos mais antigos não trazem este versículo; o grego abaixo é o do texto recebido."));
      E.palavras(alvo,o,l,L,he,aoEscolher);
    });
    alvo.appendChild(A.el("p",{class:"fonte"},(he?"Texto hebraico de Leningrado":"Texto grego da edição NA28")+", via STEP Bible. O sentido abaixo de cada palavra é o básico do lema; o contexto decide. Toque numa palavra para abrir a ficha."));
  });
};

/* ── ficha da palavra ── */
function par(q,L,gr){
  if(!q)return ""; return "<dt>"+(gr?"Traduz o hebraico":"Na Septuaginta")+"</dt><dd class=\"pares\">"+q.split(" ").map(function(x){var y=x.split(":"),e=L[y[0]];return e?'<a href="palavras.html#lema='+y[0]+'"><span class="'+(gr?"heb":"gre")+'" lang="'+(gr?"he":"grc")+'">'+esc(e[0])+"</span> <i>"+esc(e[1])+"</i> "+esc(e[2]||e[3])+" <small>≈"+A.num(+y[1])+"×</small></a>":"";}).join("")+"</dd>";
}
E.ficha=function(cx,st,pal){
  cx.innerHTML='<p class="vazio">Abrindo a ficha…</p>';
  if(!st){cx.innerHTML='<p class="vazio">Ainda não há ficha para esta palavra. Costuma ser um nome próprio ou uma forma rara.</p>';return Promise.resolve();}
  var comL=E.grego(st)||(pal&&pal.lxx), usL=pal?pal.lxx:comL;
  return Promise.all([A.lexicoGrego(),A.usos(st.charAt(0)),A.manifesto(),A.equivalencias(),usL?A.usos("L"):{}]).then(function(r){
    var e=r[0][st]; if(!e){cx.innerHTML='<p class="vazio">Sem ficha para esta palavra.</p>';return;}
    var gr=E.grego(st), us=A.expandir(r[1][st]||""), ul=A.expandir(r[4][st]||""), nl=comL?e[5]||0:0, cl=gr?"gre":"heb", cp=pal&&pal.lxx?"gre":cl, base=pal?pal.s.replace(/\//g,""):e[0], pc=E.parcelas(base);
    var h='<div class="lema"><span class="s '+cl+'" lang="'+(gr?"grc":"he")+'">'+esc(e[0])+'</span><i>'+esc(e[1])+"</i></div><dl>"+
      "<dt>Sentido básico</dt><dd><b>"+esc(e[2]||e[3])+"</b>"+(e[2]?"":" <small>(em inglês, ainda sem tradução)</small>")+"</dd>"+
      (pal?"<dt>Aqui</dt><dd>"+'<span class="'+cp+'">'+esc(base)+"</span>"+(pal.m?", "+esc(E.morf(pal.m,pal.lxx?"G":st)):"")+"</dd>":"")+
      "<dt>Aparece</dt><dd>"+[e[4]?A.num(e[4])+(e[4]===1?" vez":" vezes")+(gr?" no Novo Testamento":pal&&pal.lxx?" no hebraico":", em "+A.num(us.length)+(us.length===1?" versículo":" versículos")):"",nl?A.num(nl)+(nl===1?" vez":" vezes")+" na Septuaginta":""].filter(Boolean).join(" e ")+"</dd>"+par(r[3][st],r[0],gr)+
      "<dt>Valor das letras</dt><dd>"+pc.map(function(q){return '<span class="'+cp+'">'+q[0]+"</span>&nbsp;"+q[1];}).join(" + ")+(pc.length>1?" = <b>"+A.num(E.valor(base))+"</b>":"")+"</dd><dt>Strong</dt><dd>"+st+"</dd></dl>";
    h+=E.barras(pal&&pal.lxx?ul:us.concat(ul))+'<div class="acoes"><a class="btn min cheio" href="palavras.html#lema='+st+'">Ver onde aparece</a></div>';
    cx.innerHTML=h; var fr=A.el("p",{class:"fonte",style:"margin-bottom:0"}); cx.appendChild(fr); fr.textContent=(r[3][st]?"As correspondências entre hebraico e grego são estimadas por comparação automática dos versículos. ":"")+(gr||pal&&pal.lxx?"A soma das letras (isopsefia) era conhecida no mundo grego. É curiosidade de leitura, não prova de sentido.":"A soma das letras (gematria) é uma prática interpretativa judaica posterior ao texto. Vale como convite à leitura, não como prova.");
  }).catch(function(){cx.innerHTML='<p class="vazio">Não foi possível abrir a ficha. Verifique a conexão e tente de novo.</p>';});
};
E.barras=function(us){
  var n={},mx=1;us.forEach(function(u){n[u.s]=(n[u.s]||0)+1;mx=Math.max(mx,n[u.s]);});
  return '<div class="barras" role="img" aria-label="Distribuição por livro, de Gênesis a Apocalipse">'+(window.BIBLIOTECA?BIBLIOTECA.map(function(b){return b.s;}):ORDEM).filter(function(s){return n[s]||ORDEM.indexOf(s)>=0;}).map(function(s){var q=n[s]||0;return '<i class="'+(q?(E.ehNT(s)?"nt":""):"z")+'" style="height:'+(q?Math.max(6,100*q/mx):2)+'%" title="'+s+": "+q+'"></i>';}).join("")+'</div><div class="barras-l"><span>Gênesis</span><span>Malaquias · Mateus</span><span>Apocalipse</span></div>';
};

/* ── textos ligados ── */
E.ligados=function(alvo,sig,versos){
  return A.referencias(sig).then(function(R){
    var l=[],vi={}; if(R)versos.forEach(function(q){((R[q.c]||{})[q.v]||[]).forEach(function(r){if(!vi[r]&&l.length<24){vi[r]=1;l.push(r);}});});
    if(!l.length){alvo.innerHTML='<p class="vazio">Nenhum texto ligado para este trecho.</p>';return;}
    alvo.innerHTML='<ul class="lref">'+l.map(function(r){return '<li><a href="'+esc(A.urlRef(r))+'">'+esc(r)+"</a><p data-r=\""+esc(r)+'">…</p></li>';}).join("")+'</ul><p class="fonte">Ligações votadas por leitores no OpenBible.info. São um ponto de partida: confira o contexto de cada uma.</p>';
    var livs={};l.forEach(function(r){livs[r.split(" ")[0]]=1;});
    return Promise.all(Object.keys(livs).map(function(s){return A.texto(s).then(function(){A.$$("p[data-r]",alvo).forEach(function(p){if(p.dataset.r.split(" ")[0]===s){var t=TEXTO.passagem(p.dataset.r);p.textContent=t?t.map(function(g){return g.versos.map(function(x){return x.t;}).join(" ");}).join(" "):"";}});});}));
  });
};

/* ── lugares do trecho ── */
E.lugaresDe=function(sig,cap,v){
  return A.lugares().then(function(L){var re=new RegExp("(?:^|;)"+sig+":([^;]*)"),o=[];L.forEach(function(l){var m=l[6].match(re);if(!m)return;var vs=m[1].split(" ").filter(function(x){var q=x.split(".");return +q[0]===+cap&&(v==null||+q[1]===+v);});if(vs.length)o.push({l:l,vs:vs});});return o;});
};
E.certeza=function(p){return p>=700?"att":p>=300?"prob":"deb";};
E.pontos=function(lista,clicar){return lista.filter(function(o){return o.l[5].length;}).map(function(o){var l=o.l,c=l[5][0];return {id:l[0],nome:l[1],lon:c[0],lat:c[1],conf:E.certeza(c[2]),peso:l[7],cor:"var(--roma)",rot:l[1]+", "+l[3],aoClicar:clicar&&function(){clicar(l);}};});};

/* ── anotações (só neste aparelho) ── */
E.notas=function(){return A.guarda("notas")||{};};
E.anotar=function(ref,d){var n=E.notas();if(d&&(d.t||d.cor))n[ref]={t:d.t||"",cor:d.cor||"",em:Date.now()};else delete n[ref];if(!A.guarda("notas",n))A.avisar("O navegador não permitiu salvar.");return n;};

/* ── painel lateral ── */
var ab=null;
E.abrir=function(ref,aba){
  if(ab) ab(); var ps=window.TEXTO&&TEXTO.passagem(ref), sig=ref.split(" ")[0], vs=[]; (ps||[]).forEach(function(g){g.versos.forEach(function(x){vs.push({c:g.cap,v:x.v});});});
  var veu=A.el("div",{class:"veu"}), cx=A.el("aside",{class:"painel",role:"dialog","aria-modal":"true","aria-label":"Estudo de "+ref},"<header><h2>"+esc(ref)+'</h2><a class="btn min" href="'+esc(A.urlRef(ref))+'">Abrir na leitura</a><button type="button" class="btn leve" aria-label="Fechar">'+A.ico("x")+'</button></header><div class="abas" role="tablist"></div><div class="corpo"></div>');
  document.body.appendChild(veu);document.body.appendChild(cx); var volta=A.janela(cx,fecha), corpo=A.$(".corpo",cx);
  function fecha(){veu.remove();cx.remove();ab=null;document.body.style.overflow="";volta();} ab=fecha; veu.addEventListener("click",fecha); A.$("header button",cx).addEventListener("click",fecha); document.body.style.overflow="hidden";
  var AB=[["original",E.ehNT(sig)?"Grego":"Hebraico"],["lxx","Septuaginta"],["texto","Português"],["refs","Textos ligados"],["lugares","Lugares"]].filter(function(a){return a[0]!=="lxx"||!E.ehNT(sig);}).filter(function(a){return a[0]!=="original"||ORDEM.indexOf(sig)>=0;}), tl=A.$(".abas",cx);
  AB.forEach(function(a){var b=A.el("button",{type:"button",role:"tab","data-a":a[0]},a[1]);b.addEventListener("click",function(){mostra(a[0]);});tl.appendChild(b);});
  function mostra(a){
    A.$$("button",tl).forEach(function(b){b.setAttribute("aria-selected",b.dataset.a===a);}); corpo.innerHTML='<p class="vazio">Abrindo…</p>'; corpo.scrollTop=0; var p;
    if(a==="texto"){corpo.innerHTML='<div class="versos">'+A.versosHtml(ps||[],true)+"</div>";return;}
    if(a==="original")p=E.interlinear(corpo,sig,vs.slice(0,12)); else if(a==="refs")p=E.ligados(corpo,sig,vs);
    else if(a==="lxx"){corpo.textContent="";p=vs.slice(0,8).reduce(function(q,x){return q.then(function(){corpo.appendChild(A.el("h3",{class:"vnum"},esc(sig+" "+x.c+":"+x.v)));var d=corpo.appendChild(A.el("div"));return E.septuaginta(d,sig,x.c,x.v);});},Promise.resolve()).then(function(){A.$$(".fonte",corpo).slice(0,-1).forEach(function(f){f.remove();});});}
    else p=Promise.all(Object.keys(vs.reduce(function(o,q){o[q.c]=1;return o;},{})).map(function(c){return E.lugaresDe(sig,c);})).then(function(r){var ok={};vs.forEach(function(q){ok[q.c+"."+q.v]=1;});var l=[].concat.apply([],r).filter(function(o){return o.vs.some(function(x){return ok[x];});});corpo.innerHTML=l.length?'<ul class="lref">'+l.map(function(o){return '<li><a href="lugares.html#lugar='+o.l[0]+'">'+esc(o.l[1])+"</a> "+esc(o.l[3])+(o.l[5][0]?" "+A.selo(E.certeza(o.l[5][0][2])):"")+"</li>";}).join("")+"</ul>":'<p class="vazio">Este trecho não cita lugares.</p>';});
    p.catch(function(){corpo.innerHTML='<p class="vazio">Não foi possível carregar. Verifique a conexão e tente de novo.</p>';});
  }
  mostra(ORDEM.indexOf(sig)<0&&(!aba||aba==="original")?"lxx":aba||"original"); A.$("header button",cx).focus();
};
return E;
})();
