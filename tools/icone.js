/* Desenha o ícone do atlas (livro aberto, com um rio que nasce entre as páginas) e gera
   icone.svg, logo.svg, os PNGs do aparelho e a imagem de compartilhamento.
   Uso: node tools/icone.js (precisa do Playwright dos testes). Depois, reduza og.png a 256 cores:
   acima de 300 KB alguns aplicativos de mensagem não mostram a imagem. */
"use strict";
const fs = require("fs"), path = require("path"), { chromium } = require("playwright");
const R = path.join(__dirname, ".."), A = path.join(R, "assets");
const svg = (raio) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Atlas Bíblico">
  <defs>
    <linearGradient id="campo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a7136"/><stop offset="1" stop-color="#374920"/></linearGradient>
    <linearGradient id="rio" x1="0" y1=".2" x2="0" y2="1"><stop offset="0" stop-color="#d9ecf2"/><stop offset="1" stop-color="#6fb1cf"/></linearGradient>
    <clipPath id="borda"><rect width="64" height="64" rx="${raio}"/></clipPath>
  </defs>
  <g clip-path="url(#borda)">
    <path fill="url(#campo)" d="M0 0h64v64H0z"/>
    <path fill="url(#rio)" d="M31.7 18.500C34.600 25 27.500 28.300 27.500 34.200C27.500 39.200 30.500 41.500 28.800 47C27 52.500 19.500 56 18.500 64H42.500C43.500 57 39.500 52 36.300 47C33.500 42.500 29.900 39.200 29.100 34C28.300 28.700 35.100 25 32.300 18.500Z"/>
    <g fill="#f8f5e8">
      <path d="M8 17.700C15.500 13.100 25 13.500 31 19C33.500 24.500 25.700 28 25.700 34.200C25.700 38.700 28.300 40.700 27.300 45.900C21.500 42 14.500 42.300 8 45.300Z"/>
      <path d="M56 17.700C48.500 13.100 39 13.500 33 19C36.300 24.700 29.900 28.300 30.700 33.900C31.400 38.400 36 40.700 36.900 45.900C42.500 42 49.500 42.300 56 45.300Z"/>
    </g>
  </g>
</svg>
`;
(async () => {
  fs.writeFileSync(path.join(A, "icone.svg"), svg(14.5)); fs.writeFileSync(path.join(A, "logo.svg"), svg(14.5));
  const b = await chromium.launch();
  /* o iOS e o Android recortam os cantos sozinhos: esses vão sem cantos redondos */
  for (const [nome, lado, raio] of [["icon-180", 180, 0], ["icon-512", 512, 14.5], ["icon-512-cheio", 512, 0]]) {
    const p = await b.newPage({ viewport: { width: lado, height: lado } });
    await p.setContent(`<style>body{margin:0}svg{display:block;width:${lado}px;height:${lado}px}</style>` + svg(raio));
    await p.screenshot({ path: path.join(A, nome + ".png"), omitBackground: true });
  }
  const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await p.goto("file://" + path.join(R, "index.html")); await p.waitForTimeout(2500);
  await p.screenshot({ path: path.join(A, "og.png") });
  await b.close();
})();
