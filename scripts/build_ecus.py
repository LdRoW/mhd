#!/usr/bin/env python3
"""Generates ecus.html and ecu/*.html. Run from the repo root: python3 scripts/build_ecus.py
ECU list, years and cars: PGMFI.ORG library, page EcuFamilies (mirror below). Photos: scripts/photos.json."""
import json, html, os, re

PHOTOS = json.load(open("scripts/photos.json"))

FAMILIES = [
 ("obd1ci", "OBD1 Civic / Integra (1992-95)",
  "All 92-95 Civic and Integra ECUs use one of three board designs; differences are often only a different program, and different parts of the board are populated to drive VTEC, automatic transmissions or purge solenoids. MCU: OKI MSM66207 on the ones studied here."),
 ("obd1pa", "OBD1 Prelude / Accord (1990-95)",
  "Not quite as uniform as the Civic / Integra ECUs, but clearly one design group. Built around the OKI MSM66911 and a gate array (7U016) that watches a watchdog pin."),
 ("obd0", "OBD0 MPFI (1988-91)",
  "Non-VTEC MPFI ECUs from 88-91 Civics, Integras, Preludes and Accords share a common board design (with minor differences). Cards without a link are listed only."),
 ("dpfi", "OBD0 Dual Point FI (1988-91; 88-95 in Europe)",
  "Two-injector throttle-body ECUs. Cards without a link are listed only."),
 ("pre", "Pre-OBD (1985-89)",
  "Early fuel-injection designs, some with vacuum advance. Cards without a link are listed only."),
]

# code, family, years, description, extra (engine/notes), mcu
E = [
 # --- OBD1 Civic / Integra
 ("P05","obd1ci","92-95","Civic CX","D15B",""),
 ("P06","obd1ci","92-95","Civic DX","D15B",""),
 ("P07","obd1ci","92-95","Civic VX","D15Z1; 6-wire (LAF) O2 sensor",""),
 ("P08","obd1ci","92-95","Civic / CRX VTi, VXi (JDM)","SOHC VTEC",""),
 ("P27","obd1ci","92-95","Euro / Asian Civic","non-VTEC 1.6",""),
 ("P28","obd1ci","92-95","Civic Si / EX, Del Sol","SOHC VTEC D16Z6","MSM66207"),
 ("P29","obd1ci","92-95","JDM Domani","DOHC ZC",""),
 ("P30","obd1ci","92-95","Del Sol VTEC / Civic Si R (DOHC VTEC)","B16A; carries a knock board","MSM66207"),
 ("P54","obd1ci","92-95","JDM Domani / 1.8 Accord","B18B DOHC",""),
 ("P61","obd1ci","92-93","USDM Integra GS-R","B17A DOHC VTEC",""),
 ("P70","obd1ci","92-95","Domani","SOHC VTEC ZC (no oil-pressure sensor reading)",""),
 ("P71","obd1ci","92-95","Integra","SOHC VTEC D16A",""),
 ("P72","obd1ci","94-95","Integra GS-R","B18C DOHC VTEC",""),
 ("P74","obd1ci","92-95","Integra LS / GS","B18B",""),
 ("P75","obd1ci","92-95","Integra LS / GS","B18B",""),
 ("P76","obd1ci","94-95","JDM Integra","SOHC ZC",""),
 ("P84","obd1ci","92-95","JDM Civic ETi","VTEC-E, automatic",""),
 ("P91","obd1ci","92-95","JDM Civic coupe","SOHC VTEC 1.6",""),
 ("PR3","obd1ci","92-93","JDM Integra RSi / XSi","B16A",""),
 ("PR4","obd1ci","92-93","Integra RS / LS / GS","B18A, DOHC",""),
 # --- OBD1 Prelude / Accord
 ("P0A","obd1pa","94-95","Accord EX","F22B","MSM66911"),
 ("P0C","obd1pa","92-95","Accord 2.2 (Exi)","F22B DOHC non-VTEC","MSM66911"),
 ("PT3","obd1pa","90-93","Accord","F22A1",""),
 ("PT5","obd1pa","90-93","EDM Accord","F20A7",""),
 ("P11","obd1pa","92-95","Prelude 2.0i (BB3)","F20A4 non-VTEC",""),
 ("P12","obd1pa","92-95","Prelude S","F22A non-VTEC",""),
 ("P13","obd1pa","93-95","Prelude VTEC","H22A DOHC VTEC","MSM66911"),
 ("P14","obd1pa","93-95","Prelude Si","H23A non-VTEC (also 4WS)",""),
 ("P39","obd1pa","92-95","JDM Prelude BB4 / Accord SOHC VTEC","F22B DOHC non-VTEC","MSM66911"),
]
LISTONLY = {
 "obd0":[("PG7","88-89 Integra (D16A1, electronic advance)"),("PM6","88-91 Civic / CRX SOHC Si (1.6 SOHC)"),("PM7","89-91 Civic Si DOHC ZC (JDM EF3)"),("PP5","88-94 Concerto, Rover 216/220/416/420"),("PR5","90-91 JDM Integra ZXi (1.6 SOHC)"),("PS9","90-91 USDM Civic EX (1.6 SOHC)"),("XE5","88-91 Mugen race platform (ZC)"),("PK2","88-91 Prelude gen 3, B20A"),("PH3","86-89 JDM Accord B20A"),("PM8","88-91 CRX HF"),("PR4","90-91 USDM Integra LS/GS B18A1 (an OBD1 PR4 exists too)")],
 "dpfi":[("PM5","88-91 Civic Std / CRX DX"),("PM9","88-91 Civic Std / CRX DX"),("P04","92-95 Euro EG DXi"),("PW1","to 95 Euro Concerto 1.5i")],
 "pre":[("PG7","86-87 USDM/JDM Integra (D16A1, vacuum advance)"),("PE7","85-87 EDM/USDM Civic / CRX Si"),("PJ1","85-87 EDM Integra 1.6i-16, CRX MK1"),("PJ7","86-87 Prelude 2.0 Si (B20A3)"),("PJ0","86-89 Accord A20"),("PL2","8?-88+ Honda / Acura / Rover V6 (C25/C27)")],
}
# P0B and PT6 have no page on the library
LISTONLY["obd1pa"] = [("P0B?","92-95 Accord 2.2 F22B SOHC non-VTEC"),("PT6?","91-93 Accord F22A6 non-VTEC (IAB manifold)")]


