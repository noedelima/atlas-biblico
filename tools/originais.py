"""Converte TAHOT/TAGNT (STEPBible.org, Tyndale House, CC BY 4.0) para dados/orig/*.js.

Alterações em relação à fonte: sem acentos de cantilação (os sinais vocálicos ficam), leitura
Qere quando há Ketiv/Qere, sem acréscimos da LXX (tipo X), grego com as palavras do texto crítico
(NA28), numeração casada com a da Bíblia Livre. Glosas em português: tools/glosas-*.txt (do atlas);
onde não há, fica a glosa inglesa da fonte, marcada como tal.
Uso: python3 tools/originais.py <clone de STEPBible-Data>
"""
import collections, glob, json, os, re, sys, unicodedata
SRC = sys.argv[1]; RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
B = json.loads(re.search(r"window\.BIBLIOTECA = (\[.*\]);", open(f"{RAIZ}/dados-biblioteca.js", encoding="utf8").read(), re.S).group(1))
arq = {l["s"]: l["f"] for l in B}
OSIS = dict(zip("Gen Exo Lev Num Deu Jos Jdg Rut 1Sa 2Sa 1Ki 2Ki 1Ch 2Ch Ezr Neh Est Job Psa Pro Ecc Sng Isa Jer Lam Ezk Dan Hos Jol Amo Oba Jon Mic Nam Hab Zep Hag Zec Mal Mat Mrk Luk Jhn Act Rom 1Co 2Co Gal Eph Php Col 1Th 2Th 1Ti 2Ti Tit Phm Heb Jas 1Pe 2Pe 1Jn 2Jn 3Jn Jud Rev".split(),
  "Gn Êx Lv Nm Dt Js Jz Rt 1Sm 2Sm 1Rs 2Rs 1Cr 2Cr Ed Ne Et Jó Sl Pv Ec Ct Is Jr Lm Ez Dn Os Jl Am Ob Jn Mq Na Hc Sf Ag Zc Ml Mt Mc Lc Jo At Rm 1Co 2Co Gl Ef Fp Cl 1Ts 2Ts 1Tm 2Tm Tt Fm Hb Tg 1Pe 2Pe 1Jo 2Jo 3Jo Jd Ap".split()))

def corpus(sig):
    s = open(f"{RAIZ}/texto/{arq[sig]}.js", encoding="utf8").read()
    i = s.index(".registrar("); i = s.index("{", i)
    return json.JSONDecoder().raw_decode(s[i:])[0]

def limpo_he(w):
    w = w.split("\\")[0]
    w = "".join(c for c in w if not ("\u0591" <= c <= "\u05AF") and c not in "\u05BD\u05C0\u05C3\u05C4\u05C5\u200d\u034f")
    return w
def strong(x): return re.sub(r"[A-Za-z]$", "", x)

gl_en = collections.defaultdict(collections.Counter)
variantes = set()
livros = collections.defaultdict(lambda: collections.defaultdict(list))     # sigla -> (c,v) -> palavras
for f in sorted(glob.glob(f"{SRC}/Translators Amalgamated OT+NT/TAHOT*")):
    for ln in open(f, encoding="utf8"):
        m = re.match(r"^(\w{3})\.(\d+)\.(\d+)(?:\([\d.]+\))?#(\d+)=(\S+)\t", ln)
        if not m or m[1] not in OSIS or m[5][0] not in "LQR": continue
        c = ln.rstrip("\n").split("\t")
        p = re.search(r"\{(H\d+)", c[4])
        if not p: continue
        ge = re.search(r"\{H\d+\w*=[^=}]*=([^}]*)\}", ln)
        if ge: gl_en[p[1]][re.sub(r"_", " ", ge[1].split("»")[0].strip(": "))] += 1
        segs = [s for s in limpo_he(c[1]).split("/")]
        tr = c[2].split("\\")[0].replace("'", "’").replace(".", "").replace("/", "").replace("<", "").replace(">", "").lower()
        livros[OSIS[m[1]]][(int(m[2]), int(m[3]))].append(("/".join(segs).strip(), tr, p[1], c[5].split("\\")[0]))
reserva = collections.defaultdict(lambda: collections.defaultdict(list))     # versos fora do NA28
for f in sorted(glob.glob(f"{SRC}/Translators Amalgamated OT+NT/TAGNT*")):
    for ln in open(f, encoding="utf8"):
        m = re.match(r"^(\w{3})\.(\d+)\.(\d+)(?:[\(\[\{][\d.]+[\)\]\}])*#(\d+)=(\S+)\t", ln)
        if not m or m[1] not in OSIS: continue
        destino = livros if "N" in m[5] else reserva if "K" in m[5] else None    # N = NA28, K = texto recebido
        if destino is None: continue
        c = ln.rstrip("\n").split("\t")
        w = re.match(r"^(.*?)\s*\((.*?)\)", c[1]); g = re.match(r"^(G\d+)\w*=(\S+)", c[3])
        if not w or not g: continue
        destino[OSIS[m[1]]][(int(m[2]), int(m[3]))].append((w[1].replace("¶", "").strip(), w[2], g[1], g[2]))

