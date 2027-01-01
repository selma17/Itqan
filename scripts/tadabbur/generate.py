"""Génère les textes du tadabbur (src/data/tadabbur/) pour les 4 riwayat d'Itqan.

Usage (depuis la racine du dépôt) :
    python scripts/tadabbur/generate.py <dossier des sources>

Le dossier contient trois sous-dossiers de 114 fichiers (1.json … 114.json), pris dans
https://github.com/spa5k/tafsir_api (dossier tafsir/) et téléchargés s'ils manquent :
- ar-tafsir-al-mukhtasar       : المختصر في التفسير (مركز تفسير)
- al-muyassar-fi-al-gharib     : الميسر في غريب القرآن (مجمع الملك فهد)
- tadabbur-wa-amal             : القرآن تدبر وعمل (مركز المنهاج)

Ces textes suivent la numérotation de حفص. Les clés « s:a » des fichiers de textes sont donc
celles de حفص, et chaque riwaya a un fichier de correspondance calculé mot à mot :
- tafsir.json  { "s:a": texte }
- gharib.json  { "s:a": [[mot, sens], …] }
- waqfat.json  [[s, a1, a2, texte, source, question], …]
- actions.json [[id, s, a1, a2, texte, du_jour], …]   id = « s:a#n », stable ; du_jour = 1 si l'action
  peut être proposée dans « عمل اليوم » (liste relue à la main : daily_actions.json)
- map/<riwaya>.json
    v : { s: [[première, dernière آية de حفص] pour chaque آية de la riwaya] }
    g : { "s:a": [[mot de début, mot de fin, clé حفص, rang dans gharib.json], …] }
    w : pour chaque waqfa, [a1, mot, a2, mot] : la citation, affichée avec le texte de la riwaya
Les mots sont comptés comme tokenize() de src/utils/mutashabihat.js.
"""
import collections
import difflib
import json
import os
import re
import sys
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DATA = os.path.join(ROOT, "src", "data")
OUT = os.path.join(DATA, "tadabbur")
HERE = os.path.dirname(os.path.abspath(__file__))
URL = "https://raw.githubusercontent.com/spa5k/tafsir_api/main/tafsir/{}/{}.json"
RIWAYAT = ["qaloon", "hafs", "warsh", "doori"]

DIAC = re.compile("[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u08d3-\u08ff\u0640\u200a-\u200f\u2060\u034f]")
DIGITS = re.compile("^[٠-٩۰-۹0-9]+$")


def norm_word(w):
    w = re.sub("[ٱأإآ]", "ا", DIAC.sub("", w))
    w = w.replace("ى", "ي").replace("ے", "ي").replace("ة", "ه").replace("ؤ", "و").replace("ئ", "ي").replace("ء", "")
    return re.sub("[^ء-ي]", "", w)


def tokens(text):
    return [norm_word(w) for w in text.replace("\xa0", " ").split() if not DIGITS.match(w)]


def norm(text):
    return [n for n in (norm_word(w) for w in re.sub("[٠-٩0-9]+", " ", text).split()) if n]


def source(src, slug, n):
    path = os.path.join(src, slug, f"{n}.json")
    if not os.path.exists(path):
        os.makedirs(os.path.dirname(path), exist_ok=True)
        urllib.request.urlretrieve(URL.format(slug, n), path)
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def load_riwaya(name):
    surahs = collections.defaultdict(list)
    with open(os.path.join(DATA, f"{name}Quran.json"), encoding="utf-8") as f:
        for v in json.load(f):
            surahs[v["sura_no"]].append((v["aya_no"], tokens(v["aya_text"])))
    return surahs


def flat(verses):
    """[(آية, rang du mot, mot)] sans les signes seuls (۞)."""
    return [(a, i, w) for a, ws in verses for i, w in enumerate(ws) if w]


def clean(text):
    text = text.replace("\u064b\u064b", "\u064b").replace("\u200a", "").replace("\u2060", "")
    text = re.sub(r"\.\s*\]", "]", text)
    text = re.sub(r"[ \t]+", " ", text)
    return re.sub(r"\s*\n\s*", "\n", text).strip()


def write(path, obj):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        json.dump(obj, f, ensure_ascii=False, separators=(",", ":"))