# list-only ECUs whose library page has photos / ROMs / maps get a full page too
_have = {e[0] for e in E}
for _fam in ("obd0", "dpfi", "pre"):
    for _c, _d in LISTONLY[_fam]:
        if _c in _have or (_c.lower() not in PHOTOS and not any(r_c == _c for r_c in [])): 
            pass
for _fam in ("obd0", "dpfi", "pre"):
    for _c, _d in LISTONLY[_fam]:
        if _c in _have or _c.lower() not in PHOTOS: continue
        _m = re.match(r"(?:to )?(\d\d(?:-\d\d)?)\s+(.*)", _d)
        E.append((_c, _fam, _m.group(1) if _m else "", _m.group(2) if _m else _d, "", ""))
        _have.add(_c)
PAGES = {e[0] for e in E}
OBD0PLUG = {"PM6": "obd0mp", "PM7": "obd0mp", "PM5": "obd0dp", "P04": "obd0dp"}
NAV = ""

# ---------------------------------------------------------------- ROM files and RAM / ROM maps (PGMFI.ORG library)
ROMS = json.load(open("scripts/roms.json"))
MAPS = json.load(open("scripts/maps.json"))
BASE = {"P28": "#304 (USDM P28)", "P30": "#203 (JDM P30)", "P72": "#273 (USDM P72)", "P07": "#303"}
BASEFILE = {"P28": "304stock.bin", "P30": "203stock.bin", "P72": "273stock.bin", "P07": "303stock.bin"}

def rom_code(r):
    row = r["row"]
    if row:
        m = re.search(r"\b(P[0-9A-Z]{2}|ED9)\b", row["ecu"].upper())
        if m: return m.group(1)
    m = re.match(r"(?i)(p[0-9a-z]{2}|ed9)(?=[-_ ])", r["file"]) or re.search(r"(?i)[-_ ](P[0-9][0-9A-Z])(?=[-_ .])", r["file"]) or re.search(r"(?i)[-_](PW0)(?=[-_])", r["file"])
    return m.group(1).upper() if m else None
def slug(f): return re.sub(r"[^a-z0-9]+", "-", f.lower()).strip("-")
for r in ROMS:
    r["code"] = rom_code(r); r["slug"] = slug(r["file"])
def roms_for(code): return [r for r in ROMS if r["code"] == code]
def kb(n): return f"{n:,} bytes ({n/1024:g} KB)"

def rpm8(b):  # 8-bit low-cam rpm scale (library formula, same as the rpm byte on the Formulas page)
    return round(2 ** (b >> 6) * (500 + 7.8125 * (b & 63)) / 25) * 25
def decode(desc, notes, data):
    d = desc.lower(); n = notes.lower()
    if "crossover" in d and len(data) == 1: return f"{rpm8(data[0])} rpm"
    if "speed limiter value" in d and len(data) == 1: return "off" if data[0] == 255 else f"{data[0]} km/h"
    if len(data) == 2 and ("1875000" in n or "16bit rpm" in n.replace("-", "").replace(" ", "").replace("_", "") ) :
        w = data[0] | data[1] << 8
        return f"{round(1875000 / w)} rpm" if w else ""
    if re.search(r"(?i)(enables?|enable=)", notes) and len(data) == 1 and ("enable" in d or "check" in d or "mode" in d):
        return f"0x{data[0]:02X}"
    return ""

def map_rows(rows, data=None):
    out = []
    for loc, ln, desc, notes in rows:
        if ln.startswith("Revision"): continue
        extra = ""
        if data is not None:
            v = dec = ""
            m = re.fullmatch(r"([0-9A-Fa-f]{2,4})(?:-([0-9A-Fa-f]{4}))?", loc)
            if m:
                a = int(m.group(1), 16)
                n = (int(m.group(2), 16) - a + 1) if m.group(2) else (int(ln) if ln.isdigit() else 0)
                if n and a + n <= len(data):
                    seg = data[a:a + n]
                    v = seg[:8].hex(" ").upper() + (" …" if n > 8 else "")
                    dec = decode(desc, notes, seg)
            extra = f'<td class="mono">{v}</td><td>{esc(dec)}</td>'
        out.append(f'<tr><td class="mono">{esc(loc)}</td><td>{esc(ln)}</td><td>{esc(desc)}</td>{extra}<td>{esc(notes)}</td></tr>')
    return "".join(out)

