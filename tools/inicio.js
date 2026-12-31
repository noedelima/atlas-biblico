/* Gera dados-inicio.js: o traçado resumido de cada jornada para o mapa da página inicial.
   Uso: node tools/inicio.js */
"use strict";
const fs=require("fs"),vm=require("vm"),path=require("path"),R=path.join(__dirname,"..");
const L=[["patriarcas","PATRIARCAS","Os Patriarcas","Abraão sai de Ur sem saber para onde vai. Três gerações depois, a família inteira está no Egito."],
["exodo","EXODO","O Êxodo","Quarenta anos entre o Egito e a terra prometida, etapa por etapa."],
["conquista","CONQUISTA","Conquista e Juízes","De Jericó às planícies filisteias, com as tribos encontrando seu lugar."],
["monarquia","MONARQUIA","Rute, Samuel e Davi","Uma colheita em Belém termina com um rei em Jerusalém."],
["reis","REIS","Salomão e os dois reinos","O Templo sobe, o reino se parte, e dois impérios batem à porta."],
["exilio","EXILIO","Exílio e retorno","Da Babilônia de volta às ruínas, para erguer altar, Templo e muros."],
["evangelhos","EVANGELHOS","Os Evangelhos","De Belém a Jerusalém, com a Galileia no meio de tudo."],
["atos","ATOS","Atos e Apocalipse","Três viagens, um naufrágio e uma ilha: a boa notícia chega a Roma."]];
const num=n=>+n.toFixed(2);
const o=L.map(([f,g,n,t])=>{const c={};c.window=c;vm.runInNewContext(fs.readFileSync(path.join(R,"dados-"+f+".js"),"utf8"),c);const X=c[g],lug={};X.LUG.forEach(l=>lug[l.id]=l);
  const P=(X.PERNAS||X.JORN).map(p=>(p.etapas||X.ETAPAS.filter(e=>e.perna===p.id)).map(e=>lug[e.lugar]).filter((l,i,a)=>l&&l!==a[i-1]).map(l=>[l.nome.replace(/ (·|—) .*/,"").replace(/^m\. /,"monte "),num(l.lon),num(l.lat)]));
  return {id:f,n,t,r:P.filter(p=>p.length)};});
fs.writeFileSync(path.join(R,"dados-inicio.js"),"/* Gerado por tools/inicio.js a partir dos dados das jornadas. Não edite à mão. */\nwindow.INICIO="+JSON.stringify(o)+";\n");
