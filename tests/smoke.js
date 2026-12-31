/* Teste de fumaça — Atlas Bíblico Interativo
   Abre cada página num Chromium real, exige console limpo e verifica
   invariantes do grafo de conhecimento (cronologias, texto integral,
   jornadas, rota do Êxodo). Roda local (CHROME_PATH opcional) e no CI. */
"use strict";
const path = require("path");
const { chromium } = require("playwright");

const ROOT = path.resolve(__dirname, "..");
const url = (f) => "file://" + path.join(ROOT, f);
const PAGES = ["index.html", "atlas.html", "patriarcas.html", "exodo.html", "conquista.html", "monarquia.html", "reis.html", "exilio.html", "panorama.html", "evangelhos.html", "atos.html", "cartas.html", "escritos.html", "profetas.html", "biblioteca.html", "genesis5.html", "tabua-nacoes.html",
  "palavras.html", "lugares.html", "sinopse.html", "trilhas.html", "alfabetos.html", "comecar.html", "manuscritos.html", "caderno.html"];

/* `node tests/smoke.js biblioteca caderno dados celular` roda só essas partes
   (o caderno precisa da biblioteca antes); sem argumentos, roda tudo. */
const SO = process.argv.slice(2);
const roda = (n) => !SO.length || SO.includes(n.replace(".html", ""));

let failures = 0;
function check(name, ok, extra) {
  console.log((ok ? "  ✓ " : "  ✗ ") + name + (ok || extra === undefined ? "" : " — " + extra));
  if (!ok) failures++;
}