def maps_section(code):
    m = MAPS.get(code)
    if not m: return ""
    base = BASE.get(code)
    note = (f"The library describes the stock ROM {base}; other versions move addresses, so check a value against the file before patching." if base
            else "The library does not say which ROM these addresses were taken from, so check them against the file before patching.")
    return (f'<h2 id="maps">RAM and ROM map</h2><p>{note} RAM addresses are 16-bit locations in the processor\'s address space; ROM addresses are offsets into the image (the ROM files below are 1:1 images). '
            f'A <code>.n</code> suffix is a bit number; <code>P0.0</code> style entries are processor port bits.</p>'
            f'<h3>RAM</h3><table><tr><th>Address</th><th>Bytes</th><th>What</th><th>Notes</th></tr>{map_rows(m["ram"])}</table>'
            f'<h3>ROM</h3><table><tr><th>Offset</th><th>Bytes</th><th>What</th><th>Notes</th></tr>{map_rows(m["rom"])}</table>')

def roms_table(lst, depth, with_ecu=False):
    p = "../" * depth
    h = "<tr>" + ("<th>ECU</th>" if with_ecu else "") + "<th>ID</th><th>Market</th><th>Car / engine</th><th>Size</th><th>Notes</th><th>File</th></tr>"
    rows = []
    for r in lst:
        row = r["row"] or {}
        rows.append("<tr data-s=\"%s\">" % esc((r["file"] + " " + (r["code"] or "") + " " + " ".join(row.values())).lower())
                    + (f'<td><b>{esc(r["code"] or "?")}</b></td>' if with_ecu else "")
                    + f'<td>{esc(row.get("id",""))}</td><td>{esc(row.get("market",""))}</td><td>{esc(row.get("car",""))}</td><td>{r["size"]//1024} KB</td><td>{esc(row.get("notes",""))}</td>'
                    f'<td><a href="{p}roms/{r["slug"]}.html">{esc(r["file"])}</a></td></tr>')
    return f"<table>{h}{''.join(rows)}</table>"

def roms_section(code):
    lst = roms_for(code)
    if not lst: return '<h2 id="roms">ROM files</h2><p>No ROM image for this ECU in the library. Images of other ECUs are on the <a href="../roms.html">ROMs</a> page.</p>'
    return (f'<h2 id="roms">ROM files ({len(lst)})</h2><p>Dumps collected by the library contributors. Each file opens on its own page with its hash, '
            f'dump details and (where a map exists) the bytes at every mapped address.</p>' + roms_table(lst, 1))

def rom_page(r):
    row = r["row"] or {}; att = r["att"] or {}
    data = open(f"roms/bin/{r['file']}", "rb").read()
    code = r["code"]; has_page = code and any(e[0] == code for e in E)
    spec = [("File", f'{esc(r["file"])} · <a href="bin/{r["file"]}" download>download</a>'), ("Size", kb(r["size"])), ("SHA-1", f'<span class="mono">{r["sha1"]}</span>'),
            ("Erased (0xFF) bytes", f'{r["ff"]*100:.1f} %')]
    if code: spec.insert(0, ("ECU", f'<a href="../ecu/{code.lower()}.html">{code}</a>' if has_page else esc(code)))
    if row:
        spec += [("Label / part", esc(row["ecu"])), ("MCU print code (ID)", esc(row["id"])), ("Market", esc(row["market"])), ("Car / engine", esc(row["car"])), ("Generation", esc(row["obd"])), ("Notes", esc(row["notes"]))]
    if att: spec += [("Dumped / posted", f'{esc(att["date"])} by {esc(att["who"])}'), ("Comment", esc(att["comment"]))]
    dl = '<dl class="spec">' + "".join(f"<dt>{k}</dt><dd>{v}</dd>" for k, v in spec if v) + "</dl>"
    hexd = "<pre>" + "\n".join(f"{i:04X}  {data[i:i+16].hex(' ').upper()}" for i in range(0, 64, 16)) + "</pre>"
    mem = ""
    m = MAPS.get(code)
    if m and r["size"] >= 0x4000:
        base = BASEFILE.get(code)
        tag = ("This is the library's base ROM for this map: addresses and values agree." if base == r["file"]
               else f'The map describes ROM {BASE.get(code, "of an unstated version")}; in other versions an address can hold something else, so treat the value column as a hint.')
        mem = (f'<h2 id="map">ROM map with values in this file</h2><p>{tag}</p><table><tr><th>Offset</th><th>Bytes</th><th>What</th><th>Value here</th><th>Decoded</th><th>Notes</th></tr>{map_rows(m["rom"], data)}</table>'
               f'<p>RAM locations for this ECU are on <a href="../ecu/{code.lower()}.html#maps">its page</a>.</p>')
    elif code and has_page:
        mem = f'<h2 id="map">Memory map</h2><p>No address map for this ECU in the library. Hardware notes and the plug map are on the <a href="../ecu/{code.lower()}.html">{code} page</a>.</p>'
    siblings = [x for x in roms_for(code) if x is not r] if code else []
    sib = ("<h2>Other ROMs for this ECU</h2><ul>" + "".join(f'<li><a href="{x["slug"]}.html">{esc(x["file"])}</a> {esc((x["row"] or {}).get("car",""))}</li>' for x in siblings) + "</ul>") if siblings else ""
    return (head(r["file"], 1) + f'<p class="crumb"><a href="../roms.html">ROMs</a> › {esc(code or "unknown ECU")}</p><h1>{esc(r["file"])}</h1>'
            f'<p class="lead">{esc(row.get("car",""))} {esc(row.get("market",""))}</p><h2>Summary</h2>' + dl
            + '<h2>First bytes</h2>' + hexd + mem + sib
            + '<h2>Credits</h2><p class="src">ROM image, label and dump details: PGMFI.ORG library, page "ECU definition codes" (contributors credited there; CC non-commercial share-alike).</p>' + tail(1))

