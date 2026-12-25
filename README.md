# mhd

Static site on Honda OBD1 ECUs: an ECU list with photos and plug maps, ROM / RAM breakdowns of the HTS 1.15 and Crome Gold firmwares, how the ECU works, formula labs and the datalog protocols. Plain HTML, CSS and JavaScript, no build step to view it.

```
index.html  ecus.html  firmware.html  how-it-works.html  formulas.html  datalog.html
ecu/*.html          one page per OBD1 ECU (generated): photos, plug map, ROM list, RAM / ROM map
roms.html, roms/*.html  index and one page per ROM image; roms/bin/ holds the binaries
firmware/hts.html   Honda Tuning Suite 1.15: ROM, calibration map, code index, RAM
firmware/crome.html Crome Gold: ROM, switch bytes, tables, RAM
assets/             style.css, site.js (header + "on this page" list), plug.js (plug map), fw.js, formulas-lib.js,
                    dtc.js (WebGL trouble-code explorer on firmware/hts.html; data in data/hts-dtc.js, hand-written;
                    model in data/engine-mesh.js, built from scripts/engine.sculta by scripts/build_engine.py), data/, img/ecu/
scripts/            build_ecus.py (ecus.html, ecu/*, roms.html, roms/*), prep_pgmfi.py (one-off import of ROMs and maps into roms.json / maps.json), build_data.py (assets/data/*.js from the reverse-engineering sources), build_engine.py (engine model, needs
                    Sculta: github.com/wrong-nebula/sculta)
tests/              formulas.test.js (runs in the browser on formulas.html, in node, or with tests/run.py)
```

Preview: `python3 -m http.server -d . 8000`. Tests: `python3 tests/run.py` (needs `pip install py-mini-racer`) or `node tests/formulas.test.js`.

Publish: repository Settings → Pages → Deploy from a branch → `main` / root (`.nojekyll` is present). All links are relative, so a project page works.

## Sources and licence of reused material
- ECU list, years, cars, photos, ROM images and RAM / ROM maps: PGMFI.ORG library, non-commercial share-alike; the pages credit it by name and do not link to it.
- Plug map pin data: Dodo Upgrades "OBD1 Pinouts" and a Pinterest pin "OBD1 ECU Pinout Schematics", transcribed as text.
