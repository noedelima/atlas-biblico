"""Gera dados/lxx/*.js, dados/lexico-lxx.js e dados/usos-L.js: a Septuaginta de Brenton (1851).

Texto: eBible.org `grcbrent`, domínio público. Lemas e análise dos 39 livros do cânon hebraico:
https://github.com/mattsbennett/lamp-septuagint-strongs (CC0; números, lemas e códigos do
STEPBible.org, CC BY 4.0). Deuterocanônicos: texto de
https://github.com/mrgreekgeek/Brenton-LXX-Latex-print-project (mesma fonte, domínio público),
analisados aqui por consulta às formas já analisadas nos outros livros e no Novo Testamento.

Numeração: parte da tabela da SIL (libpalaso, MIT) e é conferida verso a verso contra o hebraico
do atlas por um modelo de coocorrência de lemas; onde a edição de Brenton foge da tabela
(Êx 36–39, Lv 8, Nm 1, 1Rs 20–21…), vale o alinhamento medido.
Uso: python3 -I tools/septuaginta.py <lamp-septuagint-strongs> <Brenton-LXX-Latex…> <STEPBible-Data>
Rode depois de tools/originais.py.
"""
import collections, csv, glob, json, math, os, re, sys, unicodedata
LAMP, BREN, STEP = sys.argv[1:4]; RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
B = json.loads(re.search(r"window\.BIBLIOTECA = (\[.*\]);", open(f"{RAIZ}/dados-biblioteca.js", encoding="utf8").read(), re.S).group(1))
arq = {l["s"]: l["f"] for l in B}
OT = "Gn Êx Lv Nm Dt Js Jz Rt 1Sm 2Sm 1Rs 2Rs 1Cr 2Cr Ed Ne Et Jó Sl Pv Ec Ct Is Jr Lm Ez Dn Os Jl Am Ob Jn Mq Na Hc Sf Ag Zc Ml".split()
nulo = collections.defaultdict(float)

def bloco(cam, marca="{"):
    s = open(cam, encoding="utf8").read(); i = s.index(".registrar(") if ".registrar(" in s else 0
    return json.JSONDecoder().raw_decode(s[s.index(marca, i):])[0]
corpus = lambda sig: bloco(f"{RAIZ}/texto/{arq[sig]}.js")
def orig(sig):
    s = open(f"{RAIZ}/dados/orig/{arq[sig]}.js", encoding="utf8").read(); return json.JSONDecoder().raw_decode(s[s.index("{"):])[0]
def forte(x): return x and x[0] + x[1:].zfill(4)

# ── transliteração, no estilo do Novo Testamento do atlas ──
LAT = dict(zip("αβγδεζηθικλμνξοπρσςτυφχψω", "a b g d e z ē th i k l m n x o p r s s t u ph ch ps ō".split()))
def translit(w):
    n = unicodedata.normalize("NFD", w.lower()); o = ""; let = [c for c in n if c in LAT]; asp = "\u0314" in n; j = -1
    for i, c in enumerate(n):
        if c not in LAT: continue
        j += 1; ant = let[j - 1] if j else ""; prox = let[j + 1] if j + 1 < len(let) else ""
        marcas = n[i + 1:i + 4]
        x = LAT[c]
        if c == "γ" and prox in "γκξχ" and prox: x = "n"
        if c == "υ" and not (ant and ant in "αεοη" and "\u0308" not in marcas): x = "u" if ant == "" and False else "y" if not (prox == "ι") else "u"
        o += x
    return ("rh" + o[1:] if o[:1] == "r" and asp else "h" + o if asp else o)

