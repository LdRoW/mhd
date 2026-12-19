#!/usr/bin/env python3
"""One-off importer: reads pages/ROMs downloaded from the PGMFI.ORG library mirror (dir given as argv[1])
and writes scripts/roms.json, scripts/maps.json and copies the binaries to roms/.
Run from the repo root: python3 -I scripts/prep_pgmfi.py <download-dir>"""
import re, html, json, sys, os, shutil, hashlib
src = sys.argv[1]
def clean(c): return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", c)).replace("\xa0", " ")).strip()
def cells(r): return [clean(c) for c in re.findall(r"<t[dh][^>]*>(.*?)</t[dh]>", r, re.S)]

s = open(f"{src}/EcuDefinitionCodes.html", errors="replace").read()
rows = {}
for r in re.findall(r"<tr[^>]*>(.*?)</tr>", s, re.S):
    c = cells(r)
    m = re.search(r'EcuDefinitionCodes/([^"]+)"', r)
    if len(c) == 7 and m and not c[0].startswith("Attachment"):
        rows.setdefault(m.group(1), {"obd": c[0], "id": c[1], "market": c[2], "ecu": c[3], "car": c[4], "notes": c[5]})
att = {}
for r in re.findall(r"<tr[^>]*>(.*?)</tr>", s, re.S):
    c = cells(r); m = re.search(r'pub/Library/EcuDefinitionCodes/([^"]+)"', r)
    if m and len(c) == 6 and c[2].isdigit():
        att[m.group(1)] = {"size": int(c[2]), "date": c[3], "who": c[4], "comment": c[5]}
roms = []
os.makedirs("roms/bin", exist_ok=True)
for f in sorted(os.listdir(f"{src}/roms")):
    b = open(f"{src}/roms/{f}", "rb").read()
    shutil.copy(f"{src}/roms/{f}", f"roms/bin/{f}")
    roms.append({"file": f, "size": len(b), "sha1": hashlib.sha1(b).hexdigest(),
                 "ff": round(b.count(255) / len(b), 3), "head": b[:16].hex(),
                 "row": rows.get(f), "att": att.get(f)})
json.dump(roms, open("scripts/roms.json", "w"), indent=0)
maps = {}
for code in ["P07", "P0A", "P13", "P28", "P30", "P72"]:
    h = open(f"{src}/{code}.html", errors="replace").read()
    cut = [m.start() for m in re.finditer(r"<h\d[^>]*>(?:\s|<[^>]+>)*ROM\b", h)]
    cut = cut[-1] if cut else len(h)
    ram = []; rom = []
    for m in re.finditer(r"<tr[^>]*>(.*?)</tr>", h, re.S):
        c = cells(m.group(1))
        if len(c) >= 3 and re.fullmatch(r"(?:[0-9A-Fa-f]{2,4}(?:\.\d)?(?:-[0-9A-Fa-f]{4})?|P\d\.\d|)", c[0]) and c[0].lower() != "location":
            (ram if m.start() < cut else rom).append((c + ["", "", "", ""])[:4])
    maps[code] = {"ram": ram, "rom": rom}
    print(code, len(ram), len(rom))
json.dump(maps, open("scripts/maps.json", "w"), indent=0)
print(len(roms), "roms;", sum(1 for r in roms if r["row"]), "with table row")
