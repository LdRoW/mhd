#!/usr/bin/env python3
"""Runs tests/formulas.test.js in V8 (pip install py-mini-racer). Exit code 1 on failure."""
import sys, os
from py_mini_racer import MiniRacer
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ctx = MiniRacer()
ctx.eval("var window=undefined; var self=this;")
ctx.eval(open(os.path.join(root, "assets/formulas-lib.js")).read().replace("typeof window!==\"undefined\"?window:this", "self"))
ctx.eval(open(os.path.join(root, "tests/formulas.test.js")).read().replace("typeof window!==\"undefined\"?window:this", "self"))
r = ctx.eval("JSON.stringify(self.HF_TESTS)")
import json
d = json.loads(r)
for f in d["fails"]:
    print("FAIL", f["name"], "got", f["got"], "want", f["want"])
print(f'{d["total"]-d["failed"]}/{d["total"]} passed')
sys.exit(1 if d["failed"] else 0)
