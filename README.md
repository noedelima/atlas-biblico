# Atlas Bíblico

Um ambiente aberto para estudar a Bíblia a fundo em português: o texto integral, o hebraico e o grego palavra a palavra, mapas de relevo real, cronologias e trilhas de estudo. Gratuito, sem cadastro, sem rastreamento.

**Site:** https://noedelima.github.io/atlas-biblico/

## O que há aqui

### Estudar

| Página | O que faz |
|---|---|
| [`biblioteca.html`](biblioteca.html) | Os **73 livros** (1.336 capítulos, 35.794 versículos). Um toque num versículo abre o original palavra a palavra, os textos ligados a ele e um espaço para anotar. O capítulo inteiro também pode ser lido no original e na Septuaginta. O leitor marca os capítulos lidos e o ponto onde parou. |
| [`palavras.html`](palavras.html) | Busca no texto português, hebraico e grego. Cada lema tem glosa, transliteração, distribuição por livro e todas as ocorrências (13.920 lemas, 443.066 palavras), mais as 555.658 palavras da Septuaginta. A ficha mostra que palavras gregas traduzem um termo hebraico, e o caminho inverso. |
| [`lugares.html`](lugares.html) | Os **1.285 lugares** citados no cânon comum, no mapa, com filtro por capítulo, grau de segurança da localização e versículos. |
| [`comecar.html`](comecar.html) | Para quem nunca leu a Bíblia: **trinta leituras** de até oito minutos, de Gênesis ao Apocalipse, com contexto, uma palavra original, uma pergunta, 23 mapas e progresso guardado no aparelho. |
| [`sinopse.html`](sinopse.html) | Os quatro Evangelhos em colunas: **247 episódios** que cobrem todos os 3.779 versículos, em português ou em grego, com as palavras em comum marcadas por grupo de Evangelhos. |
| [`trilhas.html`](trilhas.html) | Nove percursos guiados com pergunta, texto, original e progresso guardado: presença, *hésed*, águas, o Servo, o processo de Jó, o Antigo no Novo, a Septuaginta, primeiros passos em hebraico, Paulo. |
| [`alfabetos.html`](alfabetos.html) | Hebraico e grego do zero: letras, vogais, exercício e a soma das letras (gematria e isopsefia). |
| [`caderno.html`](caderno.html) | Anotações, destaques e respostas do plano e das trilhas, guardados só no aparelho, sem cadastro. O progresso passa para outro aparelho por link ou QR code, e uma cópia em arquivo leva tudo, com as anotações. |

### Percorrer

Doze jornadas em que texto e mapa andam juntos, etapa por etapa: [Gênesis 1–11](atlas.html), [Patriarcas](patriarcas.html), [Êxodo](exodo.html), [Conquista e Juízes](conquista.html), [Rute, Samuel e Davi](monarquia.html), [Reis](reis.html), [Exílio e retorno](exilio.html), [Escritos](escritos.html), [Profetas](profetas.html), [Evangelhos](evangelhos.html), [Atos e Apocalipse](atos.html) e [Cartas](cartas.html).

Quatro visões de conjunto: [Como a Bíblia chegou até nós](manuscritos.html) (quinze paradas, dos rolinhos de prata de Ketef Hinnom à Bíblia Livre, e cinco trechos em que as cópias discordam), o [Panorama](panorama.html), a [Tábua das Nações](tabua-nacoes.html) (52 povos em cinco períodos) e as [Longevidades de Gênesis 5](genesis5.html).

## Princípios

1. **Cada afirmação mostra sua fonte e sua segurança**: *atestado · provável · debatido · derivado*.
2. **Cronologia plural**: o Texto Massorético, a Septuaginta e o Pentateuco Samaritano aparecem lado a lado, nunca reduzidos a um número só.
3. **Acessibilidade** WCAG 2.1 AA: teclado, leitor de tela, contraste nos temas claro e escuro, forma além de cor, `prefers-reduced-motion`.
4. **Privacidade e segurança**: nenhuma requisição a terceiros, nem para fontes ou mapas; política de conteúdo (CSP) sem script embutido; anotações apenas no `localStorage`.
5. **Leveza**: HTML e JavaScript puros, sem build e sem dependências em produção. Cada página carrega só os livros de que precisa. Funciona de `file://` e sem rede, para o que já foi visitado.
6. **Dois registros de texto**: a especificação vive aqui e nos PRs; o que o visitante lê segue o [guia de voz](GUIA-DE-VOZ.md).

## Como está organizado

