#!/usr/bin/env python3
"""WayWeGo Behance case study — pages 1 & 2 as Figma-editable SVG.
Editorial, story-driven layout. Black placeholders mark where the team's
own images go (named PLACEHOLDER-* for easy layer lookup in Figma)."""
import io, base64
from PIL import Image, ImageChops, ImageDraw, ImageFont

W = 1400; M = 80; CW = W - 2 * M
TOTAL_PAGES = "12"

REG = "fonts/Inter-Regular.ttf"
BOLD = "fonts/Inter-Bold.ttf"

MAROON = "#8f2c3e"; DEEP = "#651828"; DARK = "#4e1220"
SOFT = "#fdf2f3"; SOFT2 = "#f9e0e2"; BG = "#f8f4f3"; CARD = "#ffffff"
INK = "#2b2024"; BODY = "#4a3a3f"; SUB = "#5a4a4f"; MUTED = "#806d73"
LINE = "#eadbdc"; GREEN = "#047857"; GSOFT = "#ecfdf5"; GLINE = "#a7f3d0"
AMBER = "#b45309"; PINK = "#f0bfc4"; GRAY = "#d7ccce"; GRAY2 = "#b5a5a9"
PLACE = "#101010"

FS = 1.25; YS = 1.18
def _eff(size):
    return size * (FS if size < 40 else 1.08)

_fc = {}
def F(size, bold=False):
    k = (size, bold)
    if k not in _fc: _fc[k] = ImageFont.truetype(BOLD if bold else REG, max(8, int(_eff(size) * 2)))
    return _fc[k]
_meas = ImageDraw.Draw(Image.new("RGB", (8, 8)))
def tl(s, f): return _meas.textlength(s, font=f) / 2
def wrap(s, font, maxw):
    words, lines, cur = s.split(), [], ""
    for w_ in words:
        t = (cur + " " + w_).strip()
        if tl(t, font) <= maxw: cur = t
        else: lines.append(cur); cur = w_
    if cur: lines.append(cur)
    return lines
def hx(c):
    if isinstance(c, (tuple, list)): return tuple(c)
    c = c.lstrip("#"); return tuple(int(c[i:i+2], 16) for i in (0, 2, 4))
def blend(c1, c2, t):
    a, b = hx(c1), hx(c2)
    return "#%02x%02x%02x" % tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))
def esc(s):
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")