# ── textos ──
def limpa(t): return re.sub(r"\s+", " ", re.sub(r"\\[A-Za-z]+\*?|[{}~“”‘]", " ", t)).strip()
def tex(b):
    t = open(f"{BREN}/grcbrent_xetex/{b}_src.tex", encoding="utf8").read(); t = re.sub(r"\{\\(MT|IS|SH)[^}]*\}", " ", t)
    o = {"1": []}; c = "1"
    for m in re.finditer(r"\\(?:ChapOne|Chap)\{(\w+)\}|\\(?:VerseOne|VS)\{(\w+)\}|((?:(?!\\(?:ChapOne|Chap|VerseOne|VS)\{).)+)", t, re.S):
        if m[1]: c = m[1]; o.setdefault(c, [])
        elif m[2]: o[c].append([m[2], ""])
        elif o[c]: o[c][-1][1] += m[3]
    return {c: [[v, limpa(re.sub(r"\\par \}\{\\PP Τέλος.*", "", x, flags=re.S))] for v, x in l] for c, l in o.items()}
def palavras(t): return [w for w in t.split() if any(c.isalpha() for c in w)]

# ── os 39 livros, já analisados ──
mod = json.load(open(f"{LAMP}/data/source/LXX.json", encoding="utf8"))
TX = {v["ref"]: v["content"]["text"] for b in mod["books"] for c in b["chapters"] for v in c["verses"]}
sil = {int(k): v for k, v in json.load(open(f"{LAMP}/data/source/versemap_lxx_to_english.json")).items()}
def chave(w):
    w = unicodedata.normalize("NFD", w.lower()).replace("\u0300", "\u0301").replace("ʼ", "").replace("’", "").replace("ς", "σ")
    w = "".join(c for c in w if c.isalpha() or unicodedata.combining(c))
    p = w.split("\u0301")
    if len(p) > 2: w = p[0] + "\u0301" + "".join(p[1:])      # segundo acento de enclítica
    return unicodedata.normalize("NFC", w)
def nua(w): return "".join(c for c in unicodedata.normalize("NFD", w) if not unicodedata.combining(c))
formas = collections.defaultdict(collections.Counter); L39 = {}
for f in sorted(glob.glob(f"{LAMP}/data/tagged/*.tsv")):
    visto = None
    for r in csv.DictReader(open(f, encoding="utf8"), delimiter="\t", quoting=csv.QUOTE_NONE):
        ref, a, z = int(r["ref"]), int(r["start"]), int(r["end"]); t = TX[ref]
        if r["part"] and not r["part"].startswith("1/"): continue
        if r["part"]: z = re.compile(r"\s|$").search(t, a).start()
        while z < len(t) and not t[z].isspace(): z += 1
        pal = (limpa(t[a:z]), forte(r["strongs"]), r["morph"])
        L39.setdefault(ref, []).append(pal)
        if r["strongs"] and not r["part"]: formas[chave(r["surface"])][(pal[1], pal[2])] += 1
for l in B:
    if os.path.exists(f"{RAIZ}/dados/orig/{l['f']}.js") and l["s"] not in OT:
        o = orig(l["s"]); n = collections.Counter(i for c in o["c"].values() for v in c.values() for i in v)
        for i, q in n.items():
            p = o["f"][i].split("|"); formas[chave(p[0])][(p[2], p[3])] += q

# ── análise dos deuterocanônicos ──
lex = {}
for ln in open(glob.glob(f"{STEP}/Lexicons/TBESG*")[0], encoding="utf8"):
    c = ln.rstrip("\n").split("\t")
    if len(c) > 6 and re.match(r"^G\d{4}", c[0]):
        k = re.match(r"^G\d+", c[0])[0]
        if k not in lex: lex[k] = [c[3].split(",")[0].strip(), c[4].replace(".", "").split(",")[0].strip(), re.sub(r"<[^>]+>", "", c[6]).split(":")[0].strip()]
