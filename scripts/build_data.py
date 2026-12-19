#!/usr/bin/env python3
"""Builds assets/data/*.js from the reverse-engineering sources (paths below, edit if they move).
Run from the repo root: python3 scripts/build_data.py"""
import re, json, os
H = "/home/ldrow/projects/honda/"
def js(name, var, data):
    os.makedirs("assets/data", exist_ok=True)
    open(f"assets/data/{name}.js", "w").write(f"window.{var}=" + json.dumps(data, separators=(",", ":")) + ";\n")

# ---- HTS 1.15 RAM map (named entries of ram_map.txt)
ram, bits = [], []
sec = ""
for l in open(H + "firmware/hts115/tools/ram_map.txt"):
    if l.startswith("# ----"):
        sec = l.strip("# -\n"); continue
    if l.startswith("#") or not l.strip(): continue
    p = l.rstrip("\n").split(None, 3)
    if len(p) < 3: continue
    a, t, n = p[0], p[1], p[2]
    d = p[3].strip() if len(p) > 3 else ""
    if "." in a:
        bits.append([a, t, d]); continue
    if re.fullmatch(r"[vfw][0-9A-F]{3}", n): continue          # unnamed (address only)
    if "by address" in sec: continue
    ram.append([a, t, n, d])
js("hts-ram", "HTS_RAM", {"vars": ram, "bits": bits})

# ---- HTS 1.15 calibration block (addresses and sizes of every named item)
cal = []
for m in re.finditer(r"/\* (0x[0-9A-F]{4}), (\d+) bytes?[^*]*\*/\s*const unsigned (?:char|int) __at\((0x[0-9A-F]{4})\) (\w+)", open(H + "firmware/hts115/include/hts115_cal.h").read()):
    cal.append([m.group(1)[2:], int(m.group(2)), m.group(4)])
js("hts-cal", "HTS_CAL", cal)

# ---- HTS 1.15 code labels (P28 image)
code = []
for l in open(H + "firmware/hts115/build/hts115_p28.lst", errors="replace"):
    m = re.match(r"\s+([0-9A-F]{4})\s.*?\s\d+\s+([A-Za-z_]\w*):", l)
    if m and int(m.group(1), 16) < 0x5F14:
        code.append([m.group(1), m.group(2)])
js("hts-code", "HTS_CODE", code)

# ---- Crome Gold labels that carry an address in the annotated asm
cr = []
for l in open(H + "sdcc/doc/roms/CromeGold.asm", errors="replace"):
    m = re.match(r";\s+(\w+)\s+@0x([0-9A-Fa-f]{4})", l)
    if m: cr.append([m.group(2).upper(), m.group(1)])
cr.sort()
js("crome-code", "CROME_CODE", cr)
# ---- Crome Gold: switch bytes, tables and curves (from the annotated asm as written up in a ROM definition)
d = json.load(open(H + "tools/mini-honda/defs/crome.json"))
cfg = [[x["at"][2:].upper(), x["name"], x.get("note", "")] for x in d["params"]]
cfg.sort()
tabs = [[t["at"][2:].upper(), t["name"], "map 10 columns x 20 rows" if t.get("stride") else ""] for t in d["tables"]]
curves = [[c["at"][2:].upper(), c["name"], f'{c["count"]} entries x {c["stride"]} bytes'] for c in d["curves"]]
js("crome-cfg", "CROME_CFG", {"cfg": cfg, "tables": tabs, "curves": curves})
print(len(ram), len(bits), len(cal), len(code), len(cr))
