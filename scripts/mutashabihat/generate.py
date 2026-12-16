"""Génère les groupes de آيات متشابهة pour chaque riwaya d'Itqan.

Usage (depuis la racine du dépôt) :
    python scripts/mutashabihat/generate.py

Lit src/data/<riwaya>Quran.json et écrit src/data/mutashabihat/<riwaya>.json.
Le fichier ne contient que l'appartenance des آيات aux groupes : le texte et
les mots qui diffèrent sont recalculés dans l'app depuis le texte de la riwaya,
pour que l'affichage soit toujours celui du mushaf de l'utilisateur.

Règles (voir le document de conception) :
- texte normalisé : sans tashkil, sans signes de waqf ni numéro de آية ;
- deux آيات sont semblables si elles partagent au moins MIN_SHARED mots alignés,
  soit au moins MIN_COVER_SHORT du verset le plus court, et soit MIN_COVER_LONG du plus
  long, soit un passage commun d'au moins MIN_RUN mots d'affilée ;
- les آيات identiques forment d'office un seul groupe "r" (répétition), sans limite de taille ;
- regroupement en « liaison complète » : une آية n'entre dans un groupe que si elle
  ressemble à toutes les آيات du groupe (évite les chaînes de proche en proche),
  au plus MAX_GROUP آيات par groupe ;
- un groupe dont toutes les آيات sont identiques est marqué "r" (répétition).
"""
import difflib
import json
import os
import re
import sys
from collections import defaultdict

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
RIWAYAT = ["qaloon", "hafs", "warsh", "doori"]

NGRAM = 4
MIN_SHARED = 4
MIN_COVER_SHORT = 0.6
MIN_COVER_LONG = 0.4
MIN_RUN = 5  # ou bien un passage commun d'au moins MIN_RUN mots d'affilée (même début long)
MAX_GROUP = 8
MAX_POSTINGS = 40  # n-grammes trop fréquents : ignorés pour la recherche de candidats

DIAC = re.compile("[ؐ-ًؚ-ٰٟۖ-ۭ࣓-ࣿـ ]")
DIGITS = re.compile("[٠-٩۰-۹0-9]")


def normalize(text):
    text = DIGITS.sub(" ", text)
    text = DIAC.sub("", text)
    text = re.sub("[ٱأإآ]", "ا", text)
    text = text.replace("ى", "ي").replace("ة", "ه").replace("ؤ", "و").replace("ئ", "ي").replace("ء", "")
    text = re.sub("[^ء-ي ]", " ", text)
    return text.split()


def similarity(a, b):
    sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
    blocks = sm.get_matching_blocks()
    shared = sum(block.size for block in blocks)
    if shared < MIN_SHARED:
        return 0.0
    short, long_ = sorted((len(a), len(b)))
    if shared / short < MIN_COVER_SHORT:
        return 0.0
    if shared / long_ < MIN_COVER_LONG and max(block.size for block in blocks) < MIN_RUN:
        return 0.0
    return shared / long_


def build(riwaya):
    data = json.load(open(os.path.join(ROOT, "src", "data", f"{riwaya}Quran.json"), encoding="utf-8"))
    verses = [((v["sura_no"], v["aya_no"]), normalize(v["aya_text"])) for v in data]

    index = defaultdict(set)
    for i, (_, words) in enumerate(verses):
        for k in range(len(words) - NGRAM + 1):
            index[tuple(words[k:k + NGRAM])].add(i)

    candidates = set()
    for posting in index.values():
        if 2 <= len(posting) <= MAX_POSTINGS:
            p = sorted(posting)
            for x in range(len(p)):
                for y in range(x + 1, len(p)):
                    candidates.add((p[x], p[y]))

    sim = {}
    for i, j in candidates:
        s = similarity(verses[i][1], verses[j][1])
        if s > 0:
            sim[(i, j)] = s

    # آيات identiques : un groupe de répétition chacune, hors regroupement.
    by_text = defaultdict(list)
    for i, (_, words) in enumerate(verses):
        by_text[" ".join(words)].append(i)
    repeated = [members for members in by_text.values() if len(members) > 1]
    in_repeat = {i for members in repeated for i in members}
    sim = {k: v for k, v in sim.items() if k[0] not in in_repeat and k[1] not in in_repeat}

    def similar(i, j):
        return (min(i, j), max(i, j)) in sim

    # Liaison complète, des paires les plus proches aux moins proches.
    group_of = {}
    groups = {}
    next_id = 0
    for (i, j), _ in sorted(sim.items(), key=lambda kv: -kv[1]):
        gi, gj = group_of.get(i), group_of.get(j)
        if gi is not None and gi == gj:
            continue
        a = groups[gi] if gi is not None else [i]
        b = groups[gj] if gj is not None else [j]
        if len(a) + len(b) > MAX_GROUP:
            continue
        if not all(similar(x, y) for x in a for y in b):
            continue
        merged = a + b
        for gid in (gi, gj):
            if gid is not None:
                del groups[gid]
        groups[next_id] = merged
        for v in merged:
            group_of[v] = next_id
        next_id += 1

    out = []
    for members in list(groups.values()) + repeated:
        members = sorted(members)
        keys = [list(verses[m][0]) for m in members]
        texts = {" ".join(verses[m][1]) for m in members}
        group = {"id": "%d:%d" % tuple(keys[0]), "v": keys}
        if len(texts) == 1:
            group["t"] = "r"
        out.append(group)
    out.sort(key=lambda g: tuple(g["v"][0]))
    return {"v": 1, "riwaya": riwaya, "groups": out}


def main():
    out_dir = os.path.join(ROOT, "src", "data", "mutashabihat")
    os.makedirs(out_dir, exist_ok=True)
    for riwaya in sys.argv[1:] or RIWAYAT:
        result = build(riwaya)
        path = os.path.join(out_dir, f"{riwaya}.json")
        with open(path, "w", encoding="utf-8") as f:
            json.dump(result, f, ensure_ascii=False, separators=(",", ":"))
        groups = result["groups"]
        sizes = defaultdict(int)
        for g in groups:
            sizes[len(g["v"])] += 1
        reps = sum(1 for g in groups if g.get("t") == "r")
        verses = sum(len(g["v"]) for g in groups)
        print(f"{riwaya}: {len(groups)} groupes ({reps} répétitions), {verses} آيات, tailles {dict(sorted(sizes.items()))}")


if __name__ == "__main__":
    main()