# ── Découpage de « تدبر وعمل » ────────────────────────────────────────────────
def split_items(section):
    parts = re.split(r"\n\s*(?=[٠-٩]+\s*[-–])", section)
    return [re.sub(r"^[٠-٩]+\s*[-–]\s*", "", p.strip()) for p in parts if p.strip()]


def fix_quotes(text):
    """Citations mal fermées dans la source : ﴿﴾ vide avant le texte, numéro seul, fin de basmala."""
    text = re.sub(r"\s*﴿\s*,\s*﴾\s*", " ,", text)

    def empty(m):  # ouvre la citation, ou la ferme si elle est déjà ouverte
        before = text[:m.start()]
        return "﴾\n" if before.rfind("﴿") > before.rfind("﴾") else "﴿"

    text = re.sub(r"﴿\s*[٠-٩]*\s*﴾\s*", empty, text)
    return text.replace("﴿مِ ", "﴿")


HANGING = re.compile(r"(^|\s)(قل|قول|قوله|قوله تعالى|الدعاء|الدعاء النبوي|سجودك اليوم|ركوعك|وتذكر|وتعالى|فقل|في معنى)$")


HAFS = load_riwaya("hafs")
ORDER = [(s, a) for s in range(1, 115) for a, _ in HAFS[s]]
POS = {k: i for i, k in enumerate(ORDER)}
WORDS = {(s, a): [(i, w) for i, w in enumerate(ws) if w] for s in HAFS for a, ws in HAFS[s]}


def trim(quote):
    """Citation sans les signes ou fins de mots restés au début dans la source."""
    ws = quote.split()
    while ws and not norm_word(ws[0]):
        ws.pop(0)
    return " ".join(ws)


def locate(quote, keys):
    """Passage cité → (première آية, mot, dernière آية, mot), cherché dans la page puis autour."""
    q = norm(quote)
    if not q:
        return None
    lo, hi = POS[keys[0]], POS[keys[-1]]
    for before, after in ((0, 0), (20, 20)):
        region = ORDER[max(0, lo - before):hi + after + 1]
        fl = [(k, i, w) for k in region for i, w in WORDS[k]]
        best = (0, None)
        for i in range(len(fl)):
            score = sum(1 for (_, _, w), x in zip(fl[i:i + len(q)], q) if w == x)
            if score > best[0]:
                best = (score, i)
        if best[0] >= max(1, 0.6 * len(q)) and (best[0] > 1 or len(q) == 1):
            i = best[1]
            end = min(i + len(q), len(fl)) - 1
            while fl[end][0][0] != fl[i][0][0]:  # une citation ne déborde pas sur la sourate suivante
                end -= 1
            return fl[i][0], fl[i][1], fl[end][0], fl[end][1]
        # Coupe des mots différente : comparaison des lettres collées.
        joined = "".join(w for _, _, w in fl)
        target = "".join(q)
        at = joined.find(target) if len(target) >= 6 else -1
        if at < 0 and len(target) >= 14:
            at = joined.find(target[:14])
        if at >= 0:
            pos = 0
            hit = []
            for k, i, w in fl:
                if pos + len(w) > at and pos < at + len(target):
                    hit.append((k, i))
                pos += len(w)
            return hit[0][0], hit[0][1], hit[-1][0], hit[-1][1]
    return None


def locate_parts(quote, keys):
    """Comme locate ; une citation en plusieurs morceaux va du premier au dernier (même sourate)."""
    at = locate(quote, keys)
    parts = [p for p in re.split(r"\.{3,}|,", quote) if norm(p)]
    if at or len(parts) < 2:
        return at
    first, last = locate(parts[0], keys), locate(parts[-1], keys)
    if first and last and first[0][0] == last[2][0] and POS[first[0]] <= POS[last[2]]:
        return first[0], first[1], last[2], last[3]
    return first