def roms_index():
    ids = sorted(ROMS, key=lambda r: ((r["code"] or "~"), r["file"].lower()))
    out = [head("ROMs", 0), f'<h1>ROMs</h1><p class="lead">{len(ROMS)} ROM images from the PGMFI.ORG library, each with its own page. The files are the library\'s attachments, unchanged.</p>',
           '<div class="filter"><input id="q" placeholder="Filter: P28, 304, USDM, Prelude, B16A…"></div>', roms_table(ids, 0, True),
           '<h2 id="scales">Reading the tables in these ROMs</h2><p>Scalings quoted on the library\'s conversion pages, for the Civic / Integra programs:</p><ul>'
           '<li><b>16-bit RPM</b> (rev limits, idle targets): <code>rpm = 1875000 / word</code>, stored little-endian.</li>'
           '<li><b>8-bit low-cam RPM</b> (VTEC crossover, low-cam table rows): <code>(2^(b div 64)) × (500 + floor((b mod 64) × 500 / 64))</code>, four linear ranges 500-1000, 1000-2000, 2000-4000 and 4000-8000 rpm.</li>'
           '<li><b>8-bit high-cam RPM</b>: <code>rpm = 1875000 × b / 53248</code>.</li>'
           '<li><b>MAP</b>: stock <code>mbar = 1764 / 255 × b / 2</code>; with the ROM un-corked (no halving) <code>1764 / 255 × b</code>.</li>'
           '<li><b>Fuel</b>: <code>fuel = v × m / 4</code> for table value v and multiplier m; pulse ≈ <code>v × m / 400 + 0.6 ms</code> (a contributor estimate, not verified).</li>'
           '<li><b>Ignition advance</b>: <code>deg = (v − 24) / 4</code>.</li></ul>'
           '<p class="src">Formulas: PGMFI.ORG library conversion pages. Try them on the <a href="formulas.html">Formulas</a> page.</p>']
    js = '<script>document.getElementById("q").oninput=e=>{const q=e.target.value.toLowerCase();document.querySelectorAll("tr[data-s]").forEach(x=>x.style.display=x.dataset.s.includes(q)?"":"none")}</script>'
    return "".join(out) + tail(0, js)
def esc(s): return html.escape(s, quote=True)

def head(title, depth):
    p = "../" * depth
    return f'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{esc(title)} · mhd</title><link rel="stylesheet" href="{p}assets/style.css"></head><body><main>'
def tail(depth, extra=""):
    p = "../" * depth
    return f'</main>{extra}<script src="{p}assets/site.js"></script></body></html>'

