/* ═══════════════════════════════════════════════════════════════════
   ATLAS BÍBLICO INTERATIVO · as páginas de jornada
   Um só motor para as onze páginas em que o texto conduz o mapa.
   <body data-jornada="exodo"> escolhe a configuração abaixo.
   ═══════════════════════════════════════════════════════════════════ */
(function(){
"use strict";
var id=document.body.dataset.jornada, T=window.TEXTO, S=A.svg, CORES=["var(--roma)","var(--lapis)","var(--purpura)"];
document.documentElement.dataset.palco="1";

var CFG={
  patriarcas:{g:"PATRIARCAS",o:"Jornada"},
  exodo:{g:"EXODO"}, conquista:{g:"CONQUISTA",camada:{id:"btntribos",t:"As doze tribos",em:[8],af:"a-tribos",sel:"der"}},
  monarquia:{g:"MONARQUIA"}, reis:{g:"REIS",camada:{id:"btnreinos",t:"Israel e Judá",em:[5],af:"a-reinos",sel:"der"}},
  exilio:{g:"EXILIO"}, evangelhos:{g:"EVANGELHOS"},
  atos:{g:"ATOS",camada:{id:"btnigrejas",t:"As sete igrejas",em:[17],af:"a-igrejas",sel:"att"}},
  cartas:{g:"CARTAS",camada:{id:"btnigrejas",t:"A Dispersão (1Pe 1:1)",em:[15],af:"a-dispersao",sel:"att"}},
  escritos:{g:"ESCRITOS"}, profetas:{g:"PROFETAS"}
}, C=CFG[id], X=window[C.g];

/* aspas e travessões tipográficos nos textos dos dados */
function tip(t){return t&&t.replace(/(^|[\s(\[—·>])'/g,"$1‘").replace(/'/g,"’").replace(/‘([^‘’]*)’/g,"“$1”");}
X.AF.forEach(function(a){a.txt=tip(a.txt);}); (X.LUG||[]).concat(X.LIVROS||[],X.VOZES||[]).forEach(function(l){l.idl=tip(l.idl);l.tema=tip(l.tema);l.nome=l.nome.replace(/^m\. /,"monte ");});
(X.PERNAS||X.JORN).forEach(function(p){p.intro=tip(p.intro);(p.etapas||[]).forEach(function(e){e.titulo=tip(e.titulo);e.nota=tip(e.nota);});}); (X.ETAPAS||[]).forEach(function(e){["titulo","nota","idl","anc2"].forEach(function(k){e[k]=tip(e[k]);});});

/* forma comum: PERNAS + ETAPAS */
var PERNAS=X.PERNAS||X.JORN, ETAPAS=X.ETAPAS||[];
if(X.JORN) X.JORN.forEach(function(j){j.etapas.forEach(function(e,i){e.perna=j.id;e._n=i;ETAPAS.push(e);});});
PERNAS.forEach(function(p,i){p._c=CORES[i%3];p._gi=[];}); var PER={}; PERNAS.forEach(function(p){PER[p.id]=p;});
ETAPAS.forEach(function(e,i){PER[e.perna]._gi.push(i);});
var LUG={}; (X.LUG||[]).forEach(function(l){LUG[l.id]=l;});
var AF={}; X.AF.forEach(function(a){AF[a.id]=a;});
var LIV={}; (X.LIVROS||X.VOZES||[]).forEach(function(l){LIV[l.id]=l;});
function onde(et){return LUG[et.lugar]||(et.voz&&LUG[LIV[et.voz].lugar])||null;}
function dono(et){return LIV[et.livro||et.voz]||null;}
function nota(af,sel){var a=AF[af];return "<p>"+A.selo(sel||a.conf||"der")+a.txt+' <span class="fonte">('+X.FONTES[a.fonte].nome+")</span></p>";}
function hash(gi){return X.JORN?"#"+ETAPAS[gi].perna+"-"+(ETAPAS[gi]._n+1):"#e"+(gi+1);}
function deHash(){
  var h=decodeURIComponent(location.hash.slice(1)), m;
  if(X.JORN){m=h.match(/^([a-z]+)(?:-(\d+))?$/);if(!m||!PER[m[1]])return null;var g=PER[m[1]]._gi;return g[Math.min(g.length-1,Math.max(0,(+m[2]||1)-1))];}
  m=h.match(/^e(\d+)$/);return m?Math.min(ETAPAS.length-1,Math.max(0,m[1]-1)):null;
}

var cur=0, perna=PERNAS[0].id, spine=A.$("#spine"), ins=A.$("#insight"), seg=A.$(".seg"), pinta=[];

/* ── movimentos ── */
seg.innerHTML=PERNAS.map(function(p,i){return '<button type="button" role="radio" data-'+(X.JORN?"j":"p")+'="'+p.id+'" aria-checked="'+(!i)+'" tabindex="'+(i?-1:0)+'" style="--c:'+p._c+'"><span class="dot" aria-hidden="true"></span>'+p.nome+"<small>"+p._gi.length+" etapas</small></button>";}).join("");
var btns=A.$$("button",seg);
btns.forEach(function(b,i){
  b.addEventListener("click",function(){if(PERNAS[i].id!==perna)vai(PERNAS[i]._gi[0]);});
  b.addEventListener("keydown",function(e){
    var n=PERNAS.length,k={ArrowRight:i+1,ArrowDown:i+1,ArrowLeft:i-1,ArrowUp:i-1,Home:0,End:n-1}[e.key]; if(k==null)return;
    e.preventDefault();k=(k+n)%n;vai(PERNAS[k]._gi[0]);btns[k].focus();
  });
});

/* ── a história ── */
function monta(){
  var p=PER[perna]; spine.textContent=""; ins.innerHTML=p.intro; ins.setAttribute("aria-live","polite");
  btns.forEach(function(b,i){var on=PERNAS[i].id===perna;b.setAttribute("aria-checked",on);b.tabIndex=on?0:-1;});
  p._gi.forEach(function(gi){
    var et=ETAPAS[gi], l=onde(et), d=dono(et), art=A.el("article",{class:"peri","data-gi":gi,"data-on":"0",style:"--c:"+p._c});
    var onde_=d?"<b>"+d.nome+"</b>: "+d.tema:(et.pre||(et.de?"para":"em"))+" <b>"+(et.lnome||l.nome)+"</b>: "+(et.idl||l.idl);
    var cab=A.el("button",{type:"button",class:"phead","aria-expanded":"false"},'<span class="pref">'+et.ref+(et.quando||et.idade?" · "+(et.quando||et.idade):"")+'</span><span class="ptit">'+et.titulo+'</span><span class="plug">'+onde_+"</span>");
    cab.addEventListener("click",function(){vai(gi);}); art.appendChild(cab);
    var cor=A.el("div",{class:"pbody"}); cor.hidden=true; art.appendChild(cor); spine.appendChild(art);
    var ps=T.passagem(et.ref), lei=et.leitura||et.ref, le=T.passagem(lei), af=AF[(d||l).af], conf=(d||l).conf;
    var h='<div class="ptexto">'+(ps?A.versosHtml(ps):"")+"</div>";
    if(et.nota) h+='<div class="pnota">'+et.nota+"</div>";
    if(et.anc2) h+='<p class="pnota">'+et.anc2+(et.href2?' <a href="'+et.href2+'">Ver no mapa da história</a>':"")+"</p>";
    if(le) h+='<details class="leitura"><summary>Ler o texto completo: '+lei+'</summary><div class="versos">'+A.versosHtml(le)+'<div class="fonte">Bíblia Livre, CC BY 3.0 BR</div></div></details>';
    h+='<div class="pacoes"><button type="button" class="btn min" data-est="original">'+(/^(Mt|Mc|Lc|Jo|At|Rm|[12]Co|Gl|Ef|Fp|Cl|[12]Ts|[12]Tm|Tt|Fm|Hb|Tg|[12]Pe|[123]Jo|Jd|Ap) /.test(et.ref)?"Ler em grego":"Ler em hebraico")+'</button><button type="button" class="btn min" data-est="refs">Textos ligados</button></div>';
    if(af) h+='<div class="ident">'+A.selo(conf)+af.txt+(l&&l.pl&&!d?' <a href="https://pleiades.stoa.org/places/'+l.pl+'" target="_blank" rel="noopener">Ver no gazetteer Pleiades</a>':"")+"</div>";
    h+='<div class="pnav"><button type="button" class="btn min" data-ir="-1"'+(gi?"":" disabled")+">"+A.ico("ant")+'Anterior</button><button type="button" class="btn min" data-ir="1"'+(gi<ETAPAS.length-1?"":" disabled")+">Próxima"+A.ico("prox")+"</button></div>";
    cor.innerHTML=h;
    cor.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;if(b.dataset.ir)vai(gi+ +b.dataset.ir,true);if(b.dataset.est)Estudo.abrir(et.ref,b.dataset.est);});
  });
  A.$("#spinehead").textContent="Etapas "+(p._gi[0]+1)+" a "+(p._gi[p._gi.length-1]+1)+" de "+ETAPAS.length;
}
function vai(gi,rola,inicio){
  gi=Math.max(0,Math.min(ETAPAS.length-1,gi)); var muda=ETAPAS[gi].perna!==perna||!spine.children.length; cur=gi; perna=ETAPAS[gi].perna; if(muda)monta();
  A.$$(".peri",spine).forEach(function(a){var g=+a.dataset.gi,on=g===gi;a.dataset.on=on?"1":"0";a.dataset.feito=g<gi?"1":"0";A.$(".phead",a).setAttribute("aria-expanded",on);A.$(".pbody",a).hidden=!on;});
  if(rola){var a=A.$('[data-gi="'+gi+'"]',spine);a.scrollIntoView({behavior:A.reduz?"auto":"smooth",block:"start"});}
  if(!inicio||location.hash) history.replaceState(null,"",hash(gi));
  if(C.camada&&C.camada.em.indexOf(gi)>=0) camada(true);
  mapear(muda,inicio); pinta.forEach(function(f){f(gi);});
}
window.addEventListener("hashchange",function(){var g=deHash();if(g!=null&&g!==cur)vai(g,true);});

/* ── o mapa ── */
var cena=A.$(".cena"), M=null, lig=false, leg, ligBt;
if(X.LUG&&X.LUG.length){
  var mel=A.el("div",{"aria-label":"Mapa da jornada. Cada lugar é um botão que leva à etapa correspondente."}); mel.id="mapa"; cena.appendChild(mel); M=Mapa.criar(mel,{semRegioes:false});
  var sob=A.el("div",{class:"sobre"}); cena.appendChild(sob);
  var play=A.el("button",{type:"button",class:"btn min"},A.ico("play")+"Percorrer"); sob.appendChild(play);
  var tim=0; function parar(){clearInterval(tim);tim=0;play.innerHTML=A.ico("play")+"Percorrer";}
  play.addEventListener("click",function(){if(tim){parar();return;}play.innerHTML=A.ico("pausa")+"Pausar";if(cur>=ETAPAS.length-1)vai(0,true);tim=setInterval(function(){if(cur>=ETAPAS.length-1){parar();return;}vai(cur+1,true);},5200);});
  ["wheel","touchstart","pointerdown"].forEach(function(ev){spine.addEventListener(ev,function(){if(tim)parar();},{passive:true});});
  if(C.camada){ligBt=A.el("button",{type:"button",class:"btn min",id:C.camada.id,"aria-pressed":"false"},A.ico("olho")+C.camada.t);sob.appendChild(ligBt);ligBt.addEventListener("click",function(){camada(!lig);});}
  leg=A.el("div",{class:"legenda","aria-hidden":"true"}); cena.appendChild(leg);
  M.reservas=[leg,sob];
  M.aoEnquadrar=function(){M.enquadrar(ptsPerna());};
}
function camada(on){
  lig=on; ligBt.setAttribute("aria-pressed",on); var t=[], ar=[];
  if(on){
    if(X.TRIBOS) t=X.TRIBOS.map(function(q){return {t:q.n,lon:q.lon,lat:q.lat,tam:17};});
    if(X.DISPERSAO) t=X.DISPERSAO.map(function(q){return {t:q.n,lon:q.lon,lat:q.lat,tam:17};});
    if(X.REINOS){t=X.REINOS.rotulos.map(function(q){return {t:q.n,lon:q.lon,lat:q.lat,tam:22};});ar=[{pts:X.REINOS.fronteira,aberta:true,cor:"var(--roma)"}];}
  }
  M.textos(t); M.areas(ar); if(X.IGREJAS) pontos();
  var n=A.$("#camadanota"); if(n){n.hidden=!on;n.innerHTML=nota(C.camada.af,C.camada.sel);}
  if(on&&X.IGREJAS) M.enquadrar(X.IGREJAS.map(function(q){return [q.lon,q.lat];}));
  if(on&&(X.TRIBOS||X.DISPERSAO)) M.enquadrar((X.TRIBOS||X.DISPERSAO).map(function(q){return [q.lon,q.lat];}));
}
function ptsPerna(){var o=[];PER[perna]._gi.forEach(function(gi){var e=ETAPAS[gi],l=onde(e);if(l)o.push([l.lon,l.lat]);if(e.de)o.push([LUG[e.de].lon,LUG[e.de].lat]);});return o;}
function pontos(){
  var us={}; PER[perna]._gi.forEach(function(gi){var e=ETAPAS[gi],l=onde(e);if(l&&us[l.id]==null)us[l.id]=gi;if(e.de&&us[e.de]==null)us[e.de]=gi;if(e.voz&&LIV[e.voz].vai)us[LIV[e.voz].vai]=gi;});
  var L=Object.keys(us).map(function(k){var l=LUG[k];return {id:k,nome:l.nome,lon:l.lon,lat:l.lat,cor:PER[perna]._c,conf:l.conf,peso:5,rot:l.nome+", "+l.idl+". Ir à etapa.",aoClicar:function(){
    var c=PER[perna]._gi.filter(function(gi){var e=ETAPAS[gi],o=onde(e);return (o&&o.id===k)||(e.voz&&LIV[e.voz].vai===k);}); if(!c.length)c=PER[perna]._gi.filter(function(gi){return ETAPAS[gi].de===k;});
    c.sort(function(a,b){return Math.abs(a-cur)-Math.abs(b-cur);}); vai(c.length>1&&c[0]===cur?c[1]:c[0],true);}};});
  if(X.IGREJAS&&lig) X.IGREJAS.forEach(function(q){if(us.efeso!=null&&q.n==="Éfeso")return;L.push({id:"ig-"+q.n,nome:q.n,lon:q.lon,lat:q.lat,cor:"var(--trigo)",peso:4});});
  M.pontos(L);
}
function mapear(muda,inicio){
  if(!M) return; if(muda) pontos();
  var g=PER[perna]._gi, cor=PER[perna]._c, R=[], et=ETAPAS[cur], foco=[], l=onde(et);
  if(id==="cartas") g.forEach(function(gi){var e=ETAPAS[gi];if(!e.de)return;var a=LUG[e.de],b=LUG[e.lugar];R.push({pts:[[a.lon,a.lat],[b.lon,b.lat]],cor:cor,curva:.22*(e.curva||1),estado:gi===cur?"feito":"futuro",entra:gi===cur});});
  else if(id==="profetas"){var v=LIV[et.voz];if(v.vai)R.push({pts:[[l.lon,l.lat],[LUG[v.vai].lon,LUG[v.vai].lat]],cor:cor,curva:.15,estado:"feito",entra:true});}
  else for(var k=1;k<g.length;k++){
    var e0=ETAPAS[g[k-1]],e1=ETAPAS[g[k]],p=LUG[e0.lugar],q=LUG[e1.lugar]; if(p===q&&!(e1.via&&e1.via.length)) continue;
    R.push({pts:[[p.lon,p.lat]].concat(e1.via||[],[[q.lon,q.lat]]),cor:cor,curva:0,estado:g[k]<=cur&&!e1.futura?"feito":"futuro",entra:g[k]===cur});
    if(g[k]===cur) foco=R[R.length-1].pts;
  }
  if(et.egito) {foco=[[35.2,31.7],[34.55,31.4],[33.4,31.0],[32.3,30.6],[31.3,30.1]];R.push({pts:foco,cor:cor,estado:"feito",entra:true});}
  if(et.exilio){foco=[[35.23,31.77],[36.3,33.5],[37,35.8],[39.5,36],[41.8,34.4],[44.42,32.54]];R.push({pts:foco,cor:cor,estado:"feito",entra:true});}
  if(et.de) foco=[[LUG[et.de].lon,LUG[et.de].lat],[l.lon,l.lat]];
  if(et.voz&&LIV[et.voz].vai) foco=[[l.lon,l.lat],[LUG[LIV[et.voz].vai].lon,LUG[LIV[et.voz].vai].lat]];
  M.rotas(R); M.marcar(l.id);
  leg.innerHTML="<b>"+et.titulo+"</b><br>"+(dono(et)?dono(et).nome+", "+l.nome:et.lnome||l.nome)+" · "+et.ref;
  if(inicio||(muda&&!foco.length)) M.enquadrar(ptsPerna(),{ms:inicio?0:null,zmax:8.6});
  else if(foco.length) M.enquadrar(foco,{zmax:9});
  else M.voar(l.lon,l.lat,Math.max(7.6,Math.min(9.4,M.vista().z)));
}

/* ── gráficos ── */
function quadro(sel,h,rot){var s=A.$(sel);if(!s)return null;s.setAttribute("viewBox","0 0 1000 "+h);s.classList.add("graf");if(rot)s.setAttribute("aria-label",rot);return s;}
function losango(s,x,y,cor,cheio,r){r=r||6;s.appendChild(S("path",{d:"M"+x+","+(y-r)+"l"+r+","+r+"l-"+r+","+r+"l-"+r+",-"+r+"z",fill:cheio?cor:"var(--papel)",stroke:cor,"stroke-width":2}));}
/* linha do tempo: rótulos em faixas, sem sobreposição */
function linha(s,ev,x,Y,fmt){
  var faixa=[[],[],[],[]];
  ev.slice().sort(function(a,b){return x(a.t)-x(b.t);}).forEach(function(e,i){
    var X0=x(e.t), w=Math.max(e.txt.length*7,60)/2+6, cx=Math.max(w+4,Math.min(996-w,X0)), f=[i%2,1-i%2,2,3].filter(function(k){return !faixa[k].some(function(b){return cx-w<b[1]&&cx+w>b[0];});})[0]; if(f==null)f=3; faixa[f].push([cx-w,cx+w]);
    var up=f%2===0, dist=f<2?34:74, y=up?Y-dist:Y+dist;
    s.appendChild(S("line",{class:"eixo",x1:X0,x2:X0,y1:Y,y2:up?y+6:y-26,opacity:.5})); losango(s,X0,Y,e.conf==="att"||!e.conf?"var(--oliva)":e.conf==="deb"?"var(--roma)":"var(--trigo)",e.conf==="att");
    var a=S("text",{x:cx,y:up?y-16:y-10,"text-anchor":"middle",class:"forte"},fmt(e.t)), b=S("text",{x:cx,y:up?y:y+7,"text-anchor":"middle"},e.txt); s.appendChild(a); s.appendChild(b);
  });
}
var s;
if(X.ANCORAS&&(s=quadro("#ancoras",230))){
  var An=X.ANCORAS, ac=An.min>An.max, x=function(t){return 60+(t-An.min)/(An.max-An.min)*880;};
  s.appendChild(S("line",{class:"eixo",x1:40,x2:960,y1:115,y2:115,"stroke-width":2}));
  if(id==="evangelhos"){s.appendChild(S("line",{x1:x(0),x2:x(0),y1:14,y2:216,stroke:"var(--lapis)","stroke-dasharray":"5 5"}));s.appendChild(S("text",{x:x(0)+8,y:26,class:"mudo"},"d.C. (não existe ano zero)"));s.appendChild(S("text",{x:x(0)-8,y:26,class:"mudo","text-anchor":"end"},"a.C."));}
  linha(s,An.eventos,x,115,function(t){return (id==="evangelhos"?(t<0?-t+" a.C.":t+" d.C."):t+(ac?" a.C.":" d.C."));});
  var N2={reis:["a-1rs61","deb"],exilio:["a-70anos","deb"],atos:["a-nova-jerusalem","der"],cartas:["a-pastorais","deb"],evangelhos:["a-censo","deb"]}[id];
  A.$("#ancnote").innerHTML=nota(An.af,"att")+(N2?nota(N2[0],N2[1]):"");
}
if(id==="patriarcas"&&(s=quadro("#chrono",330))){
  var K=X.CRONO, xa=function(t){return 90+(t-1930)/(2325-1930)*880;};
  for(var t=1950;t<=2300;t+=50){s.appendChild(S("line",{class:"fio",x1:xa(t),x2:xa(t),y1:20,y2:296}));s.appendChild(S("text",{class:"mudo",x:xa(t),y:314,"text-anchor":"middle"},t));}
  K.vidas.forEach(function(v,i){var y=36+i*66,c=["var(--roma)","var(--trigo)","var(--lapis)","var(--purpura)"][i];s.appendChild(S("text",{x:80,y:y+12,"text-anchor":"end",class:"tit"},v.nome));s.appendChild(S("rect",{x:xa(v.n),y:y,width:xa(v.m)-xa(v.n),height:16,rx:4,fill:c,opacity:.85}));s.appendChild(S("text",{class:"mudo",x:xa(v.n)+(xa(v.m)-xa(v.n))/2,y:y-5,"text-anchor":"middle"},v.ref));
    var fim=[-99,-99];K.eventos.filter(function(e){return e.linha===i;}).forEach(function(e){var X0=xa(e.am),w=e.t.length*6.6;losango(s,X0,y+8,"var(--tinta)",false,5);var f=X0-w/2>fim[0]?0:1,cx=Math.min(996-w/2,X0);fim[f]=cx+w/2+6;s.appendChild(S("text",{x:cx,y:y+33+f*15,"text-anchor":"middle","font-size":14},e.t));});});
  s.appendChild(S("text",{class:"mudo",x:970,y:328,"text-anchor":"end"},"anos contados desde Adão, pela tradição hebraica"));
  A.$("#ancnote").innerHTML=nota(K.af,"der");
}
if(id==="exodo"&&(s=quadro("#chrono",210))){
  var xe=function(t){return t<=2.2?60+t/2.2*430:t>=38.8?640+(t-38.8)/2.4*310:490+(t-2.2)/36.6*150;};
  s.appendChild(S("line",{class:"eixo",x1:50,x2:490,y1:105,y2:105,"stroke-width":2}));s.appendChild(S("line",{class:"eixo",x1:490,x2:640,y1:105,y2:105,"stroke-width":2,"stroke-dasharray":"2 7"}));s.appendChild(S("line",{class:"eixo",x1:640,x2:960,y1:105,y2:105,"stroke-width":2}));
  s.appendChild(S("text",{class:"mudo",x:565,y:92,"text-anchor":"middle"},"38 anos (Dt 2:14)"));
  linha(s,X.CRONO.eventos.map(function(e){return {t:e.t,txt:e.txt,conf:"der"};}),xe,105,function(t){var a=Math.floor(t)+1;return "ano "+a;});
  A.$("#ancnote").innerHTML=nota("a-crono-ex","der")+nota("a-rota","deb")+nota("a-data","deb");
}
if(id==="conquista"&&(s=quadro("#ciclo",190))){
  X.CICLO.forEach(function(c,i){var cx=130+i*247,g=S("g",{class:"cbox"});g.appendChild(S("rect",{x:cx-108,y:78,width:216,height:72,rx:10,fill:"var(--pedra)",stroke:CORES[i%3]||"var(--oliva)","stroke-width":2}));g.appendChild(S("text",{x:cx,y:102,"text-anchor":"middle",class:"tit"},c.t));var q=c.s.match(/^(.*) \(([^)]*)\)$/)||[0,c.s,""];g.appendChild(S("text",{x:cx,y:122,"text-anchor":"middle","font-size":12.5},q[1]));g.appendChild(S("text",{x:cx,y:139,"text-anchor":"middle","font-size":12},q[2]));s.appendChild(g);if(i<3)s.appendChild(S("path",{d:"M"+(cx+112)+",114h22m-7,-6l7,6l-7,6",fill:"none",stroke:"var(--tinta2)","stroke-width":2}));});
  s.appendChild(S("path",{d:"M871,72C871,14 130,14 130,70m-6,-8l6,8l6,-8",fill:"none",stroke:"var(--tinta2)","stroke-width":2}));s.appendChild(S("text",{x:500,y:48,"text-anchor":"middle"},"e a recaída, cada vez mais funda (Jz 2:19)"));
  A.$("#ancnote").innerHTML=nota("a-crono-jz","deb");
}
if(id==="monarquia"&&(s=quadro("#linhagem",110))){
  X.LINHAGEM.forEach(function(n,i){var cx=90+i*205,g=S("g",{class:"lnode"});if(i)s.appendChild(S("line",{class:"eixo",x1:cx-188,x2:cx-17,y1:40,y2:40}));g.appendChild(S("circle",{cx:cx,cy:40,r:11,fill:i===4?"var(--roma)":"var(--papel)",stroke:"var(--roma)","stroke-width":2.5}));g.appendChild(S("text",{x:cx,y:76,"text-anchor":"middle",class:"tit"},n.n));g.appendChild(S("text",{x:cx,y:97,"text-anchor":"middle",class:"mudo"},n.s));s.appendChild(g);});
  A.$("#ancnote").innerHTML=nota("a-linhagem","att")+nota("a-reinados","der");
}
if(id==="evangelhos"&&(s=quadro("#cidade",300))){
  s.appendChild(S("path",{d:"M614,6C630,80 626,180 616,294L662,294C650,180 654,80 646,6Z",fill:"var(--lapis-c)"}));s.appendChild(S("text",{class:"mudo",x:643,y:70,transform:"rotate(90 643 70)"},"vale do Cédron"));
  s.appendChild(S("ellipse",{cx:790,cy:150,rx:120,ry:95,fill:"var(--oliva-c)"}));s.appendChild(S("text",{class:"mudo",x:790,y:86,"text-anchor":"middle"},"monte das Oliveiras"));
  s.appendChild(S("path",{d:"M180,84L470,70L590,88L600,200L520,272L300,282L170,240Z",fill:"var(--pedra)",stroke:"var(--tinta2)","stroke-width":3}));s.appendChild(S("text",{x:315,y:180,"text-anchor":"middle",class:"tit",opacity:.75},"Jerusalém"));
  s.appendChild(S("rect",{x:448,y:104,width:130,height:98,rx:4,fill:"var(--trigo-c)",stroke:"var(--trigo)"}));s.appendChild(S("text",{class:"mudo",x:513,y:224,"text-anchor":"middle"},"o Templo"));
  s.appendChild(S("rect",{x:262,y:240,width:11,height:11,fill:"var(--tinta2)"}));s.appendChild(S("text",{class:"mudo",x:282,y:251},"cenáculo (tradição)"));s.appendChild(S("text",{class:"mudo",x:18,y:272},"para Emaús, a oeste"));
  var ORD=["betania","oliveiras","jerusalem","getsemani","golgota","tumulo","oliveiras"], segs=[], halo;
  ORD.slice(1).forEach(function(o,i){var a=LUG[ORD[i]].inset,b=LUG[o].inset,p=S("path",{d:"M"+a.x+","+a.y+"L"+b.x+","+b.y,stroke:"var(--purpura)","stroke-width":3,"stroke-linecap":"round",fill:"none"});segs.push(p);s.appendChild(p);});
  halo=S("circle",{r:14,fill:"none",stroke:"var(--purpura)","stroke-width":3});s.appendChild(halo);
  X.LUG.forEach(function(l){if(!l.inset)return;var g=S("g",{class:"lpt",role:"button",tabindex:0,"aria-label":l.nome+". Ir à etapa."});g.appendChild(S("circle",{cx:l.inset.x,cy:l.inset.y,r:18,fill:"transparent"}));g.appendChild(S("circle",{class:"alvo",cx:l.inset.x,cy:l.inset.y,r:7,fill:l.conf==="att"?"var(--purpura)":"var(--papel)",stroke:"var(--purpura)","stroke-width":2.5}));
    var baixo=l.id==="oliveiras"||l.id==="betania"||l.id==="getsemani";g.appendChild(S("text",{class:"forte",x:l.inset.x,y:l.inset.y+(baixo?28:l.id==="tumulo"?30:-16),"text-anchor":"middle"},l.nome.replace("monte das ","")));
    function ir(){var c=PER.paixao._gi.filter(function(g){return ETAPAS[g].lugar===l.id;});c.sort(function(a,b){return Math.abs(a-cur)-Math.abs(b-cur);});if(c.length)vai(c[0],true);}
    g.addEventListener("click",ir);g.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();ir();}});s.appendChild(g);});
  pinta.push(function(gi){segs.forEach(function(p,k){var f=14+k<=gi;p.setAttribute("opacity",f?1:.35);p.setAttribute("stroke-dasharray",f?"none":"3 8");});var l=LUG[ETAPAS[gi].lugar];halo.style.display=l.inset?"":"none";if(l.inset){halo.setAttribute("cx",l.inset.x);halo.setAttribute("cy",l.inset.y);}});
  A.$("#cidnote").innerHTML="<p>"+A.selo("der")+"Esquema sem escala. A linha exata da muralha da época é discutida.</p>"+nota("a-golgota","prob")+nota("a-emaus","deb");
}
if(id==="escritos"){
  if((s=quadro("#estante",330))){
    var xx=40; s.appendChild(S("rect",{x:20,y:270,width:960,height:9,rx:3,fill:"var(--trigo)"})); var livs={};
    X.LIVROS.forEach(function(l,i){var h=70+l.caps*1.15, w=52+l.versos*.1, g=S("g",{class:"book",role:"button",tabindex:0,"aria-label":l.nome+", "+l.caps+" capítulos. Ir à etapa."}),cor=["var(--lapis)","var(--roma)","var(--oliva)","var(--purpura)","var(--roma)","var(--lapis)"][i];
      g.appendChild(S("rect",{class:"alvo",x:xx,y:270-h,width:w,height:h,rx:4,fill:cor}));g.appendChild(S("text",{x:xx+w/2,y:270-h/2+6,"text-anchor":"middle",class:"tit",style:"fill:var(--papel)"},l.sigla));g.appendChild(S("text",{x:xx+w/2,y:270-h-9,"text-anchor":"middle"},l.nome));g.appendChild(S("text",{class:"mudo",x:xx+w/2,y:298,"text-anchor":"middle"},l.caps+" cap."));g.appendChild(S("text",{class:"mudo",x:xx+w/2,y:315,"text-anchor":"middle"},A.num(l.versos)+" v."));
      function ir(){for(var q=0;q<ETAPAS.length;q++)if(ETAPAS[q].livro===l.id){vai(q,true);return;}} g.addEventListener("click",ir);g.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();ir();}}); s.appendChild(g);livs[l.id]=g;xx+=w+46;});
    pinta.push(function(gi){for(var k in livs)livs[k].setAttribute("opacity",k===ETAPAS[gi].livro?1:.5);}); A.$("#estnote").innerHTML=nota("a-estante","der");
  }
  if((s=quadro("#ancoragem",390))){
    [["Patriarcas",90,215],["Êxodo",215,330],["Juízes",330,445],["Monarquia",445,590],["Dois reinos",590,720],["Exílio",720,830],["Retorno",830,980]].forEach(function(e,i){s.appendChild(S("rect",{x:e[1],y:12,width:e[2]-e[1],height:350,fill:i%2?"var(--papel)":"var(--pedra)"}));s.appendChild(S("text",{class:"mudo",x:(e[1]+e[2])/2,y:32,"text-anchor":"middle"},e[0]));});
    s.appendChild(S("text",{class:"mudo",x:720,y:380,"text-anchor":"middle"},"586 a.C."));
    [["Jó",90,215,"deb",[[222,"cenário patriarcal; composição em aberto"]]],["Salmos",240,900,"der",[[240,"Sl 90, de Moisés"],[480,"títulos de Davi, debatidos"],[738,"Sl 137, no exílio"]]],["Provérbios",445,660,"deb",[[445,"copiados até os homens de Ezequias (Pv 25:1)"]]],["Eclesiastes",445,590,"deb",[[445,"“filho de Davi, rei em Jerusalém”; data em debate"]]],["Cantares",445,590,"deb",[[445,"na órbita de Salomão (Ct 1:1)"]]],["Lamentações",720,830,"att",[[600,"o luto de 586, a data mais firme da estante"]]]].forEach(function(r,i){
      var y=66+i*52;s.appendChild(S("text",{x:82,y:y+5,"text-anchor":"end",class:"forte"},r[0]));var f=r[3]==="deb";s.appendChild(S("rect",{x:r[1],y:y-7,width:r[2]-r[1],height:14,rx:4,fill:f?"none":r[3]==="att"?"var(--roma)":"var(--oliva)",stroke:f?"var(--lapis)":"none","stroke-width":2,"stroke-dasharray":"5 4"}));r[4].forEach(function(q){s.appendChild(S("text",{x:q[0],y:y+24,"font-size":14},q[1]));});});
    A.$("#ancnote").innerHTML=nota("a-ancoragem","der")+nota("a-titulos","deb");
  }
}
if(id==="profetas"&&(s=quadro("#vozes",470))){
  var xv=function(t){return 130+(800-t)*840/400;}, linhas={}, pd={}; ETAPAS.forEach(function(e,i){if(pd[e.voz]==null)pd[e.voz]=i;});
  for(var a=800;a>=400;a-=50){s.appendChild(S("line",{class:"fio",x1:xv(a),x2:xv(a),y1:44,y2:440}));s.appendChild(S("text",{class:"mudo",x:xv(a),y:460,"text-anchor":"middle"},a));}
  [[722,"Samaria cai",0],[701,"Senaqueribe",1],[612,"Nínive cai",0],[586,"Jerusalém cai",1],[539,"Ciro",0],[520,"2º Templo",1]].forEach(function(n){s.appendChild(S("line",{x1:xv(n[0]),x2:xv(n[0]),y1:40,y2:440,stroke:"var(--trigo)","stroke-dasharray":"4 4"}));s.appendChild(S("text",{x:xv(n[0]),y:n[2]?34:16,"text-anchor":"middle","font-size":14},n[0]+" "+n[1]));});
  X.VOZES.forEach(function(v,i){var y=62+i*29,cor=PER[ETAPAS[pd[v.id]].perna]._c,g=S("g",{class:"vozrow",role:"button",tabindex:0,"aria-label":v.nome+", "+v.tema+". Ir à etapa."});g.appendChild(S("rect",{x:0,y:y-14,width:1000,height:28,fill:"transparent"}));g.appendChild(S("text",{x:120,y:y+5,"text-anchor":"end",class:"forte"},v.nome));
    if(v.ini===null){g.appendChild(S("rect",{class:"alvo",x:130,y:y-6,width:840,height:12,rx:4,fill:"none",stroke:cor,"stroke-width":1.5,"stroke-dasharray":"3 7"}));g.appendChild(S("text",{class:"mudo",x:300,y:y+5,style:"paint-order:stroke;stroke:var(--papel);stroke-width:6px"},"sem data; a questão segue aberta"));}
    else g.appendChild(S("rect",{class:"alvo",x:xv(v.ini),y:y-7,width:Math.max(12,xv(v.fim)-xv(v.ini)),height:14,rx:4,fill:v.conf==="att"?cor:"var(--papel)",stroke:cor,"stroke-width":2,"stroke-dasharray":v.conf==="att"?null:"5 4"}));
    function ir(){vai(pd[v.id],true);} g.addEventListener("click",ir);g.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();ir();}});s.appendChild(g);linhas[v.id]=g;});
  pinta.push(function(gi){for(var k in linhas)linhas[k].setAttribute("opacity",k===ETAPAS[gi].voz?1:.62);}); A.$("#ancnote").innerHTML=nota("a-vozes","der");
}

vai(deHash()||0,false,true);
if(deHash()!=null)setTimeout(function(){var a=A.$('[data-gi="'+cur+'"]',spine);if(a)a.scrollIntoView({block:"start"});},60);
})();
