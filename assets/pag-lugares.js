/* ATLAS BÍBLICO INTERATIVO · todos os lugares da Bíblia */
(function(){
"use strict";
var esc=A.esc, L=[], M=Mapa.criar(A.$("#lmapa"),{roda:true}), lis=A.$("#llista"), inp=A.$("#lq"), sel=A.$("#llivro"), tip=A.$("#ltipo"), cont=A.$("#lcont"), fic=A.$("#lficha"), id={}, atual=[], cap=null, tm;
M.reservas=[]; var GRP={cidade:["cidade","bairro","acampamento"],regiao:["região","área natural","deserto","campo","floresta"],relevo:["monte","colina","cordilheira","serra","vale","penhasco","rocha","desfiladeiro","promontório"],agua:["rio","ribeiro sazonal","mar ou lago","fonte","poço","tanque","vau","canal","ilha"],obra:["porta","construção","altar","estrada","salão","sala","fortaleza","jardim","monte de pedras","mina","árvore"]};
var COR={cidade:"var(--roma)",regiao:"var(--trigo)",relevo:"var(--oliva)",agua:"var(--lapis)",obra:"var(--purpura)"};
function grupo(t){for(var k in GRP)if(GRP[k].indexOf(t)>=0)return k;return "regiao";}
sel.innerHTML='<option value="">Toda a Bíblia</option>'+window.BIBLIOTECA.filter(function(b){return !b.d;}).map(function(b){return '<option value="'+b.s+'">'+esc(b.n)+"</option>";}).join("");
function filtra(enq){
  var q=A.norm(inp.value.trim()), s=sel.value, t=tip.value, re=s&&new RegExp("(?:^|;)"+s+":");
  atual=L.filter(function(l){return (!q||A.norm(l[1]).indexOf(q)>=0||A.norm(l[2]).indexOf(q)>=0)&&(!re||re.test(l[6]))&&(!t||grupo(l[3])===t);});
  if(cap){var ok={};cap.forEach(function(o){ok[o.l[0]]=1;});atual=atual.filter(function(l){return ok[l[0]];});}
  atual.sort(function(a,b){return b[7]-a[7];}); cont.textContent=atual.length===1?"1 lugar":A.num(atual.length)+" lugares";
  lis.innerHTML=atual.slice(0,250).map(function(l){return '<li><button type="button" data-l="'+l[0]+'"><b>'+esc(l[1])+"</b><span>"+esc(l[3])+", "+A.num(l[7])+(l[7]===1?" versículo":" versículos")+(l[5].length?"":", sem posição conhecida")+"</span></button></li>";}).join("")+(atual.length>250?'<li class="fonte">Refine a busca para ver os demais.</li>':"");
  var pts=atual.filter(function(l){return l[5].length;}).map(function(l,i){var c=l[5][0],g=grupo(l[3]);return {id:l[0],nome:l[1],lon:c[0],lat:c[1],conf:Estudo.certeza(c[2]),peso:l[7],cor:COR[g],r:l[7]>100?8:l[7]>15?6.5:5,rot:l[1]+", "+l[3],semFoco:i>40,zmin:atual.length>160?(l[7]>60?0:l[7]>20?5.6:l[7]>6?6.7:l[7]>2?7.6:8.4):0,aoClicar:function(){location.hash="#lugar="+l[0];}};});
  M.pontos(pts); if(enq&&pts.length)M.enquadrar(pts.filter(function(p){return p.lon>-12&&p.lon<63;}).map(function(p){return [p.lon,p.lat];}),{zmax:9});
}
function abre(l){
  var c=l[5]; M.marcar(l[0]);
  fic.hidden=false; document.body.classList.add("lug-on");
  var h='<button type="button" class="btn leve fechar" aria-label="Fechar">'+A.ico("x")+"</button><h2>"+esc(l[1])+"</h2><p>"+esc(l[3].charAt(0).toUpperCase()+l[3].slice(1))+(A.norm(l[1])!==A.norm(l[2].replace(/ \d+$/,""))?", em inglês "+esc(l[2].replace(/ \d+$/,"")):"")+"</p>";
  if(c.length){h+="<p>"+A.selo(Estudo.certeza(c[0][2]))+"</p>"; h+=c.length>1?"<p>As identificações propostas, da mais à menos aceita:</p><ol class=\"alts\">"+c.map(function(q,i){return '<li><button type="button" data-i="'+i+'">'+esc(q[3]||"ponto "+(i+1))+'</button><span class="medida"><i style="width:'+Math.max(3,Math.min(100,q[2]/10))+'%"></i></span></li>';}).join("")+"</ol>":(c[0][3]&&c[0][3]!==l[2].replace(/ \d+$/,"")?"<p>Identificado com "+esc(c[0][3])+".</p>":"");}
  else h+="<p>Ninguém sabe onde ficava.</p>";
  var us=A.expandir(l[6]); h+=Estudo.barras(us)+"<h3>"+A.num(l[7])+(l[7]===1?" versículo":" versículos")+'</h3><div class="refs">'+us.slice(0,120).map(function(u){return '<a href="biblioteca.html#'+u.s+"."+u.c+"."+u.v+'">'+u.s+" "+u.c+":"+u.v+"</a>";}).join(" ")+(us.length>120?" e outros "+(us.length-120):"")+"</div>";
  fic.innerHTML=h; fic.scrollTop=0;
  A.$(".fechar",fic).onclick=function(){fic.hidden=true;document.body.classList.remove("lug-on");M.marcar(null);history.replaceState(null,"","#");document.title="Lugares da Bíblia | Atlas Bíblico";};
  A.$$(".alts button",fic).forEach(function(b){b.onclick=function(){var q=c[b.dataset.i];M.textos([{t:q[3]||"",lon:q[0],lat:q[1],tam:18}]);M.voar(q[0],q[1],9.5);};});
  M.textos([]); if(c.length)M.voar(c[0][0],c[0][1],Math.max(8,Math.min(9.6,M.vista().z))); document.title=l[1]+" | Lugares | Atlas Bíblico";
}
inp.addEventListener("input",function(){clearTimeout(tm);tm=setTimeout(function(){cap=null;filtra(true);},160);}); [sel,tip].forEach(function(e){e.addEventListener("change",function(){cap=null;filtra(true);});});
lis.addEventListener("click",function(e){var b=e.target.closest("button");if(b)location.hash="#lugar="+b.dataset.l;});
function rota(ini){
  var h=decodeURIComponent(location.hash.slice(1)),m=h.match(/^lugar=(.+)/);
  if(m&&id[m[1]]){if(ini)filtra(false);if(atual.indexOf(id[m[1]])<0){inp.value="";sel.value="";tip.value="";cap=null;filtra(false);}abre(id[m[1]]);return;}
  m=h.match(/^cap=([^.]+)\.(\d+)/); if(m){Estudo.lugaresDe(m[1],m[2]).then(function(l){cap=l;sel.value=m[1];filtra(true);cont.textContent=(l.length===1?"1 lugar":l.length+" lugares")+" em "+A.livroInfo(m[1]).n+" "+m[2];});return;}
  if(ini){filtra(false);M.voar(35.6,32.2,6.3,0);}
}
window.addEventListener("hashchange",function(){rota(false);});
M.aoEnquadrar=function(){M.voar(35.4,32,7.2);};
A.lugares().then(function(l){L=l;l.forEach(function(q){id[q[0]]=q;});rota(true);},function(){cont.textContent="Não foi possível carregar os lugares. Verifique a conexão e recarregue a página.";});
})();