(async () => {
  const opts = process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {};
  const browser = await chromium.launch(opts);
  const page = await browser.newPage({ viewport: { width: 1360, height: 900 } });
  const errors = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push("PAGEERROR: " + e.message));

  for (const f of PAGES.filter(roda)) {
    errors.length = 0;
    console.log("\n" + f);
    await page.goto(url(f));
    await page.waitForTimeout(400);
    check("console limpo", errors.length === 0, errors.join(" | "));

    if (f === "index.html") {
      const links = await page.$$eval(".mods a.mod", (as) => as.map((a) => a.getAttribute("href")));
      check("12 jornadas + 4 visões de conjunto na página inicial", links.length === 16 && new Set(links).size === 16, links.join(","));
      const estudo = await page.$$eval(".ferr-casa a.mod", (as) => as.map((a) => a.getAttribute("href").split("#")[0]).join(","));
      check("6 ferramentas de estudo", estudo === "biblioteca.html,palavras.html,lugares.html,trilhas.html,sinopse.html,alfabetos.html", estudo);
      const ctas = await page.$$eval(".ctas a.cta", (as) => as.map((a) => a.getAttribute("href")));
      check("2 chamadas no hero (plano de leitura + biblioteca)",
        ctas.length === 2 && ctas.includes("comecar.html") && ctas.includes("biblioteca.html"), ctas.join(","));
      const verso = await page.evaluate(() => ({
        t: document.getElementById("vtx").textContent.length,
        r: document.getElementById("vref").textContent,
        l: document.getElementById("vlink").getAttribute("href")
      }));
      check("verso do dia preenchido", verso.t > 20 && /\d/.test(verso.r), JSON.stringify(verso));
      check("verso → versículo na biblioteca", /^biblioteca\.html#[A-Za-z]+\.\d+\.\d+$/.test(verso.l), verso.l);
      await page.click('#rotas button[data-i="7"]');
      await page.waitForTimeout(300);
      const rota = await page.evaluate(() => ({
        href: document.querySelector("#rotatx a").getAttribute("href"),
        pts: document.querySelectorAll("#capa .ponto").length
      }));
      check("escolher jornada redesenha o mapa", rota.href === "atos.html" && rota.pts >= 12, JSON.stringify(rota));
      const secoes = await page.$$eval(".secao h2", (hs) => hs.length);
      check("5 seções nomeadas", secoes === 5, secoes);
    }

    if (f === "atlas.html") {
      const crono = await page.evaluate(() => {
        const r = {};
        ["TM", "LXX", "PS"].forEach((k) => {
          const c = window.ATLAS.crono(k);
          r[k] = { d: c.diluvio, a: c.pessoas.abrao.nasce };
        });
        return r;
      });
      check("Dilúvio TM=1656", crono.TM.d === 1656, JSON.stringify(crono.TM));
      check("Dilúvio LXX=2242", crono.LXX.d === 2242, JSON.stringify(crono.LXX));
      check("Dilúvio PS=1307", crono.PS.d === 1307, JSON.stringify(crono.PS));
      check("Abrão TM=1948", crono.TM.a === 1948);
      const texto = await page.evaluate(() => {
        const n = (r) => {
          const p = window.TEXTO.passagem(r);
          return p ? p.reduce((s, g) => s + g.versos.length, 0) : -1;
        };
        return { gn5: n("Gn 5"), criacao: n("Gn 1:1–2:3"), diluvio: n("Gn 6:9–8:22"), fora: n("Sl 23"),
                 gn: Object.keys(window.TEXTO.livro("Gn").caps).length };
      });
      check("texto: Gn 5 = 32 versos", texto.gn5 === 32, texto.gn5);
      check("texto: Gn 1:1–2:3 = 34 versos", texto.criacao === 34, texto.criacao);
      check("texto: Gn 6:9–8:22 = 60 versos", texto.diluvio === 60, texto.diluvio);
      check("texto: fora do corpus → null", texto.fora === -1);
      check("Gênesis completo (50 capítulos)", texto.gn === 50, texto.gn);
      const leituras = await page.$$eval("#spine details.leitura", (d) => d.length);
      check("12 perícopes com leitura integral", leituras === 12, leituras);
    }

    if (f === "patriarcas.html") {
      const jorn = await page.evaluate(() =>
        window.PATRIARCAS.JORN.map((j) => ({ id: j.id, n: j.etapas.length })));
      check("3 jornadas", jorn.length === 3);
      check("Abraão 11 · Jacó 10 · José 6",
        jorn[0].n === 11 && jorn[1].n === 10 && jorn[2].n === 6, JSON.stringify(jorn));
      const js = await page.evaluate(() => {
        const p = window.TEXTO.passagem("Js 24:32");
        return p ? p[0].versos.length : -1;
      });
      check("texto: Js 24:32 disponível", js === 1, js);
      const leituras = await page.$$eval("#spine details.leitura", (d) => d.length);
      check("leitura integral nas etapas de Abraão", leituras >= 10, leituras);
      await page.click('.seg button[data-j="jose"]');
      await page.waitForTimeout(250);
      const ossos = await page.evaluate(() => {
        const arts = document.querySelectorAll("#spine .peri");
        const last = arts[arts.length - 1];
        return { titulo: last.textContent.includes("ossos"), leitura: !!last.querySelector("details.leitura") };
      });
      check("etapa dos ossos com leitura de Js 24:32", ossos.titulo && ossos.leitura, JSON.stringify(ossos));
      check("console limpo após interações", errors.length === 0, errors.join(" | "));
    }

    if (f === "exodo.html") {
      const dados = await page.evaluate(() => ({
        etapas: window.EXODO.ETAPAS.length,
        pernas: window.EXODO.PERNAS.length,
        porPerna: window.EXODO.PERNAS.map((p) => window.EXODO.ETAPAS.filter((e) => e.perna === p.id).length),
        livros: window.TEXTO.livros().join(","),
        decalogo: (window.TEXTO.passagem("Êx 20:1-21") || []).reduce((s, g) => s + g.versos.length, 0),
        dt34: (window.TEXTO.passagem("Dt 34") || []).reduce((s, g) => s + g.versos.length, 0)
      }));
      check("18 etapas em 3 pernas (7·3·8)", dados.etapas === 18 && dados.porPerna.join(",") === "7,3,8",
        JSON.stringify(dados.porPerna));
      check("livros Êx·Nm·Dt·Js carregados", dados.livros === "Êx,Nm,Dt,Js", dados.livros);
      check("texto: Êx 20:1-21 = 21 versos", dados.decalogo === 21, dados.decalogo);
      check("texto: Dt 34 = 12 versos", dados.dt34 === 12, dados.dt34);
      const leituras = await page.$$eval("#spine details.leitura", (d) => d.length);
      check("leitura integral nas etapas da saída", leituras === 7, leituras);
      // navegar até a última etapa (travessia) cruzando as pernas
      await page.evaluate(() => { location.hash = "#e18"; });
      await page.waitForTimeout(300);
      const fim = await page.evaluate(() => ({
        on: document.querySelector('[data-gi="17"]')?.dataset.on,
        perna: document.querySelector('.seg button[aria-checked="true"]')?.dataset.p
      }));
      check("deep link #e18 → travessia (perna 3)", fim.on === "1" && fim.perna === "terra", JSON.stringify(fim));
      check("console limpo após interações", errors.length === 0, errors.join(" | "));
    }

    if (f === "conquista.html") {
      const dados = await page.evaluate(() => ({
        etapas: window.CONQUISTA.ETAPAS.length,
        porPerna: window.CONQUISTA.PERNAS.map((p) => window.CONQUISTA.ETAPAS.filter((e) => e.perna === p.id).length),
        tribos: window.CONQUISTA.TRIBOS.length,
        jz: Object.keys(window.TEXTO.livro("Jz").caps).length,
        ultimo: (window.TEXTO.passagem("Jz 21:25") || []).reduce((s, g) => s + g.versos.length, 0)
      }));
      check("17 etapas em 3 atos (6·4·7)", dados.etapas === 17 && dados.porPerna.join(",") === "6,4,7",
        JSON.stringify(dados.porPerna));
      check("12 tribos na camada", dados.tribos === 12, dados.tribos);
      check("Juízes completo (21 capítulos)", dados.jz === 21, dados.jz);
      check("texto: Jz 21:25 disponível", dados.ultimo === 1, dados.ultimo);
      // etapa da terra repartida acende a camada das tribos
      await page.evaluate(() => { location.hash = "#e9"; });
      await page.waitForTimeout(300);
      const tribosOn = await page.evaluate(() =>
        document.getElementById("btntribos").getAttribute("aria-pressed") === "true");
      check("camada das tribos acende na etapa 9", tribosOn);
      const ciclo = await page.$$eval("#ciclo .cbox", (b) => b.length);
      check("diagrama do ciclo (4 fases)", ciclo === 4, ciclo);
      check("console limpo após interações", errors.length === 0, errors.join(" | "));
    }

    if (f === "monarquia.html") {
      const dados = await page.evaluate(() => ({
        etapas: window.MONARQUIA.ETAPAS.length,
        porPerna: window.MONARQUIA.PERNAS.map((p) => window.MONARQUIA.ETAPAS.filter((e) => e.perna === p.id).length),
        livros: window.TEXTO.livros().join(","),
        rt: (window.TEXTO.passagem("Rt 1:16-17") || []).reduce((s, g) => s + g.versos.length, 0),
        sm: (window.TEXTO.passagem("1Sm 3:1-14,19-21") || []).reduce((s, g) => s + g.versos.length, 0),
        promessa: (window.TEXTO.passagem("2Sm 7:12-16") || []).reduce((s, g) => s + g.versos.length, 0),
        linhagem: window.MONARQUIA.LINHAGEM.length
      }));
      check("19 etapas em 3 fios (4·7·8)", dados.etapas === 19 && dados.porPerna.join(",") === "4,7,8",
        JSON.stringify(dados.porPerna));
      check("livros Rt·1Sm·2Sm carregados", dados.livros === "Rt,1Sm,2Sm", dados.livros);
      check("texto: Rt 1:16-17 = 2 versos", dados.rt === 2, dados.rt);
      check("texto: 1Sm 3 (lista com vírgula) = 17 versos", dados.sm === 17, dados.sm);
      check("texto: 2Sm 7:12-16 = 5 versos", dados.promessa === 5, dados.promessa);
      const linh = await page.$$eval("#linhagem .lnode", (b) => b.length);
      check("linhagem Rute → Davi (5 nós)", linh === 5, linh);
      // navegar até a última etapa (a promessa) cruzando os fios
      await page.evaluate(() => { location.hash = "#e19"; });
      await page.waitForTimeout(300);
      const fim = await page.evaluate(() => ({
        on: document.querySelector('[data-gi="18"]')?.dataset.on,
        perna: document.querySelector('.seg button[aria-checked="true"]')?.dataset.p
      }));
      check("deep link #e19 → a promessa (fio Davi)", fim.on === "1" && fim.perna === "davi", JSON.stringify(fim));
      check("console limpo após interações", errors.length === 0, errors.join(" | "));
    }

    if (f === "reis.html") {
      const dados = await page.evaluate(() => ({
        etapas: window.REIS.ETAPAS.length,
        porPerna: window.REIS.PERNAS.map((p) => window.REIS.ETAPAS.filter((e) => e.perna === p.id).length),
        livros: window.TEXTO.livros().join(","),
        ancora: (window.TEXTO.passagem("1Rs 6:1") || [])[0]?.versos[0]?.t.includes("quatrocentos oitenta"),
        fim: (window.TEXTO.passagem("2Rs 25:27-30") || []).reduce((s, g) => s + g.versos.length, 0),
        ancoras: window.REIS.ANCORAS.eventos.length
      }));
      check("16 etapas em 3 atos (5·6·5)", dados.etapas === 16 && dados.porPerna.join(",") === "5,6,5",
        JSON.stringify(dados.porPerna));
      check("livros 1Rs·2Rs carregados", dados.livros === "1Rs,2Rs", dados.livros);
      check("texto: 1Rs 6:1 traz o ano 480", dados.ancora === true);
      check("texto: 2Rs 25:27-30 = 4 versos", dados.fim === 4, dados.fim);
      check("7 âncoras absolutas (a.C.)", dados.ancoras === 7, dados.ancoras);
      // e6 (divisão) acende a camada dos dois reinos
      await page.evaluate(() => { location.hash = "#e6"; });
      await page.waitForTimeout(300);
      const reinosOn = await page.evaluate(() =>
        document.getElementById("btnreinos").getAttribute("aria-pressed") === "true");
      check("camada Israel/Judá acende na divisão (e6)", reinosOn);
      // e16 (exílio) acende a seta para a Babilônia
      await page.evaluate(() => { location.hash = "#e16"; });
      await page.waitForTimeout(300);
      const fim2 = await page.evaluate(() => ({
        on: document.querySelector('[data-gi="15"]')?.dataset.on,
        perna: document.querySelector('.seg button[aria-checked="true"]')?.dataset.p
      }));
      check("deep link #e16 → o exílio (ato 3)", fim2.on === "1" && fim2.perna === "juda", JSON.stringify(fim2));
      check("console limpo após interações", errors.length === 0, errors.join(" | "));
    }

    if (f === "exilio.html") {
      const dados = await page.evaluate(() => ({
        etapas: window.EXILIO.ETAPAS.length,
        porPerna: window.EXILIO.PERNAS.map((p) => window.EXILIO.ETAPAS.filter((e) => e.perna === p.id).length),
        livros: window.TEXTO.livros().join(","),
        ossos: (window.TEXTO.passagem("Ez 37:1-14") || []).reduce((s, g) => s + g.versos.length, 0),
        fim: (window.TEXTO.passagem("Ml 4:5-6") || []).reduce((s, g) => s + g.versos.length, 0),
        ancoras: window.EXILIO.ANCORAS.eventos.length
      }));
      check("14 etapas em 3 movimentos (5·4·5)", dados.etapas === 14 && dados.porPerna.join(",") === "5,4,5",
        JSON.stringify(dados.porPerna));
      check("livros Dn·Ez·Ed·Ne·Et·Ml carregados", dados.livros === "Dn,Ez,Ed,Ne,Et,Ml", dados.livros);
      check("texto: Ez 37:1-14 = 14 versos", dados.ossos === 14, dados.ossos);
      check("texto: Ml 4:5-6 (o fecho do AT) = 2 versos", dados.fim === 2, dados.fim);
      check("8 âncoras do período", dados.ancoras === 8, dados.ancoras);
      await page.evaluate(() => { location.hash = "#e14"; });
      await page.waitForTimeout(300);
      const fim2 = await page.evaluate(() => ({
        on: document.querySelector('[data-gi="13"]')?.dataset.on,
        perna: document.querySelector('.seg button[aria-checked="true"]')?.dataset.p
      }));
      check("deep link #e14 → Malaquias (movimento 3)", fim2.on === "1" && fim2.perna === "muros", JSON.stringify(fim2));
      check("console limpo após interações", errors.length === 0, errors.join(" | "));
    }

    if (f === "panorama.html") {
      const eras = await page.$$eval("#pan a.era", (as) => as.map((a) => a.getAttribute("href")));
      check("11 eras clicáveis (com os Escritos, o NT e as cartas)", eras.length === 11 && eras.includes("escritos.html"), eras.join(","));
      check("eras apontam para os 10 módulos",
        ["atlas.html","patriarcas.html","exodo.html","conquista.html","monarquia.html","reis.html","exilio.html","evangelhos.html","atos.html","cartas.html"]
          .every((h) => eras.includes(h)), eras.join(","));
      const profs = await page.$$eval("#pan rect.prof", (r) => r.length);
      check("10 marcos proféticos posicionados", profs === 10, profs);
      const cartasBand = await page.$$eval('#pan a.era[href="cartas.html"]', (as) => as.length);
      check("faixa das cartas no panorama", cartasBand === 1, cartasBand);
      const caps = await page.$$eval(".caps a", (as) => as.length);
      check("navegação em capítulos (15 links)", caps === 15, caps);
    }

    if (f === "evangelhos.html") {
      const dados = await page.evaluate(() => ({
        etapas: window.EVANGELHOS.ETAPAS.length,
        porPerna: window.EVANGELHOS.PERNAS.map((p) => window.EVANGELHOS.ETAPAS.filter((e) => e.perna === p.id).length),
        livros: window.TEXTO.livros().join(","),
        natal: (window.TEXTO.passagem("Lc 2:1-20") || []).reduce((s, g) => s + g.versos.length, 0),
        paixao: (window.TEXTO.passagem("Jo 19:16-30") || []).reduce((s, g) => s + g.versos.length, 0),
        verbo: (window.TEXTO.passagem("Jo 1:14") || [])[0]?.versos[0]?.t.includes("se fez carne")
      }));
      check("20 etapas em 3 movimentos (6·7·7)", dados.etapas === 20 && dados.porPerna.join(",") === "6,7,7",
        JSON.stringify(dados.porPerna));
      check("livros Mt·Mc·Lc·Jo carregados", dados.livros === "Mt,Mc,Lc,Jo", dados.livros);
      check("texto: Lc 2:1-20 = 20 versos", dados.natal === 20, dados.natal);
      check("texto: Jo 19:16-30 = 15 versos", dados.paixao === 15, dados.paixao);
      check("texto: Jo 1:14 — 'se fez carne'", dados.verbo === true);
      const insetPts = await page.$$eval("#cidade .lpt", (g) => g.length);
      check("esquema da Paixão com 6 pontos", insetPts === 6, insetPts);
      await page.evaluate(() => { location.hash = "#e18"; });
      await page.waitForTimeout(300);
      const fim = await page.evaluate(() => ({
        on: document.querySelector('[data-gi="17"]')?.dataset.on,
        perna: document.querySelector('.seg button[aria-checked="true"]')?.dataset.p
      }));
      check("deep link #e18 → Gólgota (Paixão)", fim.on === "1" && fim.perna === "paixao", JSON.stringify(fim));
      check("console limpo após interações", errors.length === 0, errors.join(" | "));
    }

    if (f === "atos.html") {
      const dados = await page.evaluate(() => ({
        etapas: window.ATOS.ETAPAS.length,
        porPerna: window.ATOS.PERNAS.map((p) => window.ATOS.ETAPAS.filter((e) => e.perna === p.id).length),
        livros: window.TEXTO.livros().join(","),
        igrejas: window.ATOS.IGREJAS.length,
        pentecostes: (window.TEXTO.passagem("At 2:1-13,36-41") || []).reduce((s, g) => s + g.versos.length, 0),
        fim: (window.TEXTO.passagem("Ap 22:21") || [])[0]?.versos[0]?.t.includes("graça")
      }));
      check("19 etapas em 3 movimentos (5·7·7)", dados.etapas === 19 && dados.porPerna.join(",") === "5,7,7",
        JSON.stringify(dados.porPerna));
      check("livros At·Ap carregados", dados.livros === "At,Ap", dados.livros);
      check("7 igrejas na camada", dados.igrejas === 7, dados.igrejas);
      check("texto: At 2 (Pentecostes) = 19 versos", dados.pentecostes === 19, dados.pentecostes);
      check("texto: Ap 22:21 — o último verso", dados.fim === true);
      // e18 (as sete cartas) acende a camada
      await page.evaluate(() => { location.hash = "#e18"; });
      await page.waitForTimeout(300);
      const igrejasOn = await page.evaluate(() =>
        document.getElementById("btnigrejas").getAttribute("aria-pressed") === "true");
      check("camada das sete igrejas acende (e18)", igrejasOn);
      await page.evaluate(() => { location.hash = "#e19"; });
      await page.waitForTimeout(300);
      const fim2 = await page.evaluate(() => ({
        on: document.querySelector('[data-gi="18"]')?.dataset.on,
        perna: document.querySelector('.seg button[aria-checked="true"]')?.dataset.p
      }));
      check("deep link #e19 → a nova Jerusalém", fim2.on === "1" && fim2.perna === "roma", JSON.stringify(fim2));
      check("console limpo após interações", errors.length === 0, errors.join(" | "));
    }

    if (f === "cartas.html") {
      const dados = await page.evaluate(() => ({
        etapas: window.CARTAS.ETAPAS.length,
        porPerna: window.CARTAS.PERNAS.map((p) => window.CARTAS.ETAPAS.filter((e) => e.perna === p.id).length),
        nLivros: window.TEXTO.livros().length,
        dispersao: window.CARTAS.DISPERSAO.length,
        setas: window.CARTAS.ETAPAS.filter((e) => e.de).length,
        fm: (window.TEXTO.passagem("Fm 1:1-25") || []).reduce((s, g) => s + g.versos.length, 0),
        jo3: (window.TEXTO.passagem("3Jo 1") || []).reduce((s, g) => s + g.versos.length, 0),
        amor: (window.TEXTO.passagem("Rm 8:38-39") || [])[0]?.versos[1]?.t.includes("amor de Deus"),
        fe: (window.TEXTO.passagem("Hb 11:1") || [])[0]?.versos[0]?.t.includes("certeza")
      }));
      check("21 etapas em 3 grupos (6·7·8)", dados.etapas === 21 && dados.porPerna.join(",") === "6,7,8",
        JSON.stringify(dados.porPerna));
      check("21 livros carregados (todas as cartas)", dados.nLivros === 21, dados.nLivros);
      check("5 províncias na camada da Dispersão", dados.dispersao === 5, dados.dispersao);
      check("11 setas origem→destino (Gl, Tt e as gerais, sem remetente fixo)", dados.setas === 11, dados.setas);
      check("texto: Fm inteira = 25 versos", dados.fm === 25, dados.fm);
      check("texto: 3Jo 1 = 14 versos (o livro mais curto)", dados.jo3 === 14, dados.jo3);
      check("texto: Rm 8:39 — 'amor de Deus'", dados.amor === true);
      check("texto: Hb 11:1 — 'a certeza'", dados.fe === true);
      // e16 (1 Pedro) acende a camada da Dispersão
      await page.evaluate(() => { location.hash = "#e16"; });
      await page.waitForTimeout(300);
      const dispOn = await page.evaluate(() =>
        document.getElementById("btnigrejas").getAttribute("aria-pressed") === "true");
      check("camada da Dispersão acende em 1 Pedro (e16)", dispOn);
      await page.evaluate(() => { location.hash = "#e21"; });
      await page.waitForTimeout(300);
      const fim = await page.evaluate(() => ({
        on: document.querySelector('[data-gi="20"]')?.dataset.on,
        perna: document.querySelector('.seg button[aria-checked="true"]')?.dataset.p
      }));
      check("deep link #e21 → 3 João (as gerais)", fim.on === "1" && fim.perna === "gerais", JSON.stringify(fim));
      check("console limpo após interações", errors.length === 0, errors.join(" | "));
    }

    if (f === "profetas.html") {
      const dados = await page.evaluate(() => ({
        etapas: window.PROFETAS.ETAPAS.length,
        porPerna: window.PROFETAS.PERNAS.map((p) => window.PROFETAS.ETAPAS.filter((e) => e.perna === p.id).length),
        vozes: window.PROFETAS.VOZES.length,
        nLivros: window.TEXTO.livros().length,
        isCaps: Object.keys(window.TEXTO.livro("Is").caps).length,
        obadias: (window.TEXTO.passagem("Ob 1") || []).reduce((s, g) => s + g.versos.length, 0),
        fe: (window.TEXTO.passagem("Hc 2:4") || [])[0]?.versos[0]?.t.includes("justo viverá"),
        aguas: (window.TEXTO.passagem("Am 5:24") || [])[0]?.versos[0]?.t.includes("águas"),
        semData: window.PROFETAS.VOZES.filter((v) => v.ini === null).length
      }));
      check("13 etapas em 3 grupos (3·7·3)", dados.etapas === 13 && dados.porPerna.join(",") === "3,7,3",
        JSON.stringify(dados.porPerna));
      check("13 vozes · 13 livros carregados", dados.vozes === 13 && dados.nLivros === 13,
        dados.vozes + "/" + dados.nLivros);
      check("Isaías completo (66 capítulos)", dados.isCaps === 66, dados.isCaps);
      check("texto: Ob 1 = 21 versos (o livro mais curto do AT)", dados.obadias === 21, dados.obadias);
      check("texto: Hc 2:4 — 'o justo viverá'", dados.fe === true);
      check("texto: Am 5:24 — 'como as águas'", dados.aguas === true);
      check("Joel declarado sem data", dados.semData === 1, dados.semData);
      const rows = await page.$$eval("#vozes .vozrow", (r) => r.length);
      check("13 vozes clicáveis na linha", rows === 13, rows);
      await page.evaluate(() => { location.hash = "#e13"; });
      await page.waitForTimeout(300);
      const fim = await page.evaluate(() => ({
        on: document.querySelector('[data-gi="12"]')?.dataset.on,
        perna: document.querySelector('.seg button[aria-checked="true"]')?.dataset.p
      }));
      check("deep link #e13 → Joel (do retorno)", fim.on === "1" && fim.perna === "retorno", JSON.stringify(fim));
      check("console limpo após interações", errors.length === 0, errors.join(" | "));
    }

    if (f === "biblioteca.html") {
      const manifesto = await page.evaluate(() => ({
        livros: window.BIBLIOTECA.length,
        caps: window.BIBLIOTECA.reduce((s, l) => s + l.c, 0),
        versos: window.BIBLIOTECA.reduce((s, l) => s + l.v, 0)
      }));
      check("75 entradas no manifesto (73 livros + 2 adições)", manifesto.livros === 75, manifesto.livros);
      check("1.336 capítulos", manifesto.caps === 1336, manifesto.caps);
      check("35.794 versículos — a Bíblia inteira", manifesto.versos === 35794, manifesto.versos);
      const estante = await page.$$eval("#shelf .bk", (b) => b.length);
      check("estante com 75 entradas clicáveis", estante === 75, estante);
      const dc = await page.evaluate(() => window.BIBLIOTECA.filter((l) => l.d && !l.ad).map((l) => l.s).join(","));
      check("7 deuterocanônicos marcados", dc === "Tb,Jt,1Mc,2Mc,Sb,Eclo,Br", dc);
      const ad = await page.evaluate(() => window.BIBLIOTECA.filter((l) => l.ad).map((l) => l.s + ":" + (l.ks || []).join("·")).join(" "));
      check("adições gregas com capítulos próprios", ad === "EtG:10·11·12·13·14·15·16 DnG:3·13·14", ad);
      // Susana (Dn 13) via chave de capítulo não sequencial
      await page.evaluate(() => { location.hash = "#DnG.13"; });
      await page.waitForTimeout(700);
      const susana = await page.evaluate(() => document.getElementById("rtexto").textContent);
      check("DnG 13 (Susana) carrega pela chave", susana.includes("Susana"), susana.slice(0, 60));
      // deep link deuterocanônico → carga sob demanda (Figueiredo)
      await page.evaluate(() => { location.hash = "#Sb.3"; });
      await page.waitForTimeout(700);
      const sb3 = await page.evaluate(() => document.getElementById("rtexto").textContent);
      check("Sb 3 carrega — 'as almas dos justos'", sb3.includes("almas dos justos"), sb3.slice(0, 60));
      const fonteFig = await page.evaluate(() => document.querySelector("#rtexto .fonte").textContent);
      check("fonte por livro: Figueiredo", fonteFig.includes("Figueiredo"), fonteFig.slice(0, 80));
      // deep link → carga sob demanda
      await page.evaluate(() => { location.hash = "#Jo.1"; });
      await page.waitForTimeout(700);
      const jo1 = await page.evaluate(() => document.getElementById("rtexto").textContent);
      check("Jo 1 carrega sob demanda — 'a Palavra'", jo1.includes("Palavra"), jo1.slice(0, 60));
      // fim de Malaquias → Mateus 1 (a costura dos Testamentos)
      await page.evaluate(() => { location.hash = "#Ml.4"; });
      await page.waitForTimeout(700);
      await page.click("#bnext");
      await page.waitForTimeout(700);
      const titulo = await page.evaluate(() => document.getElementById("rtitle").textContent);
      check("Ml 4 → próximo → Mateus (a costura)", titulo === "Mateus", titulo);
      check("console limpo após interações", errors.length === 0, errors.join(" | "));
    }

    if (f === "escritos.html") {
      const dados = await page.evaluate(() => ({
        etapas: window.ESCRITOS.ETAPAS.length,
        porPerna: window.ESCRITOS.PERNAS.map((p) => window.ESCRITOS.ETAPAS.filter((e) => e.perna === p.id).length),
        livros: window.ESCRITOS.LIVROS.length,
        slCaps: Object.keys(window.TEXTO.livro("Sl").caps).length,
        pastor: (window.TEXTO.passagem("Sl 23") || []).reduce((s, g) => s + g.versos.length, 0),
        olhos: (window.TEXTO.passagem("Jó 42:5") || [])[0]?.versos[0]?.t.includes("meus olhos te veem"),
        tempos: (window.TEXTO.passagem("Ec 3:1-8") || []).reduce((s, g) => s + g.versos.length, 0),
        lm5: (window.TEXTO.passagem("Lm 5") || []).reduce((s, g) => s + g.versos.length, 0),
        babilonia: (window.TEXTO.passagem("Sl 137:1") || [])[0]?.versos[0]?.t.includes("rios da Babilônia")
      }));
      check("20 etapas em 3 grupos (6·9·5)", dados.etapas === 20 && dados.porPerna.join(",") === "6,9,5",
        JSON.stringify(dados.porPerna));
      check("6 livros na estante", dados.livros === 6, dados.livros);
      check("Salmos completo (150 capítulos)", dados.slCaps === 150, dados.slCaps);
      check("texto: Sl 23 = 6 versos", dados.pastor === 6, dados.pastor);
      check("texto: Jó 42:5 — 'meus olhos te veem'", dados.olhos === true);
      check("texto: Ec 3:1-8 = 8 versos (os tempos)", dados.tempos === 8, dados.tempos);
      check("texto: Lm 5 = 22 versos", dados.lm5 === 22, dados.lm5);
      check("texto: Sl 137 — 'rios da Babilônia'", dados.babilonia === true);
      const estante = await page.$$eval("#estante .book", (b) => b.length);
      check("estante com 6 livros clicáveis", estante === 6, estante);
      // clicar em Lamentações leva a uma etapa do livro
      await page.evaluate(() => { location.hash = "#e20"; });
      await page.waitForTimeout(300);
      const fim = await page.evaluate(() => ({
        on: document.querySelector('[data-gi="19"]')?.dataset.on,
        perna: document.querySelector('.seg button[aria-checked="true"]')?.dataset.p
      }));
      check("deep link #e20 → Lamentações 5 (o cântico)", fim.on === "1" && fim.perna === "cantico", JSON.stringify(fim));
      check("console limpo após interações", errors.length === 0, errors.join(" | "));
    }

    if (f === "genesis5.html") {
      await page.click('.seg button[data-trad="LXX"]');
      await page.waitForTimeout(200);
      const lxx = await page.evaluate(() => document.getElementById("insight").textContent);
      check("LXX: Matusalém 14 anos além do Dilúvio", lxx.includes("14 anos"), lxx);
      await page.focus("#tl .hit");
      await page.keyboard.press("Enter");
      const nome = await page.evaluate(() => document.getElementById("pname").textContent);
      check("ficha abre pelo teclado", nome === "Adão", nome);
      await page.keyboard.press("Escape");
      check("Esc fecha e devolve o foco", await page.evaluate(() => !document.getElementById("pname") && document.activeElement.classList.contains("hit")));
    }

    if (f === "biblioteca.html") {
      const refs = await page.evaluate(() => ["João 3:16", "Jó 1", "jo 3", "JÓ 3", "1 Co 13", "I Coríntios 13", "II Sm 7", "1 João 4", "gn1.1", "salmos 23", "ex 3"]
        .map((q) => { const r = A.lerRef(q); return r ? r.s + r.c + (r.v ? ":" + r.v : "") : "?"; }).join(" "));
      check("busca entende referências", refs === "Jo3:16 Jó1 Jo3 Jó3 1Co13 1Co13 2Sm7 1Jo4 Gn1:1 Sl23 Êx3", refs);
      await page.evaluate(() => { location.hash = "#Gn.1.1"; });
      await page.waitForSelector("#estcorpo .pal");
      const gn = await page.evaluate(() => [document.querySelectorAll("#estcorpo .pal").length, document.querySelector("#estcorpo .pal .t").textContent]);
      check("Gn 1:1 em hebraico: 7 palavras, bereshit", gn[0] === 7 && gn[1] === "bereshit", gn.join("/"));
      await page.click("#estcorpo .pal");
      await page.waitForSelector("#estcorpo .ficha dl");
      check("ficha da palavra abre", (await page.textContent("#estcorpo .ficha")).includes("princípio"));
      await page.click('#estabas [data-a="refs"]');
      await page.waitForSelector("#estcorpo .lref li");
      check("textos ligados a Gn 1:1", (await page.$$eval("#estcorpo .lref li", (l) => l.length)) >= 5);
      await page.click('#estabas [data-a="nota"]');
      await page.fill("#ntxt", "nota <b>de</b> teste");
      await page.click('#estcorpo .cores [data-c="oliva"]');
      const nota = await page.evaluate(() => Estudo.notas()["Gn 1:1"]);
      check("nota guardada no aparelho", nota && nota.t === "nota <b>de</b> teste" && nota.cor === "oliva", JSON.stringify(nota));
      await page.click('#modos [data-m="original"]');
      await page.waitForSelector("#rtexto .pal");
      check("capítulo inteiro no original", (await page.$$eval("#rtexto .vsel", (v) => v.length)) === 31);
      await page.click('#modos [data-m="lxx"]');
      await page.waitForFunction(() => /ΕΝ ἀρχῇ|Ἐν ἀρχῇ|ἀρχῇ/.test(document.querySelector("#rtexto").textContent));
      check("Gênesis 1 na Septuaginta", (await page.$$eval("#rtexto .vsel", (v) => v.length)) === 31);
      const lxx = async (h, re) => {
        await page.evaluate((x) => { location.hash = x; }, h);
        await page.waitForFunction((r) => new RegExp(r).test(document.querySelector("#rtexto").textContent), re, { timeout: 10000 }).catch(() => {});
        return page.textContent("#rtexto");
      };
      check("Is 7:14 traz parthénos", (await lxx("#Is.7.14", "παρθένος")).includes("παρθένος"));
      check("Sl 23 aponta para o salmo 22 grego", /22/.test(await lxx("#Sl.23.1", "ποιμαίνει")));
      check("Sabedoria 3 em grego", (await lxx("#Sb.3.1", "ψυχαὶ")).includes("ψυχαὶ"));
      check("deuterocanônico sem botão de hebraico", await page.$eval('#modos [data-m="original"]', (b) => b.hidden));
      await page.evaluate(() => { location.hash = "#Tb.1"; });
      await page.waitForSelector("#rtexto .aviso-num", { timeout: 10000 }).catch(() => {});
      check("Tobias 1 avisa da numeração própria", (await page.$$eval("#rtexto .aviso-num", (a) => a.length)) === 1);
      await page.evaluate(() => { location.hash = "#Mt.1"; });
      await page.waitForFunction(() => document.querySelector('#modos [data-m="lxx"]').hidden);
      check("Novo Testamento sem botão da Septuaginta", true);
      await page.evaluate(() => { location.hash = "#Jo.1.1"; });
      await page.waitForFunction(() => document.querySelector("#estref").textContent.includes("João"));
      await page.click('#estabas [data-a="original"]');
      await page.waitForSelector("#estcorpo .pal");
      await page.click("#estcorpo .pal");
      await page.waitForSelector("#estcorpo .ficha .barras");
      check("ficha do Novo Testamento soma a Septuaginta no gráfico", (await page.$$eval("#estcorpo .barras i:not(.z):not(.nt)", (i) => i.length)) > 20);
      await page.click('#modos [data-m="texto"]');
    }

    if (f === "caderno.html") {
      const cad = await page.evaluate(() => ({ n: document.querySelectorAll("#notas li").length, html: document.querySelectorAll("#notas li p b").length }));
      check("caderno lista a nota, sem interpretar HTML", cad.n === 1 && cad.html === 0, JSON.stringify(cad));
      await page.fill("#cq", "zzz");
      check("busca sem resultado avisa", (await page.textContent("#notas")).includes("Nenhuma nota com “zzz”"));
      await page.fill("#cq", "");
      await page.click("#notas [data-x]");
      await page.click("#notas [data-x]");
      check("apagar pede confirmação e apaga", (await page.$$eval("#notas li", (l) => l.length)) === 0);

      /* leitura guardada: marcador, capítulos lidos, link, cópia e lembrete */
      const zera = () => page.evaluate(() => localStorage.clear());
      await zera();
      await page.goto(url("biblioteca.html") + "#Gn.1"); await page.waitForSelector("#rtexto .vs");
      await page.click("#rlido");
      check("terminar o capítulo marca a leitura e leva o marcador ao seguinte", await page.evaluate(() => A.guarda("lidos").Gn.join() === "1" && A.guarda("marcador").c === "2") && (await page.textContent('.bk[data-s="Gn"] em')) === "1/50");
      await page.evaluate(() => { location.hash = "#Rt.4"; });
      await page.waitForTimeout(300); await page.click("#rlido");
      check("o marcador de outro livro não sai do lugar", (await page.evaluate(() => A.guarda("marcador").s)) === "Gn" && (await page.textContent("#rvolta a")) === "Voltar ao marcador: Gênesis 2");
      await page.evaluate(() => { location.hash = "#Gn.5.3"; }); await page.waitForTimeout(400); await page.click("#rfita");
      check("marcar onde parei guarda o versículo", await page.evaluate(() => { const m = A.guarda("marcador"); return m.s === "Gn" && m.c === "5" && m.v === 3; }) && (await page.getAttribute("#rfita", "aria-pressed")) === "true");
      await page.goto(url("index.html"));
      check("a página inicial continua no marcador", (await page.getAttribute("#cont", "href")) === "biblioteca.html#Gn.5.3");

      await page.evaluate(() => { A.guarda("plano", [1, 2, 30]); A.guarda("trilhas", { processo: [0, 9] }); A.guarda("respostas", { "plano.1": "minha resposta" }); });
      await page.goto(url("caderno.html")); await page.waitForSelector(".lqr svg");
      const ida = await page.evaluate(() => { const d = Progresso.atual(); return { u: Progresso.link(d), volta: JSON.stringify(Progresso.decodifica(Progresso.codifica(d))) === JSON.stringify(d) }; });
      const cheio = await page.evaluate(() => { const d = Progresso.limpo({ plano: Array.from({ length: 30 }, (_, i) => i + 1), trilhas: Object.fromEntries(TRILHAS.map((t) => [t.id, t.passos.map((_, i) => i)])), lidos: Object.fromEntries(BIBLIOTECA.map((b) => [b.s, Progresso.caps(b)])), marcador: { s: "EtG", c: "16", v: 1 } }); const u = Progresso.link(d); return { caps: Progresso.conta(d).caps, volta: JSON.stringify(Progresso.decodifica(Progresso.codifica(d))) === JSON.stringify(d), n: u.length, qr: QR.matriz(u).length }; });
      check("o link leva o progresso inteiro e volta igual, mesmo com a Bíblia toda lida", ida.volta && cheio.volta && cheio.caps === 1336 && cheio.n < 350 && cheio.qr <= 73, JSON.stringify(cheio));
      const qr = await page.evaluate(async () => { const t = QR.matriz("https://noedelima.github.io/atlas-biblico/").map((l) => l.map((b) => (b ? 1 : 0)).join("")).join(""); let h = 0; for (const c of t) h = (h * 31 + +c) >>> 0; return t.length + ":" + h; });
      check("QR code igual ao que foi conferido com leitores", qr === "841:2671346596", qr);

      await page.evaluate(() => { localStorage.clear(); A.guarda("plano", [3]); A.guarda("lidos", { Gn: ["7"] }); A.guarda("marcador", { s: "Mt", c: "2", v: null, n: "Mateus" }); });
      const frag = ida.u.slice(ida.u.indexOf("#"));
      await page.goto("about:blank"); await page.goto(url("caderno.html") + frag); await page.waitForSelector("#tsim");
      check("a chegada mostra o que vem e nada grava antes do sim", /2\scapítulos lidos, 3\sdias do plano e 2\spassos das trilhas/.test(await page.textContent("#trazer")) && /passa de Mateus 2 para Gênesis 5:3/.test(await page.textContent("#trazer")) && (await page.evaluate(() => A.guarda("plano").join())) === "3");
      await page.click("#tsim");
      check("trazer une os dois aparelhos e limpa o endereço", await page.evaluate(() => A.guarda("plano").slice().sort((a, b) => a - b).join() === "1,2,3,30" && A.guarda("lidos").Gn.join() === "1,7" && A.guarda("lidos").Rt.join() === "4" && A.guarda("trilhas").processo.length === 2 && A.guarda("marcador").s === "Gn" && !A.guarda("respostas") && !location.hash));
      const antes = await page.evaluate(() => JSON.stringify(localStorage));
      let ruins = 0; for (const h of [frag.slice(0, -3), "#trazer=", "#trazer=%3Cimg%20src=x%3E", frag.slice(0, 20) + (frag[20] === "A" ? "B" : "A") + frag.slice(21)]) { await page.goto("about:blank"); await page.goto(url("caderno.html") + h); if (/está incompleto/.test(await page.textContent("#trazer")) && !(await page.$("#tsim"))) ruins++; }
      check("link cortado ou alterado é recusado sem mexer em nada", ruins === 4 && (await page.evaluate(() => JSON.stringify(localStorage))) === antes, String(ruins));

      await page.evaluate(() => { A.guarda("notas", { "Gn 1:1": { t: "nota do aparelho", cor: "oliva", em: 5 } }); A.guarda("respostas", { "plano.1": "resposta" }); });
      await page.goto("about:blank"); await page.goto(url("caderno.html"));
      const [bx] = await Promise.all([page.waitForEvent("download"), page.click("#cjson")]), arq = await bx.path(), lido = JSON.parse(require("fs").readFileSync(arq, "utf8"));
      check("a cópia leva notas, respostas, plano, trilhas, capítulos e marcador", lido.versao === 2 && lido.trilhas.processo.length === 2 && lido.lidos.Gn.length === 2 && lido.marcador.c === "5" && !!lido.notas["Gn 1:1"] && /Última cópia/.test(await page.textContent("#lcopia")));
      await page.evaluate(() => { localStorage.clear(); A.guarda("notas", { "Gn 1:1": { t: "outra nota", cor: "", em: 9 } }); A.guarda("marcador", { s: "Mt", c: "2" }); });
      await page.setInputFiles("#cimp", arq); await page.waitForFunction(() => A.guarda("trilhas"));
      check("recuperar soma ao que já existe, sem perder texto nem marcador", await page.evaluate(() => { const n = A.guarda("notas")["Gn 1:1"].t; return n.includes("outra nota") && n.includes("nota do aparelho") && A.guarda("marcador").s === "Mt" && A.guarda("lidos").Gn.join() === "1,7"; }));
      await page.evaluate(() => localStorage.clear());
      await page.setInputFiles("#cimp", { name: "v1.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify({ formato: "atlas-biblico-notas", versao: 1, notas: { "Sl 23:1": { t: "antiga", cor: "trigo", em: 1 }, "<img> 1:1": { t: "x" } }, respostas: {}, plano: [1, 99, "x"] })) });
      await page.waitForFunction(() => A.guarda("notas"));
      check("cópias antigas continuam abrindo, sem os campos inválidos", await page.evaluate(() => Object.keys(A.guarda("notas")).join() === "Sl 23:1" && A.guarda("plano").join() === "1"));

      await page.goto(url("index.html"));
      const cedo = await page.$(".lembrete"); await page.evaluate(() => A.guarda("mudou", Date.now() - 15 * 864e5)); await page.reload();
      const tarde = await page.$(".lembrete"); await page.click(".lembrete button"); await page.reload();
      check("lembrete de cópia só depois de duas semanas, e pode ser adiado", !cedo && !!tarde && !(await page.$(".lembrete")));
      await zera(); await page.evaluate(() => localStorage.setItem("atlas.plano", "[1]")); await page.reload();
      check("quem já tinha leitura guardada também entra no prazo do lembrete", await page.evaluate(() => A.guarda("mudou") > 0));
      await zera(); await page.goto(url("caderno.html"));
      check("console limpo após guardar e levar", errors.length === 0, errors.join(" | "));
    }

    if (f === "palavras.html") {
      await page.evaluate(() => { location.hash = "#lema=H2617"; });
      await page.waitForSelector("#pres .gl");
      const t = await page.textContent("#pres .ficha");
      check("hésed: 247 ocorrências", t.includes("247"), t.slice(0, 120));
      check("hésed → éleos na Septuaginta", /ἔλεος/.test(t), t.slice(0, 300));
      await page.evaluate(() => { location.hash = "#lema=G1656"; });
      await page.waitForFunction(() => /Na Septuaginta/.test(document.querySelector("#pres").textContent));
      const el = await page.textContent("#pres");
      check("éleos: Novo Testamento, Septuaginta e hésed", /No Novo Testamento/.test(el) && /חֶסֶד|חֶ֫סֶד/.test(el));
      await page.fill("#pq", "luz do mundo");
      await page.keyboard.press("Enter");
      await page.waitForSelector("#pres mark", { timeout: 30000 });
      check("busca em português: 'luz do mundo' em 3 versículos", (await page.$$eval("#pres mark", (m) => m.length)) === 3);
    }

    if (f === "lugares.html") {
      await page.waitForFunction(() => window.ATLAS_LUGARES);
      const l = await page.evaluate(() => ({ n: ATLAS_LUGARES.length, fora: ATLAS_LUGARES.filter((x) => x[5].some((c) => Math.abs(c[1]) > 90 || Math.abs(c[0]) > 180)).length }));
      check("1.285 lugares com coordenadas válidas", l.n === 1285 && l.fora === 0, JSON.stringify(l));
      await page.fill("#lq", "betania");
      await page.waitForTimeout(400);
      check("busca de lugar sem acento", (await page.textContent("#llista")).includes("Betânia"));
      await page.click("#llista button");
      await page.waitForSelector("#lficha h2");
      check("ficha do lugar com versículos", (await page.$$eval("#lficha .refs a", (a) => a.length)) > 3);
      await page.evaluate(() => { location.hash = "#cap=At.27"; });
      await page.waitForTimeout(900);
      check("lugares de Atos 27", /lugares em Atos 27/.test(await page.textContent("#lcont")), await page.textContent("#lcont"));
    }

    if (f === "sinopse.html") {
      const s = await page.evaluate(() => ({ n: Sinopse.eps.length, h: new Set(Sinopse.eps.map((e) => e.h)).size,
        erra: Sinopse.eps.filter((e) => { const q = e.h.split("."); return Sinopse.achar(q[0], +q[1], +q[2]) !== e; }).length }));
      check("247 episódios, cada um com endereço próprio", s.n === 247 && s.h === 247 && !s.erra, JSON.stringify(s));
      await page.fill("#sq", "Lc 15");
      check("busca por capítulo: Lucas 15 tem 3 episódios", (await page.$$eval(".eps li", (l) => l.length)) === 3);
      await page.fill("#sq", "");
      await page.click('#sfil [data-f="4"]');
      check("filtro: nos quatro", (await page.$$eval(".eps li", (l) => l.length)) === 27);
      await page.evaluate(() => { location.hash = "#Mc.1.10"; });
      await page.waitForSelector(".cols mark.tres");
      check("versículo abre o batismo em 4 colunas", (await page.$$eval(".cols section", (c) => c.length)) === 4 && (await page.textContent("h1")).includes("batismo"));
      await page.evaluate(() => { location.hash = "#Mt.3.7"; });
      await page.waitForFunction(() => document.querySelectorAll(".cols section").length === 2);
      await page.click('#sling [data-m="grego"]');
      await page.waitForSelector(".cols button.MtLc");
      check("grego: “raça de víboras” igual em Mateus e Lucas", (await page.$$eval('.cols button.MtLc:not(.dif)[data-l="G2191"]', (b) => b.length)) === 2);
      await page.click('.cols button[data-l="G2191"]');
      await page.waitForSelector(".painel .ficha dl");
      check("palavra grega abre a ficha", true);
      await page.keyboard.press("Escape");
      await page.click('#sling [data-m="texto"]');
      /* trocar de língua com o português ainda chegando: vale o último pedido, sem aviso de erro */
      const troca = await page.evaluate(async () => {
        const espera = (t) => new Promise((r) => setTimeout(r, t)), tx = A.texto, or = A.original;
        A.texto = (x) => espera(300).then(() => tx(x)); A.original = (x) => espera(700).then(() => or(x));
        location.hash = "#Jo.3.1"; await espera(100);
        document.querySelector('#sling [data-m="grego"]').click(); await espera(400);
        const meio = document.querySelector(".cols").textContent; await espera(1200);
        A.texto = tx; A.original = or;
        return { erro: /Não foi possível/.test(meio), gregas: document.querySelectorAll('.cols .gr button').length };
      });
      check("troca de língua durante o carregamento não mostra erro", !troca.erro && troca.gregas > 50, JSON.stringify(troca));
      check("console limpo após interações", errors.length === 0, errors.join(" | "));
    }

    if (f === "manuscritos.html") {
      check("15 paradas e 5 trechos em que as cópias discordam", (await page.$$(".msp")).length === 15 && (await page.$$(".msdif .cartao")).length === 5);
      check("o acréscimo de Isaías começa escondido", !(await page.isVisible(".msrolo .heb ins")));
      await page.click('[data-isa="1"]');
      check("e aparece com um toque", await page.isVisible(".msrolo .heb ins"));
      await page.click('.msdif [data-r="Is 53:11"][data-a="lxx"]'); await page.waitForSelector(".painel .pal");
      check("a Septuaginta de Isaías 53:11 traz a luz", (await page.textContent(".painel")).includes("φῶς"));
      await page.keyboard.press("Escape");
      check("fechar devolve o foco ao botão", (await page.evaluate(() => document.activeElement.dataset.r)) === "Is 53:11");
    }

    if (f === "comecar.html") {
      const salvo = await page.evaluate(() => { const s = {}; ["plano", "respostas"].forEach((k) => { s[k] = A.guarda(k); A.guarda(k, null); }); return s; });
      await page.reload(); await page.waitForSelector(".partes a");
      check("30 leituras em 5 partes", (await page.$$eval(".partes a", (a) => a.length)) === 30 && (await page.$$eval(".partes section", (a) => a.length)) === 5);
      await page.click(".plcab .btn.cheio");
      await page.waitForSelector(".diatx .nv");
      check("o primeiro dia traz Gênesis 1 inteiro", (await page.$$eval(".diatx .nv", (b) => b.length)) === 34);
      await page.click('.diatx .nv[data-r="Gn 1:1"]');
      await page.waitForSelector(".painel .pal");
      check("número do versículo abre o hebraico", (await page.textContent(".painel")).includes("bereshit") || (await page.$$eval(".painel .pal", (p) => p.length)) === 7);
      await page.keyboard.press("Escape");
      await page.fill("#dn", "<b>luz</b>");
      await page.click("#dok");
      await page.waitForSelector(".feito");
      check("concluir guarda o dia e convida para o seguinte", (await page.getAttribute(".feito .btn.cheio", "href")) === "#2" && (await page.$$eval(".dias30 .ok", (i) => i.length)) === 1);
      await page.evaluate(() => { location.hash = "#7"; });
      await page.waitForSelector("#dmapa .ponto");
      check("mapa do dia 7: 4 lugares e 3 trechos", (await page.$$eval("#dmapa .ponto", (p) => p.length)) === 4);
      await page.goto(url("caderno.html"));
      await page.waitForSelector("#rlista li");
      check("a resposta aparece no caderno, sem interpretar HTML", (await page.textContent("#rlista li p")) === "<b>luz</b>" && (await page.$$eval("#rlista p b", (b) => b.length)) === 0);
      const [baixa] = await Promise.all([page.waitForEvent("download"), page.click("#cjson")]), copia = await baixa.path();
      await page.evaluate(() => { A.guarda("respostas", null); A.guarda("plano", null); });
      await page.reload(); await page.setInputFiles("#cimp", copia); await page.waitForSelector("#rlista li");
      check("a cópia devolve respostas e progresso", await page.evaluate(() => A.guarda("respostas")["plano.1"] === "<b>luz</b>" && A.guarda("plano").join() === "1"));
      await page.goto(url("index.html"));
      check("a página inicial continua no dia 2", (await page.getAttribute("#plan", "href")) === "comecar.html#2");
      await page.evaluate(() => A.guarda("plano", Array.from({ length: 29 }, (_, i) => i + 1)));
      await page.goto(url("comecar.html") + "#30"); await page.click("#dok");
      check("o último dia fecha o plano", /chegou ao fim/.test(await page.textContent(".feito")));
      await page.evaluate((s) => { for (const k in s) A.guarda(k, s[k]); }, salvo);
      check("console limpo após interações", errors.length === 0, errors.join(" | "));
    }

    if (f === "trilhas.html") {
      const t = await page.evaluate(() => TRILHAS.map((x) => x.id + x.passos.length).join(" "));
      check("9 trilhas", t.split(" ").length === 9, t);
      const quebra = await page.evaluate(async () => { const r = []; for (const x of TRILHAS) for (const s of x.passos) { const p = await A.passagem(s.ref); if (!p || !p.length || p.some((g) => !g.versos.length)) r.push(x.id + " " + s.ref); } return r; });
      check("todo passo abre o seu texto", !quebra.length, quebra.join(" · "));
      await page.evaluate(() => { location.hash = "#setenta.3"; });
      await page.waitForSelector("#tl");
      await page.click("#tl");
      await page.waitForSelector(".painel .pal");
      check("trilha abre Sl 40:6 na Septuaginta (39:7)", /39:7/.test(await page.textContent(".painel")) && (await page.textContent(".painel")).includes("σῶμα"));
      await page.keyboard.press("Escape");
      await page.evaluate(() => { location.hash = "#hesed.1"; });
      await page.waitForSelector("#tv p sup");
      check("passo traz o texto", (await page.textContent("#tv")).includes("misericordioso"));
      await page.click("#tp");
      await page.waitForTimeout(200);
      check("progresso guardado e avança", await page.evaluate(() => location.hash === "#hesed.2" && A.guarda("trilhas").hesed[0] === 0));
    }

    if (f === "alfabetos.html") {
      check("22 letras hebraicas", (await page.$$eval("#letras button", (b) => b.length)) === 22);
      await page.fill("#calc", "אהבה");
      check("soma das letras: ahavá = 13", (await page.textContent("#calcr b")) === "13");
      await page.click('#idioma [data-l="gr"]');
      check("24 letras gregas", (await page.$$eval("#letras button", (b) => b.length)) === 24);
      await page.fill("#calc", "Ἰησοῦς");
      check("isopsefia: Iēsoûs = 888", (await page.textContent("#calcr b")) === "888");
    }

    if (f === "tabua-nacoes.html") {
      const dados = await page.evaluate(() => ({
        povos: window.NACOES.POVOS.length,
        periodos: window.NACOES.PERIODOS.length,
        comHorizonte: window.NACOES.POVOS.filter((p) => p.per.horizonte).length,
        quitimRoma: window.NACOES.povo("quitim").per.imperios.nome.includes("Roma"),
        madaiMedia: window.NACOES.povo("madai").per.reinos.nome === "Média"
      }));
      check("52 povos em 5 períodos", dados.povos === 52 && dados.periodos === 5,
        dados.povos + "/" + dados.periodos);
      const arv = await page.evaluate(() => ({
        clicaveis: document.querySelectorAll("#arvore .hit").length,
        nodos: document.querySelectorAll("#arvore .tnode").length
      }));
      check("árvore genealógica com 51 povos clicáveis", arv.clicaveis === 51, arv.clicaveis);
      // clicar em Dedã na árvore abre o card correto
      await page.evaluate(() => {
        const hits = [...document.querySelectorAll("#arvore .hit")];
        const q = hits.find((h) => h.textContent === "Dedã");
        q.dispatchEvent(new MouseEvent("click", { bubbles: true }));
      });
      await page.waitForTimeout(250);
      const nomeDeda = await page.evaluate(() => document.getElementById("pname").textContent);
      check("árvore → card (Dedã, com dupla genealogia)", nomeDeda === "Dedã", nomeDeda);
      const jebuseuSome = await page.evaluate(() => {
        location.hash = "#imperios";
        return new Promise((r) => setTimeout(() => {
          const labels = [...document.querySelectorAll("#mapa .ponto")].map((h) => h.getAttribute("aria-label"));
          r(labels.some((l) => l.includes("Jebuseu")));
        }, 350));
      });
      check("clãs absorvidos saem nos impérios (Jebuseu)", jebuseuSome === false);
      check("povos com horizonte profético", dados.comHorizonte >= 18, dados.comHorizonte);
      check("nomenclatura evolui (Quitim→Roma, Madai→Média)", dados.quitimRoma && dados.madaiMedia);
      await page.evaluate(() => { location.hash = "#horizonte"; });
      await page.waitForTimeout(300);
      const rings = await page.$$eval("#mapa .papel-ring", (r) => r.length);
      check("anéis de papel no horizonte", rings >= 15, rings);
      await page.evaluate(() => {
        const hits = [...document.querySelectorAll("#mapa .ponto")];
        const q = hits.find((h) => h.getAttribute("aria-label").includes("Magogue"));
        q.dispatchEvent(new MouseEvent("click", { bubbles: true }));
      });
      await page.waitForTimeout(250);
      const refs = await page.$$eval("#pevo .evorefs a", (as) => as.map((a) => a.getAttribute("href")));
      check("card de Magogue com refs → biblioteca", refs.length >= 4 && refs.every((h) => h.startsWith("biblioteca.html#")),
        refs.join(","));
      check("console limpo após interações", errors.length === 0, errors.join(" | "));
    }

    const og = await page.$$eval('meta[property="og:title"]', (m) => m.length);
    check("meta Open Graph presente", og === 1);
    const man = await page.$$eval('link[rel="manifest"]', (m) => m.length);
    check("manifest PWA presente", man === 1);
    const icone = await page.$$eval('link[rel="icon"][href="assets/icone.svg"]', (m) => m.length);
    check("favicon vetorial", icone === 1);
    const csp = await page.$$eval('meta[http-equiv="Content-Security-Policy"]', (m) => m[0] && m[0].content);
    check("política de conteúdo sem script embutido", !!csp && !/script-src|default-src[^;]*unsafe/.test(csp), csp);
  }

  /* toda referência citada nos dados precisa existir no texto */
  if (roda("dados")) {
    console.log("\nreferências dos dados");
    const fs = require("fs"), vm = require("vm"), c = {};
    c.window = c;
    vm.createContext(c);
    const carrega = (a) => vm.runInContext(fs.readFileSync(path.join(ROOT, a), "utf8"), c);
    carrega("dados-biblioteca.js"); carrega("texto/core.js");
    c.BIBLIOTECA.forEach((b) => carrega("texto/" + b.f + ".js")); carrega("dados-sinopse.js");
    const siglas = c.BIBLIOTECA.map((b) => b.s).sort((a, b) => b.length - a.length).join("|");
    const re = new RegExp("(?<![\\p{L}\\d])(" + siglas + ") (\\d+)(?::(\\d+)(?:-(\\d+))?)?(?![\\d,:])", "gu");
    const ruins = []; let n = 0;
    fs.readdirSync(ROOT).filter((a) => /^dados.*\.js$/.test(a) && a !== "dados-biblioteca.js").forEach((a) => {
      for (const m of fs.readFileSync(path.join(ROOT, a), "utf8").matchAll(re)) {
        const caps = c.TEXTO.livro(m[1]).caps, um = Object.keys(caps).length === 1; n++;
        const cap = um && !m[3] ? caps[1] : caps[m[2]], v = +(m[4] || m[3] || (um ? m[2] : 1));
        if (!cap || v > cap.length) ruins.push(a + " " + m[0]);
      }
    });
    const faltam = [], vistos = {};
    c.SINOPSE.forEach((g) => g.e.forEach((e) => ["Mt", "Mc", "Lc", "Jo"].forEach((s, i) => (e[i + 1] ? e[i + 1].split(";") : []).forEach((p) => {
      const [k, r] = p.split(":");
      r.split(",").forEach((x) => { const a = x.split("-").map(Number); for (let v = a[0]; v <= (a[1] || a[0]); v++) { vistos[s + k + ":" + v] = 1; if (!((c.TEXTO.livro(s).caps[k] || [])[v - 1])) faltam.push("não existe " + s + " " + k + ":" + v); } });
    }))));
    ["Mt", "Mc", "Lc", "Jo"].forEach((s) => { const caps = c.TEXTO.livro(s).caps; Object.keys(caps).forEach((k) => caps[k].forEach((_, i) => { if (!vistos[s + k + ":" + (i + 1)]) faltam.push(s + " " + k + ":" + (i + 1)); })); });
    check("sinopse cobre os " + Object.keys(vistos).length + " versículos dos Evangelhos", !faltam.length, faltam.slice(0, 8).join(" · "));
    /* plano de leitura: minutos, palavra original e endereços conferem com os textos */
    carrega("dados-plano.js"); carrega("dados-manuscritos.js"); carrega("dados/lexico.js");
    const og = {}, pm = [], nw = (t) => t.split(/\s+/).length, lim = (t) => t.replace(/[/.,·;]/g, "").normalize("NFD").replace(/\u0300/g, "\u0301").normalize("NFC"); let nd = 0;
    c.ATLAS_ORIG = (s, d) => { og[s] = d; };
    c.BIBLIOTECA.filter((b) => !b.d).forEach((b) => carrega("dados/orig/" + b.f + ".js"));
    c.PLANO.forEach((q) => q.dias.forEach((d) => {
      nd++; let t = nw(d.x + " " + d.w[5] + " " + d.p); const lido = {};
      d.r.forEach((r) => c.TEXTO.passagem(r).forEach((p) => p.versos.forEach((v) => { t += nw(v.t); lido[r.split(" ")[0] + " " + p.cap + ":" + v.v] = 1; })));
      if (Math.ceil(t / 180) !== d.m || d.m > 9) pm.push("dia " + nd + ": " + Math.ceil(t / 180) + " min, não " + d.m);
      const [s, cv] = d.w[4].split(" "), [k, v] = cv.split(":"), f = og[s].c[k][v].map((i) => og[s].f[i].split("|")).filter((x) => x[2] === d.w[3]);
      if (!lido[d.w[4]] || !f.length || !(f.some((x) => lim(x[0]) === lim(d.w[0])) || lim(c.ATLAS_LEX[d.w[3]][0]) === lim(d.w[0]))) pm.push("dia " + nd + ": palavra " + d.w[0]);
      if (d.l && !fs.existsSync(path.join(ROOT, d.l[0].split("#")[0]))) pm.push("dia " + nd + ": " + d.l[0]);
    }));
    check("plano de leitura: 30 dias, com minutos e palavras conferidos", nd === 30 && !pm.length, pm.join(" · "));
    const ms = c.MANUSCRITOS, mm = [], ids = {};
    ms.partes.forEach((p) => p.i.forEach((i) => {
      ids[i.id] = 1;
      if (i.v) { const t = c.TEXTO.passagem(i.v[0]); if (!t || t[0].versos[0].t !== i.v[1]) mm.push(i.id + ": citação de " + i.v[0]); }
      if (i.l && !fs.existsSync(path.join(ROOT, i.l[0].split("#")[0]))) mm.push(i.id + ": " + i.l[0]);
      if (!i.f.length) mm.push(i.id + ": sem fonte");
    }));
    ms.partes.flatMap((p) => p.i).concat(ms.dif).forEach((i) => (i.b || []).forEach((b) => { if (!c.TEXTO.passagem(b[1])) mm.push("botão " + b[1]); }));
    ms.linha.forEach((l) => { if (!ids[l[2]]) mm.push("linha: " + l[2]); });
    /* o trecho de Isaías mostrado no rolo é o do hebraico e o da tradução do atlas */
    const src = fs.readFileSync(path.join(ROOT, "assets/manuscritos.js"), "utf8"), IS = vm.runInNewContext("(" + src.match(/var IS=(\{.*\});/)[1] + ")");
    const hb = ["7", "8"].flatMap((v) => og.Is.c["40"][v].map((i) => og.Is.f[i].split("|")[0].replace(/[^א-ת]/g, ""))).filter((w) => w !== "יהוה").join(" ");
    if (hb !== [IS.a, IS.b[0], IS.b[1], IS.c].join(" ")) mm.push("hebraico de Isaías 40: " + hb);
    if (c.TEXTO.passagem("Is 40:7-8")[0].versos.map((v) => v.t).join(" ") !== [IS.pa, IS.pb, IS.pc].join(" ")) mm.push("português de Isaías 40");
    check("como a Bíblia chegou: 15 paradas, com citações, botões e fontes conferidos", Object.keys(ids).length === 15 && ms.linha.length === 15 && !mm.length, mm.join(" · "));
    const lx = {}, mal = []; let pal = 0;
    c.ATLAS_LXX = (s, d) => { lx[s] = d; };
    fs.readdirSync(path.join(ROOT, "dados/lxx")).forEach((a) => carrega("dados/lxx/" + a));
    Object.keys(lx).forEach((s) => {
      const caps = c.TEXTO.livro(s).caps, d = lx[s];
      Object.keys(d.c).forEach((k) => Object.keys(d.c[k]).forEach((v) => {
        if (!caps[k] || +v > caps[k].length) mal.push(s + " " + k + ":" + v);
        d.c[k][v].forEach((i) => { pal++; if (!d.f[i]) mal.push(s + " " + k + ":" + v + " id " + i); });
      }));
    });
    check("Septuaginta: 48 livros, " + pal + " palavras em versículos que existem", Object.keys(lx).length === 48 && !mal.length, mal.slice(0, 5).join(" · "));
    check(n + " referências resolvem no texto", ruins.length === 0, ruins.join(" · "));
  }

  /* termos de bastidor não chegam ao visitante (GUIA-DE-VOZ.md) */
  {
    const fs = require("fs"), ruins = [];
    PAGES.forEach((f) => { const m = fs.readFileSync(path.join(ROOT, f), "utf8").match(/mainstream|espinha (canônica|narrativa)|MVP|protótipo|roadmap|WCAG|módulo \d|\bF\d\b/i); if (m) ruins.push(f + ": " + m[0]); });
    check("nenhum termo de bastidor nas páginas", ruins.length === 0, ruins.join(" · "));
  }

  /* celular: nada estoura a largura, nenhum erro */
  console.log("\ncelular (390 px)");
  const cel = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const ec = [];
  cel.on("pageerror", (e) => ec.push(e.message));
  for (const f of roda("celular") ? PAGES : []) {
    ec.length = 0;
    await cel.goto(url(f));
    await cel.waitForTimeout(300);
    const sobra = await cel.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    check(f, sobra <= 1 && !ec.length, sobra + " px " + ec.join(" | "));
  }

  await browser.close();
  console.log("\n" + (failures ? "FALHOU: " + failures + " verificação(ões)" : "OK: todas as verificações passaram"));
  process.exit(failures ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
