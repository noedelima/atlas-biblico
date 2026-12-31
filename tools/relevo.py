"""Gera as folhas de relevo do atlas (assets/mapa/*.webp).

Fontes: Terrain Tiles no AWS Open Data (terrarium: SRTM, GMTED2010, ETOPO1) e Natural Earth 10m
(terra, lagos e rios; domínio público). Projeção Web Mercator.
Uso: python3 tools/relevo.py <pasta com land.json lakes.json riv.json> <cache de tiles>
A umidade que pinta o verde e a areia é uma aproximação desenhada à mão, não um dado climático.
"""
import io, json, math, os, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np, requests
from PIL import Image, ImageDraw, ImageFilter

NE, CACHE = sys.argv[1], sys.argv[2]
SO = sys.argv[3:]                                     # folhas a gerar (vazio = todas)
OUT = os.path.join(os.path.dirname(__file__), "..", "assets", "mapa")
FOLHAS = {  # nome: (lon0, lat0, lon1, lat1, zoom, qualidade)
    "mundo":    (-12, 9, 63, 49, 6, 72),
    "crescente": (28.5, 27, 40.5, 38, 8, 70),
    "egeu":     (19, 34, 33, 42, 8, 66),
    "canaa":    (34, 30.4, 36.6, 33.6, 10, 68),
}
SEM_CANAIS = {"Suez Canal", "Ismailiya Canal"}       # obras modernas, fora do mundo antigo
S = requests.Session()
mx = lambda lon, n: (lon + 180) / 360 * n
my = lambda lat, n: (1 - np.arcsinh(np.tan(np.radians(lat))) / math.pi) / 2 * n