HW = {}
HW["P28"] = """
<h2>Hardware (measured and read from the ROM)</h2>
<p>Tags: <span class="tag">M</span> measured on a real P28, <span class="tag">R</span> read from the stock ROM, <span class="tag">D</span> Bomarc 37820-P28-A51 schematic, <span class="tag">W</span> pgmfi wiki.</p>
<h3>Chip</h3>
<p>OKI MSM66207, 10 MHz oscillator, 5 MHz machine cycle, internal RAM to <code>047F</code>, external data from <code>0480</code>, 32 KB code. <span class="tag">D</span> <span class="tag">R</span></p>
<h3>Memory map</h3>
<table><tr><th>Range</th><th>What</th></tr>
<tr><td><code>0000</code>–<code>007F</code></td><td>SFRs: timers TM0..TM3, A/D, PWM, ports P0..P4</td></tr>
<tr><td><code>0080</code>–<code>00BF</code></td><td>Pointing registers (X1, X2, DP, USP × 8 sets, picked by PSW.SCB). They live in RAM, not in the CPU.</td></tr>
<tr><td><code>00C0</code>–<code>047F</code></td><td>On-chip RAM (state, learned trims)</td></tr>
<tr><td><code>0480</code>–<code>FFFF</code></td><td>External data space: 82C55 ports and an input buffer; the rest is unmapped</td></tr>
<tr><td><code>0000</code>–<code>7FFF</code></td><td>Code ROM (32 KB EPROM; the tables are in it)</td></tr></table>
<h3>External bus</h3>
<table><tr><th>Address</th><th>Device</th></tr>
<tr><td>0F00h / 1F00h / 2F00h</td><td>82C55 port A (inputs) / B (outputs) / C (outputs)</td></tr>
<tr><td>3F00h</td><td>82C55 control (90h: A in, B and C out)</td></tr>
<tr><td>4700h</td><td>input buffer (74HC541); the stock ROM XORs 1Ah</td></tr></table>
<p>The 82C55 is selected by A14 low with A13:A12 as the register, so it answers at every external address with A14 low. <span class="tag">D</span></p>
<h3>82C55 outputs</h3>
<table><tr><th>Bit</th><th>Load</th><th>Active</th><th>Src</th></tr>
<tr><td>B0</td><td>A/C clutch relay</td><td>low</td><td>R D</td></tr><tr><td>B1</td><td>purge solenoid</td><td>low</td><td>R</td></tr>
<tr><td>B2</td><td>alternator control</td><td>high</td><td>R</td></tr><tr><td>B3</td><td>radiator fan</td><td>low</td><td>R</td></tr>
<tr><td>B4</td><td>A/T lock-up solenoid A</td><td>high</td><td>R D</td></tr><tr><td>B7</td><td>fuel pump</td><td>low</td><td>R</td></tr>
<tr><td>C0</td><td>VTEC solenoid</td><td>high</td><td>R D</td></tr><tr><td>C2</td><td>O2 heater</td><td>low</td><td>R</td></tr>
<tr><td>C4</td><td>check engine lamp</td><td>high</td><td>R M</td></tr></table>
<h3>82C55 inputs (port A, the stock ROM XORs 38h)</h3>
<table><tr><th>Bit</th><th>Signal</th></tr>
<tr><td>3</td><td>power-steering pressure switch (polarity unsettled)</td></tr><tr><td>4</td><td>feedback, A/T lock-up solenoid A</td></tr>
<tr><td>5</td><td>VTEC solenoid feedback, 0 = powered</td></tr><tr><td>6</td><td>O2 heater driver feedback</td></tr>
<tr><td>7</td><td>service check connector, 1 = jumpered</td></tr></table>
<h3>Crank-angle inputs</h3>
<table><tr><th>Signal</th><th>Rate</th><th>MCU input</th><th>ROM consumer</th></tr>
<tr><td>CKP</td><td>24 / cam rev</td><td>P3.6 / TM2IO (timer-2 capture, IRQ 9)</td><td><code>0x014D</code>, then software IRQ 3 → <code>0x03DC</code>; tooth counter RAM <code>0x12A</code> runs 0..23</td></tr>
<tr><td>TDC</td><td>4 / cam rev</td><td>P3.3 / INT1</td><td>polled; vectored only in the TDC-only fallback</td></tr>
<tr><td>CYP</td><td>1 / cam rev</td><td>P4.4 / TRNS0</td><td>polled; re-zeroes the tooth counter</td></tr>
<tr><td>VSS</td><td>speed</td><td>P3.2 / INT0</td><td>period capture against TM2</td></tr></table>
<p>The stock ROM has two crank modes: normal (CKP teeth) and a TDC-only fallback it drops into when the CKP activity counter (<code>0x1A9</code>) runs down.</p>
<h3>Analog front end</h3>
<p>Two CD4051 muxes share P2.5/P2.6/P2.7 as A/B/C. U6 feeds AI0, U5 feeds AI1. <span class="tag">D</span></p>
<table><tr><th>Path</th><th>Select</th><th>Signal</th></tr>
<tr><td>U6 → AI0</td><td>0</td><td>primary HEGO (O2)</td></tr><tr><td>U6 → AI0</td><td>2</td><td>IAT <span class="tag">R</span></td></tr>
<tr><td>U6 → AI0</td><td>3</td><td>on-board barometric sensor</td></tr><tr><td>U6 → AI0</td><td>7</td><td>battery voltage <span class="tag">R</span></td></tr>
<tr><td>U5 → AI1</td><td>0</td><td>ELD</td></tr><tr><td>U5 → AI1</td><td>1</td><td>gearbox configuration resistors <span class="tag">R</span></td></tr>
<tr><td>U5 → AI1</td><td>2</td><td>ECT</td></tr><tr><td>U5 → AI1</td><td>3</td><td>boot-check input (meaning unresolved)</td></tr>
<tr><td>direct</td><td>AI3 / AI4 / AI6 / AI7</td><td>optional EGR position / IACV coil current / MAP / TPS</td></tr></table>
<h3>Injector output stage</h3>
<p>P2.0–P2.3 hold the <i>next</i> injector state (active low). A rising edge of timer 0's real-time output (TM0IO, P3.4) clocks it into a 74HC175 latch, whose outputs go through the ASIC to the injector pre-drivers. Widths are in 3.2 µs counts; a width below <code>0xC0</code> counts is treated as no fuel. The ROM makes that edge by hand to open an injector and lets the timer-0 compare match make it to close one at an exact time. <span class="tag">D</span> <span class="tag">R</span></p>
<h3>Interrupts used by the stock ROM</h3>
<table><tr><th>IRQ</th><th>Source</th><th>Handler</th><th>Use</th></tr>
<tr><td>0</td><td>INT0</td><td><code>01D3</code></td><td>speed-signal period</td></tr><tr><td>1</td><td>serial receive</td><td><code>01FD</code></td><td>datalog commands</td></tr>
<tr><td>3</td><td>serial TX / BRG</td><td><code>03DC</code></td><td>requested by software at <code>7674</code>: per-tooth crank angle work</td></tr>
<tr><td>5</td><td>TM0 event</td><td><code>0086</code></td><td>injector close queue</td></tr><tr><td>8</td><td>TM2 overflow</td><td><code>02DD</code></td><td>period measurement extension</td></tr>
<tr><td>9</td><td>TM2 event</td><td><code>014D</code></td><td>CKP tooth (capture)</td></tr><tr><td>13</td><td>PWM</td><td><code>031E</code></td><td></td></tr>
<tr><td>15</td><td>INT1</td><td><code>037B</code></td><td>TDC (fallback mode only)</td></tr></table>
<h3>Rules for writing code for this board</h3>
<table><tr><th>Rule</th><th>Src</th></tr>
<tr><td>The instruction after <code>RB / SB PSWH.4</code> (the DD flag) still decodes with the <b>old</b> DD: put a <code>NOP</code> there.</td><td>M</td></tr>
<tr><td>Write timer registers as words (two byte writes to <code>TMR1</code> left <code>FF45</code> for 4567h).</td><td>M</td></tr>
<tr><td>Give P3.0/P3.1 to the UART or nothing is sent.</td><td>M</td></tr>
<tr><td>Watchdog: write <code>3Ch</code> then <code>C3h</code> to the chip's register, <i>and</i> toggle the board's pin <b>P2.4</b> next to every reload (stock: every 4..16 ms). Toggled every 100 µs the 82C55 stops answering; 1, 5, 10, 20 and 40 ms work. Toggled on every loop pass, every port read returns <code>FF</code>.</td><td>R M</td></tr></table>
"""
HW["P13"] = """
<h2>Hardware (measured and read from the ROM)</h2>
<p>Used in the Prelude H22A ECU and relatives (P11, P12, P14, P39; only the P13 has been looked at). Tags: <span class="tag">M</span> measured on a real P13, <span class="tag">R</span> read from the stock ROM, <span class="tag">S</span> assumed or inferred.</p>
<h3>Chip and external bus</h3>
<p>OKI MSM66911, 32 KB external EPROM, timer tick 4 µs (<code>TCON</code> = 89h). <span class="tag">R</span></p>
<table><tr><th>Address</th><th>Device</th><th>Stock ROM use</th></tr>
<tr><td>8000h</td><td>82C55 port A (inputs)</td><td>read XOR C2h</td></tr><tr><td>A000h</td><td>82C55 port B (outputs)</td><td>written inverted</td></tr>
<tr><td>C000h</td><td>82C55 port C (outputs)</td><td>written XOR 24h</td></tr><tr><td>E000h</td><td>82C55 control</td><td>9Bh at boot, then 90h</td></tr>
<tr><td>1000h</td><td>input buffer</td><td>read XOR 30h</td></tr></table>
<div class="note">A14:A13 pick the 82C55 register, and it also answers below 8000h when A12 is clear (2000h reads port B, 4000h port C). <b>A stray write there drives the outputs.</b> <span class="tag">M</span> Addresses 1055h, 3055h, 5055h, 7055h are not driven (they read 55h).</div>
<h3>82C55</h3>
<table><tr><th>Port</th><th>Bit</th><th>Signal</th><th>Src</th></tr>
<tr><td>A (in)</td><td>0</td><td>A/C switch, 1 = on</td><td>R</td></tr><tr><td>A</td><td>2</td><td>service check connector, 1 = jumpered</td><td>R</td></tr>
<tr><td>B (out, active low, idle 87h)</td><td>0</td><td>A/C clutch</td><td>R</td></tr><tr><td>B</td><td>1</td><td>fuel pump</td><td>R M</td></tr>
<tr><td>B</td><td>2</td><td>radiator fan</td><td>S</td></tr><tr><td>B</td><td>3</td><td>alternator control (active high)</td><td>S</td></tr><tr><td>B</td><td>7</td><td>purge</td><td>S</td></tr>
<tr><td>C (out)</td><td>3</td><td>check engine lamp (high)</td><td>R M</td></tr><tr><td>C</td><td>7</td><td>VTEC solenoid (high)</td><td>R</td></tr>
<tr><td>input buffer 1000h</td><td>4 / 5</td><td>VTEC oil-pressure switch (0 = pressure) / solenoid feedback (0 = powered)</td><td>R</td></tr></table>
<p>Setting the 82C55 mode clears its outputs, so write port B right afterwards (87h = everything off). On the tested board the lamp glows at half strength with PC3 low and fully with it high; cause unknown.</p>
<h3>MCU pins</h3>
<table><tr><th>Pin</th><th>Function</th></tr>
<tr><td>P2.0 / P2.1</td><td>serial RXD / TXD</td></tr><tr><td>P2.2</td><td>ignition command: low = coil charging, rising edge = spark</td></tr>
<tr><td>P2.3 / P2.4</td><td>injector driver feedback / igniter feedback</td></tr><tr><td>P2.5</td><td>knock board clock, 433 Hz</td></tr>
<tr><td>P2.6 / P2.7</td><td>CYP / TDC (latched in <code>TRNSIT.6/.7</code>)</td></tr>
<tr><td>P2A.0 / P2A.3</td><td>CKP (<code>CAP0</code>, 12 per revolution) / vehicle speed (<code>CAP3</code>)</td></tr>
<tr><td>P2A.1</td><td>gate array watchdog</td></tr><tr><td>P2A.2</td><td>O2 heater, 1 = on</td></tr>
<tr><td>P3.0..P3.2</td><td>analog multiplexer select (written inverted)</td></tr><tr><td>P3.4..P3.7</td><td>injectors 1..4 (one-shot outputs, low = open)</td></tr>
<tr><td>P4.0 / P4.4</td><td>idle valve (PWM0) / EGR (PWM1)</td></tr><tr><td>P4.5 / P4.6 / P4.7</td><td>starter (1 = cranking) / power-steering switch / O2 heater feedback</td></tr></table>
<h3>Timers, interrupts, A/D</h3>
<p><code>TIMER</code> counts every 4 µs. Injectors <code>INJ0..3</code> (4Ch..52h) and the ignition pair <code>IGNA</code> / <code>IGNB</code> (62h, 64h) are one-shots in the same units. <span class="tag">R</span></p>
<table><tr><th>IRQ</th><th>Source</th><th>Measured rate</th></tr>
<tr><td>0</td><td>CKP tooth (<code>CAP0</code>)</td><td>follows rpm</td></tr><tr><td>1</td><td>requested by software from IRQ 0</td><td></td></tr><tr><td>3</td><td>vehicle speed (<code>CAP3</code>)</td><td></td></tr>
<tr><td>4</td><td><code>TIMER</code> wrap</td><td>4 / s</td></tr><tr><td>5</td><td>PWM0 pin (<code>PWMPRE</code> = 93h)</td><td>488 / s</td></tr><tr><td>9</td><td>PWM1 pin</td><td>24 / s</td></tr>
<tr><td>10</td><td>tick</td><td>97 / s (10.24 ms)</td></tr><tr><td>11</td><td>A/D scan done</td><td>every 512 µs</td></tr><tr><td>12</td><td>serial, receive and transmit</td><td></td></tr><tr><td>13..15</td><td>ignition pair, one-shots, injectors</td><td></td></tr></table>
<h3>Analog inputs</h3>
<p>A full scan is eight channels in <b>512 µs</b> <span class="tag">M</span>; results land in <code>68h..77h</code>. Two multiplexers feed AI0 and AI1 (position 0..7); the rest are direct.</p>
<table><tr><th>Input</th><th>Signal</th></tr>
<tr><td>AI0 via IC6</td><td>0 O2, 1 board identity, 2 IAT, 3 barometer, 7 battery</td></tr>
<tr><td>AI1 via IC5</td><td>0 ELD, 1 board identity, 2 ECT, 3 knock gate, 7 serial protocol select</td></tr>
<tr><td>AI2..AI7</td><td>alternator FR, EGR lift, idle valve current, TCS, MAP, TPS</td></tr></table>
<h3>Rules for writing code for this board <span class="tag">M</span> unless noted</h3>
<table><tr><th>Rule</th></tr>
<tr><td>First instruction after reset: <code>MOVB PCLK, #0A4h</code> <span class="tag">R</span></td></tr>
<tr><td>The instruction after <code>RB / SB PSWH.4</code> still decodes with the old DD: put a <code>NOP</code> there.</td></tr>
<tr><td>Write the PWM compares (2Eh, 3Eh) as words: a byte write lands in the low half and the upper bits read ones.</td></tr>
<tr><td>The 10.24 ms tick (IRQ 10) starts only once <code>PWM1CON</code> is set up.</td></tr>
<tr><td>Watchdog: <code>3Ch</code> then <code>C3h</code> to <code>WDT</code> (11h), and toggle <b>P2A.1</b> with 1..40 ms between edges. 0.5 ms or closer fails; 80 ms and 250 ms fail; a still line fails after ~63..67 ms. While it fails the 82C55 stops answering (reads return the address's low byte), it loses its set-up, the lamp is fully lit and the loads are off. The stock HTS image toggles every 3..42 ms.</td></tr></table>
"""