entrada = {chave(v[0]): k for k, v in reversed(lex.items())}
semac = collections.defaultdict(collections.Counter)
for k, v in formas.items(): semac[nua(k)].update(v)
# desinências aprendidas: (final trocado) -> análise, a partir dos pares forma/lema conhecidos
regras = collections.defaultdict(collections.Counter)
for k, v in formas.items():
    (st, mo), n = v.most_common(1)[0]
    if st[0] != "G" or st not in lex or not mo: continue
    a, b = nua(k), nua(chave(lex[st][0])); i = 0
    while i < min(len(a), len(b)) and a[i] == b[i]: i += 1
    if i >= 3 and len(a) - i <= 6 and len(b) - i <= 4:
        for j in range(max(i - 1, 3), i + 1): regras[a[j:]][(b[j:], mo)] += 1
lemas_nus = collections.defaultdict(list)
for k, v in lex.items(): lemas_nus[nua(chave(v[0]))].append(k)
via = collections.Counter()
def analisa(w):
    k = chave(w); c = formas.get(k); q = "forma"
    if not c and k in entrada: via["verbete"] += 1; return entrada[k], ""
    if not c: c = semac.get(nua(k)); q = "sem acento"
    if c:
        porst = collections.Counter()
        for (st, mo), n in c.items(): porst[st] += n
        st, n = porst.most_common(1)[0]
        if q == "forma" or n / sum(porst.values()) > .8:
            ms = collections.Counter({mo: n for (s, mo), n in c.items() if s == st}); mo, n2 = ms.most_common(1)[0]
            via[q] += 1
            return st, mo if n2 / sum(ms.values()) >= .7 else mo.split("-")[0] if mo[:1] in "NAV" and "-" in mo else mo if mo in ("CONJ", "PREP", "ADV", "PRT") else ""
    n = nua(k); voto = collections.Counter()
    for j in range(max(3, len(n) - 6), len(n) + 1):
        for (fim, mo), q in regras.get(n[j:], {}).items():
            for st in lemas_nus.get(n[:j] + fim, []): voto[(st, mo)] += q * (1 + j)
    if voto:
        porst = collections.Counter()
        for (st, _), x in voto.items(): porst[st] += x
        st, x = porst.most_common(1)[0]
        if x / sum(porst.values()) > .75: via["desinência"] += 1; return st, ""
    via["sem lema"] += 1; return "", ""
def marca(t): return [(w,) + analisa(w) for w in palavras(t)]

# ── alinhamento com o hebraico ──
H = {}
for i, s in enumerate(OT):
    o = orig(s); st = [x.split("|")[2] for x in o["f"]]
    for c, vs in o["c"].items():
        for v, ids in vs.items(): H[(i + 1) * 10**6 + int(c) * 1000 + int(v)] = {st[k] for k in ids}
G = {r: {p[1] for p in ps if p[1]} for r, ps in L39.items()}
# Ester: separa os acréscimos gregos, que a fonte junta ao versículo anterior
ESG = tex("ESG"); base = {}
for c, l in ESG.items():
    for v, t in l:
        if v.isdigit() and (c, v) != ("1", "1") or (c, v) == ("1", "1s"): base[(c, re.sub(r"\D", "", v))] = (len(palavras(t)), v)
for (c, v), (n, lab) in base.items():
    r = 17 * 10**6 + int(c) * 1000 + int(v); ps = L39.get(r)
    if ps: L39[r] = ps[-n:] if lab == "1s" else ps[:n]
    if r in L39: G[r] = {p[1] for p in L39[r] if p[1]}
dfh = collections.Counter(h for x in H.values() for h in x); dfg = collections.Counter(g for x in G.values() for g in x); MUITO = 2500
idf = lambda h: math.log(len(H) / dfh[h])
P = [([h for h in H[sil[r]] if dfh[h] <= MUITO], [g for g in gs if dfg[g] <= MUITO]) for r, gs in G.items() if sil.get(r) in H]
t = None
for _ in range(5):
    cnt = collections.defaultdict(float); tot = collections.defaultdict(float)
    for a, b in P:
        for g in b:
            w = [1 / (len(a) + 1)] * len(a) if t is None else [t.get((h, g), 0) for h in a]
            if t is not None: z = sum(w) + 2 / len(dfg); w = [x / z for x in w]
            for h, x in zip(a, w):
                if x > 1e-3: cnt[(h, g)] += x; tot[h] += x
    t = {k: v / (tot[k[0]] + 1.5) for k, v in cnt.items() if v > .3}