def parse_pages(src):
    pages = {}
    for s in range(1, 115):
        for x in source(src, "tadabbur-wa-amal", s):
            pages.setdefault(x["text"], []).append((s, x["ayah"]))
    waqfat, actions, lost = [], [], []
    for text, keys in pages.items():
        keys.sort()
        w = re.search(r"الوقفات التدبرية\n(.*?)\n\s*التوجيهات", text, re.S)
        for item in split_items(w[1]) if w else []:
            m = re.match(r"﴿([^﴾]*)﴾\s*(.*?)(?:\n\s*السؤال\s*:?\s*(.*))?$", fix_quotes(item), re.S)
            at = locate_parts(m[1], keys) if m else None
            if not at:
                lost.append(("waqfa", keys[0], item[:90]))
                continue
            body = clean(m[2])
            ref = re.search(r"\s*\[([^\[\]]*)\]\s*\.?$", body)
            question = clean(m[3] or "")
            if "لا يوجد سؤال" in question:
                question = ""
            waqfat.append((at, body[:ref.start()] if ref else body, ref[1].strip() if ref else "", question))
        a = re.search(r"العمل بالآيات\n(.*?)(?:\n\s*معاني الكلمات|\Z)", text, re.S)
        for item in split_items(a[1]) if a else []:
            fixed = fix_quotes(item)
            quotes = re.findall(r"﴿([^﴾]*)﴾?", fixed)
            at = next((x for x in (locate_parts(q, keys) for q in reversed(quotes)) if x), None)
            if not at:
                lost.append(("action", keys[0], item[:90]))
                continue
            body = clean(re.sub(r"[،,.؛:\s]*﴿[^﴾]*﴾?[\s.﴾]*$", "", fixed))
            body = re.sub(r"^[٠-٩.\s]+", "", body).replace("امزى", "")
            if HANGING.search(DIAC.sub("", body)):  # « قل ﴿…﴾ » : la citation fait partie de l'action
                body = clean(re.sub(r"\s*\([٠-٩]+\)\s*", " ", f"{body}: ﴿{trim(quotes[-1])}﴾"))
            if (at, body) not in actions:
                actions.append((at, body))
    waqfat.sort(key=lambda x: (POS[x[0][0]], x[0][1], POS[x[0][2]]))
    actions.sort(key=lambda x: (POS[x[0][0]], x[0][1], POS[x[0][2]]))
    return waqfat, actions, lost


def parse_gharib(src):
    """{ clé: [(mot, sens, début, fin)] } : rang des mots dans le texte de حفص (None si introuvable)."""
    out = {}
    for s in range(1, 115):
        for x in source(src, "al-muyassar-fi-al-gharib", s):
            key = (s, x["ayah"])
            items, start = [], 0
            for word, meaning in re.findall(r"﴿([^﴾]*)﴾\s*:?\s*(.*?)(?=\n\s*﴿|\Z)", x["text"], re.S):
                q = norm(word)
                ws = WORDS[key]
                at = None
                for frm in (start, 0):  # dans l'ordre du texte, sinon n'importe où
                    at = next((i for i in range(frm, len(ws) - len(q) + 1) if [w for _, w in ws[i:i + len(q)]] == q), None)
                    if at is not None:
                        break
                span = None
                if q and at is not None:
                    span = (ws[at][0], ws[at + len(q) - 1][0])
                    start = at + len(q)
                if not span and len("".join(q)) >= 3:  # mots coupés autrement (يا أيها / يأيها…)
                    bare = lambda w: w.replace("ا", "")
                    target = "".join(map(bare, q))
                    for n in range(1, len(q) + 2):
                        hit = next((i for i in range(len(ws) - n + 1)
                                    if "".join(bare(w) for _, w in ws[i:i + n]) == target), None)
                        if hit is not None:
                            span = (ws[hit][0], ws[hit + n - 1][0])
                            break
                if q and not span:  # و، ف، ل collés au premier mot
                    at = next((i for i in range(len(ws) - len(q) + 1)
                               if ws[i][1].endswith(q[0]) and len(ws[i][1]) - len(q[0]) <= 2
                               and [w for _, w in ws[i + 1:i + len(q)]] == q[1:]), None)
                    if at is not None:
                        span = (ws[at][0], ws[at + len(q) - 1][0])
                items.append((clean(word), clean(meaning), span))
            if items:
                out[key] = items
    return out


