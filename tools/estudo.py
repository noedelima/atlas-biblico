#!/usr/bin/env python3
"""Referências cruzadas e gazetteer de lugares bíblicos.
Uso: python3 -I tools/estudo.py <dir com sm/ e geo/>
Fontes: OpenBible.info (CC BY 4.0) — cross references e Bible Geocoding Data."""
import sys, os, re, json, glob, collections, unicodedata, difflib
D = sys.argv[1]; RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SIG = "Gn Êx Lv Nm Dt Js Jz Rt 1Sm 2Sm 1Rs 2Rs 1Cr 2Cr Ed Ne Et Jó Sl Pv Ec Ct Is Jr Lm Ez Dn Os Jl Am Ob Jn Mq Na Hc Sf Ag Zc Ml Mt Mc Lc Jo At Rm 1Co 2Co Gl Ef Fp Cl 1Ts 2Ts 1Tm 2Tm Tt Fm Hb Tg 1Pe 2Pe 1Jo 2Jo 3Jo Jd Ap".split()
ING = "Genesis,Exodus,Leviticus,Numbers,Deuteronomy,Joshua,Judges,Ruth,1 Samuel,2 Samuel,1 Kings,2 Kings,1 Chronicles,2 Chronicles,Ezra,Nehemiah,Esther,Job,Psalms,Proverbs,Ecclesiastes,Song of Solomon,Isaiah,Jeremiah,Lamentations,Ezekiel,Daniel,Hosea,Joel,Amos,Obadiah,Jonah,Micah,Nahum,Habakkuk,Zephaniah,Haggai,Zechariah,Malachi,Matthew,Mark,Luke,John,Acts,Romans,1 Corinthians,2 Corinthians,Galatians,Ephesians,Philippians,Colossians,1 Thessalonians,2 Thessalonians,1 Timothy,2 Timothy,Titus,Philemon,Hebrews,James,1 Peter,2 Peter,1 John,2 John,3 John,Jude,Revelation".split(",")
ROM = {"I Samuel":"1 Samuel"}
OSIS = "Gen Exod Lev Num Deut Josh Judg Ruth 1Sam 2Sam 1Kgs 2Kgs 1Chr 2Chr Ezra Neh Esth Job Ps Prov Eccl Song Isa Jer Lam Ezek Dan Hos Joel Amos Obad Jonah Mic Nah Hab Zeph Hag Zech Mal Matt Mark Luke John Acts Rom 1Cor 2Cor Gal Eph Phil Col 1Thess 2Thess 1Tim 2Tim Titus Phlm Heb Jas 1Pet 2Pet 1John 2John 3John Jude Rev".split()
nome = dict(zip(ING, SIG)); osis = dict(zip(OSIS, SIG)); ordem = {s: i for i, s in enumerate(SIG)}
texto, arq = {}, {}
for f in glob.glob(f"{RAIZ}/texto/*.js"):
    s = open(f, encoding="utf8").read(); m = re.search(r'TEXTO\.registrar\("([^"]+)"', s)
    if m and m[1] in ordem: texto[m[1]] = json.JSONDecoder().raw_decode(s[s.index("{", m.end()):])[0]; arq[m[1]] = os.path.basename(f)
assert len(texto) == 66
def v(s, c, n):
    a = texto[s].get(str(c)); return a[n - 1] if a and 0 < n <= len(a) else None

# ── referências cruzadas ─────────────────────────────────────────────
MAX = 8
refs = collections.defaultdict(lambda: collections.defaultdict(list)); fora = 0; desconhecidos = collections.Counter()
rx = re.compile(r"\('([^']+)', (\d+), (\d+), '([^']+)', (\d+), (\d+), (\d+), (-?\d+)\)")
for f in glob.glob(f"{D}/sm/formats/sql/extras/cross_references_*.sql"):
    for ln in open(f, encoding="utf8"):
        for a, c, n, b, c2, v1, v2, votos in rx.findall(ln):
            if a not in nome or b not in nome: desconhecidos[a if a not in nome else b] += 1; continue
            c, n, c2, v1, v2, votos = map(int, (c, n, c2, v1, v2, votos)); a, b = nome[a], nome[b]
            if votos < 2: continue
            if not v(a, c, n) or not v(b, c2, v1): fora += 1; continue
            if not v(b, c2, v2) or v2 < v1: v2 = v1
            refs[a][(c, n)].append((votos, b, c2, v1, v2))
