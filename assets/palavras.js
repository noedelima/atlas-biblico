/* ATLAS BÍBLICO INTERATIVO · concordância: português, hebraico e grego */
(function(){
"use strict";
var esc=A.esc, f=A.$("#pform"), inp=A.$("#pq"), out=A.$("#pres"), lem=A.$("#plemas"), seq=0, B=window.BIBLIOTECA, tudo=null;
function carregaTudo(aviso){
  if(tudo)return tudo; var n=0; tudo=Promise.all(B.map(function(b){return A.texto(b.s).then(function(){n++;aviso(n);});})); tudo.catch(function(){tudo=null;}); return tudo;
}
function destaca(t,re){var o="",i=0,m,n=t.normalize("NFD"),mapa=[],lim="";for(var k=0;k<t.length;k++){var d=A.norm(t[k]);for(var j=0;j<d.length;j++)mapa.push(k);lim+=d;}mapa.push(t.length);re.lastIndex=0;while((m=re.exec(lim))){if(!m[0]){re.lastIndex++;continue;}var a=mapa[m.index+(m[1]||"").length],z=mapa[m.index+m[0].length];o+=esc(t.slice(i,a))+"<mark>"+esc(t.slice(a,z))+"</mark>";i=z;}return o+esc(t.slice(i));}
function regex(q){var t=A.norm(q).replace(/[^\p{L}\p{N}\s*-]/gu,"").trim().replace(/[-]/g,"\\-").replace(/\*/g,"[a-z]*").replace(/\s+/g,"\\s+");return t?new RegExp("(^|[^a-z0-9])"+t+"(?![a-z0-9])","g"):null;}

function grupos(us,linha){
  /* us: [{s,c,v}] em ordem; pinta por livro, abrindo sob demanda */
  var g=[],ult=null;us.forEach(function(u){if(u.s!==ult){g.push({s:u.s,l:[]});ult=u.s;}g[g.length-1].l.push(u);});
  var d=A.el("div",{class:"livros-res"});
  g.forEach(function(q){
    var b=A.livroInfo(q.s), e=A.el("details",{class:"gl"},"<summary><b>"+esc(b.n)+"</b><span>"+q.l.length+"</span></summary>"), feito=0; d.appendChild(e);
    function mais(){var ul=A.$("ul",e)||e.appendChild(A.el("ul",{class:"lref"})), p=q.l.slice(feito,feito+40), bt=A.$("button",e); feito+=p.length; if(bt)bt.remove();
      A.texto(q.s).then(function(){p.forEach(function(u){if(!u.v){ul.appendChild(A.el("li",null,'<a href="biblioteca.html#'+u.s+"."+u.c+'">'+u.s+" "+u.c+"</a><p>No capítulo, com a numeração grega própria.</p>"));return;} var ar=TEXTO.livro(u.s).caps[u.c],t=ar&&ar[u.v-1]||"";ul.appendChild(A.el("li",null,'<a href="biblioteca.html#'+u.s+"."+u.c+"."+u.v+'">'+u.s+" "+u.c+":"+u.v+"</a><p>"+(linha?linha(t):esc(t))+"</p>"));});
        if(feito<q.l.length){var m=A.el("button",{type:"button",class:"btn min"},"Mostrar mais "+Math.min(40,q.l.length-feito));m.onclick=mais;e.appendChild(m);}});}
    e.addEventListener("toggle",function(){if(e.open&&!feito)mais();}); if(g.length<4||us.length<=25)e.open=true;
  }); return d;
}

function vezes(e){return (e[4]||0)+(e[5]||0);}
function lemas(q){
  /* lemas cujo sentido em português traz a palavra buscada */
  lem.innerHTML=""; if(!q)return; var n=++seq;
  A.lexicoGrego().then(function(L){
    if(n!==seq)return; var qn=A.norm(q).trim(), o=[], he=/[\u0590-\u05ff]/.test(q), gr=/[\u0370-\u03ff\u1f00-\u1fff]/.test(q), st=q.trim().toUpperCase().match(/^([HG])0*(\d+)$/), cons=function(t){return t.normalize("NFD").replace(/[^\u05d0-\u05ea]/g,"");};
    for(var k in L){var e=L[k],p=0;
      if(st)p=k===st[1]+("0000"+st[2]).slice(-Math.max(4,st[2].length))?9:0; else if(he)p=cons(e[0])===cons(q)?5:0; else if(gr)p=A.norm(e[0])===qn?5:0;
      else if(qn.length>1){var ss=A.norm(e[2]).split(/[,(){}]+/).map(function(x){return x.trim();});p=ss[0]===qn?4:ss.indexOf(qn)>=0?3:ss.some(function(x){return (" "+x+" ").indexOf(" "+qn+" ")>=0;})?2:A.norm(e[1]).replace(/[^a-z]/g,"")===qn.replace(/[^a-z]/g,"")?2:0;}
      if(p)o.push([k,e,p]);}
    o.sort(function(a,b){return b[2]-a[2]||vezes(b[1])-vezes(a[1]);}); if(!o.length)return;
    lem.innerHTML="<h2>"+(o.length===1?"A palavra original":"Palavras originais com esse sentido")+'</h2><div class="lemas">'+o.slice(0,14).map(function(x){var g=x[0][0]==="G";return '<a href="#lema='+x[0]+'"><span class="'+(g?"gre":"heb")+'" lang="'+(g?"grc":"he")+'">'+esc(x[1][0])+"</span><i>"+esc(x[1][1])+"</i><small>"+esc(x[1][2]||x[1][3])+", "+A.num(vezes(x[1]))+"×</small></a>";}).join("")+"</div>";
  });
}
function busca(q){
  q=q.trim(); inp.value=q; out.innerHTML=""; lemas(q); if(!q){A.$("#pex").hidden=false;return;} A.$("#pex").hidden=true; document.title=q+" | Palavras | Atlas Bíblico";
  if(/[\u0370-\u05ff\u1f00-\u1fff]/.test(q)||/^[HGhg]\d+$/.test(q)) return; var re=regex(q); if(!re) return; var n=seq;
  out.innerHTML='<p class="vazio" role="status">Lendo a Bíblia inteira…</p>'; var st=out.firstChild;
  carregaTudo(function(k){if(n===seq)st.textContent="Lendo a Bíblia inteira: "+k+" de "+B.length+" livros";}).then(function(){
    if(n!==seq)return; var us=[], tot=0;
    B.forEach(function(b){var cs=TEXTO.livro(b.s).caps;Object.keys(cs).forEach(function(c){cs[c].forEach(function(t,i){var m=A.norm(t).match(re);if(m){tot+=m.length;us.push({s:b.s,c:+c,v:i+1});}});});});
    out.innerHTML="<h2>“"+esc(q)+"” em português</h2><p>"+(us.length?A.num(tot)+(tot===1?" ocorrência":" ocorrências")+" em "+A.num(us.length)+(us.length===1?" versículo":" versículos"):"Nenhum versículo traz essa forma. Experimente o radical com asterisco, como <a href=\"#q="+encodeURIComponent(q.slice(0,Math.max(3,q.length-2))+"*")+'">'+esc(q.slice(0,Math.max(3,q.length-2)))+"*</a>.")+"</p>"+(us.length?Estudo.barras(us):""); if(us.length)out.appendChild(grupos(us,function(t){return destaca(t,re);}));
  }).catch(function(){if(n===seq)out.innerHTML='<p class="vazio">Não foi possível carregar todos os livros. Verifique a conexão e tente de novo.</p>';});
}
function lema(k){
  var n=++seq; lem.innerHTML="";A.$("#pex").hidden=true;out.innerHTML=""; var fi=A.el("div",{class:"ficha"});out.appendChild(fi);
  Promise.all([A.lexicoGrego(),A.usos(k.charAt(0)),k.charAt(0)==="G"?A.usos("L"):{}]).then(function(r){if(n!==seq)return;var e=r[0][k];if(!e){out.innerHTML='<p class="vazio">Não há palavra com esse número.</p>';return;}
    document.title=e[1]+" | Palavras | Atlas Bíblico"; inp.value=e[0]; Estudo.ficha(fi,k).then(function(){var a=A.$(".acoes",fi);if(a)a.remove();}); var gr=k.charAt(0)==="G";
    [[r[1][k],gr?"No Novo Testamento":"Onde aparece"],[r[2][k],"Na Septuaginta"]].forEach(function(q){if(!q[0])return;out.appendChild(A.el("h2",null,q[1]));out.appendChild(grupos(A.expandir(q[0])));}); });
}
f.addEventListener("submit",function(e){e.preventDefault();var h="#q="+encodeURIComponent(inp.value.trim());if(location.hash===h)busca(inp.value);else location.hash=h;});
function rota(){var h=location.hash.slice(1),m=h.match(/^lema=([HG]\d{4,5})/);if(m){lema(m[1]);return;}m=h.match(/^q=(.*)/);busca(m?decodeURIComponent(m[1]):"");}
window.addEventListener("hashchange",rota); rota();
})();