def tile(z, x, y):
    p = f"{CACHE}/{z}_{x}_{y}.png"
    if not os.path.exists(p):
        r = S.get(f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png", timeout=40)
        r.raise_for_status(); open(p, "wb").write(r.content)
    a = np.asarray(Image.open(p).convert("RGB")).astype(np.float32)
    return a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768

sig = lambda v: 1 / (1 + np.exp(-np.clip(v, -40, 40)))
def mix(a, b, t): return a + (np.asarray(b, np.float32) - a) * t[..., None]

def folha(nome):
    lo0, la0, lo1, la1, z, q = FOLHAS[nome]
    n = 256 * 2 ** z
    X0, X1, Y0, Y1 = int(mx(lo0, n)), int(mx(lo1, n)), int(my(la1, n)), int(my(la0, n))
    W, H = X1 - X0, Y1 - Y0
    tx = range(X0 // 256, (X1 - 1) // 256 + 1); ty = range(Y0 // 256, (Y1 - 1) // 256 + 1)
    with ThreadPoolExecutor(24) as ex:
        ts = list(ex.map(lambda t: tile(z, *t), [(x, y) for y in ty for x in tx]))
    big = np.vstack([np.hstack(ts[i * len(tx):(i + 1) * len(tx)]) for i in range(len(ty))])
    ox, oy = X0 - tx[0] * 256, Y0 - ty[0] * 256
    h = big[oy:oy + H, ox:ox + W]
    lon = (np.arange(W) + X0) / n * 360 - 180
    lat = np.degrees(np.arctan(np.sinh(math.pi * (1 - 2 * (np.arange(H) + Y0) / n))))
    LON, LAT = np.meshgrid(lon, lat)

    # máscaras vetoriais (2x para suavizar)
    K = 2
    def px(ring): return [((mx(p[0], n) - X0) * K, (float(my(p[1], n)) - Y0) * K) for p in ring]
    def perto(ring):
        xs = [p[0] for p in ring]; ys = [p[1] for p in ring]
        return max(xs) > lo0 - 1 and min(xs) < lo1 + 1 and max(ys) > la0 - 1 and min(ys) < la1 + 1
    def polys(g): return [g["coordinates"]] if g["type"] == "Polygon" else g["coordinates"]
    m = Image.new("L", (W * K, H * K), 0); d = ImageDraw.Draw(m)
    for f in json.load(open(f"{NE}/land.json"))["features"]:
        for poly in polys(f["geometry"]):
            for i, r in enumerate(poly):
                if perto(r): d.polygon(px(r), fill=0 if i else 255)
    for f in json.load(open(f"{NE}/lakes.json"))["features"]:
        if "eservoir" in str(f["properties"].get("featurecla")): continue     # sem represas modernas
        for poly in polys(f["geometry"]):
            for i, r in enumerate(poly):
                if perto(r): d.polygon(px(r), fill=255 if i else 0)
    land = np.asarray(m.resize((W, H), Image.LANCZOS)).astype(np.float32) / 255

    # umidade aproximada
    b = np.interp(LON, [-12, -6, 0, 9, 11, 20, 34.2, 35, 36.3, 37.3, 40, 43, 46, 48.5, 51, 54, 58, 63],
                       [32.5, 33, 35, 34.6, 34.2, 33, 31.5, 31.4, 32.4, 35.4, 36.7, 35.6, 33.6, 31.6, 30.6, 35.8, 36.8, 37.5])
    um = sig((LAT - b) / (0.75 if z < 10 else 0.28))
    def rio(pts, s, k):
        g = np.zeros_like(LON)
        for (x1, y1), (x2, y2) in zip(pts, pts[1:]):
            dx, dy = x2 - x1, y2 - y1
            t = np.clip(((LON - x1) * dx + (LAT - y1) * dy) / (dx * dx + dy * dy), 0, 1)
            dd = (LON - x1 - t * dx) ** 2 + (LAT - y1 - t * dy) ** 2
            g = np.maximum(g, np.exp(-dd / (2 * s * s)))
        return g * k
    if lo0 < 34 and la0 < 31:
        um = np.maximum(um, rio([(31.2, 30.1), (31.1, 29), (30.75, 28), (31.6, 26.6), (32.7, 25.9), (32.6, 25), (32.9, 24.1)], .1, .95))
        delta = sig((30.05 + 1.6 - np.abs(LON - 31.1) * .25 - LAT) * 9) * sig((LAT - 30.0) * 9) * sig((.95 * (LAT - 29.95) - np.abs(LON - 31.15)) * 9)
        um = np.maximum(um, delta)
    if lo1 > 41:
        um = np.maximum(um, rio([(38.3, 36.8), (40.2, 35.3), (41.2, 34.4), (43, 33.6), (44.4, 32.5), (45.6, 31.3), (47.4, 30.9), (48.4, 30.1)], .32, .8))
        um = np.maximum(um, rio([(42.3, 37), (43.2, 36.2), (43.8, 34.8), (44.4, 33.3), (46, 32.5), (47.4, 31)], .32, .8))
    seco = sig((LON - 35.30) / .03) * sig((32.12 - LAT) / .12) * sig((420 - h) / 130) * sig((35.85 - LON) / .1)
    um = um - .8 * seco * um
    um = np.maximum(um, .75 * np.exp(-((LON - 35.78) / .14) ** 2) * sig((LAT - 30.9) / .15) * sig((33.3 - LAT) / .2) * sig((h - 550) / 90))

    ruido = np.random.default_rng(7).normal(0, 1, (H // 6 + 2, W // 6 + 2)).astype(np.float32)
    ruido = np.asarray(Image.fromarray(ruido).resize((W, H), Image.BICUBIC))
    um = np.clip(um + ruido * .035, 0, 1)

    # cor
    base = np.full((H, W, 3), (231, 214, 172), np.float32)
    base = mix(base, (208, 180, 134), np.clip((h - 250) / 900, 0, 1))
    base = mix(base, (182, 148, 110), np.clip((h - 1100) / 1500, 0, 1))
    verde = np.full((H, W, 3), (171, 186, 122), np.float32)
    verde = mix(verde, (143, 160, 104), np.clip((h - 200) / 800, 0, 1))
    verde = mix(verde, (164, 152, 116), np.clip((h - 1300) / 1300, 0, 1))
    cor = base + (verde - base) * (um ** 1.1)[..., None]
    cor = mix(cor, (240, 238, 232), np.clip((h - 2500) / 900, 0, 1) * sig((LAT - 31) / 1))

    # sombra do relevo (duas luzes)
    mpp = 156543.03 * np.cos(np.radians(LAT)) / 2 ** z
    exag = {6: 9, 8: 3.6, 10: 2.0}[z]
    hs = np.where(land > .5, h, 0)
    gy, gx = np.gradient(hs); gx = gx / mpp * exag; gy = gy / mpp * exag
    nrm = np.sqrt(gx ** 2 + gy ** 2 + 1)
    def luz(az, alt):
        a, e = math.radians(az), math.radians(alt)
        return (-gx * math.sin(a) * math.cos(e) + gy * math.cos(a) * math.cos(e) + math.sin(e)) / nrm
    s = .72 * luz(315, 42) + .28 * luz(20, 55)
    s = s / (.72 * math.sin(math.radians(42)) + .28 * math.sin(math.radians(55)))
    cor = cor * np.clip(.42 + .58 * s, .38, 1.22)[..., None]

    # mar: profundidade
    prof = np.clip(-h, 0, 4000)
    mar = np.full((H, W, 3), (150, 192, 197), np.float32)
    mar = mix(mar, (104, 156, 173), np.clip(prof / 500, 0, 1) ** .6)
    mar = mix(mar, (70, 122, 148), np.clip((prof - 400) / 2800, 0, 1))
    borda = np.asarray(Image.fromarray((land * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur({6: 5, 8: 8, 10: 12}[z]))).astype(np.float32) / 255
    mar = mix(mar, (196, 221, 215), np.clip(borda * 1.1, 0, 1) * .75)
    img = mar + (cor - mar) * land[..., None]
    im = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8))

    # rios
    rv = Image.new("L", (W * K, H * K), 0); d = ImageDraw.Draw(rv)
    for f in json.load(open(f"{NE}/riv.json"))["features"]:
        g, p = f["geometry"], f["properties"]
        if not g or "Canal" in str(p.get("featurecla")): continue
        if p.get("name") in SEM_CANAIS: continue
        rank = p.get("scalerank") or 9
        if rank > {6: 6, 8: 8, 10: 12}[z]: continue
        for l in ([g["coordinates"]] if g["type"] == "LineString" else g["coordinates"]):
            if perto(l): d.line(px(l), fill=255, width=max(2, int({6: 5, 8: 8, 10: 12}[z] - rank * .6)), joint="curve")
    rv = rv.resize((W, H), Image.LANCZOS)
    masc = np.asarray(rv).astype(np.float32) * .85 * np.clip(land * 3 - 2, 0, 1)   # o rio some dentro do lago
    im.paste(Image.new("RGB", (W, H), (92, 143, 160)), mask=Image.fromarray(masc.astype(np.uint8)))
    os.makedirs(OUT, exist_ok=True)
    im.save(f"{OUT}/{nome}.webp", quality=q, method=6)
    if nome == "mundo":  # versão leve, que chega antes das outras folhas
        im.resize((400, round(400 * H / W)), Image.LANCZOS).save(f"{OUT}/mundo-leve.webp", quality=60, method=6)
    print(nome, W, H, os.path.getsize(f"{OUT}/{nome}.webp") // 1024, "KB")

if __name__ == "__main__":
    for nm in (SO or FOLHAS): folha(nm)