tot = 0; os.makedirs(f"{RAIZ}/dados/ref", exist_ok=True)
for s, vs in refs.items():
    out = collections.defaultdict(dict)
    for (c, n), l in sorted(vs.items()):
        visto = set(); esc = []
        for votos, b, c2, v1, v2 in sorted(l, key=lambda x: -x[0]):
            if any(b == q[1] and c2 == q[2] and v1 <= q[4] and v2 >= q[3] for q in esc): continue
            esc.append((votos, b, c2, v1, v2))
            if len(esc) == MAX: break
        tot += len(esc)
        out[c][n] = [f"{b} {c2}:{v1}" + (f"-{v2}" if v2 > v1 else "") for _, b, c2, v1, v2 in esc]
    open(f"{RAIZ}/dados/ref/{arq[s]}", "w", encoding="utf8").write(f"/* Referências cruzadas de {s} — OpenBible.info (CC BY 4.0), as mais votadas por verso */\nATLAS_REF({json.dumps(s, ensure_ascii=False)}," + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ");\n")
print("referências:", tot, "| fora do texto:", fora, "| livros sem mapa:", dict(desconhecidos))

# ── lugares ──────────────────────────────────────────────────────────
def norm(x):
    x = unicodedata.normalize("NFD", x.lower()); x = "".join(ch for ch in x if ch.isalpha())
    for a, b in (("beth", "bete"), ("baal", "bal"), ("ph", "f"), ("ch", "c"), ("sh", "s"), ("th", "t"), ("kh", "c"), ("k", "c"), ("q", "c"), ("y", "i"), ("j", "i"), ("w", "v"), ("x", "cs"), ("tz", "z"), ("h", "")): x = x.replace(a, b)
    return re.sub(r"(.)\1+", r"\1", x)
STOP = set("E O A Os As Em No Na Nos Nas De Do Da Dos Das Por Porque Mas Então Assim Depois Eis Ao Aos Para Com Que Não Se Quando Todos Este Esta Ele Ela Eles Seu Sua Também Até Deus Senhor SENHOR Jesus Cristo Filho Israel Rei Tu Eu Nós Vós".split())
TIPO = {"settlement":"cidade","region":"região","mountain":"monte","river":"rio","valley":"vale","campsite":"acampamento","gate":"porta","island":"ilha","hill":"colina","spring":"fonte","body of water":"mar ou lago","natural area":"área natural","structure":"construção","wadi":"ribeiro sazonal","mountain range":"cordilheira","tree":"árvore","pool":"tanque","road":"estrada","people group":"povo","altar":"altar","well":"poço","district in settlement":"bairro","field":"campo","garden":"jardim","hall":"salão","mountain ridge":"serra","ford":"vau","cliff":"penhasco","rock":"rocha","stone heap":"monte de pedras","room":"sala","fortification":"fortaleza","mine":"mina","promontory":"promontório","canal":"canal","mountain pass":"desfiladeiro","forest":"floresta","special":"outro"}
manual = {}
mf = f"{RAIZ}/tools/nomes-lugares.txt"
if os.path.exists(mf):
    for ln in open(mf, encoding="utf8"):
        if "=" in ln and ln[0] != "#":
            k, x = ln.rstrip("\n").split("=", 1); manual[k.strip()] = x.strip()