for sig, vs in reserva.items():
    for r, ws in vs.items():
        if r not in livros[sig]: livros[sig][r] = ws; variantes.add((sig,) + r)
glosas = {}
for f in sorted(glob.glob(f"{RAIZ}/tools/glosas-*.txt")):
    for ln in open(f, encoding="utf8"):
        for par in ln.split("#")[0].split(";"):
            if "=" in par:
                k, v = par.split("=", 1); glosas[k.strip()] = v.strip()
lex = {}
for f in glob.glob(f"{SRC}/Lexicons/TBES*"):
    for ln in open(f, encoding="utf8"):
        c = ln.rstrip("\n").split("\t")
        if len(c) > 6 and re.match(r"^[HG]\d{4}", c[0]):
            k = strong(c[0].split()[0])[:5]
            if k not in lex: lex[k] = [c[3], c[4].replace(".", ""), re.sub(r"<[^>]+>", "", c[6]).split(":")[0].strip()]

usos = {"H": collections.defaultdict(list), "G": collections.defaultdict(list)}
freq = collections.Counter(); div = []
ordem = [l["s"] for l in B]
for sig, vs in livros.items():
    C = corpus(sig); tab, ix, out = [], {}, {}
    for (cap, v), ws in sorted(vs.items()):
        n = len(C.get(str(cap), []))
        if v == 0: cap2, v2 = cap, 0
        elif v > n: div.append((sig, cap, v, n)); v2 = n
        else: v2 = v
        ids = out.setdefault(str(cap), {}).setdefault(v2, [])
        for w in ws:
            if w not in ix: ix[w] = len(tab); tab.append(w)
            ids.append(ix[w]); freq[w[2]] += 1
            u = usos[w[2][0]][w[2]]; r = (ordem.index(sig), cap, max(v2, 1))
            if not u or u[-1] != r: u.append(r)
    for cap in C:
        for i in range(1, len(C[cap]) + 1):
            if i not in out.get(cap, {}): div.append((sig, cap, i, "vazio"))
    d = {"f": ["|".join(w) for w in tab], "c": {c: {str(v): ids for v, ids in sorted(x.items())} for c, x in out.items()}}
    vr = [f"{c}.{v}" for s2, c, v in sorted(variantes) if s2 == sig]
    if vr: d["x"] = vr
    open(f"{RAIZ}/dados/orig/{arq[sig]}.js", "w", encoding="utf8").write(
        "/* " + sig + " — STEPBible.org (Tyndale House, CC BY 4.0), adaptado por tools/originais.py */\nATLAS_ORIG(" + json.dumps(sig, ensure_ascii=False) + "," + json.dumps(d, ensure_ascii=False, separators=(",", ":")) + ");\n")
L = {}
for k, n in freq.items():
    e = lex.get(k, ["", "", ""]); L[k] = [e[0], e[1], glosas.get(k, ""), "" if k in glosas else (gl_en[k].most_common(1)[0][0] if gl_en[k] else e[2]), n]
open(f"{RAIZ}/dados/lexico.js", "w", encoding="utf8").write("/* Léxico básico — lemas de STEPBible.org (CC BY 4.0); glosas em português do atlas */\nwindow.ATLAS_LEX=" + json.dumps(L, ensure_ascii=False, separators=(",", ":")) + ";\n")
for h in "HG":
    o = {}
    for k, u in usos[h].items():
        s, bl = [], None
        for b, c, v in sorted(set(u)):
            if b != bl: s.append(f"{ordem[b]}"); bl = b; s.append(":")
            s.append(f"{c}.{v},")
        o[k] = "".join(s).rstrip(",").replace(",", " ")
    # livro:cap.v cap.v … livro:…
    open(f"{RAIZ}/dados/usos-{h}.js", "w", encoding="utf8").write("/* Ocorrências por lema — derivado de STEPBible.org (CC BY 4.0) */\nwindow.ATLAS_USOS_" + h + "=" + json.dumps(o, ensure_ascii=False, separators=(",", ":")) + ";\n")
print("livros", len(livros), "| palavras", sum(freq.values()), "| lemas", len(freq), "| divergências", len(div)); print(div[:60])
cob = lambda h: sum(n for k, n in freq.items() if k[0] == h and k in glosas) / sum(n for k, n in freq.items() if k[0] == h)
print("cobertura pt  H %.1f%%  G %.1f%%" % (100 * cob("H"), 100 * cob("G")))
if "--faltam" in sys.argv:
    for h in "HG":
        print(h, " ".join(f"{k}~{lex.get(k,['?','',''])[2][:16]}" for k, n in freq.most_common() if k[0] == h and k not in glosas)[:int(sys.argv[-1])])