g2h = collections.defaultdict(list)
for (h, g), p in t.items():
    if p > .03: g2h[g].append((h, p))
memo = {}
def nota(k, r):
    if (k, r) in memo: return memo[(k, r)]
    hs = [h for h in H.get(k, ()) if dfh[h] <= MUITO]; gs = G.get(r, ()); gg = [g for g in gs if dfg[g] <= MUITO]; x = 0
    if hs and gg:
        a = sum(idf(h) * min(1, 3 * max(t.get((h, g), 0) for g in gg)) for h in hs) / (sum(map(idf, hs)) or 1)
        x = (a + sum(min(1, 3 * max(t.get((h, g), 0) for h in hs)) for g in gg) / len(gg)) / 2
    memo[(k, r)] = x; return x
MAPA = {}; livro_de = lambda r: (sil.get(r) or (16 * 10**6 if r // 10**6 == 15 and r // 1000 % 1000 > 10 else r)) // 10**6
porl = collections.defaultdict(list)
for r in sorted(L39): porl[livro_de(r)].append(r)
for bi, vs in porl.items():
    ordem = sorted(k for k in H if k // 10**6 == bi and k % 1000); pos = {k: i for i, k in enumerate(ordem)}; inv = collections.defaultdict(set)
    for k in ordem:
        for h in H[k]: inv[h].add(k)
    prev, trilha = {(None, None): (0, None)}, []
    def trans(a, k):
        a = a[1] if isinstance(a, tuple) else a
        return -.1 if a is None else {1: 0, 0: -.12, 2: -.12, 3: -.2, -1: -.35}.get(pos[k] - pos[a], -.9)
    for r in vs:
        s = sil.get(r); w = collections.Counter(); c = set()
        if s in pos: c = {ordem[j] for j in range(max(0, pos[s] - 3), min(len(ordem), pos[s] + 4))}
        for g in G.get(r, ()):
            for h, p in g2h.get(g, ()):
                if len(inv[h]) < 400:
                    for k in inv[h]: w[k] += p * idf(h)
        c |= {k for k, _ in w.most_common(10)}; cur = {}
        for k in c:
            b = max(prev, key=lambda a: prev[a][0] + trans(a, k)); cur[k] = (prev[b][0] + trans(b, k) + nota(k, r) - .3 + (.12 if k == s else 0), b)
        for a in prev:
            q = a if isinstance(a, tuple) else (None, a); v = prev[a][0] - .03
            if q not in cur or cur[q][0] < v: cur[q] = (v, a)
        if len(cur) > 60: cur = dict(sorted(cur.items(), key=lambda x: -x[1][0])[:60])
        trilha.append(cur); prev = cur
    k = max(prev, key=lambda x: prev[x][0])
    for r, cur in zip(reversed(vs), reversed(trilha)): MAPA[r] = None if isinstance(k, tuple) else k; k = cur[k][1]
    dan = lambda r: bi == 27 and r // 1000 == 27003 and 24 <= r % 1000 <= 90
    for i, r in enumerate(vs):                       # títulos de salmo, e lacunas isoladas em listas de nomes
        s = sil.get(r)
        if s and s % 1000 == 0: MAPA[r] = s
        elif MAPA[r] is None and s and not dan(r):
            viz = [q for q in vs[max(0, i - 3):i] + vs[i + 1:i + 4] if MAPA[q]]
            if viz and sum(MAPA[q] == sil.get(q) for q in viz) >= .6 * len(viz): MAPA[r] = s
    uso = collections.Counter(MAPA.values())
    for r in vs:                                      # versículos soltos fora de ordem
        if MAPA[r] is None and not dan(r):
            c = max(ordem, key=lambda k: nota(k, r) if not uso[k] else 0)
            if not uso[c] and nota(c, r) > .5: MAPA[r] = c; uso[c] += 1
    grupo = collections.defaultdict(list)
    for r in vs: grupo[MAPA[r]].append(r)
    for k, l in grupo.items():                        # no máximo dois versículos gregos por versículo do atlas
        if k and k % 1000 and len(l) > 2:
            for r in sorted(l, key=lambda r: -nota(k, r))[2:]: MAPA[r] = None

# ── montagem ──
SAI = {s: {"v": collections.defaultdict(list), "r": {}, "p": {}, "e": collections.defaultdict(list)} for s in OT + "Tb Jt EtG 1Mc 2Mc Sb Eclo Br DnG".split()}
CAPS = {s: corpus(s) for s in SAI}
ult = {}
for bi, vs in porl.items():
    sig = OT[bi - 1]; d = SAI[sig]; ant = (1, 0)
    for r in vs:
        gc, gv = r // 1000 % 1000, r % 1000
        if sig == "Ne": gc -= 10
        k = MAPA[r]
        if sig == "Dn" and gc == 3 and k is None and 24 <= gv <= 90: continue
        if k is None: d["e"][ant].append((f"{gc}.{gv}", L39[r])); continue
        c, v = k // 1000 % 1000, min(k % 1000, len(CAPS[sig].get(str(k // 1000 % 1000), [])))
        ant = (c, v); d["v"][ant] += L39[r]
        if (gc, gv) != (c, v): d["r"].setdefault(ant, []).append(f"{gc}.{gv}")
        elif ant in d["r"]: d["r"][ant].append(f"{gc}.{gv}")
def proprio(sig, cap, l): SAI[sig]["p"][str(cap)] = [(lab, marca(x)) for lab, x in l if x]
for sig, cod in dict(Tb="TOB", Jt="JDT", Sb="WIS", Eclo="SIR", Br="BAR").items() | {("1Mc", "1MA"), ("2Mc", "2MA")}:
    T = tex(cod)
    for c, l in T.items():
        if sig in ("Tb", "Jt", "Eclo") or len(l) != len(CAPS[sig][c]): proprio(sig, c, l)
        else:
            for i, (_, x) in enumerate(l): SAI[sig]["v"][(int(c), i + 1)] = marca(x)
proprio("Br", 6, tex("LJE")["1"]); proprio("DnG", 13, tex("SUS")["1"]); proprio("DnG", 14, tex("BEL")["1"])
SAI["DnG"]["p"]["3"] = [(str(v), L39[27003000 + v]) for v in range(1, 101) if 27003000 + v in L39]
def ac(c, de, ate=None):
    l = [(f"{c}:{v if v != '1' else '1a'}", x) for v, x in ESG[c]]; i = [n for n, _ in l].index(f"{c}:{de}"); j = [n for n, _ in l].index(f"{c}:{ate}") if ate else i; return l[i:j + 1]
k17 = [v for v, x in ESG["4"]]; rainha = next(v for v, x in ESG["4"] if v.startswith("17") and "Ἐσθὴρ ἡ βασίλισσα" in x)
proprio("EtG", 10, ac("10", "3a", "3k")); proprio("EtG", 11, ac("10", "3l") + ac("1", "1a", "1l")); proprio("EtG", 12, ac("1", "1m", "1r"))
proprio("EtG", 13, ac("3", "13a", "13g") + ac("4", "17a", k17[k17.index(rainha) - 1])); proprio("EtG", 14, ac("4", rainha, "17z"))
proprio("EtG", 15, ac("5", "1", "2b") if False else [(f"5:{v}", x) for v, x in ESG["5"] if v in ("1", "2") or not v.isdigit()]); proprio("EtG", 16, ac("8", "12a", "12x"))

os.makedirs(f"{RAIZ}/dados/lxx", exist_ok=True)
ordem = [l["s"] for l in B]; freq = collections.Counter(); usos = collections.defaultdict(set); semlema = collections.Counter(); total = 0
for sig, d in SAI.items():
    tab, ix = [], {}
    def ids(ps, ref):
        global total
        o = []
        for w, st, mo in ps:
            x = "|".join((w, translit(w), st, mo))
            if x not in ix: ix[x] = len(tab); tab.append(x)
            o.append(ix[x]); total += 1
            if st: freq[st] += 1; usos[st].add((ordem.index(sig),) + ref)
            else: semlema[sig] += 1
        return o
    c = {}
    for (cap, v), ps in sorted(d["v"].items()): c.setdefault(str(cap), {})[str(v)] = ids(ps, (cap, max(v, 1)))
    o = {"c": c}
    if d["r"]: o["r"] = {f"{a}.{b}": " ".join(x) for (a, b), x in d["r"].items()}
    if d["e"]: o["e"] = {f"{a}.{b}": [[lab, ids(ps, (a, 0))] for lab, ps in x] for (a, b), x in d["e"].items()}
    if d["p"]: o["p"] = {cap: [[lab, ids(ps, (int(cap), 0))] for lab, ps in l] for cap, l in sorted(d["p"].items(), key=lambda x: int(x[0]))}
    o["f"] = tab
    open(f"{RAIZ}/dados/lxx/{arq[sig]}.js", "w", encoding="utf8").write(f"/* {sig}: Septuaginta de Brenton (domínio público); lemas do STEPBible.org (CC BY 4.0). Gerado por tools/septuaginta.py */\nATLAS_LXX(" + json.dumps(sig, ensure_ascii=False) + "," + json.dumps(o, ensure_ascii=False, separators=(",", ":")) + ");\n")
glosas = {}
for f in sorted(glob.glob(f"{RAIZ}/tools/glosas-*.txt")):
    for ln in open(f, encoding="utf8"):
        for par in ln.split("#")[0].split(";"):
            if "=" in par: k, v = par.split("=", 1); glosas[k.strip()] = v.strip()
LEX = bloco(f"{RAIZ}/dados/lexico.js"); novo = {}
for st, n in freq.items():
    if st in LEX: novo[st] = n
    else: e = lex.get(st, ["", "", ""]); novo[st] = [e[0], e[1], glosas.get(st, ""), "" if st in glosas else e[2], 0, n]
grava = lambda nome, cab, var, x: open(f"{RAIZ}/dados/{nome}", "w", encoding="utf8").write(f"/* {cab} */\nwindow.{var}=" + json.dumps(x, ensure_ascii=False, separators=(",", ":")) + ";\n")
grava("lexico-lxx.js", "Septuaginta: frequência por lema e verbetes que o Novo Testamento não tem. Lemas do STEPBible.org (CC BY 4.0)", "ATLAS_LEXL", novo)
u = {}
for st, rs in usos.items():
    s, bl = "", None
    for b, c, v in sorted(rs): s += (f"{ordem[b]}:" if bl is None else f";{ordem[b]}:" if b != bl else " ") + f"{c}.{v}"; bl = b
    u[st] = s
grava("usos-L.js", "Septuaginta: ocorrências por lema. Verso 0 = capítulo com numeração grega própria", "ATLAS_USOS_L", u)

# ── que palavra grega traduz cada palavra hebraica (estimativa pelo alinhamento) ──
def lista(sig):
    o = orig(sig); st = [x.split("|")[2] for x in o["f"]]
    return {(int(c), int(v)): [st[i] for i in ids] for c, vs in o["c"].items() for v, ids in vs.items()}
pares = []
for bi, vs in porl.items():
    he = lista(OT[bi - 1]); gr = collections.defaultdict(list)
    for r in vs:
        if MAPA[r]: gr[(MAPA[r] // 1000 % 1000, MAPA[r] % 1000)] += [p[1] for p in L39[r] if p[1][:1] == "G"]
    pares += [([h for h in he[k] if h[0] == "H"], g) for k, g in gr.items() if k in he]
vazias = {st for st, v in lex.items() if v[0] in "ὁ καί δέ".split()} | {"G3588", "G2532", "G1161"}
pares = [(h, [g for g in gs if g not in vazias]) for h, gs in pares]; t = None
for _ in range(6):
    cnt = collections.defaultdict(float); tot = collections.defaultdict(float)
    for a, b in pares:
        for g in b:
            w = [1 / len(a)] * len(a) if t is None else [t.get((h, g), 0) for h in a]; z = (sum(w) or 1) + (0 if t is None else 1e-4)
            for h, x in zip(a, w):
                if x > 1e-4: cnt[(h, g)] += x / z; tot[h] += x / z
    t = {k: v / (tot[k[0]] + .5) for k, v in cnt.items() if v > .2}
par = collections.defaultdict(collections.Counter)
for a, b in pares:
    livres = list(b)
    for x, h, g in sorted({(t.get((h, g), 0), h, g) for h in a for g in b}, reverse=True):
        if x < .04: break
        for _ in range(min(a.count(h), livres.count(g))): par[h][g] += 1; livres.remove(g)
EQ = {}; volta = collections.defaultdict(collections.Counter); nh = collections.Counter(h for a, _ in pares for h in a)
for h, c in par.items():
    if nh[h] < 4 or h in ("H0853",): continue
    l = [(g, n) for g, n in c.most_common(5) if n >= 2 and n >= (.4 if freq[g] > 1500 and lex.get(g, [''])[0] not in ('κύριος', 'θεός') else .06) * nh[h]]
    if l: EQ[h] = " ".join(f"{g}:{n}" for g, n in l)
    for g, n in c.items():
        if freq[g] <= 1500 or n >= .4 * nh[h]: volta[g][h] += n
for g, c in volta.items():
    l = [(h, n) for h, n in c.most_common(5) if n >= 2 and n >= .06 * sum(c.values())]
    if l: EQ[g] = " ".join(f"{h}:{n}" for h, n in l)
grava("equivalencias.js", "Correspondências hebraico e grego na Septuaginta, estimadas por alinhamento automático (tools/septuaginta.py)", "ATLAS_EQ", EQ)
print("equivalências", len(EQ), {h: " ".join(LEX.get(x.split(":")[0], [lex.get(x.split(":")[0], ["?"])[0]])[0] + ":" + x.split(":")[1] for x in EQ.get(h, "").split()) for h in ("H2617", "H7307", "H5315", "H7965", "H0571", "H8451", "H3068", "H1285", "H6944", "H3444", "G1342", "G1391", "G4102")})

# ── relatório ──
mud = sum(1 for r in MAPA if MAPA[r] != sil.get(r)); med = [nota(MAPA[r], r) for r in MAPA if MAPA[r] and MAPA[r] % 1000]
print("palavras", total, "| lemas", len(freq), "| versos realinhados", mud, "| sem par", sum(v is None for v in MAPA.values()), "| nota média %.2f" % (sum(med) / len(med)))
fr = collections.defaultdict(list)
for r, k in MAPA.items():
    if k and k % 1000: fr[(OT[k // 10**6 - 1], k // 1000 % 1000)].append(nota(k, r))
print("capítulos fracos", [(k, round(sum(v) / len(v), 2)) for k, v in fr.items() if sum(v) / len(v) < .4])
print("deuterocanônicos:", dict(via)); print("sem lema", {k: v for k, v in semlema.items() if v > 60})
falta = [(n, st, novo[st][0], novo[st][2] or novo[st][3]) for st, n in freq.items() if st not in LEX and st not in glosas]
print("verbetes novos", sum(st not in LEX for st in freq), "| sem glosa pt", len(falta), "| cobertura pt %.1f%%" % (100 * sum(n for st, n in freq.items() if st in glosas) / sum(freq.values())))
if "--faltam" in sys.argv: print(" ".join(f"{st}~{g[:18]}~{n}" for n, st, l, g in sorted(falta, reverse=True)[:int(sys.argv[-1])]))
