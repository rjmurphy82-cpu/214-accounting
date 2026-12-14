"""Write the iPad check-page data (same source as the printed answer key)."""
import json, sys
from content import CH

def items_for(part):
    kind = part[0]
    out = []
    if kind == "blanks":
        for lab, ans in part[1]:
            out.append({"k": "ans", "l": lab, "a": ans})
    elif kind == "je":
        for lab, rows in part[1]:
            out.append({"k": "je", "l": lab.rstrip(":"), "rows": [list(r) for r in rows]})
    elif kind == "grid":
        head, rows = part[1], part[2]
        style = part[4] if len(part) > 4 else None
        labelcols = {0, 2} if style == "rec" else {0}
        for ri, row in enumerate(rows):
            if style in ("rec", "op") and ri == 0:
                continue
            for k, cell in enumerate(row):
                if k in labelcols or cell == "":
                    continue
                lab = row[k - 1] if style == "rec" else (row[0] + (f" · {head[k]}" if len(head) > 2 else ""))
                out.append({"k": "ans", "l": lab, "a": cell})
    elif kind == "stmt":
        sec = None
        for r in part[1]:
            if r[0] == "h":
                sec = r[1]; out.append({"k": "h", "l": r[1]})
            elif r[0] == "item":
                out.append({"k": "line", "l": r[1], "a": r[2]})
            else:
                out.append({"k": "ans", "l": r[1], "a": r[2]})
    return out

data = []
for ch in CH:
    data.append({
        "num": ch["num"], "title": ch["title"],
        "mc": [{"q": q, "o": o, "a": a} for q, o, a in ch["mc"]],
        "probs": [{"t": p["t"], "p": p["p"], "h": p["h"],
                   "items": [it for part in p["parts"] for it in items_for(part)]} for p in ch["probs"]],
    })
open(sys.argv[1], "w").write("/* generated from the one-pager answer key source; do not edit by hand */\nwindow.OP_KEY=" + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n")
print("wrote", sys.argv[1], sum(len(it["items"]) for c in data for it in c["probs"]), "items")