# ── Correspondance d'une riwaya ───────────────────────────────────────────────
def align(riwaya):
    """Mots de حفص → mots de la riwaya, et آيات de la riwaya → آيات de حفص."""
    forward, same, verses = {}, set(), {}
    for s in range(1, 115):
        h, r = flat(HAFS[s]), flat(riwaya[s])
        sm = difflib.SequenceMatcher(None, [w for *_, w in h], [w for *_, w in r], autojunk=False)
        cover = collections.defaultdict(set)
        for op, a, b, c, d in sm.get_opcodes():
            if op in ("equal", "replace"):
                for k in range(c, d):
                    j = a + min((k - c) * (b - a) // (d - c), b - a - 1)
                    cover[r[k][0]].add(h[j][0])
                for j in range(a, b):
                    k = c + min((j - a) * (d - c) // (b - a), d - c - 1)
                    forward[s, h[j][0], h[j][1]] = r[k][:2]
                    if op == "equal":
                        same.add((s, h[j][0], h[j][1]))
        verses[s] = [[min(cover[a]), max(cover[a])] for a, _ in riwaya[s]]
    return forward, same, verses


def nearest(forward, s, a, i, step):
    """Mot de la riwaya en face du mot (s, a, i) ; sinon le plus proche dans le sens donné."""
    ws = WORDS[s, a]
    for j, _ in (ws if step > 0 else reversed(ws)):
        if (j >= i if step > 0 else j <= i) and (s, a, j) in forward:
            return forward[s, a, j]
    return None


def main():
    src = sys.argv[1]
    waqfat, actions, lost = parse_pages(src)
    gharib = parse_gharib(src)
    write(os.path.join(OUT, "tafsir.json"), {
        f"{s}:{x['ayah']}": clean(x["text"]) for s in range(1, 115) for x in source(src, "ar-tafsir-al-mukhtasar", s)})
    write(os.path.join(OUT, "gharib.json"), {f"{s}:{a}": [[w, m] for w, m, _ in v] for (s, a), v in gharib.items()})
    write(os.path.join(OUT, "waqfat.json"), [[p[0][0], p[0][1], p[2][1], t, r, q] for p, t, r, q in waqfat])

    daily_path = os.path.join(HERE, "daily_actions.json")
    daily = {"daily": [], "hidden": []}
    if os.path.exists(daily_path):
        with open(daily_path, encoding="utf-8") as f:
            daily = json.load(f)
    rank, rows = collections.Counter(), []
    for p, text in actions:
        s, a = p[0]
        rank[s, a] += 1
        ident = f"{s}:{a}#{rank[s, a]}"
        if ident not in daily["hidden"]:
            rows.append([ident, s, a, p[2][1], text, int(ident in daily["daily"])])
    write(os.path.join(OUT, "actions.json"), rows)

    for name in RIWAYAT:
        forward, same, verses = align(load_riwaya(name))
        marks = collections.defaultdict(list)
        dropped = 0
        for (s, a), items in gharib.items():
            for n, (_, _, span) in enumerate(items):
                if not span:
                    continue
                # Un mot lu autrement dans la riwaya n'est pas expliqué avec le sens de حفص.
                if any((s, a, i) not in same for i, _ in WORDS[s, a] if span[0] <= i <= span[1]):
                    dropped += 1
                    continue
                (a1, i1), (a2, i2) = forward[s, a, span[0]], forward[s, a, span[1]]
                if a1 == a2:
                    marks[f"{s}:{a1}"].append([i1, i2, f"{s}:{a}", n])
        quotes = []
        for ((s, a1), i1, (_, a2), i2), *_ in waqfat:
            quotes.append([*nearest(forward, s, a1, i1, 1), *nearest(forward, s, a2, i2, -1)])
        write(os.path.join(OUT, "map", f"{name}.json"), {
            "v": verses, "g": {k: sorted(v) for k, v in marks.items()}, "w": quotes})
        print(name, "gharib placés", sum(map(len, marks.values())), "lus autrement", dropped)
    print("waqfat", len(waqfat), "actions", len(actions), "gardées", len(rows), "du jour", sum(r[5] for r in rows),
          "gharib", sum(map(len, gharib.values())), "non placés", sum(1 for v in gharib.values() for x in v if not x[2]))
    print("non rattachés", len(lost))
    for x in lost:
        print("  ", *x)
    print("gharib non placés :", *[f"{s}:{a} {x[0]}" for (s, a), v in gharib.items() for x in v if not x[2]][:60], sep="\n   ")


if __name__ == "__main__":
    main()
