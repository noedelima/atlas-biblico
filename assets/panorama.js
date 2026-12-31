/* ATLAS BÍBLICO INTERATIVO · a Bíblia inteira numa linha */
(function(){
"use strict";
var S=A.svg, sv=A.$("#pan"), YE=92, HE=74, A0=20, A1=400, B0=566, B1=1260;
sv.setAttribute("viewBox","0 0 1280 530"); sv.classList.add("graf");
function t(x,y,s,c,a,st){var e=S("text",{x:x,y:y,class:c||null,"text-anchor":a||null,style:st||null},s);sv.appendChild(e);return e;}
function xb(q){return B0+(1100-q)/(1100-400)*(B1-B0);}
function era(x,y,w,h,href,n,sub,cor,vaz){var a=S("a",{href:href,class:"era","aria-label":n+", "+sub});a.appendChild(S("rect",{class:"alvo",x:x,y:y,width:w,height:h,rx:9,fill:vaz?"var(--papel)":cor,stroke:cor,"stroke-width":2,"stroke-dasharray":vaz?"8 5":null}));var k=vaz?"var(--tinta)":"var(--sobre-oliva)";a.appendChild(S("text",{x:x+w/2,y:y+h/2-(sub?3:-6),"text-anchor":"middle",class:"tit",style:"fill:"+k},n));if(sub)a.appendChild(S("text",{x:x+w/2,y:y+h/2+17,"text-anchor":"middle",style:"fill:"+k},sub));sv.appendChild(a);}
t(A0,30,"Anos contados desde a Criação","tit"); t(A0,52,"o total muda conforme a tradição do texto","mudo"); t(B0,30,"Datas a.C. confirmadas por outros povos","tit"); t(B0,52,"registros assírios, babilônicos e persas","mudo");
var w=(A1-A0)/3; [["Gênesis 1–11","Da criação a Babel","atlas.html","var(--oliva)"],["Patriarcas","Gn 12–50","patriarcas.html","var(--lapis)"],["Êxodo","Êx a Dt","exodo.html","var(--roma)"]].forEach(function(e,i){era(A0+i*w,YE,w-5,HE,e[2],e[0],e[1],e[3]);});
era(A1+3,YE,B0-A1-9,HE,"conquista.html","Conquista e Juízes","datas em aberto","var(--trigo)",true);
var MO=xb(931),RE=xb(605); era(B0,YE,MO-B0-5,HE,"monarquia.html","Rute, Samuel, Davi","1050 a 931","var(--oliva)"); era(MO,YE,RE-MO-5,HE,"reis.html","Salomão e os dois reinos","até a queda de Jerusalém","var(--lapis)"); era(RE,YE,xb(430)-RE,HE,"exilio.html","Exílio e retorno","605 a 430","var(--roma)");
var ye=YE+HE+16; sv.appendChild(S("line",{x1:B0,x2:B1,y1:ye,y2:ye,class:"eixo"})); [1000,900,800,700,600,500,400].forEach(function(a){sv.appendChild(S("line",{x1:xb(a),x2:xb(a),y1:ye,y2:ye+6,class:"eixo"}));t(xb(a),ye+24,a,"mudo","middle");});
[[722,"Samaria cai"],[586,"Jerusalém cai"]].forEach(function(m){sv.appendChild(S("line",{x1:xb(m[0]),x2:xb(m[0]),y1:YE-12,y2:YE-1,stroke:"var(--tinta)","stroke-width":2}));t(xb(m[0]),YE-16,m[1]+", "+m[0],"forte","middle");});
/* profetas */
var YP=300; t(A0,YP-6,"Os profetas, na linha dos reis","tit"); t(A0,YP+17,"posições aproximadas; Joel e Obadias são os mais discutidos","mudo"); sv.appendChild(S("line",{x1:xb(785),x2:xb(415),y1:YP,y2:YP,class:"eixo"}));
[[770,"Jonas",-2,"jn"],[757,"Amós",1,"am"],[738,"Oseias",-1,"os"],[720,"Isaías",2,"is"],[704,"Miqueias",-2,"mq"],[640,"Naum e Sofonias",1,"na"],[615,"Jeremias e Habacuque",-1,"jr"],[575,"Ezequiel e Daniel",2,"ez"],[520,"Ageu e Zacarias",1,"ag"],[440,"Malaquias",-1,"ml"]].forEach(function(p){
  var x=xb(p[0]),y=YP+(p[2]>0?6+p[2]*22:2+p[2]*22),a=S("a",{href:p[3]==="ez"?"exilio.html":"profetas.html","aria-label":p[1]}); sv.appendChild(S("line",{x1:x,x2:x,y1:YP,y2:p[2]>0?y-12:y+4,class:"fio"})); a.appendChild(S("rect",{class:"prof",x:x-6,y:YP-6,width:12,height:12,transform:"rotate(45 "+x+" "+YP+")",fill:"var(--purpura)"}));a.appendChild(S("text",{x:x,y:y,"text-anchor":"middle"},p[1]));sv.appendChild(a);});
/* os Escritos */
era(A0,356,B0-A0-6,46,"escritos.html","Jó, Salmos, Provérbios e os outros Escritos","","var(--purpura)",true);
/* entre os Testamentos */
var YN=452; t(A0,YN-10,"Entre os Testamentos","tit"); var m=S("a",{href:"biblioteca.html#1Mc.2"}); m.appendChild(S("text",{x:A0,y:YN+14,style:"fill:var(--lapis);text-decoration:underline"},"Os Macabeus se levantam em Modin, 167 a.C.")); sv.appendChild(m);
t(B0,YN-14,"Depois de Cristo, em menos de cem anos","tit"); era(B0,YN,220,58,"evangelhos.html","Os Evangelhos","até 30 ou 33","var(--oliva)"); era(B0+225,YN,230,58,"atos.html","Atos e Apocalipse","de 30 a 95","var(--roma)"); era(B0+460,YN,240,58,"cartas.html","As cartas","de 48 a 95","var(--lapis)");
})();
