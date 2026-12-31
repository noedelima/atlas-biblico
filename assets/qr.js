/* ATLAS BÍBLICO INTERATIVO · gerador de QR code (ISO/IEC 18004)
   Feito para o atlas, sem dependências: modo byte, correção M ou L, versões 1 a 25.
   QR.matriz(texto) → [[0|1]] ou null se não couber; QR.svg(texto, rotulo) → marcação SVG. */
window.QR=(function(){
"use strict";
/* por versão: bytes de correção por bloco e número de blocos */
var ECL={L:[7,10,15,20,26,18,20,24,30,18,20,24,26,30,22,24,28,30,28,28,28,28,30,30,26],M:[10,16,26,18,24,16,18,22,22,26,30,22,22,24,24,28,28,26,26,26,26,28,28,28,28]};
var BLO={L:[1,1,1,1,1,2,2,2,2,4,4,4,4,4,6,6,6,6,7,8,8,9,9,10,12],M:[1,1,1,2,2,4,4,4,5,5,5,8,9,9,10,10,11,13,14,16,17,17,18,20,21]};
var EXP=[],LOG=[],i,x=1; for(i=0;i<255;i++){EXP[i]=x;LOG[x]=i;x<<=1;if(x&256)x^=0x11d;}
function vezes(a,b){return a&&b?EXP[(LOG[a]+LOG[b])%255]:0;}
function modulos(v){var r=(16*v+128)*v+64;if(v>=2){var n=Math.floor(v/7)+2;r-=(25*n-10)*n-55;if(v>=7)r-=36;}return r;}
function cabe(v,e){return Math.floor(modulos(v)/8)-ECL[e][v-1]*BLO[e][v-1];}
function gerador(g){var p=[1],i,j;for(i=0;i<g;i++){p.push(0);for(j=p.length-1;j>0;j--)p[j]^=vezes(p[j-1],EXP[i]);}return p;}
function correcao(d,g){var r=d.concat(Array(g.length-1).fill(0)),i,j,f;for(i=0;i<d.length;i++){f=r[i];if(f)for(j=0;j<g.length;j++)r[i+j]^=vezes(g[j],f);}return r.slice(d.length);}
function utf8(t){return unescape(encodeURIComponent(t)).split("").map(function(c){return c.charCodeAt(0);});}
function alinha(v){if(v===1)return [];var n=Math.floor(v/7)+2,p=Math.ceil((v*4+4)/(n*2-2))*2,o=[6],i;for(i=0;i<n-1;i++)o.splice(1,0,v*4+10-i*p);return o;}

function matriz(texto){
  var by=utf8(texto), e, v=0, k; ["M","L"].some(function(q){for(k=1;k<=25;k++)if(by.length+(k<10?2:3)<=cabe(k,q)){v=k;e=q;return true;}return false;}); if(!v)return null;
  /* bits: modo, tamanho, dados, enchimento */
  var bits=[], cap=cabe(v,e); function poe(n,c){while(c--)bits.push(n>>>c&1);} poe(4,4);poe(by.length,v<10?8:16);by.forEach(function(b){poe(b,8);}); poe(0,Math.min(4,cap*8-bits.length)); while(bits.length%8)bits.push(0);
  var d=[],i,j; for(i=0;i<bits.length;i+=8)d.push(parseInt(bits.slice(i,i+8).join(""),2)); for(i=0;d.length<cap;i^=1)d.push(i?0x11:0xec);
  /* blocos com correção, intercalados */
  var nb=BLO[e][v-1], ne=ECL[e][v-1], tot=Math.floor(modulos(v)/8), curtos=nb-tot%nb, tam=Math.floor(tot/nb)-ne, g=gerador(ne), bl=[], ec=[], p=0, o=[];
  for(i=0;i<nb;i++){var q=d.slice(p,p+=tam+(i<curtos?0:1));bl.push(q);ec.push(correcao(q,g));}
  for(j=0;j<=tam;j++)bl.forEach(function(q){if(j<q.length)o.push(q[j]);}); for(j=0;j<ne;j++)ec.forEach(function(q){o.push(q[j]);});
  /* desenho: `f` marca os módulos de função */
  var n=v*4+17, m=[], f=[]; for(i=0;i<n;i++){m.push(Array(n).fill(0));f.push(Array(n).fill(0));}
  function pt(l,c,b){if(l>=0&&c>=0&&l<n&&c<n){m[l][c]=b?1:0;f[l][c]=1;}}
  for(i=0;i<n;i++){pt(6,i,i%2===0);pt(i,6,i%2===0);}
  [[3,3],[3,n-4],[n-4,3]].forEach(function(z){for(i=-4;i<=4;i++)for(j=-4;j<=4;j++){var r=Math.max(Math.abs(i),Math.abs(j));pt(z[0]+i,z[1]+j,r!==2&&r!==4);}});
  var al=alinha(v), u=al.length-1; al.forEach(function(a,s){al.forEach(function(b,t){if((s===0&&t===0)||(s===0&&t===u)||(s===u&&t===0))return;for(i=-2;i<=2;i++)for(j=-2;j<=2;j++)pt(a+i,b+j,Math.max(Math.abs(i),Math.abs(j))!==1);});});
  function formato(k){
    var dd=(e==="L"?1:0)<<3|k, r=dd, i; for(i=0;i<10;i++)r=r<<1^(r>>>9)*0x537; var b=(dd<<10|r)^0x5412; function bit(i){return b>>>i&1;}
    for(i=0;i<=5;i++)pt(i,8,bit(i)); pt(7,8,bit(6));pt(8,8,bit(7));pt(8,7,bit(8)); for(i=9;i<15;i++)pt(8,14-i,bit(i));
    for(i=0;i<8;i++)pt(8,n-1-i,bit(i)); for(i=8;i<15;i++)pt(n-15+i,8,bit(i)); pt(n-8,8,1);
  }
  formato(0);
  if(v>=7){var r=v;for(i=0;i<12;i++)r=r<<1^(r>>>11)*0x1f25;var vb=v<<12|r;for(i=0;i<18;i++){var a=n-11+i%3,b=Math.floor(i/3);pt(a,b,vb>>>i&1);pt(b,a,vb>>>i&1);}}
  var z=0,c,l,s; for(c=n-1;c>=1;c-=2){if(c===6)c=5;for(l=0;l<n;l++)for(s=0;s<2;s++){var cc=c-s,ll=((c+1)&2)===0?n-1-l:l;if(!f[ll][cc]&&z<o.length*8){m[ll][cc]=o[z>>>3]>>>(7-(z&7))&1;z++;}}}
  /* a máscara com menor penalidade */
  var MA=[function(l,c){return (l+c)%2;},function(l){return l%2;},function(l,c){return c%3;},function(l,c){return (l+c)%3;},function(l,c){return (Math.floor(l/2)+Math.floor(c/3))%2;},function(l,c){return l*c%2+l*c%3;},function(l,c){return (l*c%2+l*c%3)%2;},function(l,c){return ((l+c)%2+l*c%3)%2;}];
  function mascara(k){for(var l=0;l<n;l++)for(var c=0;c<n;c++)if(!f[l][c]&&MA[k](l,c)===0)m[l][c]^=1;}
  var melhor=0,menor=Infinity; for(k=0;k<8;k++){mascara(k);formato(k);var pe=pena(m,n);if(pe<menor){menor=pe;melhor=k;}mascara(k);} mascara(melhor);formato(melhor);
  return m;
}
function pena(m,n){
  var t=0,pretos=0,l,c; function linha(q){var r=1,i;for(i=1;i<=n;i++){if(i<n&&q[i]===q[i-1])r++;else{if(r>=5)t+=r-2;r=1;}}var s=q.join("");for(i=0;i+11<=n;i++){var w=s.substr(i,11);if(w==="10111010000"||w==="00001011101")t+=40;}}
  for(l=0;l<n;l++){linha(m[l]);linha(m.map(function(q){return q[l];}));for(c=0;c<n;c++){pretos+=m[l][c];if(l&&c&&m[l][c]===m[l-1][c]&&m[l][c]===m[l][c-1]&&m[l][c]===m[l-1][c-1])t+=3;}}
  return t+Math.floor(Math.abs(pretos*20-n*n*10)/(n*n))*10;
}
/* fundo sempre claro e margem de 4 módulos: é o que as câmeras esperam, também no tema escuro */
function svg(texto,rotulo){
  var m=matriz(texto); if(!m)return ""; var n=m.length,d=""; m.forEach(function(q,l){for(var c=0;c<n;c++)if(q[c]){var w=1;while(q[c+w])w++;d+="M"+(c+4)+" "+(l+4)+"h"+w+"v1h-"+w+"z";c+=w;}});
  return '<svg class="qr" viewBox="0 0 '+(n+8)+" "+(n+8)+'" role="img" aria-label="'+rotulo+'" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h'+(n+8)+"v"+(n+8)+'H0z"/><path fill="#161915" d="'+d+'"/></svg>';
}
return {matriz:matriz,svg:svg};
})();