lug, duvida = [], []
for ln in open(f"{D}/geo/data/ancient.jsonl", encoding="utf8"):
    d = json.loads(ln); en = d["friendly_id"]; base = re.sub(r"\s+\d+$", "", en)
    vv = []
    for x in d.get("verses", []):
        b, c, n = x["osis"].split(".")[:3]
        if b in osis and v(osis[b], int(c), int(n)): vv.append((osis[b], int(c), int(n)))
    if not vv: continue
    alvo = norm(re.sub(r"^(Mount|Valley of|the|Sea of|Brook|Gate|Wilderness of)\s+", "", base))
    cont = collections.Counter()
    for r in vv:
        t = v(*r)
        cand = set(re.findall(r"\b[A-ZÀ-Þ][\wà-ÿ]+(?:-[\wà-ÿ]+)*(?:[ -](?:de |do |da |dos )?[A-ZÀ-Þ][\wà-ÿ]+)?", t)) | set(re.findall(r"\b[A-ZÀ-Þ][\wà-ÿ]+(?:-[\wà-ÿ]+)*", t))
        for w in cand:
            if w.split()[0].split("-")[0] in STOP: continue
            cont[w] += 1
    melhor, nota = None, 0
    for w, q in cont.items():
        nt = difflib.SequenceMatcher(None, alvo, norm(w)).ratio() + 0.12 * q / len(vv)
        if nt > nota: melhor, nota = w, nt
    pt = manual.get(en) or manual.get(base)
    if pt is None:
        if nota >= 0.72: pt = melhor
        else: pt = ""; duvida.append((len(vv), en, melhor, round(nota, 2)))
    elif base[:6] == "Mount " and not pt.startswith("Mont"): pt = "Monte " + pt
    if en not in manual and base not in manual and pt:
        for a, b in (("Mount ", "Monte "), ("Valley of", "Vale de "), ("Wilderness of", "Deserto de ")):
            if base.startswith(a) and not pt.startswith(b): pt = b + pt
    ids = []
    for i in d.get("identifications", []):
        sc = max(0, i.get("score", {}).get("time_total", 0)); rs = i.get("resolutions") or []
        if not rs or not rs[0].get("lonlat"): continue
        lo, la = (round(float(q), 3) for q in rs[0]["lonlat"].split(","))
        nm = re.sub(r"<[^>]+>", "", i.get("description", ""))
        ids.append((sc, lo, la, nm))
    ids.sort(key=lambda q: -q[0]); ids = [q for q in ids if q[0] > 0 or q is ids[0]][:3]
    tipo = TIPO.get((d.get("types") or ["special"])[0], "outro")
    g = collections.OrderedDict()
    for s, c, n in sorted(set(vv), key=lambda r: (ordem[r[0]], r[1], r[2])): g.setdefault(s, []).append(f"{c}.{n}")
    lug.append([d["url_slug"], pt or base, en, tipo, 0 if pt else 1, [[q[1], q[2], q[0], q[3]] for q in ids], ";".join(f"{s}:{' '.join(l)}" for s, l in g.items()), len(set(vv))])
lug.sort(key=lambda l: "".join(ch for ch in unicodedata.normalize("NFD", l[1].lower()) if ch.isalpha()))
open(f"{RAIZ}/dados/lugares.js", "w", encoding="utf8").write("/* Lugares bíblicos — OpenBible.info Bible Geocoding Data (CC BY 4.0), nomes conforme a Bíblia Livre.\n   [id, nome, nome em inglês, tipo, 1 = nome só em inglês, [[lon, lat, pontuação 0-1000, identificação]…], versos, total] */\nwindow.ATLAS_LUGARES=" + json.dumps(lug, ensure_ascii=False, separators=(",", ":")).replace("],[\"", "],\n[\"") + ";\n")
print("lugares:", len(lug), "| sem coordenada:", sum(not l[5] for l in lug), "| nome a conferir:", len(duvida))
if "--duvida" in sys.argv: print("; ".join(f"{n} {e}~{m}" for n, e, m, _ in sorted(duvida, reverse=True)))
if "--lista" in sys.argv: print("; ".join(f"{l[2]}={l[1]}" for l in sorted(lug, key=lambda l: -l[7]) if not l[4]))