| Caminho | Conteúdo |
|---|---|
| `dados*.js` | conteúdo autoral: etapas, lugares, povos, cronologias, trilhas, com fonte e confiança |
| `texto/` | a tradução portuguesa, um arquivo por livro, e o leitor de referências (`core.js`) |
| `dados/orig`, `dados/ref` | original morfossintático e referências cruzadas, um arquivo por livro (gerados) |
| `dados/lxx`, `lexico-lxx.js`, `usos-L.js`, `equivalencias.js` | Septuaginta palavra a palavra, um arquivo por livro, com léxico, ocorrências e correspondência entre hebraico e grego (gerados) |
| `dados/lexico.js`, `usos-*.js`, `lugares.js` | léxico, ocorrências e lugares (gerados) |
| `assets/atlas.css`, `ui.js`, `mapa.js` | sistema visual, componentes e o motor de mapa |
| `assets/*.js` (demais) | o código de cada página |
| `tools/` | os geradores dos dados, do relevo e do ícone |
| `tests/smoke.js` | testes em navegador real |

```bash
npm install && npx playwright install chromium
npm test                                  # tudo
node tests/smoke.js biblioteca caderno    # só algumas partes
```

Ao publicar mudanças que renomeiem arquivos, suba também a versão de `CACHE` em [`sw.js`](sw.js).

## Limites conhecidos

- As glosas em português do hebraico e do grego são curtas e adaptadas do léxico do STEPBible: servem para orientar a leitura, não substituem um dicionário acadêmico.
- As glosas que ainda faltam em português aparecem em inglês (cerca de 5% das palavras da Septuaginta, 7% das do Novo Testamento e 10% das hebraicas).
- A Septuaginta é a de Brenton (1851), baseada sobretudo no Códice Vaticano, e não uma edição crítica como Rahlfs ou Göttingen. Lemas e correspondências com o hebraico foram atribuídos por programa, sem revisão especializada: a correspondência é uma estimativa estatística, não um alinhamento manual.
- Tobias, Judite, Eclesiástico, as adições a Ester e alguns outros capítulos seguem no grego uma divisão de versículos diferente da portuguesa. O atlas mostra o capítulo grego inteiro, sem ligar versículo a versículo.
- A divisão da sinopse em episódios é do atlas, na ordem tradicional das sinopses; nos trechos que cada Evangelho põe em outro momento, a correspondência é uma escolha editorial. Em português, as palavras em comum são achadas pela grafia (início da palavra) e dependem da tradução; em grego, pelo lema, sem contar artigos, pronomes, preposições e conjunções.
- As referências cruzadas cobrem só os 66 livros do cânon comum.
- As referências cruzadas são de origem coletiva, ordenadas por votos, e não representam uma tradição exegética específica.
- As localizações discutidas nas jornadas trazem a hipótese adotada e o selo *debatido*; a rota do Êxodo é a mais incerta.

## Próximos passos possíveis

- Trilhas novas: Salmos, parábolas, Apocalipse e seus ecos no Antigo Testamento.
- Leitura paralela com uma segunda tradução de licença aberta.

## Fontes e licenças

| Fonte | Uso | Licença |
|---|---|---|
| [Bíblia Livre](https://sites.google.com/site/biblialivre/) | texto dos 66 livros do cânon comum | CC BY 3.0 BR |
| Pe. Antônio Pereira de Figueiredo (1778–1790, ed. 1950) | deuterocanônicos e adições gregas de Ester e Daniel | domínio público |
| Bíblia Almeida, edição antiga | trechos em destaque | domínio público |
| [STEPBible Data](https://github.com/STEPBible/STEPBible-Data), Tyndale House Cambridge | hebraico, grego, morfologia e léxico (adaptados) | CC BY 4.0 |
| Septuaginta de L. C. L. Brenton (1851), [transcrição](https://github.com/mrgreekgeek/Brenton-LXX-Latex-print-project) | texto grego do Antigo Testamento e dos deuterocanônicos | domínio público |
| [Lamp Septuagint](https://github.com/mattsbennett/lamp-septuagint-strongs) | números de Strong e lemas da Septuaginta (corrigidos e ampliados) | CC0 (números do STEPBible, CC BY 4.0; mapa de versículos da SIL, MIT) |
| [OpenBible.info](https://www.openbible.info/) | lugares e referências cruzadas (adaptados) | CC BY 4.0 |
| [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) | altimetria do relevo (SRTM, GMTED, ETOPO1) | aberta, com atribuição |
| [Natural Earth](https://www.naturalearthdata.com/) | costas, lagos e rios | domínio público |
| [Pleiades](https://pleiades.stoa.org/) | sítios do mundo greco-romano em Atos e Cartas | CC BY 3.0 |
| Fontes tipográficas em `assets/fontes/` | texto e interface | SIL OFL 1.1 |

Código sob [licença MIT](LICENSE).

© 2026 [Noé de Lima Bezerra](https://github.com/noedelima)
