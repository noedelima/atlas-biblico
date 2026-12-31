/* ATLAS BÍBLICO INTERATIVO · o progresso num link
   Capítulos lidos, marcador, plano e trilhas cabem em poucos bytes, que viajam
   depois do # do endereço: o navegador não envia essa parte a servidor nenhum.
   Notas e respostas ficam de fora; elas vão só na cópia em arquivo.
   Formato 1: [1][plano, 4 bytes][nº de trilhas: tamanho do id, id, 2 bytes de passos]
              [nº de livros: posição na BIBLIOTECA, um bit por capítulo; +128 se está todo lido, e aí sem os bits][marcador: livro+1, capítulo, versículo][soma] */
window.Progresso=(function(){
"use strict";
var P={}, B=window.BIBLIOTECA;
P.caps=function(b){if(b.ks)return b.ks.map(String);var o=[];for(var i=1;i<=b.c;i++)o.push(String(i));return o;};
function lista(x){return Array.isArray(x)?x:[];}

/* só o que existe no atlas: serve para o que está guardado, para o link e para a cópia */
P.limpo=function(d){
  d=d&&typeof d==="object"?d:{}; var o={plano:[],trilhas:{},lidos:{},marcador:null}, n=0;
  PLANO.forEach(function(q){n+=q.dias.length;});
  lista(d.plano).forEach(function(i){if(i>=1&&i<=n&&i%1===0&&o.plano.indexOf(i)<0)o.plano.push(i);});
  TRILHAS.forEach(function(t){var l=lista((d.trilhas||{})[t.id]).filter(function(i,k,a){return i>=0&&i<t.passos.length&&i%1===0&&a.indexOf(i)===k;});if(l.length)o.trilhas[t.id]=l;});
  B.forEach(function(b){var ks=P.caps(b),l=lista((d.lidos||{})[b.s]).map(String);l=ks.filter(function(k){return l.indexOf(k)>=0;});if(l.length)o.lidos[b.s]=l;});
  var m=d.marcador, lv=m&&A.livroInfo(m.s); if(lv&&P.caps(lv).indexOf(String(m.c))>=0)o.marcador={s:lv.s,c:String(m.c),v:m.v>=1&&m.v<=200&&m.v%1===0?m.v:null,n:lv.n};
  return o;
};
P.atual=function(){return P.limpo({plano:A.guarda("plano"),trilhas:A.guarda("trilhas"),lidos:A.guarda("lidos"),marcador:A.guarda("marcador")});};
P.conta=function(d){
  function soma(o){return Object.keys(o).reduce(function(s,k){return s+o[k].length;},0);}
  return {caps:soma(d.lidos),dias:d.plano.length,passos:soma(d.trilhas),marcador:d.marcador,tem:!!(soma(d.lidos)||d.plano.length||soma(d.trilhas)||d.marcador)};
};
/* une os dois lados: o que foi feito em qualquer um conta como feito. Uma cópia antiga não puxa o marcador para trás (`fica`) */
P.juntar=function(d,fica){
  d=P.limpo(d); var a=P.atual(), k;
  a.plano=a.plano.concat(d.plano); for(k in d.trilhas)a.trilhas[k]=(a.trilhas[k]||[]).concat(d.trilhas[k]); for(k in d.lidos)a.lidos[k]=(a.lidos[k]||[]).concat(d.lidos[k]); if(d.marcador&&!(fica&&a.marcador))a.marcador=d.marcador;
  a=P.limpo(a); return ["plano","trilhas","lidos","marcador"].every(function(c){return a[c]===null||A.guarda(c,a[c]);});
};

function soma(o){return o.reduce(function(s,b){return (s*31+b)&255;},7);}
P.codifica=function(d){
  var o=[1], m=0, ids=Object.keys(d.trilhas), i;
  d.plano.forEach(function(x){m|=1<<(x-1);}); o.push(m>>>24&255,m>>>16&255,m>>>8&255,m&255);
  o.push(ids.length); ids.forEach(function(id){var q=0;d.trilhas[id].forEach(function(x){q|=1<<x;});o.push(id.length);for(i=0;i<id.length;i++)o.push(id.charCodeAt(i));o.push(q>>>8&255,q&255);});
  var ls=B.filter(function(b){return d.lidos[b.s];}); o.push(ls.length);
  ls.forEach(function(b){var ks=P.caps(b);if(d.lidos[b.s].length===ks.length){o.push(B.indexOf(b)|128);return;}var by=Array(Math.ceil(ks.length/8)).fill(0);d.lidos[b.s].forEach(function(c){var x=ks.indexOf(c);by[x>>3]|=1<<(x&7);});o.push(B.indexOf(b));o=o.concat(by);});
  var r=d.marcador, lv=r&&A.livroInfo(r.s); if(r)o.push(B.indexOf(lv)+1,P.caps(lv).indexOf(r.c),r.v||0);else o.push(0,0,0);
  o.push(soma(o)); return btoa(String.fromCharCode.apply(null,o)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
};
/* devolve null se o link estiver cortado ou não for do atlas */
P.decodifica=function(t){
  if(!/^[\w-]{12,2000}$/.test(t))return null;
  try{
    var o=atob(t.replace(/-/g,"+").replace(/_/g,"/")).split("").map(function(c){return c.charCodeAt(0);}), p=0, d={plano:[],trilhas:{},lidos:{},marcador:null}, i, n;
    if(o.pop()!==soma(o)||o[0]!==1)return null;
    function le(){if(p>=o.length)throw 0;return o[p++];}
    le(); var m=0; for(i=0;i<4;i++)m=m<<8|le(); for(i=0;i<32;i++)if(m>>>i&1)d.plano.push(i+1);
    for(n=le();n--;){var id="",q=le();while(q--)id+=String.fromCharCode(le());q=le()<<8;q|=le();var l=[];for(i=0;i<16;i++)if(q>>i&1)l.push(i);d.trilhas[id]=l;}
    for(n=le();n--;){var ib=le(),b=B[ib&127];if(!b)return null;var ks=P.caps(b),by=[];if(ib&128){d.lidos[b.s]=ks;continue;}for(i=0;i<Math.ceil(ks.length/8);i++)by.push(le());d.lidos[b.s]=ks.filter(function(_,x){return by[x>>3]>>(x&7)&1;});}
    var lb=le(),lc=le(),v=le(); if(lb&&B[lb-1])d.marcador={s:B[lb-1].s,c:P.caps(B[lb-1])[lc],v:v||null};
    return p===o.length?P.limpo(d):null;
  }catch(e){return null;}
};
P.link=function(d){
  var base=/^https?:$/.test(location.protocol)?location.href.split("#")[0]:A.$('meta[property="og:url"]').content; return base+"#trazer="+P.codifica(d);
};
return P;
})();
