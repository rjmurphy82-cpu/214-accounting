import sys
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor, white
from reportlab.lib.utils import simpleSplit, ImageReader
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from content import CH

FD = "/usr/share/fonts/truetype/"
import glob
def f(name):
    return glob.glob(f"/usr/share/fonts/**/{name}", recursive=True)[0]
pdfmetrics.registerFont(TTFont("Disp", f("LiberationSansNarrow-Bold.ttf")))
pdfmetrics.registerFont(TTFont("Body", f("FiraSans-Regular.ttf")))
pdfmetrics.registerFont(TTFont("BodyB", f("FiraSans-SemiBold.ttf")))
pdfmetrics.registerFont(TTFont("BodyM", f("FiraSans-Medium.ttf")))

BROWN = HexColor("#3F2417"); ORANGE = HexColor("#E76728"); CREAM = HexColor("#F7EFE4")
INK = HexColor("#1E1E1E"); MUTED = HexColor("#6B5B52"); RULE = HexColor("#BFB2A8"); KEY = HexColor("#C4501A")
W, H = 612, 792
M = 34
LOGO = ImageReader("/home/claude/214-accounting/final-exam/hersey-husky.png")


def wrap(t, font, size, width):
    return simpleSplit(t, font, size, width)


class Page:
    def __init__(self, c, key):
        self.c, self.key = c, key

    # ---------- header ----------
    def header(self, ch):
        c = self.c
        top = H - M
        bh = 64
        c.setFillColor(BROWN); c.roundRect(M, top - bh, W - 2 * M, bh, 6, fill=1, stroke=0)
        c.setFillColor(ORANGE); c.rect(M, top - bh - 4, W - 2 * M, 4, fill=1, stroke=0)
        c.drawImage(LOGO, M + 10, top - bh + 8, width=43, height=48, mask="auto")
        x = M + 62
        c.setFillColor(ORANGE); c.setFont("BodyB", 8.5)
        c.drawString(x, top - 19, "HERSEY ACCOUNTING  |  HERSEY FINAL EXAM REVIEW")
        c.setFillColor(white)
        title = f"Chapter {ch['num']}: {ch['title']}"
        room = (W - M - 170 - 10) - x - 12
        size = 24
        while pdfmetrics.stringWidth(title, "Disp", size) > room:
            size -= 0.5
        c.setFont("Disp", size)
        c.drawString(x, top - 44, title)
        c.setFillColor(HexColor("#E9DCCF")); c.setFont("Body", 8.5)
        c.drawString(x, top - 57, "Example test problems  |  About 15 minutes")
        # name box (white so students can write in it)
        bw, bx = 170, W - M - 170 - 10
        c.setFillColor(white); c.roundRect(bx, top - bh + 10, bw, bh - 20, 4, fill=1, stroke=0)
        c.setFillColor(INK)
        if self.key:
            c.setFillColor(KEY); c.setFont("Disp", 20); c.drawCentredString(bx + bw / 2, top - 39, "ANSWER KEY")
        else:
            c.setFont("BodyB", 8.5)
            c.drawString(bx + 8, top - 28, "Name"); c.drawString(bx + 8, top - 47, "Period")
            c.setStrokeColor(RULE); c.setLineWidth(0.7)
            c.line(bx + 38, top - 29, bx + bw - 8, top - 29); c.line(bx + 38, top - 48, bx + 90, top - 48)
        return top - bh - 4

    def section(self, y, text):
        c = self.c
        c.setFillColor(ORANGE); c.setFont("Disp", 12.5)
        c.drawString(M, y - 13, text.upper())
        c.setStrokeColor(ORANGE); c.setLineWidth(1)
        tw = pdfmetrics.stringWidth(text.upper(), "Disp", 12.5)
        c.line(M + tw + 8, y - 9, W - M, y - 9)
        return y - 20

    # ---------- multiple choice ----------
    def mc(self, y, qs, draw=True):
        c = self.c
        colw = (W - 2 * M - 18) / 2
        rows = [qs[0:2], qs[2:4]]
        n = 0
        for row in rows:
            hmax = 0
            for k, (q, opts, ans) in enumerate(row):
                n += 1
                x = M + k * (colw + 18)
                lines = wrap(f"{n}. {q}", "BodyB", 9.3, colw)
                h = len(lines) * 11.5 + 2
                if draw:
                    c.setFillColor(INK); c.setFont("BodyB", 9.3)
                    for i, ln in enumerate(lines):
                        c.drawString(x, y - 10 - i * 11.5, ln)
                yy = y - h
                for j, o in enumerate(opts):
                    ol = wrap(o, "Body", 9, colw - 22)
                    if draw:
                        letter = "ABCD"[j]
                        cy = yy - 8
                        if self.key and j == ans:
                            c.setFillColor(KEY); c.circle(x + 7, cy + 3, 6.2, fill=1, stroke=0); c.setFillColor(white)
                        else:
                            c.setStrokeColor(RULE); c.setLineWidth(0.8); c.circle(x + 7, cy + 3, 6.2, fill=0, stroke=1); c.setFillColor(MUTED)
                        c.setFont("BodyB", 7.5); c.drawCentredString(x + 7, cy + 0.5, letter)
                        c.setFillColor(KEY if (self.key and j == ans) else INK); c.setFont("BodyM" if (self.key and j == ans) else "Body", 9)
                        for i, ln in enumerate(ol):
                            c.drawString(x + 18, cy - i * 10.5, ln)
                    yy -= 14 + (len(ol) - 1) * 10.5
                hmax = max(hmax, y - yy)
            y -= hmax + 6
        return y

    # ---------- problem parts ----------
    def para(self, y, text, x0, width, draw):
        lines = wrap(text, "Body", 9.2, width)
        if draw:
            self.c.setFillColor(INK); self.c.setFont("Body", 9.2)
            for i, ln in enumerate(lines):
                self.c.drawString(x0, y - 10 - i * 11.3, ln)
        return y - len(lines) * 11.3 - 3

    def keytext(self, x, y, t, size=9.5, right=None):
        c = self.c
        c.setFillColor(KEY); c.setFont("BodyB", size)
        if right is not None:
            c.drawRightString(right, y, t)
        else:
            c.drawString(x, y, t)

    def blanks(self, y, items, cols, letters, draw):
        c = self.c
        x0, width = M + 14, W - 2 * M - 14
        gap = 14
        colw = (width - gap * (cols - 1)) / cols
        rh = 21
        for i, (lab, ans) in enumerate(items):
            r, k = divmod(i, cols)
            x = x0 + k * (colw + gap)
            yy = y - r * rh - 15
            if draw:
                c.setFillColor(INK); c.setFont("BodyM", 9.2)
                c.drawString(x, yy, lab)
                lw = pdfmetrics.stringWidth(lab, "BodyM", 9.2)
                lineStart = x + lw + 6 if not letters else x + lw + 6
                lineEnd = x + colw if not letters else min(x + colw, lineStart + 34)
                if cols == 1:
                    lineEnd = min(x + colw, lineStart + 230)
                c.setStrokeColor(RULE); c.setLineWidth(0.8); c.line(lineStart, yy - 2, lineEnd, yy - 2)
                if self.key:
                    if letters or cols == 1:
                        self.keytext(lineStart + 4, yy, ans)
                    else:
                        self.keytext(0, yy, ans, right=lineEnd - 2)
        nrows = -(-len(items) // cols)
        return y - nrows * rh - 4

    def je(self, y, entries, draw):
        c = self.c
        x0, width = M + 14, W - 2 * M - 14
        lab_w = 64
        acct_x = x0 + lab_w
        dr_r, cr_r = x0 + width - 92, x0 + width - 6
        amt_w = 80
        rh = 16.5
        # column heads
        if draw:
            c.setFillColor(MUTED); c.setFont("BodyB", 7.5)
            c.drawString(acct_x + 2, y - 8, "ACCOUNT")
            c.drawRightString(dr_r, y - 8, "DEBIT"); c.drawRightString(cr_r, y - 8, "CREDIT")
        y -= 11
        for lab, rows in entries:
            long = len(lab) > 12
            if long:
                y = self.para(y, lab, x0, width, draw)
            for i, (a, dr, cr) in enumerate(rows):
                yy = y - rh
                if draw:
                    if i == 0 and not long:
                        c.setFillColor(INK); c.setFont("BodyM", 9); c.drawString(x0, yy + 4, lab)
                    c.setStrokeColor(RULE); c.setLineWidth(0.8)
                    c.line(acct_x, yy, dr_r - amt_w - 8, yy)
                    c.line(dr_r - amt_w + 6, yy, dr_r, yy)
                    c.line(cr_r - amt_w + 6, yy, cr_r, yy)
                    if self.key:
                        ind = 18 if cr and not dr else 0
                        self.keytext(acct_x + 2 + ind, yy + 4, a, 9.2)
                        if dr: self.keytext(0, yy + 4, dr, 9.2, right=dr_r - 2)
                        if cr: self.keytext(0, yy + 4, cr, 9.2, right=cr_r - 2)
                y = yy
            y -= 4
        return y - 2

    def grid(self, y, head, rows, widths, style, draw):
        c = self.c
        x0, width = M + 14, W - 2 * M - 14
        xs = [x0]
        for w_ in widths:
            xs.append(xs[-1] + w_ * width)
        labelcols = {0, 2} if style == "rec" else {0}
        rh, hh = 18, 16
        if draw:
            c.setFillColor(CREAM); c.rect(x0, y - hh, width, hh, fill=1, stroke=0)
            c.setFillColor(BROWN); c.setFont("BodyB", 8.3)
            for k, h_ in enumerate(head):
                if k in labelcols:
                    c.drawString(xs[k] + 5, y - 11.5, h_)
                else:
                    c.drawRightString(xs[k + 1] - 6, y - 11.5, h_)
        y -= hh
        for ri, row in enumerate(rows):
            yy = y - rh
            given_row = (style in ("rec", "op") and ri == 0)
            total_row = (style in ("rec", "op") and ri == len(rows) - 1)
            if draw:
                c.setStrokeColor(RULE); c.setLineWidth(0.6); c.line(x0, yy, x0 + width, yy)
                for k, cell in enumerate(row):
                    if k in labelcols:
                        c.setFillColor(INK); c.setFont("BodyB" if total_row else "Body", 9)
                        c.drawString(xs[k] + 5, yy + 5.5, cell)
                    elif cell == "":
                        continue
                    elif given_row:
                        c.setFillColor(INK); c.setFont("Body", 9); c.drawRightString(xs[k + 1] - 6, yy + 5.5, cell)
                    else:
                        c.setStrokeColor(RULE); c.setLineWidth(0.8)
                        c.line(xs[k] + 12, yy + 3, xs[k + 1] - 4, yy + 3)
                        if self.key:
                            self.keytext(0, yy + 5.5, cell, 9.2, right=xs[k + 1] - 6)
            y = yy
        if draw:
            c.setStrokeColor(BROWN); c.setLineWidth(1); c.line(x0, y, x0 + width, y)
        return y - 6

    def stmt(self, y, rows, draw):
        """Statement form: item lines (blank label + inner amount), totals (given label, outer amount)."""
        c = self.c
        x0, width = M + 14, W - 2 * M - 14
        inner_r, outer_r = x0 + width - 104, x0 + width - 6
        amt_w = 84
        rh = 16.6
        for row in rows:
            kind, lab, amt = (row + ("",))[:3]
            yy = y - (15 if kind == "h" else rh)
            if draw:
                if kind == "h":
                    c.setFillColor(BROWN); c.setFont("BodyB", 9.2); c.drawString(x0, yy + 4, lab)
                elif kind == "item":
                    c.setStrokeColor(RULE); c.setLineWidth(0.8)
                    c.line(x0 + 14, yy + 2, inner_r - amt_w - 14, yy + 2)
                    c.line(inner_r - amt_w + 6, yy + 2, inner_r, yy + 2)
                    if self.key:
                        self.keytext(x0 + 18, yy + 5, lab, 9.2)
                        self.keytext(0, yy + 5, amt, 9.2, right=inner_r - 2)
                else:
                    c.setFillColor(INK); c.setFont("BodyM", 9.2); c.drawString(x0 + 14, yy + 5, lab)
                    c.setStrokeColor(RULE); c.setLineWidth(0.8)
                    c.line(outer_r - amt_w + 6, yy + 2, outer_r, yy + 2)
                    if self.key:
                        self.keytext(0, yy + 5, amt, 9.2, right=outer_r - 2)
            y = yy
        return y - 4

    def problem(self, y, n, p, draw):
        c = self.c
        if draw:
            c.setFillColor(BROWN); c.circle(M + 6, y - 6.5, 7.5, fill=1, stroke=0)
            c.setFillColor(white); c.setFont("BodyB", 9); c.drawCentredString(M + 6, y - 9.6, str(n))
            c.setFillColor(BROWN); c.setFont("Disp", 12.5); c.drawString(M + 19, y - 11, p["t"])
        y -= 16
        y = self.para(y, p["p"], M + 14, W - 2 * M - 14, draw)
        for part in p["parts"]:
            kind = part[0]
            if kind == "blanks":
                items = part[1]
                cols = part[2] if len(part) > 2 else 2
                letters = part[3] if len(part) > 3 else False
                y = self.blanks(y, items, cols, letters, draw)
            elif kind == "je":
                y = self.je(y, part[1], draw)
            elif kind == "stmt":
                y = self.stmt(y, part[1], draw)
            elif kind == "grid":
                style = part[4] if len(part) > 4 else None
                y = self.grid(y, part[1], part[2], part[3], style, draw)
        return y

    def footer(self, ch):
        c = self.c
        c.setFillColor(MUTED); c.setFont("Body", 7.5)
        c.drawString(M, 22, "Hersey Accounting  |  Hersey Final Exam Review  |  Mr. Murphy")
        c.drawRightString(W - M, 22, f"Chapter {ch['num']}" + ("  |  Answer key" if self.key else ""))


def render(path, key):
    c = canvas.Canvas(path, pagesize=(W, H))
    c.setTitle("Hersey Final Exam Review: Chapter One-Pagers" + (" Answer Key" if key else ""))
    c.setAuthor("Mr. Murphy, Hersey Accounting")
    report = []
    for ch in CH:
        pg = Page(c, key)
        y = pg.header(ch) - 8
        y = pg.section(y, "Part 1: Multiple choice")
        y = pg.mc(y, ch["mc"])
        y = pg.section(y - 2, "Part 2: Problems")
        # measure problems, then spread spare room as work space
        hs = []
        for i, p in enumerate(ch["probs"]):
            hs.append(y - pg.problem(y, i + 1, p, draw=False))
        bottom = 36
        spare = (y - bottom) - sum(hs)
        report.append((ch["num"], round(spare), [round(h) for h in hs]))
        if spare < 0:
            print("OVERFLOW chapter", ch["num"], spare, file=sys.stderr)
        gap = max(spare, 0) / len(hs)
        for i, p in enumerate(ch["probs"]):
            y = pg.problem(y, i + 1, p, draw=True) - gap
        pg.footer(ch)
        c.showPage()
    c.save()
    return report


if __name__ == "__main__":
    import os
    os.makedirs("out", exist_ok=True)
    r = render("out/Hersey Final Exam Chapter One-Pagers.pdf", False)
    render("out/Hersey Final Exam Chapter One-Pagers Answer Key.pdf", True)
    for row in r:
        print(row)