def ecu_page(rec):
    code, fam, years, desc, extra, mcu = rec
    c = code.lower()
    fam_title = [f for f in FAMILIES if f[0]==fam][0][1]
    ph = PHOTOS.get(c, [])
    gal = ""
    if ph:
        gal = '<div class="gallery">' + "".join(
            f'<figure><a href="../{p["src"]}"><img src="../{p["src"]}" alt="{esc(code)} ECU: {esc(p["cap"])}" loading="lazy"></a><figcaption>{esc(p["cap"])}</figcaption></figure>' for p in ph) + "</div>"
        gal += f'<p class="src">Photos: PGMFI.ORG library, page {code} (contributors credited there); CC non-commercial share-alike.</p>'
    else:
        gal = '<p class="src">No photo on the library page.</p>'
    dl = f'<dl class="spec"><dt>Years</dt><dd>{years}</dd><dt>Car</dt><dd>{esc(desc)}</dd><dt>Engine / notes</dt><dd>{esc(extra)}</dd>'
    dl += f'<dt>Processor</dt><dd>{esc(mcu) if mcu else "not recorded here"}</dd><dt>Family</dt><dd>{esc(fam_title)}</dd></dl>'
    if fam == "obd1ci":
        plug = ('<h2>Plug map</h2><p>Click a pin. This is the <b>common OBD1 Civic / Integra layout</b> (connectors A 26, B 16, D 22), compiled from the sources named below. '
                'Pins used only by VTEC ECUs (P28, P30) are tagged; wire colours differ between Civic and Integra and between years, so check your own harness before probing. '
                'The tab at the top of each connector matches the diagrams.</p>'
                '<div class="plugmap" data-variant="common" data-variants="common,edm"></div>'
                '<p class="src">Pin data: transcribed as text from the OBD1 pinout of <a href="https://dodo-upgrades.nl/index.php/pinout-obd1/">Dodo Upgrades</a> and from the Pinterest pin '
                '<a href="https://www.pinterest.com/pin/obd1-ecu-pinout-schematics--690317449149541652/">OBD1 ECU Pinout Schematics</a>; the images themselves are not reproduced. '
                'Where the two disagree (for example IGP1 / IGP2 naming, CKPP colour) the Dodo Upgrades naming is used.</p>')
        plug_js = '<script src="../assets/plug.js"></script>'
    elif code in OBD0PLUG:
        v = OBD0PLUG[code]
        plug = ('<h2>Plug map</h2><p>Click a pin. The OBD0 ECUs have three connectors: <b>A</b> (18 pins), <b>B</b> (20) and <b>C</b> (16); odd pins are on the top row as in the diagrams. '
                'Where the car, engine or generation changes a pin, it is outlined with a dashed border and the pin text says how. Wire colours differ between cars, so check your own harness before probing.</p>'
                f'<div class="plugmap" data-variant="{v}" data-variants="obd0mp,obd0dp"></div>'
                '<p class="src">Pin data, transcribed as text (the images are not reproduced): <a href="https://dodo-upgrades.nl/index.php/pinout-obd0/">Dodo Upgrades, OBD0 pinouts</a> (PM5 / P04 dual point, PM7 / PW0 multi-point), '
                '<a href="https://www.carrottoptuning.com/blogs/technical-details/obd0-ecu-pinout-oem">Carrot Top Tuning, OBD0 ECU pinout (OEM)</a> and the ClubCivic PM6 Si diagram (88-91 Civic / CRX Si). '
                'Where they differ, the pin text names both.</p>')
        plug_js = '<script src="../assets/plug.js"></script>'
    elif fam in ("obd0", "dpfi"):
        plug = ('<h2>Plug map</h2><div class="note">OBD0 ECUs use three connectors (A 18 pins, B 20, C 16), but pin assignments were collected only for the dual-point '
                '<a href="pm5.html">PM5 / P04</a> and the multi-point <a href="pm6.html">PM6</a> / <a href="pm7.html">PM7</a>. They may differ on this ECU, so no map is shown.</div>')
        plug_js = ""
    else:
        plug = ('<h2>Plug map</h2><div class="note">This ECU uses a different connector set from the OBD1 Civic / Integra one. '
                'No pinout has been collected for it yet, so no map is shown. The Civic / Integra map is on the <a href="p28.html">P28 page</a>.</div>')
        plug_js = ""
    hw = HW.get(code, "")
    body = (head(f"{code} ECU", 1) + f'<p class="crumb"><a href="../ecus.html">ECUs</a> › {esc(fam_title)}</p><h1>{code}</h1><p class="lead">{years} {esc(desc)} · {esc(extra)}</p>'
            + gal + "<h2>Summary</h2>" + dl + plug + hw
            + roms_section(code) + maps_section(code) + f'<h2>Credits</h2><p class="src">ECU list, photos, ROM files and RAM / ROM maps for {code}: PGMFI.ORG library, contributors credited on the original page (CC non-commercial share-alike).</p>')
    return body + tail(1, plug_js)