class SVG:
    def __init__(self, w, h=None):
        self.w = w; self.h = h; self.defs = []; self.body = []; self._g = 0; self._maxy = 0
    def _see(self, *ys):
        for v in ys:
            try: self._maxy = max(self._maxy, float(v))
            except (TypeError, ValueError): pass
    def g_open(self, name=None):
        if name: self.body.append(f'<g id="{esc(name)}">')
        else:
            self._g += 1; self.body.append("<g>")
    def g_close(self):
        self.body.append("</g>")
    def rect(self, x, y, w, h, r=0, fill=None, stroke=None, sw=1, opacity=None):
        self._see(y, float(y) + float(h) if h else y)
        a = f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}"'
        if r: a += f' rx="{r:.1f}"'
        if fill: a += f' fill="{fill}"'
        else: a += ' fill="none"'
        if stroke: a += f' stroke="{stroke}" stroke-width="{sw}"'
        if opacity: a += f' opacity="{opacity}"'
        self.body.append(a + "/>")
    def circle(self, cx, cy, r, fill=None, stroke=None, sw=1, opacity=None):
        self._see(float(cy) + float(r))
        a = f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r:.1f}"'
        if fill: a += f' fill="{fill}"'
        else: a += ' fill="none"'
        if stroke: a += f' stroke="{stroke}" stroke-width="{sw}"'
        if opacity: a += f' opacity="{opacity}"'
        self.body.append(a + "/>")
    def ellipse(self, cx, cy, rx, ry, fill=None, stroke=None, sw=1):
        a = f'<ellipse cx="{cx:.1f}" cy="{cy:.1f}" rx="{rx:.1f}" ry="{ry:.1f}"'
        if fill: a += f' fill="{fill}"'
        else: a += ' fill="none"'
        if stroke: a += f' stroke="{stroke}" stroke-width="{sw}"'
        self.body.append(a + "/>")
    def poly(self, pts, fill=None, stroke=None, sw=1):
        self._see(*[p[1] for p in pts])
        p = " ".join(f"{x:.1f},{y:.1f}" for x, y in pts)
        a = f'<polygon points="{p}"'
        if fill: a += f' fill="{fill}"'
        else: a += ' fill="none"'
        if stroke: a += f' stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="round"'
        self.body.append(a + "/>")
    def line(self, pts, stroke, sw=1):
        self._see(*[p[1] for p in pts])
        d = "M " + " L ".join(f"{x:.1f} {y:.1f}" for x, y in pts)
        self.body.append(f'<path d="{d}" fill="none" stroke="{stroke}" '
                         f'stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round"/>')
    def path(self, d, fill=None, stroke=None, sw=1):
        a = f'<path d="{d}"'
        if fill: a += f' fill="{fill}"'
        else: a += ' fill="none"'
        if stroke: a += f' stroke="{stroke}" stroke-width="{sw}"'
        a += '/>'
        self.body.append(a)
    def text(self, x, y, s, size, bold=False, fill="#000", anchor="start", spacing=None):
        size = _eff(size)
        ya = y + size * 0.75
        self._see(y)
        sp = f' letter-spacing="{spacing}"' if spacing else ""
        self.body.append(f'<text x="{x:.1f}" y="{ya:.1f}" font-family="Inter, \'Segoe UI\', Arial, sans-serif" '
                         f'font-size="{size}" font-weight="{700 if bold else 400}" fill="{fill}" '
                         f'text-anchor="{anchor}"{sp}>{esc(s)}</text>')
    def image(self, x, y, w, h, data):
        self._see(float(y) + float(h))
        b64 = base64.b64encode(data).decode()
        self.body.append(f'<image x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" '
                         f'preserveAspectRatio="none" href="data:image/png;base64,{b64}"/>')
    def grad(self, gid, stops):
        s = "".join(f'<stop offset="{o}" stop-color="{c}"/>' for o, c in stops)
        self.defs.append(f'<linearGradient id="{gid}" x1="0" y1="0" x2="0" y2="1">{s}</linearGradient>')
    def save(self, path, h=None):
        if h is None:
            h = int(self._maxy + 56)
        svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{self.w}" height="{h}" '
               f'viewBox="0 0 {self.w} {h}">'
               f'<defs>{"".join(self.defs)}</defs>'
               f'<rect width="{self.w}" height="{h}" fill="{BG}"/>'
               + "".join(self.body) + "</svg>")
        with open(path, "w") as f: f.write(svg)
        print("saved", path, len(svg) // 1024, "KB")

# ---------------------------------------------------------------- shared parts
def topbar(s, pill_text):
    s.g_open("Top bar")
    y = 30.68
    s.rect(M, y, 38, 38, 11, fill=MAROON)
    s.text(M + 19, y + 9, "W", 19, True, "#ffffff", anchor="middle")
    s.text(M + 52, y + 3, "WayWeGo", 18, True, DARK)
    s.text(M + 52, y + 25, "UI / UX CASE STUDY", 10.5, True, MUTED)
    f = F(12.5, True)
    tw = tl(pill_text, f)
    chip(s, W - M - tw - 20, y + 5, pill_text, 12.5, True, DARK, CARD, LINE)
    s.g_close()

def footer(s, y, title, sub):
    s.g_open("Page footer")
    fh = 96
    s.rect(M, y, CW, fh, 20, fill=DARK)
    s.text(M + 30, y + 22, title, 17, True, "#ffffff")
    s.text(M + 30, y + 52, sub, 13.5, False, blend("#ffffff", DARK, 0.25))
    s.g_close()
    return y + fh

def section_title(s, y, kicker, title, note=None):
    s.g_open("Section — " + title)
    chip(s, M, y, kicker, 11.5, True, MAROON, SOFT, SOFT2)
    yy = y + 38
    s.text(M, yy, title, 27, True, INK)
    if note:
        f = F(13.5)
        ny = yy + 8
        for l in wrap(note, f, 380):
            s.text(W - M, ny, l, 13.5, False, MUTED, anchor="end"); ny += 23.60
        s.g_close()
        return max(yy + 44, ny + 6)
    s.g_close()
    return yy + 44

def placeholder(s, x, y, w, h, label, hint):
    """Black box the team swaps with their own image (named layer in Figma)."""
    s.g_open("PLACEHOLDER — " + label)
    s.rect(x, y, w, h, 16, fill=PLACE)
    s.rect(x + 14, y + 14, w - 28, h - 28, 10, fill="none", stroke="#333333", sw=1.5)
    s.text(x + w / 2, y + h / 2 - 26, "YOUR IMAGE HERE", 14, True, "#8a8a8a", anchor="middle", spacing="3")
    s.text(x + w / 2, y + h / 2 + 4, label, 19, True, "#cfcfcf", anchor="middle")
    s.text(x + w / 2, y + h / 2 + 34, hint, 13.5, False, "#8a8a8a", anchor="middle")
    s.g_close()

def chip(s, x, y, s_, size, bold, fg, bg, outline=None, padx=12, pady=7):
    f = F(size, bold)
    w = tl(s_, f) + 2 * padx; h = size + 2 * pady
    s.rect(x, y, w, h, h / 2, fill=bg, stroke=outline, sw=1)
    s.text(x + padx, y + pady - 1, s_, size, bold, fg)
    return x + w

# ---------------------------------------------------------------- icons
def ic_car(s, cx, cy, w, body, roof, heads=(), wheel="#2b2024"):
    h = w * 0.30
    x0, x1 = cx - w / 2, cx + w / 2
    y0 = cy - h / 2
    rx0, rx1 = x0 + w * 0.16, x1 - w * 0.16
    ry = y0 - h * 0.52
    s.rect(x0, y0, w, h, h * 0.42, fill=body)
    s.poly([(x0 + w * 0.10, y0 + 2), (rx0, ry), (rx1, ry), (x1 - w * 0.10, y0 + 2)], fill=roof)
    wr = w * 0.115
    for wx in (x0 + w * 0.14, x1 - w * 0.14):
        s.circle(wx, y0 + h, wr, fill=wheel)
    n = len(heads)
    for i, c in enumerate(heads):
        hx_ = rx0 + (rx1 - rx0) * (i + 1) / (n + 1)
        s.circle(hx_, ry - h * 0.1 + w * 0.038, w * 0.038, fill=c)

def ic_heart(s, cx, cy, r, col):
    d = (f"M {cx:.1f} {cy+r*0.95:.1f} "
         f"C {cx-r*1.4:.1f} {cy+r*0.1:.1f}, {cx-r*1.05:.1f} {cy-r*0.95:.1f}, {cx-r*0.42:.1f} {cy-r*0.78:.1f} "
         f"C {cx-r*0.12:.1f} {cy-r*0.68:.1f}, {cx:.1f} {cy-r*0.42:.1f}, {cx:.1f} {cy-r*0.22:.1f} "
         f"C {cx:.1f} {cy-r*0.42:.1f}, {cx+r*0.12:.1f} {cy-r*0.68:.1f}, {cx+r*0.42:.1f} {cy-r*0.78:.1f} "
         f"C {cx+r*1.05:.1f} {cy-r*0.95:.1f}, {cx+r*1.4:.1f} {cy+r*0.1:.1f}, {cx:.1f} {cy+r*0.95:.1f} Z")
    s.path(d, fill=col)
    # ECG pulse line across the middle
    s.line([(cx-r*0.62, cy-r*0.02), (cx-r*0.22, cy-r*0.02), (cx-r*0.06, cy-r*0.38),
            (cx+r*0.12, cy+r*0.34), (cx+r*0.28, cy-r*0.14), (cx+r*0.62, cy-r*0.02)], "#ffffff", max(1.6, r*0.14))

def ic_leaf(s, cx, cy, r, col):
    s.ellipse(cx - r, cy - r * 0.75, r, r * 0.75, fill=col)
    s.line([(cx - r * 0.55, cy + r * 0.35), (cx + r * 0.55, cy - r * 0.35)], "#ffffff", 2.4)

def ic_clip(s, cx, cy, r, col):
    s.rect(cx - r * 0.75, cy - r * 0.85, r * 1.5, r * 1.8, 6, fill=col)
    s.rect(cx - r * 0.45, cy - r * 1.0, r * 0.9, r * 0.28, 4, fill=DEEP)
    for i, yy in enumerate([-0.35, 0.05, 0.45]):
        s.line([(cx - r * 0.45, cy + r * yy), (cx + r * (0.5 if i != 1 else 0.2), cy + r * yy)], "#ffffff", 3)

def ic_chat(s, cx, cy, r, col):
    s.rect(cx - r * 0.95, cy - r * 0.8, r * 1.9, r * 1.25, r * 0.35, fill=col)
    s.poly([(cx - r * 0.4, cy + r * 0.4), (cx - r * 0.05, cy + r * 0.4), (cx - r * 0.45, cy + r * 0.85)], fill=col)
    for dx in (-0.4, 0, 0.4):
        s.circle(cx + r * dx, cy - r * 0.2, 4, fill="#ffffff")

def ic_magnifier(s, cx, cy, r, col):
    s.circle(cx - r * 0.2, cy - r * 0.2, r * 0.55, stroke=col, sw=3.4)
    s.line([(cx + r * 0.3, cy + r * 0.3), (cx + r * 0.85, cy + r * 0.85)], col, 4)

def ic_target(s, cx, cy, r, col):
    s.circle(cx, cy, r, stroke=col, sw=3)
    s.circle(cx, cy, r * 0.45, stroke=col, sw=3)
    s.circle(cx, cy, 4, fill=col)

def ic_fishbone(s, cx, cy, r, col):
    s.line([(cx - r * 0.9, cy), (cx + r * 0.8, cy)], col, 3.4)
    s.poly([(cx + r * 0.8, cy - 7), (cx + r * 0.8, cy + 7), (cx + r * 1.05, cy)], fill=col)
    for dx, dy in [(-0.45, -0.55), (0.15, -0.55), (-0.45, 0.55), (0.15, 0.55)]:
        x1, y1 = cx + r * (dx + 0.3), cy + r * dy
        s.line([(cx + r * dx, cy), (x1, y1)], GRAY2, 3)
        s.line([(x1 - 12, y1), (x1 + 12, y1)], GRAY2, 3)

def ic_triangle(s, cx, cy, r, col):
    s.poly([(cx, cy - r * 0.8), (cx - r * 0.85, cy + r * 0.6), (cx + r * 0.85, cy + r * 0.6)],
           stroke=col, sw=3.4)
    for px, py in [(cx, cy - r * 0.8), (cx - r * 0.85, cy + r * 0.6), (cx + r * 0.85, cy + r * 0.6)]:
        s.circle(px, py, 6, fill=col)

def ic_grad_cap(s, cx, cy, r, col):
    s.poly([(cx, cy - r * 0.75), (cx + r * 1.15, cy - r * 0.15), (cx, cy + r * 0.45), (cx - r * 1.15, cy - r * 0.15)], fill=col)
    s.rect(cx - r * 0.62, cy - r * 0.05, r * 1.24, r * 0.77, 4, stroke=col, sw=2.6)
    s.line([(cx + r * 1.1, cy - r * 0.1), (cx + r * 1.1, cy + r * 0.75)], col, 2.6)

def ic_case(s, cx, cy, r, col):
    s.rect(cx - r, cy - r * 0.55, 2 * r, r * 1.3, 6, fill=col)
    s.rect(cx - r * 0.3, cy - r * 0.9, r * 0.6, r * 0.45, 3, stroke=col, sw=2.6)
    s.line([(cx - r, cy + r * 0.1), (cx + r, cy + r * 0.1)], "#ffffff", 2.4)

def ic_down(s, cx, cy, r, col):
    s.line([(cx, cy - r * 0.8), (cx, cy + r * 0.45)], col, 3.2)
    s.poly([(cx - r * 0.5, cy + r * 0.15), (cx + r * 0.5, cy + r * 0.15), (cx, cy + r * 0.75)], fill=col)
    s.line([(cx - r * 0.75, cy + r * 0.95), (cx + r * 0.75, cy + r * 0.95)], col, 3.2)

def ic_clock(s, cx, cy, r, col):
    s.circle(cx, cy, r, stroke=col, sw=3)
    s.line([(cx, cy - r * 0.45), (cx, cy), (cx + r * 0.4, cy + r * 0.3)], col, 3)

def ic_crown(s, cx, cy, r, col):
    s.poly([(cx - r, cy + r * 0.7), (cx - r, cy - r * 0.4), (cx - r * 0.45, cy + r * 0.05),
            (cx, cy - r * 0.7), (cx + r * 0.45, cy + r * 0.05), (cx + r, cy - r * 0.4),
            (cx + r, cy + r * 0.7)], fill=col)

def ic_jam(s, cx, cy, r, col, col2):
    ic_car(s, cx - r * 0.62, cy + r * 0.35, r * 0.85, col, DEEP)
    ic_car(s, cx + r * 0.62, cy + r * 0.35, r * 0.85, col2, "#c8757f")
    for pts in [((cx - r * 0.95, cy - r * 0.65), (cx - r * 0.55, cy - r * 0.65)),
                ((cx - r * 0.75, cy - r * 0.95), (cx - r * 0.75, cy - r * 0.45)),
                ((cx + r * 0.35, cy - r * 0.65), (cx + r * 0.75, cy - r * 0.65)),
                ((cx + r * 0.55, cy - r * 0.95), (cx + r * 0.55, cy - r * 0.45))]:
        s.line(pts, AMBER, 3)

def ic_cloud(s, cx, cy, r, col):
    s.ellipse(cx - r * 0.5, cy + r * 0.22, r * 0.45, r * 0.38, fill=col)
    s.ellipse(cx, cy - r * 0.25, r * 0.55, r * 0.6, fill=col)
    s.ellipse(cx + r * 0.45, cy + r * 0.12, r * 0.5, r * 0.48, fill=col)
    s.rect(cx - r * 0.9, cy + r * 0.15, r * 1.8, r * 0.47, r * 0.24, fill=col)
    s.line([(cx - r * 0.1, cy + r * 0.5), (cx + r * 0.45, cy - r * 0.1)], "#ffffff", 2.6)

# ================================================================ PAGE 1
# pages 1-2 live in render_v1.py (original design)

# ================================================================ PAGE 3
def face(s, cx, cy, r, mood, col):
    """Simple mood face: mood -1 (frustrated) .. +1 (delighted)."""
    s.circle(cx, cy, r, fill="#ffffff", stroke=col, sw=2.5)
    for ex in (-0.35, 0.35):
        s.circle(cx + r*ex, cy - r*0.25, r*0.11, fill=col)
    pts = []
    for t in [i/8 for i in range(9)]:
        dx = -0.5*r + r*t
        dy = cy + r*0.38 + mood*r*0.42 * (4*t*(1-t))
        pts.append((cx+dx, dy))
    s.line(pts, col, 2.5)

def page3():
    s = SVG(W)
    y = 0.00
    topbar(s, "Persona · Meet Ethan")

    # ---- hero
    y = 103.84
    hh = 400
    s.g_open("Hero band")
    s.grad("hero3", [("0", DARK), ("0.55", "#761f31"), ("1", MAROON)])
    s.rect(M, y, CW, hh, 24, fill="url(#hero3)")
    s.circle(W - 130, y + hh / 2, 190, fill="#ffffff", opacity=0.04)
    cx0 = M + 36
    chip(s, cx0, y + 38, "03  ·  PERSONA & JOURNEY", 12, True, "#ffffff",
         blend("#ffffff", DEEP, 0.86), blend("#ffffff", DEEP, 0.72))
    s.text(cx0, y + 88, "Meet Ethan.", 48, True, "#ffffff")
    s.text(cx0, y + 144, "Design for him.", 48, True, PINK)
    f = F(16)
    yy = y + 212
    for l in wrap("Fifty surveys and ten interviews later, the same person kept appearing in the data. So we gave that person a name, a face and a Monday morning — and designed every screen that follows to survive his commute.", f, 940):
        s.text(cx0, yy, l, 16, False, blend("#ffffff", DEEP, 0.12)); yy += 29.50
    yy += 18.88
    px = cx0
    for ptext in ["Cooper's method", "8 user stories", "6-stage journey"]:
        fx = F(12.5, True); pw = tl(ptext, fx) + 24
        s.rect(px, yy, pw, 34, 17, fill=blend("#ffffff", DEEP, 0.87), stroke=blend("#ffffff", DEEP, 0.78), sw=1)
        s.text(px + 12, yy + 8, ptext, 12.5, True, "#ffffff")
        px += pw + 10
    s.g_close()
    y += hh + 40.12

    # ---- persona card
    y = section_title(s, y, "THE PERSONA", "Ethan, in one card",
                      "Built with Cooper's goal-directed method: one archetypal user, designed for relentlessly.")
    s.g_open("Persona card")
    ch_= 554.60
    s.rect(M, y, CW, ch_, 26, fill=CARD, stroke=LINE, sw=1)
    s.rect(M, y, 6, ch_, 3, fill=MAROON)
    # left identity block
    lx = M + 44
    s.circle(lx + 55, y + 76, 55, fill=SOFT, stroke=SOFT2, sw=2)
    s.text(lx + 55, y + 58, "EK", 34, True, MAROON, anchor="middle")
    s.text(lx, y + 162, "Ethan Kapoor", 27, True, INK)
    f = F(14.5)
    yy = y + 200
    for l in ["21 · Computer Science student,", "Middlesex University Dubai",
              "Lives in Sharjah · 35 km to campus", "Valid UAE driving licence"]:
        s.text(lx, yy, l, 14.5, False, SUB); yy += 27.14
    yy += 16.52
    px = lx
    for ptxt in ["Phone-first", "Plans Sundays", "Part-time job"]:
        fxx = F(12.5, True); pw = tl(ptxt, fxx) + 24
        s.rect(px, yy, pw, 30, 15, fill=BG, stroke=LINE, sw=1)
        s.text(px + 12, yy + 8, ptxt, 12.5, True, DARK)
        px += pw + 10
    # quote under identity
    qy = yy + 44
    s.rect(lx, qy, 30, 3, fill=MAROON)
    f = F(15.5)
    yy = qy + 22
    for l in wrap("\u201CI don't mind sharing my car. I mind paying for the whole trip alone — and arriving tired anyway.\u201D", f, 380):
        s.text(lx, yy, l, 15.5, True, DARK); yy += 28.32
    # middle: goals
    gx = lx + 440
    s.text(gx, y + 42, "GOALS", 12, True, GREEN, spacing="2")
    goals = [
        "Get to campus on time, without the day",
        "starting inside a traffic jam",
        "Keep the monthly fuel budget alive",
        "Know who he rides with before booking",
        "Make the commute hours feel worth it",
    ]
    gy = y + 78
    for g in goals:
        if g.startswith(("Get", "Keep", "Know", "Make")):
            s.circle(gx + 9, gy + 10, 9, fill=GSOFT)
            s.text(gx + 5, gy + 4, "✓", 12, True, GREEN)
            off = 26
        else:
            off = 20
        s.text(gx + off, gy, g, 14.5, False, BODY)
        gy += 28.32
    gy += 30.68
    s.text(gx, gy, "MOTIVATIONS", 12, True, GREEN, spacing="2")
    gy += 40.12
    px = gx
    for mot in ["Save money", "Green that pays back", "Good company", "Control & safety"]:
        fxx = F(12.5, True); pw = tl(mot, fxx) + 24
        if px + pw > M + CW - 40:
            px = gx; gy += 47.20
        s.rect(px, gy, pw, 32, 16, fill=GSOFT, stroke=GLINE, sw=1)
        s.text(px + 12, gy + 9, mot, 12.5, True, GREEN)
        px += pw + 10
    # right: frustrations
    fx = gx + 420
    s.text(fx, y + 42, "FRUSTRATIONS", 12, True, MAROON, spacing="2")
    frs = [
        "Driving alone five days a week — and",
        "paying the full petrol bill for it",
        "Buses: crowded, slow, never door-to-door",
        "Carpool WhatsApp groups: no trust,",
        "no structure, no backup plan",
        "Apps that move people, not people",
        "with music, A/C and no-smoking needs",
    ]
    fy = y + 78
    for fr in frs:
        if fr.startswith(("Driving", "Buses", "Carpool", "Apps")):
            s.circle(fx + 9, fy + 10, 9, fill=SOFT)
            s.text(fx + 5, fy + 3, "✗", 12, True, MAROON)
            off = 26
        else:
            off = 20
        s.text(fx + off, fy, fr, 14.5, False, BODY)
        fy += 28.32
    s.g_close()
    y += ch_ + 54.28

    # ---- how ethan was built + placeholder
    s.g_open("How the persona was built")
    row_h= 295.00
    phw = 430
    placeholder(s, W - M - phw, y, phw, row_h,
                "Persona board", "Your Miro export — replace this box in Figma")
    bw_ = CW - phw - 40
    s.text(M, y + 8, "HOW ETHAN WAS BUILT", 12.5, True, MAROON, spacing="2")
    build = [
        ("50 surveys", "quantitative clustering in Excel"),
        ("10 interviews", "transcribed, coded by behaviour"),
        ("One archetypal user", "goals, pains, motivations fused"),
        ("Design for Ethan", "if it works for him, it scales"),
    ]
    byy = y + 44
    bw2 = (bw_ - 3 * 46) / 4
    for i, (t1, t2) in enumerate(build):
        x0 = M + i * (bw2 + 46)
        s.rect(x0, byy, bw2, 168, 18, fill=CARD, stroke=LINE, sw=1)
        s.text(x0 + 20, byy + 22, str(i + 1), 24, True, PINK)
        ly = byy + 58
        for l in wrap(t1, F(15, True), bw2 - 36):
            s.text(x0 + 20, ly, l, 15, True, INK); ly += 24.78
        ly += 4.72
        for l in wrap(t2, F(13), bw2 - 36):
            s.text(x0 + 20, ly, l, 13, False, MUTED); ly += 21.24
        if i < 3:
            s.line([(x0 + bw2 + 8, byy + 84), (x0 + bw2 + 34, byy + 84)], SOFT2, 3)
            s.poly([(x0 + bw2 + 30, byy + 78), (x0 + bw2 + 42, byy + 84), (x0 + bw2 + 30, byy + 90)], fill=SOFT2)
    s.text(M, y + row_h + 18, "Goal-directed design (Cooper): we didn't design for \u201Cusers\u201D — we designed for Ethan, then checked it against every story.", 14, False, MUTED)
    s.g_close()
    y += row_h + 77.88

    # ---- monday scenario band
    s.g_open("A Monday in Ethan's life")
    bh2= 224.20
    s.rect(M, y, CW, bh2, 24, fill=SOFT, stroke=SOFT2, sw=1)
    s.text(M + 40, y + 34, "A MONDAY IN ETHAN'S LIFE", 12.5, True, MAROON, spacing="2")
    f = F(16.5)
    yy = y + 68
    for l in wrap("Sunday night, Ethan prices the week's petrol and sighs. Monday 7:20, he's on the app: "
                  "Sharjah to campus, 9 AM class, music and A/C. By 7:26 he's matched with a third-year "
                  "design student in a maroon sedan. By 8:55 he's scanned a QR, split a fare three ways, "
                  "and earned his first eco credits. This is the journey we mapped — one he'd actually take.", f, CW - 96):
        s.text(M + 40, yy, l, 16.5, False, BODY); yy += 31.86
    s.g_close()
    y += bh2 + 66.08

    # ---- user stories
    y = section_title(s, y, "USER STORIES", "From Ethan's world, eight promises",
                      "Every story is tied to an objective from page 01. If a story didn't serve an objective, it didn't make the cut.")
    s.g_open("User stories")
    stories = [
        ("01", "rider", "As a rider, I want to search rides by route, date, time and seats —",
         "so planning my week takes minutes, not mornings.", "Objectives 1 · 7"),
        ("02", "rider", "As a rider, I want to see the car, preferences and rating before I request —",
         "so I know exactly what I'm signing up for.", "Objective 4"),
        ("03", "rider", "As a rider, I want to pay from the wallet with the fare split shown —",
         "so there's no cash awkwardness in the car.", "Objective 3"),
        ("04", "driver", "As a driver, I want to post my trip with seats and a fair price —",
         "so my empty seats never commute empty again.", "Objective 5"),
        ("05", "driver", "As a driver, I want to accept or decline each request myself —",
         "so I always choose who sits in my car.", "Objectives 4 · 5"),
        ("06", "both", "As a user, I want chat and updates before pickup —",
         "so nobody waits at the wrong gate.", "Objective 6"),
        ("07", "both", "As a user, I want boarding verified with a quick QR scan —",
         "so pickups take seconds, not explanations.", "Objective 6"),
        ("08", "both", "As a user, I want my CO₂ saved and eco credits visible —",
         "so going green isn't just feel-good, it pays back.", "Objective 8"),
    ]
    gw = (CW - 28) / 2; gh2= 184.08
    role_col = {"rider": (MAROON, SOFT, SOFT2), "driver": (GREEN, GSOFT, GLINE), "both": (DARK, BG, LINE)}
    for i, (num, role, line1, line2, obj) in enumerate(stories):
        x0 = M + (i % 2) * (gw + 28); y0 = y + (i // 2) * (gh2 + 23.60)
        col, cbg, cln = role_col[role]
        s.rect(x0, y0, gw, gh2, 18, fill=CARD, stroke=LINE, sw=1)
        s.text(x0 + 26, y0 + 18, num, 22, True, PINK)
        tf = F(11.5, True); twd = tl(role.upper(), tf) + 22
        s.rect(x0 + 26 + tl(num, F(22, True)) + 18, y0 + 20, twd, 26, 13, fill=cbg, stroke=cln, sw=1)
        s.text(x0 + 26 + tl(num, F(22, True)) + 29, y0 + 25, role.upper(), 11.5, True, col, spacing="1")
        ly = y0 + 62
        for l in wrap(line1, F(15), gw - 52):
            s.text(x0 + 26, ly, l, 15, False, INK); ly += 25.96
        ly += 2.36
        for l in wrap(line2, F(14), gw - 52):
            s.text(x0 + 26, ly, l, 14, False, SUB); ly += 23.60
        fxx = F(11, True); ow_ = tl(obj, fxx) + 22
        s.rect(x0 + 26, y0 + gh2 - 38, ow_, 24, 12, fill=BG, stroke=LINE, sw=1)
        s.text(x0 + 37, y0 + gh2 - 34, obj, 11, True, MUTED)
    s.g_close()
    y += 4.72 * (gh2 + 23.60) + 51.92

    # ---- journey map
    y = section_title(s, y, "JOURNEY MAP", "Ethan's Monday, end to end",
                      "What he does, what he thinks, how he feels — and where WayWeGo earns its place in his week.")
    s.g_open("Journey map")
    jw = (CW - 56) / 3; jh= 389.40
    stages = [
        ("STAGE 01 · SUNDAY NIGHT", "The dread", -0.8, AMBER, "Annoyed",
         "Checks the week ahead: classes, work shifts, traffic guesswork. Prices the month's petrol in his head.",
         "\u201CThere has to be a cheaper way to do this five times a week.\u201D",
         "WayWeGo lets him schedule the whole week in advance.", "Objective 2"),
        ("STAGE 02 · MONDAY 7:20", "The search", 0.1, GRAY2, "Curious",
         "Opens the app. Sets Sharjah → campus, 9 AM class, one seat, vibe: music + strong A/C.",
         "\u201CLet's see who's actually going my way today.\u201D",
         "Search matches route, time, seats and vibe — not just distance.", "Objectives 1 · 7"),
        ("STAGE 03 · THE MATCH", "The shortlist", 0.5, GREEN, "Relieved",
         "Compares matches: car photo, preference icons, driver rating, exact fare split. Picks one.",
         "\u201CSame music taste, decent rating, half the petrol cost.\u201D",
         "Matches show the human first — car, preferences, price.", "Objective 4"),
        ("STAGE 04 · THE BOOKING", "The handshake", 0.7, GREEN, "Happy",
         "Sends one request. Driver accepts. Wallet pays the split; chat fixes the pickup gate.",
         "\u201CAccepted in a minute. Gate 3 — no endless texting.\u201D",
         "Request → accept → chat, all in one thread.", "Objective 6"),
        ("STAGE 05 · THE RIDE", "The carpool", 1.0, GREEN, "Loving it",
         "QR scanned at pickup in seconds. Two other students, music on, fare split automatically.",
         "\u201CHalf the cost, none of the driving stress.\u201D",
         "QR boarding and silent wallet settlement.", "Objectives 3 · 6"),
        ("STAGE 06 · ARRIVAL", "The reward", 1.0, GREEN, "Proud",
         "Rates the driver. Opens the app: CO₂ saved, eco credits earned, streak intact.",
         "\u201CSaved money — and the planet pinged me for it.\u201D",
         "Every shared trip pays back in eco credits.", "Objective 8"),
    ]
    for i, (kick, title, mood, mcol, moodw, doing, think, ans, obj) in enumerate(stages):
        x0 = M + (i % 3) * (jw + 28); y0 = y + (i // 3) * (jh + 66.08)
        s.rect(x0, y0, jw, jh, 20, fill=CARD, stroke=LINE, sw=1)
        s.rect(x0, y0, jw, 5, 2, fill=mcol)
        s.text(x0 + 24, y0 + 22, kick, 11, True, MAROON, spacing="1")
        s.text(x0 + 24, y0 + 50, title, 20, True, INK)
        face(s, x0 + jw - 58, y0 + 52, 26, mood, mcol)
        s.text(x0 + jw - 58, y0 + 92, moodw, 10.5, True, mcol, anchor="middle")
        s.text(x0 + 24, y0 + 96, "DOING", 10.5, True, MUTED, spacing="2")
        ly = y0 + 118
        for l in wrap(doing, F(13.5), jw - 120):
            s.text(x0 + 24, ly, l, 13.5, False, BODY); ly += 22.42
        ly += 9.44
        s.text(x0 + 24, ly, "THINKING", 10.5, True, MUTED, spacing="2")
        ly += 25.96
        for l in wrap(think, F(13.5), jw - 48):
            s.text(x0 + 24, ly, l, 13.5, True, DARK); ly += 22.42
        ly += 11.80
        s.text(x0 + 24, ly, "OUR ANSWER", 10.5, True, MAROON, spacing="2")
        ly += 25.96
        for l in wrap(ans, F(13.5), jw - 48):
            s.text(x0 + 24, ly, l, 13.5, False, SUB); ly += 22.42
        fxx = F(11, True); ow_ = tl(obj, fxx) + 22
        s.rect(x0 + 24, y0 + jh - 42, ow_, 26, 13, fill=SOFT)
        s.text(x0 + 35, y0 + jh - 36, obj, 11, True, MAROON)
    # connector between rows
    ry = y + jh + 24
    s.text(W / 2, ry, "the same Monday, continued", 13, True, MUTED, anchor="middle")
    s.line([(W / 2 - 180, ry + 22), (W / 2 + 180, ry + 22)], SOFT2, 3)
    s.poly([(W / 2 - 180, ry + 16), (W / 2 - 196, ry + 22), (W / 2 - 180, ry + 28)], fill=SOFT2)
    s.g_close()
    y += 2.36 * (jh + 66.08) + 35.40
    footer(s, y, "Ethan\u2019s world, mapped end to end.", "Next — turning Ethan\u2019s stories into screens: features & information architecture.")
    s.save("behance/section3.svg")

page3()

# ---------------------------------------------------------------- extra icons
def car_ic(s, cx, cy, r, col):
    ic_car(s, cx, cy, r * 3.0, col, DEEP)

def ic_wallet(s, cx, cy, r, col):
    s.rect(cx - r, cy - r * 0.65, 2 * r, r * 1.3, 5, fill=col)
    s.rect(cx - r * 0.25, cy - r * 0.2, r * 0.75, r * 0.42, 3, fill="#ffffff")
    s.circle(cx + r * 0.32, cy, 3.4, fill=col)

def ic_qr(s, cx, cy, r, col):
    q = r * 0.62
    for dx in (-1, 1):
        for dy in (-1, 1):
            if dx == 1 and dy == 1: continue
            s.rect(cx + dx * r - q / 2 - (0 if dx < 0 else q * 0.0), cy + dy * r - q / 2, q, q, 2, fill=col)
            s.rect(cx + dx * r - q * 0.22, cy + dy * r - q * 0.22, q * 0.44, q * 0.44, 1.5, fill=BG)
    for dx, dy in [(-0.1, 0.45), (0.25, 0.5), (0.5, 0.28), (0.3, 0.0), (0.15, 1.0), (0.5, 0.8)]:
        s.circle(cx + dx * r, cy + dy * r - r * 0.62 + r * 0.31, 3.2, fill=col)

def ic_star(s, cx, cy, r, col):
    import math
    pts = []
    for i in range(10):
        ang = -math.pi / 2 + i * math.pi / 5
        rad = r if i % 2 == 0 else r * 0.45
        pts.append((cx + rad * math.cos(ang), cy + rad * math.sin(ang)))
    s.poly(pts, fill=col)

# ================================================================ PAGE 4
def page4():
    s = SVG(W)
    y = 0.00
    topbar(s, "Features & IA · Blueprint")

    # ---- hero
    y = 103.84
    hh = 400
    s.g_open("Hero band")
    s.grad("hero4", [("0", DARK), ("0.55", "#761f31"), ("1", MAROON)])
    s.rect(M, y, CW, hh, 24, fill="url(#hero4)")
    s.circle(W - 130, y + hh / 2, 190, fill="#ffffff", opacity=0.04)
    cx0 = M + 36
    chip(s, cx0, y + 38, "04  ·  FEATURES & IA", 12, True, "#ffffff",
         blend("#ffffff", DEEP, 0.86), blend("#ffffff", DEEP, 0.72))
    s.text(cx0, y + 88, "From insights", 48, True, "#ffffff")
    s.text(cx0, y + 144, "to blueprint.", 48, True, PINK)
    f = F(16)
    yy = y + 212
    for l in wrap("Research gave us requirements. Features gave them a shape. Information architecture gave them a home — every recurring pain point, organised into an app a stressed student could navigate at 7:20 in the morning.", f, 940):
        s.text(cx0, yy, l, 16, False, blend("#ffffff", DEEP, 0.12)); yy += 29.50
    yy += 18.88
    px = cx0
    for ptext in ["6 features, each with a receipt", "3 role flows", "1 sitemap"]:
        fx = F(12.5, True); pw = tl(ptext, fx) + 24
        s.rect(px, yy, pw, 34, 17, fill=blend("#ffffff", DEEP, 0.87), stroke=blend("#ffffff", DEEP, 0.78), sw=1)
        s.text(px + 12, yy + 8, ptext, 12.5, True, "#ffffff")
        px += pw + 10
    s.g_close()
    y += hh + 40.12

    # ---- feature generation
    y = section_title(s, y, "FEATURE GENERATION", "Six features earned their place",
                      "No feature made it in without a receipt: the research finding behind it, and the hypotheses it serves.")
    s.g_open("Feature cards")
    feats = [
        (car_ic, MAROON, "Booking rides",
         "Search by route, date, time and seats — request, pay, done.",
         "because matching is everything", "H1 · H2 · H3 · H7"),
        (ic_heart, MAROON, "Preferences",
         "Music, A/C, chatting, luggage, no smoking — set once, honoured every ride.",
         "because comfort unlocks sharing", "H4"),
        (ic_wallet, MAROON, "Wallet",
         "Top up, save cards, split fares — automatic charges and refunds.",
         "because cash kills carpooling", "H3 · H4"),
        (ic_crown, GREEN, "W Rewards",
         "Points from every shared trip, redeemable on future rides.",
         "because green needs payback", "H8"),
        (ic_leaf, GREEN, "Sustainability",
         "CO₂ saved per trip, a monthly savings graph, full ride history.",
         "because impact must be seen", "H8"),
        (ic_chat, GREEN, "Chats & updates",
         "Coordinate pickup, live ride status, notifications in one thread.",
         "because pickups need coordination", "H6"),
    ]
    fw = (CW - 48) / 3; fh_= 257.24
    for i, (ic, col, t1, t2, why, hyps) in enumerate(feats):
        x0 = M + (i % 3) * (fw + 24); y0 = y + (i // 3) * (fh_ + 25.96)
        s.rect(x0, y0, fw, fh_, 20, fill=CARD, stroke=LINE, sw=1)
        s.rect(x0, y0, fw, 4, 2, fill=col)
        s.rect(x0 + 26, y0 + 26, 52, 52, 15, fill=SOFT if col == MAROON else GSOFT)
        ic(s, x0 + 52, y0 + 52, 20, col)
        s.text(x0 + 92, y0 + 44, t1, 20, True, INK)
        ly = y0 + 96
        for l in wrap(t2, F(14.5), fw - 52):
            s.text(x0 + 26, ly, l, 14.5, False, BODY); ly += 24.78
        ly += 7.08
        s.rect(x0 + 26, ly, 3, 38, 1.5, fill=col)
        ly += 3.54
        for l in wrap(why, F(13, True), fw - 60):
            s.text(x0 + 40, ly, l, 13, True, DARK); ly += 21.24
        fxx = F(11.5, True); hw = tl(hyps, fxx) + 22
        s.rect(x0 + 26, y0 + fh_ - 40, hw, 26, 13, fill=BG, stroke=LINE, sw=1)
        s.text(x0 + 37, y0 + fh_ - 34, hyps, 11.5, True, col)
    s.g_close()
    y += 2.36 * (fh_ + 25.96) + 47.20

    # ---- driver side
    s.g_open("Driver side")
    s.text(M, y, "AND THE OTHER SIDE OF THE APP", 12.5, True, MAROON, spacing="2")
    s.text(M, y + 26, "Drivers got their own quiet power", 24, True, INK)
    dyy = y + 66
    drivers = [
        (car_ic, "Post a trip", "route, seats, fair price"),
        (ic_target, "Accept or decline", "every rider, chosen personally"),
        (ic_qr, "Start with a scan", "rider QRs verified in seconds"),
        (ic_star, "Rate & earn", "ratings and earnings after drop-off"),
    ]
    dw = (CW - 72) / 4; dh = 150
    for i, (ic, t1, t2) in enumerate(drivers):
        x0 = M + i * (dw + 24)
        s.rect(x0, dyy, dw, dh, 18, fill=CARD, stroke=LINE, sw=1)
        s.rect(x0 + 24, dyy + 24, 46, 46, 13, fill=SOFT)
        ic(s, x0 + 47, dyy + 47, 17, MAROON)
        ly = dyy + 84
        for l in wrap(t1, F(15.5, True), dw - 44):
            s.text(x0 + 24, ly, l, 15.5, True, INK); ly += 23.60
        ly += 2.36
        for l in wrap(t2, F(12.5), dw - 44):
            s.text(x0 + 24, ly, l, 12.5, False, MUTED); ly += 20.06
    s.g_close()
    y = dyy + dh + 61.36

    # ---- IA tree
    y = section_title(s, y, "INFORMATION ARCHITECTURE", "One app, two roles, no dead ends",
                      "The blueprint every screen — mid-fi prototype and coded build — still follows. Drawn once, argued over, kept.")
    s.g_open("IA — sitemap")
    # onboarding bar
    bar_w = 900; bar_x = W/2 - bar_w/2
    s.rect(bar_x, y, bar_w, 64, 16, fill=DARK)
    s.text(W/2, y + 20, "SIGN UP / LOG IN", 12.5, True, PINK, anchor="middle", spacing="2")
    s.text(W/2, y + 44, "choose role  →  account details  →  comfort preferences  →  review & done", 15, False, "#ffffff", anchor="middle")
    # arrows down to three columns
    colw3 = (CW - 56) / 3
    heads = [("HOME", DARK, "your day at a glance"),
             ("RIDE", MAROON, "find, book, go"),
             ("DRIVE", GREEN, "post, pick, earn")]
    hy = y + 64 + 56
    for i, (h, c, sub) in enumerate(heads):
        hx0 = M + i * (colw3 + 28) + colw3/2
        s.line([(W/2, y + 64), (W/2, y + 84)], GRAY2, 2)
        s.line([(hx0, y + 84), (hx0, hy - 10)], GRAY2, 2)
        s.line([(W/2, y + 84), (hx0, y + 84)], GRAY2, 2)
        s.poly([(hx0 - 7, hy - 12), (hx0 + 7, hy - 12), (hx0, hy)], fill=GRAY2)
    # columns
    flows = [
        ["Upcoming rides", "Contribution banner", "Menu — everything below", "Settings & theme"],
        ["Search — route, time, vibe", "Matches for you", "Ride details & fare split", "Confirm & pay", "Live ride + QR"],
        ["Post a trip", "Ride requests — accept / decline", "Start ride — scan QRs", "Ratings & earnings"],
    ]
    col_h = 0
    box_h = 52; box_gap = 12; head_h = 46
    for i, flow in enumerate(flows):
        col_h = max(col_h, head_h + len(flow) * (box_h + box_gap))
    tree_h = head_h + max(len(f) for f in flows) * (box_h + box_gap) + 40
    for i, (h, c, sub) in enumerate(heads):
        x0 = M + i * (colw3 + 28)
        s.rect(x0, hy, colw3, head_h, 14, fill=c)
        s.text(x0 + colw3/2, hy + 10, h, 16, True, "#ffffff", anchor="middle", spacing="2")
        s.text(x0 + colw3/2, hy + 30, sub, 12.5, False, blend("#ffffff", c, 0.3), anchor="middle")
        byy = hy + head_h + 14
        for j, item in enumerate(flows[i]):
            s.rect(x0, byy, colw3, box_h, 12, fill=CARD, stroke=LINE, sw=1)
            s.text(x0 + 20, byy + 15, item, 14.5, True if j == 0 else False, INK)
            if j < len(flow) - 1:
                s.line([(x0 + colw3/2, byy + box_h), (x0 + colw3/2, byy + box_h + box_gap)], GRAY2, 2)
                s.poly([(x0 + colw3/2 - 5, byy + box_h + box_gap - 7),
                        (x0 + colw3/2 + 5, byy + box_h + box_gap - 7),
                        (x0 + colw3/2, byy + box_h + box_gap)], fill=GRAY2)
            byy += box_h + box_gap
        col_bottom = byy - box_gap
    # persistent band
    pb_y = hy + head_h + 14 + tree_h + 6
    s.rect(M, pb_y, CW, 64, 16, fill=SOFT, stroke=SOFT2, sw=1)
    s.text(M + 28, pb_y + 24, "REACHABLE FROM EVERY TAB — THE MENU", 12, True, MAROON, spacing="2")
    s.text(M + 28, pb_y + 46, "Requests   ·   Wallet   ·   Profile   ·   Preferences   ·   Your impact   ·   Settings", 15, True, DARK)
    for i in range(3):
        x0 = M + i * (colw3 + 28) + colw3/2
        s.line([(x0, pb_y - 14), (x0, pb_y)], GRAY2, 2, )
        s.line([(x0, pb_y - 14), (x0, pb_y)], GRAY2, 2)
    s.g_close()
    y = pb_y + 75.52 + 28.32

    # placeholder for original IA
    phw = 460
    placeholder(s, W - M - phw, y - 30, phw, 220,
                "Your IA board", "Original Miro / Figma IA export — replace in Figma")
    s.text(M, y, "THREE DECISIONS THAT SHAPED IT", 12.5, True, MAROON, spacing="2")
    decisions = [
        ("Two roles, one app", "Riders and drivers were never split into separate apps — one account, chosen role at registration."),
        ("Nothing is more than two taps away", "Requests, Wallet and Impact live in the menu, reachable from every tab."),
        ("Impact on the home screen", "The contribution banner sits on Home — progress seen daily, not hidden until asked."),
    ]
    dw2 = CW - phw - 48; dyy2 = y + 40
    for t1, t2 in decisions:
        ly = dyy2
        s.rect(M, ly, 3, 52, 1.5, fill=MAROON)
        s.text(M + 20, ly, t1, 16.5, True, INK)
        ly += 28.32
        for l in wrap(t2, F(14), dw2 - 40):
            s.text(M + 20, ly, l, 14, False, SUB); ly += 23.60
        dyy2 = ly + 18
    y = max(dyy2, y - 35.40 + 259.60) + 47.20

    # ---- blueprint to prototype band
    s.g_open("Blueprint to prototype")
    bh3= 129.80
    s.rect(M, y, CW, bh3, 20, fill=CARD, stroke=LINE, sw=1)
    s.rect(M, y, 6, bh3, 3, fill=MAROON)
    s.text(M + 32, y + 26, "THE BLUEPRINT BECAME A PROTOTYPE", 12.5, True, MAROON, spacing="2")
    s.text(M + 32, y + 56, "Every box above became a screen — wired into our interactive", 16, False, BODY)
    s.text(M + 32, y + 80, "mid-fidelity prototype in Figma:", 16, False, BODY)
    fpx = F(14.5, True)
    s.rect(W - M - 420, y + 38, 388, 36, 18, fill=SOFT, stroke=SOFT2, sw=1)
    s.text(W - M - 404, y + 48, "figma.com/proto — Mid-Fidelity-V1", 14.5, True, MAROON)
    s.text(W - M - 404, y + 92, "file Yy6GiGjt7mjARybH4nbQiL · node 1417.583", 12, False, MUTED)
    s.g_close()
    y += bh3 + 54.28
    footer(s, y, "The blueprint is set.", "Next — low-fi sketches to the tested prototype: the design process.")
    s.save("behance/section4.svg")

page4()

# ================================================================ PAGE 5
def mini_phone(s, cx, cy, w, stage):
    """Abstract wireframe thumbnail: stage 0 low-fi, 1 mid-fi, 2 build. Proportional layout."""
    h = w * 1.85
    x0, y0 = cx - w/2, cy - h/2
    if stage == 0:
        s.rect(x0, y0, w, h, 8, fill="#ffffff", stroke=GRAY2, sw=2.5)
        s.line([(x0+w*0.15, y0+h*0.12), (x0+w*0.85, y0+h*0.12)], GRAY, 4)
        for i in range(3):
            s.rect(x0+w*0.15, y0+h*(0.22+i*0.17), w*0.7, h*0.11, 5,
                   fill="#ffffff", stroke=GRAY, sw=2)
        s.rect(x0+w*0.15, y0+h*0.82, w*0.7, h*0.10, 8, fill=GRAY)
    elif stage == 1:
        s.rect(x0, y0, w, h, 10, fill="#ffffff", stroke=SOFT2, sw=2)
        s.rect(x0, y0, w, h*0.16, 10, fill=SOFT)
        s.line([(x0+w*0.15, y0+h*0.08), (x0+w*0.55, y0+h*0.08)], "#c8757f", 4)
        s.rect(x0+w*0.13, y0+h*0.24, w*0.74, h*0.22, 8, fill=SOFT)
        s.circle(x0+w*0.28, y0+h*0.35, w*0.10, fill=MAROON)
        s.line([(x0+w*0.42, y0+h*0.31), (x0+w*0.8, y0+h*0.31)], GRAY, 3)
        s.line([(x0+w*0.42, y0+h*0.39), (x0+w*0.68, y0+h*0.39)], GRAY, 3)
        s.rect(x0+w*0.13, y0+h*0.54, w*0.48, h*0.09, 9, fill=MAROON)
        s.rect(x0+w*0.13, y0+h*0.80, w*0.74, h*0.10, 8, fill=SOFT)
    else:
        s.rect(x0, y0, w, h, 12, fill=DARK)
        s.rect(x0+w*0.05, y0+h*0.03, w*0.9, h*0.94, 9, fill="#ffffff")
        s.rect(x0+w*0.05, y0+h*0.03, w*0.9, h*0.16, 9, fill=MAROON)
        s.line([(x0+w*0.15, y0+h*0.11), (x0+w*0.6, y0+h*0.11)], PINK, 4)
        for i in range(2):
            s.rect(x0+w*0.13, y0+h*(0.26+i*0.15), w*0.74, h*0.10, 7, fill=BG)
            s.circle(x0+w*0.25, y0+h*(0.31+i*0.15), w*0.08, fill=MAROON)
        s.rect(x0+w*0.13, y0+h*0.80, w*0.74, h*0.09, 8, fill=MAROON)

def page5():
    s = SVG(W)
    y = 0.00
    topbar(s, "Design process · Three rounds")

    # ---- hero
    y = 103.84
    hh = 400
    s.g_open("Hero band")
    s.grad("hero5", [("0", DARK), ("0.55", "#761f31"), ("1", MAROON)])
    s.rect(M, y, CW, hh, 24, fill="url(#hero5)")
    s.circle(W - 130, y + hh / 2, 190, fill="#ffffff", opacity=0.04)
    cx0 = M + 36
    chip(s, cx0, y + 38, "05  ·  DESIGN PROCESS", 12, True, "#ffffff",
         blend("#ffffff", DEEP, 0.86), blend("#ffffff", DEEP, 0.72))
    s.text(cx0, y + 88, "Sketch it. Wire it.", 48, True, "#ffffff")
    s.text(cx0, y + 144, "Test it.", 48, True, PINK)
    f = F(16)
    yy = y + 212
    for l in wrap("We never designed the whole app in one sitting. Three rounds took us from paper sketches to a clickable prototype to a working build — and each round had to answer one question before we moved on.", f, 940):
        s.text(cx0, yy, l, 16, False, blend("#ffffff", DEEP, 0.12)); yy += 29.50
    yy += 18.88
    px = cx0
    for ptext in ["Low-fi", "Mid-fi", "The build"]:
        fx = F(12.5, True); pw = tl(ptext, fx) + 24
        s.rect(px, yy, pw, 34, 17, fill=blend("#ffffff", DEEP, 0.87), stroke=blend("#ffffff", DEEP, 0.78), sw=1)
        s.text(px + 12, yy + 8, ptext, 12.5, True, "#ffffff")
        px += pw + 10
    s.g_close()
    y += hh + 40.12

    # ---- three rounds strip
    y = section_title(s, y, "THE LOOP", "Three rounds, one question each")
    s.g_open("Three rounds")
    rounds = [
        (0, "LOW-FI", GRAY2, "Can a student find a ride in under a minute?",
         "Paper sketches and wireframes. No colours, no brands — just flow. If the path wasn't obvious here, polish wouldn't save it later."),
        (1, "MID-FI", MAROON, "Does it survive contact with real content?",
         "Real routes, real drivers, cars, prices and preferences — wired into a clickable Figma prototype and made ready for testing."),
        (2, "THE BUILD", GREEN, "Does it work in students' hands?",
         "The design turned into a working app — registration, matching, wallet, rewards — tested by real users and industry experts."),
    ]
    rw = (CW - 64) / 3; rh = 372
    for i, (stage, name, col, q, body) in enumerate(rounds):
        x0 = M + i * (rw + 32)
        s.rect(x0, y, rw, rh, 20, fill=CARD, stroke=LINE, sw=1)
        s.rect(x0, y, rw, 4, 2, fill=col)
        mini_phone(s, x0 + rw/2, y + 96, 56, stage)
        s.text(x0 + rw/2, y + 176, name, 15, True, col, anchor="middle", spacing="2")
        ly = y + 204
        for l in wrap(q, F(16, True), rw - 48):
            s.text(x0 + 24, ly, l, 16, True, INK); ly += 25.96
        ly += 14.16
        for l in wrap(body, F(13), rw - 48):
            s.text(x0 + 24, ly, l, 13, False, SUB); ly += 22.42
        if i < 2:
            s.line([(x0 + rw + 6, y + 150), (x0 + rw + 26, y + 150)], SOFT2, 3)
            s.poly([(x0 + rw + 22, y + 144), (x0 + rw + 32, y + 150), (x0 + rw + 22, y + 156)], fill=SOFT2)
    s.g_close()
    y += rh + 56.64

    # ---- low-fi
    y = section_title(s, y, "ROUND 01 — LOW-FI", "Paper first, always",
                      "Twelve screens sketched before a single pixel was styled. The goal was flow, not beauty.")
    s.g_open("Low-fi")
    phw = 760
    placeholder(s, W - M - phw, y, phw, 320,
                "Low-fi sketches", "Your paper wireframes / Figma low-fi — replace in Figma")
    lw = CW - phw - 40
    s.text(M, y + 8, "WHAT LOW-FI DECIDED", 12.5, True, MAROON, spacing="2")
    ldec = [
        ("Search before account", "The ride search is the front door — value first, sign-up after."),
        ("Two tabs, not ten", "Ride and Drive as two clear worlds; everything else lives in the menu."),
        ("Fare split on the card", "Price visibility moved from the payment screen to the match card."),
    ]
    lyy = y + 44
    for t1, t2 in ldec:
        s.rect(M, lyy, 3, 64, 1.5, fill=MAROON)
        s.text(M + 20, lyy, t1, 16, True, INK)
        ly = lyy + 26
        for l in wrap(t2, F(13.5), lw - 44):
            s.text(M + 20, ly, l, 13.5, False, SUB); ly += 23.60
        lyy = ly + 20
    s.g_close()
    y = max(lyy, y + 377.60) + 47.20

    # ---- mid-fi
    y = section_title(s, y, "ROUND 02 — MID-FI", "The prototype students could actually click",
                      "Real routes across the seven emirates, real cars, real fares — the version we put in front of users and experts.")
    s.g_open("Mid-fi")
    bw4 = 460
    s.rect(M, y, CW, 190, 20, fill=CARD, stroke=LINE, sw=1)
    s.rect(M, y, 6, 190, 3, fill=MAROON)
    s.text(M + 32, y + 30, "TRY THE MID-FIDELITY PROTOTYPE", 12.5, True, MAROON, spacing="2")
    s.text(M + 32, y + 62, "Clickable end-to-end: search → matches → booking", 16.5, True, DARK)
    s.text(M + 32, y + 88, "→ wallet → ride. This is the version tested on page 06.", 16.5, True, DARK)
    s.rect(M + 32, y + 116, 500, 42, 21, fill=SOFT, stroke=SOFT2, sw=1)
    s.text(M + 48, y + 129, "figma.com/proto/Yy6GiGjt7mjARybH4nbQiL", 14.5, True, MAROON)
    s.text(M + 32, y + 176, "Mid-Fidelity-V1 · page \u201CRider Flow\u201D (node 1417.583)", 12.5, False, MUTED)
    # QR-ish tile
    qxr = W - M - 32 - 96
    s.rect(qxr, y + 40, 96, 96, 14, fill=DARK)
    s.text(qxr + 48, y + 80, "SCAN", 11, True, PINK, anchor="middle", spacing="2")
    s.text(qxr + 48, y + 98, "TO OPEN", 11, True, PINK, anchor="middle", spacing="2")
    s.text(M, y + 214, " WHAT THE PROTOTYPE LOCKED IN", 12.5, True, MAROON, spacing="2")
    mdec = [
        ("The match card became sacred", "Car photo, preference icons, rating, fare split — one card, one decision."),
        ("States, not pop-ups", "Buttons change state instead of stacking dialogs — learned later, designed for here."),
        ("One primary action per screen", "Every screen answers \u201Cwhat do I do next?\u201D in a single tap."),
    ]
    phw2 = (CW - 48) / 3
    myy = y + 246
    for i, (t1, t2) in enumerate(mdec):
        x0 = M + i * (phw2 + 24)
        s.rect(x0, myy, phw2, 148, 16, fill=BG, stroke=LINE, sw=1)
        s.rect(x0 + 22, myy + 22, 3, 34, 1.5, fill=MAROON)
        s.text(x0 + 36, myy + 24, t1, 15.5, True, INK)
        ly = myy + 62
        for l in wrap(t2, F(13.5), phw2 - 58):
            s.text(x0 + 22, ly, l, 13.5, False, SUB); ly += 23.60
    s.g_close()
    y = myy + 174.64 + 56.64

    # ---- mid-fi screens placeholder band
    s.g_open("Prototype screens placeholder")
    s.text(M, y, "PROTOTYPE SCREENS", 12.5, True, MAROON, spacing="2")
    s.text(M, y + 24, "Drop your mid-fi screenshots here — one row, four screens.", 14.5, False, MUTED)
    pw4 = (CW - 72) / 4
    ph_y = y + 44
    labels = ["Home", "Search", "Matches", "Wallet"]
    for i, lbl in enumerate(labels):
        x0 = M + i * (pw4 + 24)
        placeholder(s, x0, ph_y, pw4, 260, lbl, "mid-fi screen " + str(i+1))
    s.g_close()
    y = ph_y + 306.80 + 61.36

    # ---- testing-ready band
    s.g_open("Testing ready")
    bh5= 155.76
    s.rect(M, y, CW, bh5, 22, fill=SOFT, stroke=SOFT2, sw=1)
    s.text(M + 34, y + 30, "PROTOTYPE COMPLETE → TESTS PREPARED THE SAME WEEK", 12.5, True, MAROON, spacing="2")
    ready = [
        ("5 scenarios", "2 rider · 2 driver · 1 wallet"),
        ("Metrics chosen", "clicks, time, task success"),
        ("Think-aloud script", "with consent & ethics forms"),
        ("10 sessions booked", "2 per team member"),
    ]
    tw5 = (CW - 68) / 4
    for i, (t1, t2) in enumerate(ready):
        x0 = M + 34 + i * tw5
        s.text(x0, y + 66, t1, 17, True, DARK)
        s.text(x0, y + 92, t2, 13.5, False, SUB)
        if i > 0:
            s.line([(M + 34 + (i-1) * tw5 + tw5 - 20, y + 52), (M + 34 + (i-1) * tw5 + tw5 - 20, y + 104)], SOFT2, 2)
    s.g_close()
    y += bh5 + 56.64
    footer(s, y, "Designed, wired, ready to test.", "Next — how the tests went, and what students taught us.")
    s.save("behance/section5.svg")

page5()

# ================================================================ PAGE 6
def hbar(s, x, y, w, pct, col, label, note):
    """Horizontal stat bar: pct 0-100."""
    s.text(x, y, label, 15, True, INK)
    s.text(x, y + 22, note, 12.5, False, MUTED)
    bx, by, bh_ = x, y + 44, 14
    s.rect(bx, by, w, bh_, bh_/2, fill=BG, stroke=LINE, sw=1)
    s.rect(bx, by, max(24, w * pct / 100), bh_, bh_/2, fill=col)
    s.text(bx + max(24, w * pct / 100) + 12, by - 1, f"{pct}%", 15, True, col)

def page6():
    s = SVG(W)
    y = 0.00
    topbar(s, "Usability testing · SUS")

    # ---- hero
    y = 103.84
    hh = 400
    s.g_open("Hero band")
    s.grad("hero6", [("0", DARK), ("0.55", "#761f31"), ("1", MAROON)])
    s.rect(M, y, CW, hh, 24, fill="url(#hero6)")
    s.circle(W - 130, y + hh / 2, 190, fill="#ffffff", opacity=0.04)
    cx0 = M + 36
    chip(s, cx0, y + 38, "06  ·  USABILITY TESTING", 12, True, "#ffffff",
         blend("#ffffff", DEEP, 0.86), blend("#ffffff", DEEP, 0.72))
    s.text(cx0, y + 88, "We watched.", 48, True, "#ffffff")
    s.text(cx0, y + 144, "We listened.", 48, True, PINK)
    f = F(16)
    yy = y + 212
    for l in wrap("Ten students. Five scenarios. One rule: think out loud. We gave people the mid-fi prototype, asked them to narrate every tap, and said nothing while they struggled — every stumble was free design advice.", f, 940):
        s.text(cx0, yy, l, 16, False, blend("#ffffff", DEEP, 0.12)); yy += 29.50
    yy += 18.88
    px = cx0
    for ptext in ["10 sessions", "5 scenarios", "SUS scorecard"]:
        fx = F(12.5, True); pw = tl(ptext, fx) + 24
        s.rect(px, yy, pw, 34, 17, fill=blend("#ffffff", DEEP, 0.87), stroke=blend("#ffffff", DEEP, 0.78), sw=1)
        s.text(px + 12, yy + 8, ptext, 12.5, True, "#ffffff")
        px += pw + 10
    s.g_close()
    y += hh + 40.12

    # ---- how we ran it
    y = section_title(s, y, "THE SETUP", "Ten sessions, run properly",
                      "Two sessions per team member, every one with signed consent, an info sheet and a debrief.")
    s.g_open("Setup tiles")
    tiles = [
        (ic_team_ico, "10 sessions", "2 per team member — every teammate moderated and observed."),
        (ic_target, "5 scenarios", "2 rider · 2 driver · 1 wallet — built from Ethan's pain points."),
        (ic_chat, "Think-aloud", "Participants narrate every tap; we only ask \u201Cwhat are you doing now?\u201D"),
        (ic_clip, "Ethics first", "Invitations, participant info sheet, signed consent, debriefing."),
    ]
    tw = (CW - 72) / 4; th= 200.60
    for i, (ic, t1, t2) in enumerate(tiles):
        x0 = M + i * (tw + 24)
        s.rect(x0, y, tw, th, 18, fill=CARD, stroke=LINE, sw=1)
        s.rect(x0 + 24, y + 24, 46, 46, 13, fill=SOFT if i % 2 == 0 else GSOFT)
        ic(s, x0 + 47, y + 47, 17, MAROON if i % 2 == 0 else GREEN)
        ly = y + 86
        s.text(x0 + 24, ly, t1, 17, True, INK)
        ly += 33.04
        for l in wrap(t2, F(13), tw - 48):
            s.text(x0 + 24, ly, l, 13, False, SUB); ly += 21.24
    s.g_close()
    y += th + 56.64

    # ---- five scenarios
    y = section_title(s, y, "THE SCENARIOS", "Five errands, not five demos",
                      "Each scenario was a real errand a student would run — success meant finishing it, not admiring screens.")
    s.g_open("Scenario cards")
    scs = [
        ("S1", "RIDER", "Book the commute", "Find a Sharjah \u2192 campus ride for tomorrow 9 AM, check the match, request a seat.", MAROON),
        ("S2", "RIDER", "Set your comfort", "Before booking, set music, A/C and no-smoking — and make sure a match respects them.", MAROON),
        ("S3", "DRIVER", "Post your trip", "Register the car, post tomorrow's drive with seats and a fair price.", GREEN),
        ("S4", "DRIVER", "Run the ride", "Review requests, accept the right rider, start the trip with a QR scan.", GREEN),
        ("S5", "WALLET", "Pay your way", "Top up the wallet, save a card, pay for the seat you booked.", DARK),
    ]
    sw2 = (CW - 96) / 5; sh2= 295.00
    for i, (num, tag, t1, t2, col) in enumerate(scs):
        x0 = M + i * (sw2 + 24)
        bg2 = SOFT if col == MAROON else (GSOFT if col == GREEN else BG)
        ln2 = SOFT2 if col == MAROON else (GLINE if col == GREEN else LINE)
        s.rect(x0, y, sw2, sh2, 18, fill=CARD, stroke=LINE, sw=1)
        s.rect(x0, y, sw2, 4, 2, fill=col)
        s.text(x0 + 22, y + 26, num, 22, True, PINK)
        tf = F(11, True); twd = tl(tag, tf) + 20
        s.rect(x0 + 22 + tl(num, F(22, True)) + 14, y + 28, twd, 24, 12, fill=bg2, stroke=ln2, sw=1)
        s.text(x0 + 32 + tl(num, F(22, True)) + 14, y + 33, tag, 11, True, col, spacing="1")
        ly = y + 68
        for l in wrap(t1, F(15.5, True), sw2 - 44):
            s.text(x0 + 22, ly, l, 15.5, True, INK); ly += 24.78
        ly += 7.08
        for l in wrap(t2, F(12.5), sw2 - 44):
            s.text(x0 + 22, ly, l, 12.5, False, SUB); ly += 21.24
    s.g_close()
    y += sh2 + 54.28

    # ---- what we measured
    s.g_open("Metrics")
    mh2= 247.80
    s.rect(M, y, CW, mh2, 22, fill=CARD, stroke=LINE, sw=1)
    s.rect(M, y, 6, mh2, 3, fill=MAROON)
    s.text(M + 32, y + 30, "WHAT WE MEASURED", 12.5, True, MAROON, spacing="2")
    half = (CW - 64) / 2
    s.text(M + 32, y + 66, "QUALITATIVE — what they said and did", 14.5, True, INK)
    qly = y + 96
    for qtxt in ["Audio feedback and screen interaction, recorded",
                 "Issues reported while thinking aloud",
                 "Could each task be finished at all? (achievability)"]:
        s.circle(M + 38, qly + 8, 4, fill=PINK)
        s.text(M + 54, qtxt and qly, qtxt, 14, False, BODY)
        qly += 30.68
    qx = M + 32 + half + 32
    s.text(qx, y + 66, "QUANTITATIVE — what we counted", 14.5, True, INK)
    qly = y + 96
    for qtxt in ["Clicks per task — fewer means clearer",
                 "Time on task — longer means confusion",
                 "Success or fail, per participant"]:
        s.circle(qx + 6, qly + 8, 4, fill=GLINE)
        s.text(qx + 22, qly, qtxt, 14, False, BODY)
        qly += 30.68
    s.g_close()
    y += mh2 + 54.28

    # ---- a moment we kept
    s.g_open("A moment we kept")
    bh6= 247.80
    s.rect(M, y, CW, bh6, 22, fill=SOFT, stroke=SOFT2, sw=1)
    s.text(M + 34, y + 30, "A MOMENT WE KEPT", 12.5, True, MAROON, spacing="2")
    s.text(M + 34, y + 66, "\u201CI never saw the Edit button.\u201D", 24, True, DARK)
    f = F(15.5)
    ly = y + 104
    for l in wrap("Participant 7, scenario 1, task 4: instead of tapping Edit to change preferences, "
                  "she tapped the preference chips directly — finished in 24 seconds with 2 clicks. "
                  "The \u201Cwrong\u201D path was actually the right one. The fix wrote itself: remove the "
                  "Edit step, let toggles work directly.", f, 760):
        s.text(M + 34, ly, l, 15.5, False, BODY); ly += 28.32
    nx = M + 34 + 800
    s.rect(nx, y + 96, 4, 84, 2, fill=PINK)
    s.text(nx + 20, y + 98, "Best UX lesson of the", 14, True, MAROON)
    s.text(nx + 20, y + 120, "project: watch what people", 14, True, MAROON)
    s.text(nx + 20, y + 142, "do, not what they say.", 14, True, MAROON)
    s.g_close()
    y += bh6 + 54.28

    # ---- SUS
    y = section_title(s, y, "THE SCORECARD", "System Usability Scale",
                      "The standard 10-question, 5-point Likert survey after every session.")
    s.g_open("SUS results")
    sw3 = 620; sh3 = 300
    s.rect(M, y, sw3, sh3, 22, fill=CARD, stroke=LINE, sw=1)
    hbar(s, M + 30, y + 34, sw3 - 220, 100, GREEN, "\u201CIt was easy to use\u201D", "every participant agreed")
    hbar(s, M + 30, y + 122, sw3 - 220, 60, MAROON, "No onboarding needed", "jumped straight in")
    hbar(s, M + 30, y + 210, sw3 - 220, 60, MAROON, "Learned it by using it", "no manual required")
    # right column: qualitative chips
    rx = M + sw3 - 170
    s.text(rx + 10, y + 40, "ALSO HEARD", 12, True, MUTED, spacing="2")
    chips_list = ["Would use it often", "Felt confident", "Well integrated", "Consistent"]
    cyy = y + 68
    for ctxt in chips_list:
        fxx = F(12.5, True); cwd = tl(ctxt, fxx) + 24
        s.rect(rx, cyy, cwd, 32, 16, fill=GSOFT, stroke=GLINE, sw=1)
        s.text(rx + 12, cyy + 9, ctxt, 12.5, True, GREEN)
        cyy += 49.56
    s.text(rx, y + sh3 - 40, "Majority, SUS verbal responses", 11.5, False, MUTED)
    s.g_close()
    y += sh3 + 47.20

    # ---- recommendations
    y = section_title(s, y, "THE FIX LIST", "What students told us to change",
                      "Seven concrete requests came out of ten sessions — every one got fixed in the revised prototype (page 08).")
    s.g_open("Recommendations")
    recs = [
        ("01", "Wallet \u2260 Rewards", "They looked alike — give them distinct colours and role badges."),
        ("02", "Add Apple Pay", "Top-ups should take one biometric tap, not a card form."),
        ("03", "Orientation on fares", "Add a Home button on the fare breakdown; highlight arrival point."),
        ("04", "Bigger Start Ride", "The driver's most important button was too shy."),
        ("05", "Reachable chat", "Chat and bank transfer buried too deep in the flow."),
        ("06", "Driver gender + rating", "Show it on matches — trust needs it before booking."),
        ("07", "Toggle, don't edit", "Kill the Edit step; chips should switch directly (see the story above)."),
    ]
    rw2 = (CW - 48) / 3; rh2 = 132
    for i, (num, t1, t2) in enumerate(recs):
        x0 = M + (i % 3) * (rw2 + 24); y0 = y + (i // 3) * (rh2 + 23.60)
        s.rect(x0, y0, rw2, rh2, 16, fill=CARD, stroke=LINE, sw=1)
        s.text(x0 + 22, y0 + 18, num, 20, True, PINK)
        s.text(x0 + 58, y0 + 20, t1, 15.5, True, INK)
        ly = y0 + 54
        for l in wrap(t2, F(13), rw2 - 44):
            s.text(x0 + 22, ly, l, 13, False, SUB); ly += 21.24
    s.g_close()
    y += 3.54 * (rh2 + 23.60) + 35.40

    # ---- placeholder
    placeholder(s, M, y, CW, 240,
                "Testing photos & session notes", "Consent forms, session recordings, Miro notes — replace in Figma")
    y += 283.20 + 54.28
    footer(s, y, "Tested by ten students.", "Next — four industry experts weigh in: the cognitive walkthrough.")
    s.save("behance/section6.svg")

def ic_team_ico(s, cx, cy, r, col):
    for dx, c, sc_ in [(-0.5, GRAY2, 0.8), (0.5, GRAY2, 0.8), (0, col, 1.0)]:
        hx_ = cx + r * dx
        s.rect(hx_ - r * 0.4 * sc_, cy + r * 0.1, r * 0.8 * sc_, r * 0.75 * sc_, r * 0.3 * sc_, fill=c)
        s.circle(hx_, cy - r * 0.45, r * 0.24 * sc_, fill=c)

page6()

# ================================================================ PAGE 7
def page7():
    s = SVG(W)
    y = 0.00
    topbar(s, "Expert evaluation · Walkthrough")

    # ---- hero
    y = 103.84
    hh = 400
    s.g_open("Hero band")
    s.grad("hero7", [("0", DARK), ("0.55", "#761f31"), ("1", MAROON)])
    s.rect(M, y, CW, hh, 24, fill="url(#hero7)")
    s.circle(W - 130, y + hh / 2, 190, fill="#ffffff", opacity=0.04)
    cx0 = M + 36
    chip(s, cx0, y + 38, "07  ·  EXPERT EVALUATION", 12, True, "#ffffff",
         blend("#ffffff", DEEP, 0.86), blend("#ffffff", DEEP, 0.72))
    s.text(cx0, y + 88, "Then the pros", 48, True, "#ffffff")
    s.text(cx0, y + 144, "picked it apart.", 48, True, PINK)
    f = F(16)
    yy = y + 212
    for l in wrap("Students told us what confused them. Before fixing anything, we wanted a second, colder set of eyes: four industry experts running a formal cognitive walkthrough. Wherever the two lenses agreed, we fixed with confidence.", f, 940):
        s.text(cx0, yy, l, 16, False, blend("#ffffff", DEEP, 0.12)); yy += 29.50
    yy += 18.88
    px = cx0
    for ptext in ["4 experts", "4 tasks", "12 flags"]:
        fx = F(12.5, True); pw = tl(ptext, fx) + 24
        s.rect(px, yy, pw, 34, 17, fill=blend("#ffffff", DEEP, 0.87), stroke=blend("#ffffff", DEEP, 0.78), sw=1)
        s.text(px + 12, yy + 8, ptext, 12.5, True, "#ffffff")
        px += pw + 10
    s.g_close()
    y += hh + 40.12

    # ---- setup band
    y = section_title(s, y, "THE SETUP", "One campus afternoon, four breakouts")
    s.g_open("Setup band")
    bh7= 177.00
    s.rect(M, y, CW, bh7, 22, fill=CARD, stroke=LINE, sw=1)
    s.rect(M, y, 6, bh7, 3, fill=MAROON)
    cells = [
        ("4", "industry experts", "UX + business backgrounds"),
        ("4", "breakout rooms", "~30 minutes per team pair"),
        ("1", "briefing first", "persona & target users introduced"),
        ("100%", "recorded, with consent", "audio + screen, forms signed"),
    ]
    cw7 = CW / 4
    for i, (n, t1, t2) in enumerate(cells):
        sx = M + i * cw7 + 40
        s.text(sx, y + 34, n, 34, True, MAROON)
        s.text(sx, y + 74, t1, 15.5, True, INK)
        s.text(sx, y + 98, t2, 13, False, MUTED)
        if i > 0:
            s.line([(M + i * cw7, y + 30), (M + i * cw7, y + 120)], LINE, 1)
    s.g_close()
    y += bh7 + 56.64

    # ---- roles
    y = section_title(s, y, "THE ROLES", "Nobody improvised",
                      "Every breakout ran on three assigned roles — set before the session, so the walkthrough stayed disciplined.")
    s.g_open("Roles")
    roles = [
        (ic_target, MAROON, "Facilitator", "Kept the session moving and neutral — no hints, no leading questions, no rescue."),
        (ic_magnifier, MAROON, "Presenter", "Walked the prototype task by task, demonstrating exactly what the expert asked to see."),
        (ic_clip, GREEN, "Recorder", "Captured every flag with its task and moment — the raw material for the fix list."),
    ]
    rw3 = (CW - 48) / 3; rh3= 200.60
    for i, (ic, col, t1, t2) in enumerate(roles):
        x0 = M + i * (rw3 + 24)
        s.rect(x0, y, rw3, rh3, 18, fill=CARD, stroke=LINE, sw=1)
        s.rect(x0 + 26, y + 26, 50, 50, 15, fill=SOFT if col == MAROON else GSOFT)
        ic(s, x0 + 51, y + 51, 18, col)
        s.text(x0 + 92, y + 44, t1, 19, True, INK)
        ly = y + 92
        for l in wrap(t2, F(14), rw3 - 52):
            s.text(x0 + 26, ly, l, 14, False, SUB); ly += 24.78
    s.g_close()
    y += rh3 + 56.64

    # ---- the four questions
    s.g_open("Walkthrough questions")
    bh8= 151.04
    s.rect(M, y, CW, bh8, 22, fill=SOFT, stroke=SOFT2, sw=1)
    s.text(M + 34, y + 28, "AT EVERY STEP, THE EXPERTS ASKED THE SAME FOUR QUESTIONS", 12.5, True, MAROON, spacing="2")
    qs = ["Will the user know what to do?", "Will they find the control?",
          "Will they connect it to the goal?", "Will they understand the feedback?"]
    qw = (CW - 68) / 4
    for i, q in enumerate(qs):
        x0 = M + 34 + i * qw
        s.circle(x0 + 10, y + 62, 12, fill="#ffffff", stroke=MAROON, sw=2)
        s.text(x0 + 10, y + 54, str(i + 1), 14, True, MAROON, anchor="middle")
        s.text(x0 + 32, y + 54, q, 14.5, True, DARK)
        s.text(x0 + 32, y + 78, "if not \u2192 flag it, note the task", 12.5, False, SUB)
        if i > 0:
            s.line([(M + 34 + (i-1) * qw + qw - 24, y + 44), (M + 34 + (i-1) * qw + qw - 24, y + 96)], SOFT2, 2)
    s.g_close()
    y += bh8 + 56.64

    # ---- the tasks
    y = section_title(s, y, "THE TASKS", "Four journeys, no hints",
                      "The experts saw the prototype cold. Each task covered a lane we had tested with students — or hadn't.")
    s.g_open("Task cards")
    tasks = [
        ("T1", MAROON, "Rider, end to end", "Register as a rider, set preferences, find and book a ride.",
         "covers onboarding + search + booking"),
        ("T2", GREEN, "Driver, end to end", "Register as a driver with the car, post a ride, accept a rider.",
         "covers car registration + posting + requests"),
        ("T3", GREEN, "Start the ride", "As the driver: begin the trip and verify riders at pickup.",
         "covers the start-ride flow and rider verification"),
        ("T4", DARK, "Pay for it", "Top up the wallet and pay for a booked seat.",
         "covers top-up, saved cards, payment"),
    ]
    tw7 = (CW - 72) / 4; th7= 247.80
    for i, (num, col, t1, t2, cover) in enumerate(tasks):
        x0 = M + i * (tw7 + 24)
        s.rect(x0, y, tw7, th7, 18, fill=CARD, stroke=LINE, sw=1)
        s.rect(x0, y, tw7, 4, 2, fill=col)
        s.text(x0 + 22, y + 26, num, 22, True, PINK)
        ly = y + 60
        for l in wrap(t1, F(16, True), tw7 - 44):
            s.text(x0 + 22, ly, l, 16, True, INK); ly += 24.78
        ly += 9.44
        for l in wrap(t2, F(13), tw7 - 44):
            s.text(x0 + 22, ly, l, 13, False, BODY); ly += 21.24
        fxx = F(11, True)
        clines = wrap(cover, fxx, tw7 - 64)
        chh7 = len(clines) * 18 + 16
        s.rect(x0 + 22, y + th7 - chh7 - 20, tw7 - 44, chh7, 10, fill=BG, stroke=LINE, sw=1)
        cyy7 = y + th7 - chh7 - 6
        for cl in clines:
            s.text(x0 + 34, cyy7, cl, 11, True, MUTED)
            cyy7 += 18
    s.g_close()
    y += th7 + 56.64

    # ---- what they flagged
    y = section_title(s, y, "WHAT THEY FLAGGED", "Where the pros tripped",
                      "Every flag came with a task and a reason. These became the backbone of the revised prototype.")
    s.g_open("Expert findings")
    exA = [
        ("T1", "\u201CSave\u201D what? The confirm button never explained preferences had been set."),
        ("T1", "Registration ends at a login wall — after signing up, you should land on Home."),
        ("T2", "Car registration has no Emirate field — every platform asks for it."),
        ("T2", "Ride / Drive buttons read like a toggle, not two different worlds."),
        ("T3", "OTP codes are slow. Riders should just show a QR; drivers scan."),
        ("T4", "The wallet hides in the profile — experts looked for it in the menu first."),
    ]
    exB = [
        ("T1", "\u201CRequest Sent\u201D as a pop-up needs a second click — make it a button state."),
        ("T1", "Matches are text walls. Show the car photo and preference icons."),
        ("T1", "Declined matches still appear — hide them."),
        ("T2", "Requests need visuals too: car picture, icons, not paragraphs."),
        ("T2", "Accepting should change colour instantly — feedback has to be visible."),
        ("T2", "Accept / Decline inside a pop-up — give each its own button."),
    ]
    colw2 = (CW - 32) / 2
    for ci, (title, col, items) in enumerate([
        ("EXPERT A — the UX lens", MAROON, exA),
        ("EXPERT B — the product lens", GREEN, exB),
    ]):
        x0 = M + ci * (colw2 + 32)
        s.rect(x0, y, colw2, 420, 20, fill=CARD, stroke=LINE, sw=1)
        s.rect(x0, y, colw2, 4, 2, fill=col)
        s.text(x0 + 28, y + 30, title, 13, True, col, spacing="1")
        ly = y + 62
        for tag, txt in items:
            tf = F(11.5, True); twd = tl(tag, tf) + 20
            s.rect(x0 + 28, ly - 2, twd, 24, 12, fill=BG, stroke=LINE, sw=1)
            s.text(x0 + 38, ly + 4, tag, 11.5, True, col)
            ly2 = ly
            lines = wrap(txt, F(14), colw2 - 120)
            for l in lines:
                s.text(x0 + 28 + twd + 14, ly2, l, 14, False, BODY)
                ly2 += 23.60
            ly = max(ly2, ly + 34) + 14
    s.g_close()
    y += 495.60 + 51.92

    # ---- agreement band
    s.g_open("Agreement band")
    bh9= 151.04
    s.rect(M, y, CW, bh9, 22, fill=GSOFT, stroke=GLINE, sw=1)
    s.text(M + 34, y + 28, "WHERE BOTH LENSES AGREED — FIXED FIRST", 12.5, True, GREEN, spacing="2")
    ag = ["Wallet lives in the menu", "States, not pop-ups", "Requests made visual"]
    aw = (CW - 68) / 3
    for i, a in enumerate(ag):
        x0 = M + 34 + i * aw
        s.text(x0, y + 62, a, 16.5, True, DARK)
        s.text(x0, y + 88, "flagged by students AND experts", 12.5, False, SUB)
        if i > 0:
            s.line([(M + 34 + (i-1) * aw + aw - 30, y + 46), (M + 34 + (i-1) * aw + aw - 30, y + 96)], GLINE, 2)
    s.g_close()
    y += bh9 + 51.92

    # ---- placeholder
    placeholder(s, M, y, CW, 240,
                "Walkthrough evidence", "Session photos, task cards, expert notes — replace in Figma")
    y += 283.20 + 54.28
    footer(s, y, "Evaluated by the pros.", "Next — every flag becomes a fix: the revised prototype.")
    s.save("behance/section7.svg")

page7()

# ================================================================ PAGE 8
def page8():
    s = SVG(W)
    y = 0.00
    topbar(s, "Revised prototype · 12 fixes")

    # ---- hero
    y = 103.84
    hh = 400
    s.g_open("Hero band")
    s.grad("hero8", [("0", DARK), ("0.55", "#761f31"), ("1", MAROON)])
    s.rect(M, y, CW, hh, 24, fill="url(#hero8)")
    s.circle(W - 130, y + hh / 2, 190, fill="#ffffff", opacity=0.04)
    cx0 = M + 36
    chip(s, cx0, y + 38, "08  ·  REVISED PROTOTYPE", 12, True, "#ffffff",
         blend("#ffffff", DEEP, 0.86), blend("#ffffff", DEEP, 0.72))
    s.text(cx0, y + 88, "Every flag", 48, True, "#ffffff")
    s.text(cx0, y + 144, "became a fix.", 48, True, PINK)
    f = F(16)
    yy = y + 212
    for l in wrap("Twelve changes went back into the prototype — no debates, no defensiveness. Students and experts had pointed at the same sore spots from two different rooms; the fixes almost wrote themselves.", f, 940):
        s.text(cx0, yy, l, 16, False, blend("#ffffff", DEEP, 0.12)); yy += 29.50
    yy += 18.88
    px = cx0
    for ptext in ["12 changes", "before → after", "0 hunches"]:
        fx = F(12.5, True); pw = tl(ptext, fx) + 24
        s.rect(px, yy, pw, 34, 17, fill=blend("#ffffff", DEEP, 0.87), stroke=blend("#ffffff", DEEP, 0.78), sw=1)
        s.text(px + 12, yy + 8, ptext, 12.5, True, "#ffffff")
        px += pw + 10
    s.g_close()
    y += hh + 40.12

    # ---- source band
    s.g_open("Where the fixes came from")
    bh10= 141.60
    s.rect(M, y, CW, bh10, 22, fill=CARD, stroke=LINE, sw=1)
    s.rect(M, y, 6, bh10, 3, fill=MAROON)
    srcs = [("10", "usability sessions", MAROON), ("4", "expert walkthroughs", GREEN),
            ("12", "changes shipped", DARK), ("0", "hunches", PINK)]
    sw10 = CW / 4
    for i, (n, t, col) in enumerate(srcs):
        sx = M + i * sw10 + 40
        s.text(sx, y + 30, n, 34, True, col)
        s.text(sx, y + 70, t, 15, True, INK)
        if i > 0:
            s.line([(M + i * sw10, y + 26), (M + i * sw10, y + 94)], LINE, 1)
    s.text(W - M - 40, y + 30, "fix rate: 100% of", 13, False, MUTED, anchor="end")
    s.text(W - M - 40, y + 50, "recommended changes", 13, False, MUTED, anchor="end")
    s.g_close()
    y += bh10 + 54.28

    # ---- the 12 changes
    y = section_title(s, y, "THE CHANGES", "Twelve fixes, before \u2192 after",
                      "Each tagged with who asked for it — students, experts, or both agreeing.")
    s.g_open("Change cards")
    changes = [
        ("01", "BOTH", "A button that admits its job",
         "\u201CConfirm\u201D", "\u201CSave My Preferences\u201D",
         "The button never said what it was saving. P1 & P3 hesitated; Expert A called it unclear."),
        ("02", "EXPERTS", "Where is your car, exactly?",
         "No Emirate field", "Emirate added to car registration",
         "Expert A: every similar platform asks — it also anchors the driver's local area."),
        ("03", "EXPERTS", "Sign up, then… sign in?",
         "Registration ends in \u201CLogin\u201D", "\u201COK\u201D \u2192 straight to Home",
         "Experts A & B: why authenticate someone who just registered? Home, immediately."),
        ("04", "BOTH", "Two worlds, not one toggle",
         "Ride / Drive looked like a toggle", "Two separate widgets on Home",
         "P1, P6, P8, P9 hesitated here; both experts flagged it the same afternoon."),
        ("05", "EXPERTS", "The wallet moves house",
         "Buried in the profile", "One tap in the menu",
         "Both experts went looking for it in the menu first. The menu is where money lives."),
        ("06", "BOTH", "Toggle, don't edit",
         "Edit button \u2192 then change", "Chips switch directly",
         "Five participants missed Edit entirely (P1, P2, P5, P7, P9). The \u201Cwrong\u201D path won."),
        ("07", "EXPERTS", "Paying like it's this decade",
         "Long card forms", "Apple Pay + Google Pay, default card, last 4 digits",
         "Experts A & B. Faster top-ups, and no full card number ever on screen."),
        ("08", "BOTH", "Matches you can judge at a glance",
         "Text list, declined rides shown", "Car photo, preference icons, map, declined hidden",
         "Expert A wanted visuals; Expert B wanted the flow tightened. Both happened."),
        ("09", "BOTH", "A state, not a pop-up",
         "\u201CRequest Sent\u201D dialog (extra click)", "Button switches state instantly",
         "P1 & P3 tapped twice and wondered why. One tap, visible confirmation."),
        ("10", "BOTH", "Requests with a face",
         "Paragraphs of text", "Preference icons + car photo",
         "P1, P3, P9, P10 skimmed past the text. Now the decision is visual."),
        ("11", "EXPERTS", "Decisions deserve buttons",
         "Accept / Decline inside a pop-up", "Two separate buttons + colour change",
         "Expert A wanted separation; Expert B wanted visible feedback. Both."),
        ("12", "EXPERTS", "QR kills the OTP",
         "Type a one-time code", "Rider shows QR \u2014 driver scans",
         "Expert A (T3): faster at a curb, no typos, no reading glasses needed."),
    ]
    who_col = {"STUDENTS": (MAROON, SOFT, SOFT2), "EXPERTS": (GREEN, GSOFT, GLINE), "BOTH": (DARK, BG, LINE)}
    gw8 = (CW - 28) / 2; ch8= 198.24
    for i, (num, who, title, before, after, note) in enumerate(changes):
        x0 = M + (i % 2) * (gw8 + 28); y0 = y + (i // 2) * (ch8 + 23.60)
        col, cbg, cln = who_col[who]
        s.rect(x0, y0, gw8, ch8, 18, fill=CARD, stroke=LINE, sw=1)
        s.text(x0 + 26, y0 + 20, num, 22, True, PINK)
        tf = F(11, True); twd = tl(who, tf) + 22
        s.rect(x0 + gw8 - twd - 26, y0 + 22, twd, 26, 13, fill=cbg, stroke=cln, sw=1)
        s.text(x0 + gw8 - twd - 26 + 11, y0 + 28, who, 11, True, col, spacing="1")
        s.text(x0 + 64, y0 + 24, title, 17, True, INK)
        # before -> after
        by = y0 + 62
        fbx = F(13.5, True); fax = F(13.5, True)
        bw = tl(before, fbx); aw = tl(after, fax)
        ax_w = bw + 46 + aw
        start_x = x0 + 26
        if ax_w > gw8 - 52:
            s.text(start_x, by, before, 13.5, True, MUTED)
            s.text(start_x, by + 22, "\u2193  became", 11.5, True, PINK)
            s.text(start_x, by + 44, after, 13.5, True, col if who != "BOTH" else DARK)
            ly = y0 + 132
        else:
            s.text(start_x, by, before, 13.5, True, MUTED)
            s.line([(start_x + bw + 12, by + 5), (start_x + bw + 34, by + 5)], PINK, 3)
            s.poly([(start_x + bw + 30, by), (start_x + bw + 42, by + 5), (start_x + bw + 30, by + 10)], fill=PINK)
            s.text(start_x + bw + 46, by, after, 13.5, True, col if who != "BOTH" else DARK)
            ly = y0 + 108
        for l in wrap(note, F(13), gw8 - 52):
            s.text(x0 + 26, ly, l, 13, False, SUB); ly += 21.24
    s.g_close()
    y += 7.08 * (ch8 + 23.60) + 40.12

    # ---- before/after placeholders
    s.g_open("Before and after screens")
    s.text(M, y, "SEE IT YOURSELF", 12.5, True, MAROON, spacing="2")
    s.text(M, y + 24, "Drop the same screen, before and after — the arrows tell the story.", 14.5, False, MUTED)
    pw8 = (CW - 104) / 2
    ph_y = y + 44
    placeholder(s, M, ph_y, pw8, 320, "Before — mid-fi screen", "e.g. original Home or Matches")
    # arrow between
    ax0 = M + pw8 + 18
    s.line([(ax0, ph_y + 160), (ax0 + 52, ph_y + 160)], MAROON, 4)
    s.poly([(ax0 + 46, ph_y + 150), (ax0 + 62, ph_y + 160), (ax0 + 46, ph_y + 170)], fill=MAROON)
    placeholder(s, M + pw8 + 104, ph_y, pw8, 320, "After — revised screen", "the same screen, fixed")
    s.g_close()
    y = ph_y + 377.60 + 59.00

    # ---- the pattern
    y = section_title(s, y, "THE PATTERN", "Three principles the fixes reveal",
                      "Twelve changes look like a list. Read together, they're a philosophy.")
    s.g_open("Principles")
    prins = [
        (ic_magnifier, MAROON, "Show, don't ask",
         "Pop-ups became states. Text became photos and icons. The interface answers before the user has to."),
        (ic_down, GREEN, "Fewer taps everywhere",
         "Sign-up lands on Home. Toggles toggle. Requests send in one tap. Every removed step was a win."),
        (ic_qr, DARK, "Trust lives in details",
         "An Emirate field. Last 4 digits only. A QR at the curb. Small things that make strangers feel safe."),
    ]
    pw9 = (CW - 48) / 3; ph9 = 200
    for i, (ic, col, t1, t2) in enumerate(prins):
        x0 = M + i * (pw9 + 24)
        s.rect(x0, y, pw9, ph9, 20, fill=CARD, stroke=LINE, sw=1)
        s.rect(x0, y, pw9, 4, 2, fill=col)
        s.rect(x0 + 26, y + 28, 50, 50, 15, fill=SOFT if col == MAROON else (GSOFT if col == GREEN else BG))
        ic(s, x0 + 51, y + 53, 18, col)
        s.text(x0 + 92, y + 48, t1, 19, True, INK)
        ly = y + 96
        for l in wrap(t2, F(14), pw9 - 52):
            s.text(x0 + 26, ly, l, 14, False, SUB); ly += 24.78
    s.g_close()
    y += ph9 + 56.64
    footer(s, y, "Revised, aligned, ready.", "Next — the payoff: W Rewards and the sustainability story.")
    s.save("behance/section8.svg")

page8()
