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

Version 2 : groupes par موضع (passage commun), ajoutés aux groupes ci-dessus sans en
changer les identifiants (متشابهاتي et les révisions restent valables) :
- « بداية مشتركة » : آيات qui commencent par au moins MIN_STEM mots identiques puis se
  séparent (arbre des débuts : on garde le nœud le plus haut d'au plus MAX_GROUP آيات) ;
- « خاتمة مشتركة » : idem sur les fins, si la fin commune fait au moins MIN_TAIL mots
  et couvre au moins MIN_TAIL_COVER de la آية la plus courte (écarte les fins banales) ;
- un groupe déjà contenu dans un groupe existant est ignoré.
Chaque groupe reçoit un type "k" d'après ses parties communes à toutes ses آيات :
  "s" début commun puis suite différente, "e" seule la fin diffère (début commun sur au
  moins END_COVER de la plus courte), "f" fin commune et début différent, "m" différence
  au milieu ou dispersée, "r" آيات identiques.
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
MAX_POSTINGS = 40
MIN_STEM = 3          # mots communs au minimum pour un début ou une fin commune
MIN_TAIL_COVER = 0.6  # fin commune : part minimale de la آية la plus courte
MIN_TAIL = 4          # fin commune : au moins 4 mots (les fins de 3 mots sont trop banales)
END_COVER = 0.6       # « seule la fin diffère » : début commun sur 60 % de la plus courte  # n-grammes trop fréquents : ignorés pour la recherche de candidats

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


def common_len(seqs):
    n = 0
    while all(len(w) > n for w in seqs) and len({w[n] for w in seqs}) == 1:
        n += 1
    return n


def kind(seqs):
    if len({" ".join(w) for w in seqs}) == 1:
        return "r"
    p = common_len(seqs)
    s = common_len([w[::-1] for w in seqs])
    shortest = min(len(w) for w in seqs)
    if p >= MIN_STEM and s < 2:
        return "e" if p >= END_COVER * shortest else "s"
    if s >= MIN_STEM and p < 2:
        return "f"
    return "m"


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

    # Version 2 : arbres des débuts et des fins.
    def tree_groups(seqs):
        found = []

        def walk(members, depth):
            branches = defaultdict(list)
            ended = False
            for i, w in members:
                if len(w) > depth:
                    branches[w[depth]].append((i, w))
                else:
                    ended = True
            if depth >= MIN_STEM and len(members) <= MAX_GROUP and len(branches) + ended >= 2:
                found.append(sorted(i for i, _ in members))
                return
            for sub in branches.values():
                if len(sub) >= 2:
                    walk(sub, depth + 1)

        walk(seqs, 0)
        return found

    old_sets = [set(m) for m in groups.values()] + [set(m) for m in repeated]
    extra = []
    seen_sets = set()

    def add(members, prefix):
        key = tuple(members)
        if key in seen_sets or any(set(members) <= o for o in old_sets):
            return
        seen_sets.add(key)
        extra.append((prefix, members))

    for members in tree_groups([(i, w) for i, (_, w) in enumerate(verses)]):
        add(members, "b")
    for members in tree_groups([(i, w[::-1]) for i, (_, w) in enumerate(verses)]):
        ws = [verses[m][1] for m in members]
        tail = common_len([w[::-1] for w in ws])
        if tail >= MIN_TAIL and tail >= MIN_TAIL_COVER * min(len(w) for w in ws):
            add(members, "f")

    out = []
    for prefix, members in extra:
        keys = [list(verses[m][0]) for m in members]
        out.append({"id": "%s%d:%d" % (prefix, keys[0][0], keys[0][1]), "v": keys,
                    "k": kind([verses[m][1] for m in members])})
    for members in list(groups.values()) + repeated:
        members = sorted(members)
        keys = [list(verses[m][0]) for m in members]
        texts = {" ".join(verses[m][1]) for m in members}
        group = {"id": "%d:%d" % tuple(keys[0]), "v": keys, "k": kind([verses[m][1] for m in members])}
        if len(texts) == 1:
            group["t"] = "r"
        out.append(group)
    out.sort(key=lambda g: (tuple(g["v"][0]), g["id"]))
    return {"v": 2, "riwaya": riwaya, "groups": out}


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
        kinds = defaultdict(int)
        for g in groups:
            kinds[g["k"]] += 1
        print(f"{riwaya}: types {dict(sorted(kinds.items()))}")
        print(f"{riwaya}: {len(groups)} groupes ({reps} répétitions), {verses} آيات, tailles {dict(sorted(sizes.items()))}")


if __name__ == "__main__":
    main()