def index_page():
    out = [head("ECUs", 0), '<h1>ECUs</h1><p class="lead">Honda ECUs by family. The list, years and cars follow the PGMFI.ORG library page EcuFamilies; photos come from the library page of each ECU. P28 and P13 are the two boards documented in detail.</p>']
    out.append('<div class="filter"><input id="q" placeholder="Filter: P28, Prelude, D16Z6, VTEC…"></div>')
    for fam, title, blurb in FAMILIES:
        out.append(f'<h2 id="{fam}">{esc(title)}</h2><p class="src" style="font-size:.95rem">{esc(blurb)}</p><div class="ecugrid">')
        for rec in [r for r in E if r[1]==fam]:
            code, _, years, desc, extra, mcu = rec
            ph = PHOTOS.get(code.lower())
            img = f'<img src="{ph[0]["src"]}" alt="{code}" loading="lazy">' if ph else "no photo"
            out.append(f'<a class="ecucard" href="ecu/{code.lower()}.html" data-s="{esc((code+" "+years+" "+desc+" "+extra).lower())}"><div class="ph">{img}</div><div class="b"><b>{code}</b> <span class="tag">{years}</span><span class="d">{esc(desc)}<br>{esc(extra)}</span></div></a>')
        for code, d in LISTONLY.get(fam, []):
            if any(e[0]==code and e[1]==fam for e in E): continue
            out.append(f'<div class="ecucard nopage" data-s="{esc((code+" "+d).lower())}"><div class="ph">listed only</div><div class="b"><b>{code}</b><span class="d">{esc(d)}</span></div></div>')
        out.append("</div>")
    out.append('<h2>Source</h2><p class="src" style="font-size:.95rem">Family lists and ECU photos: PGMFI.ORG library (the original pgmfi.org TWiki). Content there is licensed non-commercial share-alike by its contributors; this site keeps that licence for the reused material (ECU list, photos, ROM files, RAM / ROM maps) and names the library page on every ECU.</p>')
    js = '<script>document.getElementById("q").oninput=e=>{const q=e.target.value.toLowerCase();document.querySelectorAll("[data-s]").forEach(x=>x.style.display=x.dataset.s.includes(q)?"":"none")}</script>'
    return "".join(out) + tail(0, js)

os.makedirs("ecu", exist_ok=True)
open("roms.html","w").write(roms_index())
for r in ROMS: open(f"roms/{r['slug']}.html","w").write(rom_page(r))
open("ecus.html","w").write(index_page())
for rec in E:
    open(f"ecu/{rec[0].lower()}.html","w").write(ecu_page(rec))
print("wrote", len(E), "ECU pages")
