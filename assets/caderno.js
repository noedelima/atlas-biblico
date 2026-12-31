/* ATLAS BÍBLICO INTERATIVO · caderno de notas (só neste aparelho) */
(function(){
"use strict";
var esc=A.esc, cx=A.$("#notas"), q=A.$("#cq");
function ordem(r){var m=r.match(/^(\S+) (\d+):(\d+)/),i=window.BIBLIOTECA.findIndex(function(b){return b.s===m[1];});return i*1e6+ +m[2]*1e3+ +m[3];}
function lista(){var n=Estudo.notas();return Object.keys(n).filter(function(r){return /^\S+ \d+:\d+$/.test(r)&&A.livroInfo(r.split(" ")[0]);}).sort(function(a,b){return ordem(a)-ordem(b);}).map(function(r){return {r:r,n:n[r]};});}
function pinta(){
  var l=lista(), f=A.norm(q.value.trim()); A.$("#cacoes").hidden=!l.length; A.$("#cvazio").hidden=!!l.length; if(f)l=l.filter(function(x){return A.norm(x.n.t+" "+x.r+" "+A.livroInfo(x.r.split(" ")[0]).n).indexOf(f)>=0;});
  cx.innerHTML=l.map(function(x){return '<li class="m-'+esc(x.n.cor||"")+'"><a href="'+esc(A.urlRef(x.r))+'">'+esc(A.livroInfo(x.r.split(" ")[0]).n+" "+x.r.split(" ")[1])+'</a><blockquote data-r="'+esc(x.r)+'"></blockquote>'+(x.n.t?"<p>"+esc(x.n.t).replace(/\n/g,"<br>")+"</p>":"")+'<button type="button" class="btn min leve" data-x="'+esc(x.r)+'">Apagar</button></li>';}).join("")||(f?'<li class="vazio" role="status">Nenhuma nota com “'+esc(q.value.trim())+'”.</li>':"");
  var ls={};l.forEach(function(x){ls[x.r.split(" ")[0]]=1;}); Object.keys(ls).forEach(function(s){A.texto(s).then(function(){A.$$("blockquote[data-r]",cx).forEach(function(b){if(b.dataset.r.split(" ")[0]===s){var p=TEXTO.passagem(b.dataset.r);b.textContent=p?p[0].versos[0].t:"";}});});});
}
q.addEventListener("input",pinta);
cx.addEventListener("click",function(e){var b=e.target.closest("[data-x]");if(!b)return;if(b.dataset.ok){Estudo.anotar(b.dataset.x,null);pinta();}else{b.dataset.ok=1;b.textContent="Apagar mesmo?";setTimeout(function(){if(b.isConnected){delete b.dataset.ok;b.textContent="Apagar";}},4000);}});
function baixa(nome,tipo,t){var u=URL.createObjectURL(new Blob([t],{type:tipo})),a=A.el("a",{href:u,download:nome});document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u);},4000);}
A.$("#ctxt").onclick=function(){var l=lista(),ss={};l.forEach(function(x){ss[x.r.split(" ")[0]]=1;});Promise.all(Object.keys(ss).map(A.texto)).then(function(){baixa("caderno-biblico.md","text/markdown;charset=utf-8","# Caderno bíblico\n\n"+l.map(function(x){var p=TEXTO.passagem(x.r);return "## "+x.r+"\n\n> "+(p?p[0].versos[0].t:"")+"\n"+(x.n.t?"\n"+x.n.t+"\n":"");}).join("\n"));});};
A.$("#cjson").onclick=function(){baixa("caderno-biblico.json","application/json",JSON.stringify({formato:"atlas-biblico-notas",versao:1,notas:Estudo.notas()},null,1));};
A.$("#cimp").onchange=function(){var a=this.files[0],eu=this;if(!a)return;if(a.size>5e6){A.avisar("Arquivo grande demais.");return;}var r=new FileReader();r.onload=function(){try{var d=JSON.parse(r.result);if(d.formato!=="atlas-biblico-notas")throw 0;var n=Estudo.notas(),k=0;Object.keys(d.notas).forEach(function(x){var v=d.notas[x];if(/^[1-3]?[A-Za-zÀ-ÿ]+ \d+:\d+$/.test(x)&&v){n[x]={t:String(v.t||"").slice(0,20000),cor:/^(trigo|oliva|roma|ceu)$/.test(v.cor)?v.cor:"",em:+v.em||Date.now()};k++;}});A.guarda("notas",n);pinta();A.avisar(k+(k===1?" nota recuperada":" notas recuperadas"));}catch(e){A.avisar("Este arquivo não é uma cópia do caderno.");}eu.value="";};r.readAsText(a);};
pinta();
})();
