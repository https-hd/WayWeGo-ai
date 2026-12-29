#!/usr/bin/env python3
"""Emit WayWeGo Behance Sections 1 & 2 as SVG (Figma-importable, editable layers).
Same layout/geometry as the PNG renderers; text uses Inter with PIL-metric wrapping."""
import base64, io
from PIL import Image, ImageChops, ImageDraw, ImageFont

W = 1400; M = 40; CW = W - 2 * M

REG = "fonts/Inter-Regular.ttf"
BOLD = "fonts/Inter-Bold.ttf"

MAROON = "#8f2c3e"; DEEP = "#651828"; DARK = "#4e1220"
SOFT = "#fdf2f3"; SOFT2 = "#f9e0e2"; BG = "#f8f4f3"; CARD = "#ffffff"
INK = "#2b2024"; BODY = "#4a3a3f"; SUB = "#5a4a4f"; MUTED = "#806d73"
LINE = "#eadbdc"; GREEN = "#047857"; GSOFT = "#ecfdf5"; GLINE = "#a7f3d0"
AMBER = "#b45309"; PINK = "#f0bfc4"; GRAY = "#d7ccce"; GRAY2 = "#b5a5a9"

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
        self.w, self.h = w, h
        self.defs = []; self.body = []
        self._maxy = 0
    def _see(self, *ys):
        for v in ys:
            try: self._maxy = max(self._maxy, float(v))
            except (TypeError, ValueError): pass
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
    def text(self, x, y, s, size, bold=False, fill="#000", anchor="start"):
        size = _eff(size)
        ya = y + size * 0.75
        self._see(y + size * 1.15)
        self.body.append(f'<text x="{x:.1f}" y="{ya:.1f}" font-family="Inter" '
                         f'font-size="{size}" font-weight="{700 if bold else 400}" fill="{fill}" '
                         f'text-anchor="{anchor}">{esc(s)}</text>')
    def image(self, x, y, w, h, data):
        self._see(float(y) + float(h))
        b64 = base64.b64encode(data).decode()
        self.body.append(f'<image x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" '
                         f'preserveAspectRatio="none" href="data:image/png;base64,{b64}"/>')
    def grad(self, gid, stops):
        s = "".join(f'<stop offset="{o}" stop-color="{c}"/>' for o, c in stops)
        self.defs.append(f'<linearGradient id="{gid}" x1="0" y1="0" x2="0" y2="1">{s}</linearGradient>')
    def save(self, path):
        h = int(self._maxy + 48) if self._maxy > 0 else self.h
        svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{self.w}" height="{h}" '
               f'viewBox="0 0 {self.w} {h}">'
               f'<defs>{"".join(self.defs)}</defs>'
               f'<rect width="{self.w}" height="{h}" fill="{BG}"/>'
               + "".join(self.body) + "</svg>")
        with open(path, "w") as f: f.write(svg)
        print("saved", path, len(svg) // 1024, "KB")

# ---------------------------------------------------------------- shared pieces
def chip(svg, x, y, s, size, bold, fg, bg, outline=None, padx=10, pady=6):
    f = F(size, bold)
    w = tl(s, f) + 2 * padx; h = size + 2 * pady
    svg.rect(x, y, w, h, h / 2, fill=bg, stroke=outline, sw=1)
    svg.text(x + padx, y + pady - 1, s, size, bold, fg)
    return x + w

def sec_head(svg, y, label, title, note, fg=MAROON, bg=SOFT, ln=SOFT2):
    chip(svg, M, y, label, 11.5, True, fg, bg, ln)
    yy = y + 38
    svg.text(M, yy, title, 27, True, INK)
    f = F(13.5)
    ny = yy + 6
    for l in wrap(note, f, 380):
        svg.text(W - M, ny, l, 13.5, False, MUTED, anchor="end"); ny += 23.60
    return max(yy + 44, ny + 8)

def footer(svg, y, title, sub):
    svg.rect(M, y, CW, 96, 20, fill=DARK)
    svg.text(M + 30, y + 22, title, 17, True, "#ffffff")
    svg.text(M + 30, y + 52, sub, 13.5, False, blend("#ffffff", DARK, 0.25))
    f = F(13, True); bt = "Try the live app →"
    bw = tl(bt, f) + 36
    svg.rect(W - M - 30 - bw, y + 30, bw, 36, 18, fill=blend("#ffffff", DARK, 0.85),
             stroke=blend("#ffffff", DARK, 0.7), sw=1)
    svg.text(W - M - 30 - bw + 18, y + 40, bt, 13, True, "#ffffff")
    return y + 96

def grad_hero(svg, y, h, gid):
    svg.grad(gid, [("0", DARK), ("0.55", "#761f31"), ("1", MAROON)])
    svg.rect(M, y, CW, h, 24, fill=f"url(#{gid})")
    svg.circle(W - 130, y + h / 2, 190, fill="#ffffff", opacity=0.04)

def ic_car(svg, cx, cy, w, body, roof, heads=(), wheel="#2b2024"):
    h = w * 0.30
    x0, x1 = cx - w / 2, cx + w / 2
    y0 = cy - h / 2
    rx0, rx1 = x0 + w * 0.16, x1 - w * 0.16
    ry = y0 - h * 0.52
    svg.rect(x0, y0, w, h, h * 0.42, fill=body)
    svg.poly([(x0 + w * 0.10, y0 + 2), (rx0, ry), (rx1, ry), (x1 - w * 0.10, y0 + 2)], fill=roof)
    wr = w * 0.115
    for wx in (x0 + w * 0.14, x1 - w * 0.14):
        svg.circle(wx, y0 + h, wr, fill=wheel)
    n = len(heads)
    for i, c in enumerate(heads):
        hx_ = rx0 + (rx1 - rx0) * (i + 1) / (n + 1)
        svg.circle(hx_, ry - h * 0.1 + w * 0.038, w * 0.038, fill=c)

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

def ic_book(svg, cx, cy, r, col):
    svg.rect(cx - r, cy - r * 0.8, r * 1.05, r * 1.6, 3, stroke=col, sw=2.4)
    svg.rect(cx - r * 0.05, cy - r * 0.8, r * 1.05, r * 1.6, 3, stroke=col, sw=2.4)
    svg.line([(cx, cy - r * 0.7), (cx, cy + r * 0.7)], col, 2.4)

def ic_leaf(svg, cx, cy, r, col):
    svg.ellipse(cx - r, cy - r * 0.75, r, r * 0.75, fill=col)
    svg.line([(cx - r * 0.55, cy + r * 0.35), (cx + r * 0.55, cy - r * 0.35)], "#ffffff", 2.4)

def ic_grad_cap(svg, cx, cy, r, col):
    svg.poly([(cx, cy - r * 0.75), (cx + r * 1.15, cy - r * 0.15), (cx, cy + r * 0.45), (cx - r * 1.15, cy - r * 0.15)], fill=col)
    svg.rect(cx - r * 0.62, cy - r * 0.05, r * 1.24, r * 0.77, 4, stroke=col, sw=2.6)
    svg.line([(cx + r * 1.1, cy - r * 0.1), (cx + r * 1.1, cy + r * 0.75)], col, 2.6)

def ic_case(svg, cx, cy, r, col):
    svg.rect(cx - r, cy - r * 0.55, 2 * r, r * 1.3, 6, fill=col)
    svg.rect(cx - r * 0.3, cy - r * 0.9, r * 0.6, r * 0.45, 3, stroke=col, sw=2.6)
    svg.line([(cx - r, cy + r * 0.1), (cx + r, cy + r * 0.1)], "#ffffff", 2.4)

def ic_down(svg, cx, cy, r, col):
    svg.line([(cx, cy - r * 0.8), (cx, cy + r * 0.45)], col, 3.2)
    svg.poly([(cx - r * 0.5, cy + r * 0.15), (cx + r * 0.5, cy + r * 0.15), (cx, cy + r * 0.75)], fill=col)
    svg.line([(cx - r * 0.75, cy + r * 0.95), (cx + r * 0.75, cy + r * 0.95)], col, 3.2)

def ic_clock(svg, cx, cy, r, col):
    svg.circle(cx, cy, r, stroke=col, sw=3)
    svg.line([(cx, cy - r * 0.45), (cx, cy), (cx + r * 0.4, cy + r * 0.3)], col, 3)

def ic_crown(svg, cx, cy, r, col):
    svg.poly([(cx - r, cy + r * 0.7), (cx - r, cy - r * 0.4), (cx - r * 0.45, cy + r * 0.05),
              (cx, cy - r * 0.7), (cx + r * 0.45, cy + r * 0.05), (cx + r, cy - r * 0.4),
              (cx + r, cy + r * 0.7)], fill=col)

def ic_jam(svg, cx, cy, r, col, col2):
    ic_car(svg, cx - r * 0.62, cy + r * 0.35, r * 0.85, col, DEEP)
    ic_car(svg, cx + r * 0.62, cy + r * 0.35, r * 0.85, col2, "#c8757f")
    for pts in [((cx - r * 0.95, cy - r * 0.65), (cx - r * 0.55, cy - r * 0.65)),
                ((cx - r * 0.75, cy - r * 0.95), (cx - r * 0.75, cy - r * 0.45)),
                ((cx + r * 0.35, cy - r * 0.65), (cx + r * 0.75, cy - r * 0.65)),
                ((cx + r * 0.55, cy - r * 0.95), (cx + r * 0.55, cy - r * 0.45))]:
        svg.line(pts, AMBER, 3)

def ic_cloud(svg, cx, cy, r, col):
    svg.ellipse(cx - r * 0.5, cy + r * 0.22, r * 0.45, r * 0.38, fill=col)
    svg.ellipse(cx, cy - r * 0.25, r * 0.55, r * 0.6, fill=col)
    svg.ellipse(cx + r * 0.45, cy + r * 0.12, r * 0.5, r * 0.48, fill=col)
    svg.rect(cx - r * 0.9, cy + r * 0.15, r * 1.8, r * 0.47, r * 0.24, fill=col)
    svg.line([(cx - r * 0.1, cy + r * 0.5), (cx + r * 0.45, cy - r * 0.1)], "#ffffff", 2.6)

def ic_clip(svg, cx, cy, r, col):
    svg.rect(cx - r * 0.75, cy - r * 0.85, r * 1.5, r * 1.8, 6, fill=col)
    svg.rect(cx - r * 0.45, cy - r * 1.0, r * 0.9, r * 0.28, 4, fill=DEEP)
    for i, yy in enumerate([-0.35, 0.05, 0.45]):
        svg.line([(cx - r * 0.45, cy + r * yy), (cx + r * (0.5 if i != 1 else 0.2), cy + r * yy)], "#ffffff", 3)

def ic_chat(svg, cx, cy, r, col):
    svg.rect(cx - r * 0.95, cy - r * 0.8, r * 1.9, r * 1.25, r * 0.35, fill=col)
    svg.poly([(cx - r * 0.4, cy + r * 0.4), (cx - r * 0.05, cy + r * 0.4), (cx - r * 0.45, cy + r * 0.85)], fill=col)
    for dx in (-0.4, 0, 0.4):
        svg.circle(cx + r * dx, cy - r * 0.2, 4, fill="#ffffff")

def ic_grid(svg, cx, cy, r, col):
    for i in range(3):
        for j in range(3):
            c = col if (i + j) % 2 == 0 else GRAY
            svg.rect(cx - r * 0.8 + j * r * 0.6, cy - r * 0.8 + i * r * 0.6, r * 0.42, r * 0.42, 3, fill=c)

def ic_magnifier(svg, cx, cy, r, col):
    svg.circle(cx - r * 0.2, cy - r * 0.2, r * 0.55, stroke=col, sw=3.4)
    svg.line([(cx + r * 0.3, cy + r * 0.3), (cx + r * 0.85, cy + r * 0.85)], col, 4)

def ic_target(svg, cx, cy, r, col):
    svg.circle(cx, cy, r, stroke=col, sw=3)
    svg.circle(cx, cy, r * 0.45, stroke=col, sw=3)
    svg.circle(cx, cy, 4, fill=col)

def ic_fishbone(svg, cx, cy, r, col):
    svg.line([(cx - r * 0.9, cy), (cx + r * 0.8, cy)], col, 3.4)
    svg.poly([(cx + r * 0.8, cy - 7), (cx + r * 0.8, cy + 7), (cx + r * 1.05, cy)], fill=col)
    for dx, dy in [(-0.45, -0.55), (0.15, -0.55), (-0.45, 0.55), (0.15, 0.55)]:
        x1, y1 = cx + r * (dx + 0.3), cy + r * dy
        svg.line([(cx + r * dx, cy), (x1, y1)], GRAY2, 3)
        svg.line([(x1 - 12, y1), (x1 + 12, y1)], GRAY2, 3)

def ic_triangle(svg, cx, cy, r, col):
    svg.poly([(cx, cy - r * 0.8), (cx - r * 0.85, cy + r * 0.6), (cx + r * 0.85, cy + r * 0.6)],
             stroke=col, sw=3.4)
    for px, py in [(cx, cy - r * 0.8), (cx - r * 0.85, cy + r * 0.6), (cx + r * 0.85, cy + r * 0.6)]:
        svg.circle(px, py, 6, fill=col)

def topbar(svg, pill_text):
    y = 30.68
    svg.rect(M, y, 38, 38, 11, fill=MAROON)
    svg.text(M + 19, y + 9, "W", 19, True, "#ffffff", anchor="middle")
    svg.text(M + 52, y + 3, "WayWeGo", 18, True, DARK)
    svg.text(M + 52, y + 25, "UI / UX CASE STUDY", 10.5, True, MUTED)
    f = F(12.5, True)
    tw = tl(pill_text, f)
    chip(svg, W - M - tw - 20, y + 5, pill_text, 12.5, True, DARK, CARD, LINE)

# ================================================================ SECTION 1
def build_s1():
    s = SVG(W, 1)
    topbar(s, "Sustainable carpooling · UAE")
    y = 103.84
    hh = 460
    grad_hero(s, y, hh, "g1")
    cx0 = M + 36
    chip(s, cx0, y + 40, "01  ·  PROJECT OVERVIEW", 12, True, "#ffffff",
         blend("#ffffff", DEEP, 0.86), blend("#ffffff", DEEP, 0.72))
    s.text(cx0, y + 92, "Your sustainable", 56, True, "#ffffff")
    s.text(cx0, y + 156, "commute, shared.", 56, True, PINK)
    yy = y + 240
    f = F(16.5)
    for l in wrap("WayWeGo is a carpooling app for university students in the UAE. One app, two ways to travel — ride with someone, or drive and share your seats.", f, 500):
        s.text(cx0, yy, l, 16.5, False, blend("#ffffff", DEEP, 0.12)); yy += 30.68
    yy += 21.24
    px = cx0
    for ptext in ["Middlesex University Dubai", "CST3180 · UX Design", "7 emirates"]:
        fx = F(12.5, True); pw = tl(ptext, fx) + 24
        s.rect(px, yy, pw, 34, 17, fill=blend("#ffffff", DEEP, 0.87), stroke=blend("#ffffff", DEEP, 0.78), sw=1)
        s.text(px + 12, yy + 8, ptext, 12.5, True, "#ffffff")
        px += pw + 10
    # hero image panel
    hero = Image.open("assets/section1-hero.png").convert("RGB")
    bgI = Image.new("RGB", hero.size, hero.getpixel((0, 0)))
    diff = ImageChops.difference(hero, bgI).convert("L").point(lambda p: 255 if p > 225 else 0)
    bbox = diff.getbbox()
    if bbox:
        pad = 20
        hero = hero.crop((max(0, bbox[0] - pad), max(0, bbox[1] - pad),
                          min(hero.width, bbox[2] + pad), min(hero.height, bbox[3] + pad)))
    panel_w = 620; ih = int(panel_w * hero.height / hero.width)
    if ih > 392:
        ih = 392; panel_w = int(392 * hero.width / hero.height)
        hero = hero.resize((panel_w, ih), Image.LANCZOS)
    buf = io.BytesIO(); hero.save(buf, "PNG", optimize=True)
    ppad = 16
    pw_full = panel_w + 2 * ppad; ph_full = ih + 2 * ppad
    panel_x = W - M - 36 - pw_full; py0 = y + (hh - ph_full) // 2
    s.rect(panel_x, py0, pw_full, ph_full, 18, fill="#ffffff")
    s.image(panel_x + ppad, py0 + ppad, panel_w, ih, buf.getvalue())
    y += hh + 40.12

    # intro
    y = sec_head(s, y, "INTRODUCTION", "What is WayWeGo?",
                 "Simple idea, real problem. Built for students who commute every day.")
    main_w = 830; fact_w = CW - main_w - 20
    s.rect(M, y, main_w, 268, 22, fill=CARD, stroke=LINE, sw=1)
    s.text(M + 28, y + 26, "A carpooling app made for UAE students", 20, True, INK)
    py = y + 64
    f = F(15.5)
    for para in [
        "WayWeGo helps university students commute across the UAE in a cheaper and greener way. Students who need a ride can find one that matches their route, time, and comfort. Students who have a car can offer empty seats and choose who rides with them.",
        "Both sides use the same account, wallet, and rewards. Every shared trip saves money and reduces carbon emissions — and students earn credits for it.",
        "WayWeGo started as a classroom project. It became a working app after research, user testing, expert feedback, and competition pitching.",
    ]:
        for l in wrap(para, f, main_w - 56):
            s.text(M + 28, py, l, 15.5, False, BODY); py += 28.32
        py += 14.16
    fx0 = M + main_w + 20
    s.rect(fx0, y, fact_w, 268, 22, fill=blend(SOFT, "#ffffff", 0.45), stroke=LINE, sw=1)
    facts = [
        (ic_heart, MAROON, "Built for students first", "Designed around real student commutes in Dubai and Sharjah."),
        (ic_book, MAROON, "Researched, not guessed", "50 surveys, 10 interviews, user testing, and expert review."),
        (ic_leaf, GREEN, "Sustainability built in", "Every shared ride earns eco credits for future trips."),
    ]
    fy = y + 30
    for ic, col, t1, t2 in facts:
        s.rect(fx0 + 24, fy, 38, 38, 12, fill="#ffffff", stroke=LINE, sw=1)
        ic(s, fx0 + 43, fy + 19, 11, col)
        s.text(fx0 + 76, fy - 1, t1, 14.5, True, INK)
        ly = fy + 20
        for l in wrap(t2, F(12.5), fact_w - 92):
            s.text(fx0 + 76, ly, l, 12.5, False, MUTED); ly += 20.06
        fy = max(ly + 18, fy + 78)
    y += 316.24 + 40.12

    # problems
    y = sec_head(s, y, "PROBLEM STATEMENT", "Why students need a better commute",
                 "Traffic in Dubai and Sharjah is not just a delay. It costs time, money, and health.")
    cw3 = (CW - 40) / 3; ph= 389.40
    probs = [
        ("PROBLEM 01", "jam", MAROON, SOFT, "Daily traffic congestion",
         "Most drivers face traffic every day. Students lose hours on the road before class even starts.",
         "71% of drivers", "face daily congestion in the UAE", DARK),
        ("PROBLEM 02", "heart", MAROON, SOFT, "Health, environment & economy",
         "More solo cars mean more pollution, more stress, and higher petrol costs for students.",
         "Higher cost", "for every solo trip", DARK),
        ("PROBLEM 03", "cloud", GREEN, GSOFT, "Increased carbon emissions",
         "When students drive alone, every trip adds emissions. Sharing a car cuts them instantly.",
         "Less CO₂", "when seats are shared", GREEN),
    ]
    for i, (num, icn, col, cbg, t1, t2, s1, s2, cbg2) in enumerate(probs):
        x0 = M + i * (cw3 + 20)
        green = icn == "cloud"
        s.rect(x0, y, cw3, ph, 20, fill=CARD, stroke=LINE, sw=1)
        s.rect(x0, y, 5, ph, 2, fill=GREEN if green else MAROON)
        s.text(x0 + 24, y + 20, num, 11, True, MUTED)
        s.rect(x0 + 24, y + 44, 52, 52, 15, fill=cbg)
        icf = {"jam": lambda: ic_jam(s, x0 + 50, y + 70, 24, MAROON, "#c8757f"),
               "heart": lambda: ic_heart(s, x0 + 50, y + 70, 24, col),
               "cloud": lambda: ic_cloud(s, x0 + 50, y + 70, 24, col)}[icn]
        icf()
        ty = y + 112
        for l in wrap(t1, F(18, True), cw3 - 48):
            s.text(x0 + 24, ty, l, 18, True, INK); ty += 29.50
        ty += 7.08
        for l in wrap(t2, F(13.5), cw3 - 48):
            s.text(x0 + 24, ty, l, 13.5, False, SUB); ty += 23.60
        sy = y + ph - 78
        f1 = F(13, True); w1 = tl(s1, f1) + 24; w2 = tl(s2, F(10.5)) + 24
        sw_ = max(w1, w2) + 8
        s.rect(x0 + 24, sy, sw_, 54, 12, fill=cbg2)
        s.text(x0 + 36, sy + 9, s1, 13, True, "#ffffff")
        s.text(x0 + 36, sy + 30, s2, 10.5, False, blend("#ffffff", cbg2, 0.35))
    y += ph + 25.96

    # compare strip
    ch= 438.96
    s.rect(M, y, CW, ch, 22, fill=blend(SOFT, "#ffffff", 0.5), stroke=LINE, sw=1)
    t = "Solo driving vs. shared driving"
    s.text(W / 2, y + 24, t, 18, True, INK, anchor="middle")
    t2 = "The same three students. Very different cost — and very different impact."
    s.text(W / 2, y + 58, t2, 13.5, False, MUTED, anchor="middle")
    gy = y + 170
    for i in range(3):
        ic_car(s, M + 120 + i * 165, gy, 150, GRAY, GRAY2, heads=("#2b2024",))
    s.line([(M + 80, gy + 96), (M + 480, gy + 96)], MAROON, 4)
    s.poly([(M + 468, gy + 86), (M + 492, gy + 96), (M + 468, gy + 106)], fill=MAROON)
    t = "3 cars · 3 drivers · full petrol cost"
    s.text(M + 280, gy + 118, t, 14, True, MUTED, anchor="middle")
    t = "More traffic · more emissions"
    s.text(M + 280, gy + 140, t, 12.5, False, MUTED, anchor="middle")
    ic_car(s, W / 2 + 150, gy - 4, 240, MAROON, DEEP, heads=("#2b2024", GREEN, AMBER))
    t = "1 car · 3 students"
    s.text(W / 2 + 150, gy + 118, t, 14, True, DARK, anchor="middle")
    t = "Shared cost · less CO₂ · new friends"
    s.text(W / 2 + 150, gy + 140, t, 12.5, False, GREEN, anchor="middle")
    ly = y + ch - 34; lx = W / 2 - 330
    for lbl, c in [("Solo driving", GRAY2), ("WayWeGo carpool", MAROON), ("Lower impact", GREEN)]:
        s.circle(lx + 5, ly + 5, 5, fill=c)
        s.text(lx + 18, ly - 3, lbl, 13, True, SUB)
        lx += tl(lbl, F(13, True)) + 56
    y += ch + 40.12

    # objectives
    y = sec_head(s, y, "OBJECTIVES", "What WayWeGo must do well",
                 "Eight goals from research. Every screen and feature was tested against them.")
    objs = [
        ("1", "Easy to find a ride", "Students can find rides that match their needs."),
        ("2", "Flexible travel", "Schedule rides in advance, on your own time."),
        ("3", "Affordable commute", "Split costs and use reward credits for future rides."),
        ("4", "Comfortable commute", "Set preferences and choose who you travel with."),
        ("5", "Drive and earn", "Register your car, post rides, accept riders you choose."),
        ("6", "Stay updated", "Live updates, chat, notifications, and requests."),
        ("7", "Convenient matching", "Rides matched by route and time."),
        ("8", "Reward sustainability", "Earn rewards based on carbon saved."),
    ]
    oh= 122.72; ow = (CW - 16) / 2
    for i, (n, t1, t2) in enumerate(objs):
        x0 = M + (i % 2) * (ow + 16); y0 = y + (i // 2) * (oh + 14.16)
        s.rect(x0, y0, ow, oh, 18, fill=CARD, stroke=LINE, sw=1)
        s.circle(x0 + 39, y0 + oh / 2, 17, fill=MAROON)
        s.text(x0 + 39, y0 + oh / 2 - 11, n, 15, True, "#ffffff", anchor="middle")
        s.text(x0 + 70, y0 + 22, t1, 15, True, INK)
        ly = y0 + 48
        for l in wrap(t2, F(13), ow - 96):
            s.text(x0 + 70, ly, l, 13, False, MUTED); ly += 21.24
    y += 4.72 * (oh + 14.16) + 40.12

    # target market
    y = sec_head(s, y, "TARGET MARKET", "Start with students. Grow to everyone.",
                 "Students first — because they commute daily and give honest feedback.",
                 fg=GREEN, bg=GSOFT, ln=GLINE)
    mw2 = (CW - 20) / 2; mh= 283.20
    mk = [
        (ic_grad_cap, MAROON, SOFT, "Initially — University students",
         "Students travelling from different places across the UAE. They face diverse commuting issues and are the best critics to test the idea.", "NOW", DARK),
        (ic_case, GREEN, GSOFT, "Future — Working professionals",
         "After a successful trial with students, expand to working professionals — then to the entire population of the UAE.", "FUTURE", GREEN),
    ]
    for i, (ic, col, cbg, t1, t2, tag, tagc) in enumerate(mk):
        x0 = M + i * (mw2 + 20)
        s.rect(x0, y, mw2, mh, 20, fill=CARD, stroke=LINE, sw=1)
        s.rect(x0 + 26, y + 26, 52, 52, 15, fill=cbg)
        ic(s, x0 + 52, y + 52, 20, col)
        s.text(x0 + 26, y + 94, t1, 18, True, INK)
        ly = y + 128
        for l in wrap(t2, F(14), mw2 - 52):
            s.text(x0 + 26, ly, l, 14, False, SUB); ly += 24.78
        tf = F(11.5, True); twd = tl(tag, tf) + 20
        s.rect(x0 + 26, ly + 10, twd, 26, 13, fill=tagc)
        s.text(x0 + 36, ly + 16, tag, 11.5, True, "#ffffff")
    y += mh + 40.12

    # business model
    y = sec_head(s, y, "BUSINESS MODEL", "Free to use. Fair to run.",
                 "Simple model, built for students first.")
    bw3 = (CW - 40) / 3; bh = 190
    biz = [(ic_down, "Free to download", "Available on Google Play and the App Store."),
           (ic_clock, "Small service charge", "A minimal percentage from each journey."),
           (ic_crown, "Premium subscriptions", "Extra features for power users.")]
    for i, (ic, t1, t2) in enumerate(biz):
        x0 = M + i * (bw3 + 20)
        s.rect(x0, y, bw3, bh, 20, fill=CARD, stroke=LINE, sw=1)
        s.rect(x0 + bw3 / 2 - 26, y + 28, 52, 52, 15, fill=SOFT)
        ic(s, x0 + bw3 / 2, y + 54, 20, MAROON)
        s.text(x0 + bw3 / 2, y + 98, t1, 16, True, INK, anchor="middle")
        ly = y + 128
        for l in wrap(t2, F(13), bw3 - 56):
            s.text(x0 + bw3 / 2, ly, l, 13, False, MUTED, anchor="middle"); ly += 22.42
    y += bh + 42.48
    footer(s, y, "WayWeGo — Your seat is waiting.",
           "Next: Research — how we listened to students before designing anything.")
    s.save("behance/section1.svg")

# ================================================================ SECTION 2
def build_s2():
    s = SVG(W, 1)
    topbar(s, "Research · Listening first")
    y = 103.84
    hh = 400
    grad_hero(s, y, hh, "g2")
    cx0 = M + 36
    chip(s, cx0, y + 38, "02  ·  RESEARCH", 12, True, "#ffffff",
         blend("#ffffff", DEEP, 0.86), blend("#ffffff", DEEP, 0.72))
    s.text(cx0, y + 88, "We didn't guess.", 48, True, "#ffffff")
    s.text(cx0, y + 144, "We listened.", 48, True, PINK)
    yy = y + 212
    f = F(16)
    for l in wrap("Before designing a single screen, we ran six research steps — from a fishbone of congestion causes to surveys, interviews, and a heuristics review of existing apps.", f, 520):
        s.text(cx0, yy, l, 16, False, blend("#ffffff", DEEP, 0.12)); yy += 29.50
    yy += 18.88
    px = cx0
    for ptext in ["Microsoft Teams", "Miro boards", "SurveyMonkey", "Excel"]:
        fx = F(12.5, True); pw = tl(ptext, fx) + 24
        s.rect(px, yy, pw, 34, 17, fill=blend("#ffffff", DEEP, 0.87), stroke=blend("#ffffff", DEEP, 0.78), sw=1)
        s.text(px + 12, yy + 8, ptext, 12.5, True, "#ffffff")
        px += pw + 10
    # hero right panel 2x2 tiles
    panel_w = 560; panel_x = W - M - 36 - panel_w
    panel_y = y + 34; panel_h = hh - 68
    s.rect(panel_x, panel_y, panel_w, panel_h, 18, fill="#ffffff")
    tiles = [
        (ic_clip, "50-response survey", "Quantitative data"),
        (ic_chat, "10 interviews", "Qualitative depth"),
        (ic_grid, "Excel clustering", "Patterns in data"),
        (ic_magnifier, "App heuristics", "Existing solutions"),
    ]
    twid = (panel_w - 20 - 36) / 2; thh = (panel_h - 20 - 36) / 2
    for i, (ic, t1, t2) in enumerate(tiles):
        tx = panel_x + 18 + (i % 2) * (twid + 20)
        ty = panel_y + 18 + (i // 2) * (thh + 20)
        s.rect(tx, ty, twid, thh, 14, fill=SOFT, stroke=SOFT2, sw=1)
        ic(s, tx + 44, ty + thh / 2 - 8, 18, MAROON if i % 2 == 0 else GREEN)
        s.text(tx + 78, ty + thh / 2 - 24, t1, 14, True, INK)
        s.text(tx + 78, ty + thh / 2 + 2, t2, 12, False, MUTED)
    y += hh + 40.12

    y = sec_head(s, y, "RESEARCH PROCESS", "How the research ran",
                 "Six steps, from a raw problem to design requirements.")
    steps = [
        (ic_target, "STEP 01 · Challenge & team",
         "Chose 1 of 5 design challenges, then formed a group of 5 with complementary skills — thinking, designing, analysing, UX/UI. Collaboration ran on Microsoft Teams and Miro boards."),
        (ic_fishbone, "STEP 02 · Fishbone diagram",
         "Mapped the root causes of UAE traffic congestion — solo driving habits, costs, infrastructure — so the app attacks causes, not symptoms."),
        (ic_magnifier, "STEP 03 · Heuristics evaluation",
         "Evaluated existing transport apps: what works (booking, payments, ratings) and what's missing for students — comfort, trust, sustainability rewards."),
        (ic_clip, "STEP 04 · Survey — 50 responses",
         "Research questions shared via SurveyMonkey and answered by licensed university students. Quantitative clustering in Excel revealed cost and preference patterns."),
        (ic_chat, "STEP 05 · Interviews — 10 students",
         "Scripted interviews with university students holding a valid UAE licence. Every session transcribed, then clustered using behavioural mapping."),
        (ic_triangle, "STEP 06 · Triangulation",
         "Survey, interview, and heuristic findings analysed together (Denzin, 2015). Where all three agreed, they became design requirements."),
    ]
    sw3 = (CW - 40) / 3; shh= 316.24
    for i, (ic, num, body) in enumerate(steps):
        x0 = M + (i % 3) * (sw3 + 20); y0 = y + (i // 3) * (shh + 21.24)
        acc = MAROON if i // 3 == 0 else GREEN
        accbg = SOFT if i // 3 == 0 else GSOFT
        s.rect(x0, y0, sw3, shh, 20, fill=CARD, stroke=LINE, sw=1)
        s.rect(x0, y0, 5, shh, 2, fill=acc)
        s.text(x0 + 24, y0 + 20, num, 11, True, acc)
        s.rect(x0 + 24, y0 + 46, 52, 52, 15, fill=accbg)
        ic(s, x0 + 50, y0 + 72, 20, acc)
        ly = y0 + 116
        for l in wrap(body, F(13.5), sw3 - 48):
            s.text(x0 + 24, ly, l, 13.5, False, SUB); ly += 23.60
    y += 2.36 * (shh + 21.24) + 40.12

    # stat band
    bh = 132
    s.rect(M, y, CW, bh, 22, fill=DARK)
    stats = [("50", "survey responses"), ("10", "student interviews"),
             ("5 → 1", "design challenges chosen"), ("6", "research steps")]
    colw = CW / 4
    for i, (n, lbl) in enumerate(stats):
        sx = M + i * colw + colw / 2
        s.text(sx, y + 26, n, 34, True, "#ffffff", anchor="middle")
        s.text(sx, y + 82, lbl, 13, False, blend("#ffffff", DARK, 0.3), anchor="middle")
        if i > 0:
            s.line([(M + i * colw, y + 30), (M + i * colw, y + 102)], blend("#ffffff", DARK, 0.72), 1)
    y += bh + 40.12

    # key finding
    fh_= 354.00
    s.rect(M, y, CW, fh_, 22, fill=CARD, stroke=LINE, sw=1)
    s.rect(M, y, 6, fh_, 2, fill=MAROON)
    chip(s, M + 30, y + 26, "WHAT WE HEARD", 11.5, True, MAROON, SOFT, SOFT2)
    s.text(M + 30, y + 72, "\u201C Price gets students interested — comfort, trust,", 21, True, DARK)
    s.text(M + 30, y + 102, "and rewards make them switch. \u201D", 21, True, DARK)
    findings = [
        "Comfort preferences — music, A/C, chatting, luggage, no smoking",
        "Choosing who they ride with, and transparent pricing",
        "Flexible, schedulable rides that match route and time",
        "Rewards that recognise going green",
    ]
    fy = y + 158
    for i, txt in enumerate(findings):
        bx = M + 30 + (i % 2) * ((CW - 60) / 2); by = fy + (i // 2) * 62
        s.circle(bx + 9, by + 11, 9, fill=GSOFT)
        s.text(bx + 5, by + 4, "✓", 11, True, GREEN)
        s.text(bx + 30, by, txt, 14, False, BODY)
    y += fh_ + 40.12

    y = sec_head(s, y, "FROM FINDINGS TO FEATURES", "Every insight became a feature",
                 "Research didn't sit in a report — it turned into the app's core.")
    conns = [
        ("Cost worries", "Fare splitting + wallet"),
        ("Long, fixed commutes", "Route & time matching"),
        ("Travelling with strangers", "Preferences + profiles"),
        ("No reason to go green", "W Rewards eco credits"),
    ]
    cw4 = (CW - 60) / 4; chh = 168
    for i, (f1, f2) in enumerate(conns):
        x0 = M + i * (cw4 + 20)
        s.rect(x0, y, cw4, chh, 18, fill=CARD, stroke=LINE, sw=1)
        ly = y + 24
        for l in wrap(f1, F(13), cw4 - 48):
            s.text(x0 + 24, ly, l, 13, False, MUTED); ly += 22.42
        ay = ly + 14
        s.line([(x0 + 24, ay), (x0 + 56, ay)], MAROON, 4)
        s.poly([(x0 + 52, ay - 8), (x0 + 68, ay), (x0 + 52, ay + 8)], fill=MAROON)
        ty = ay + 24
        for l in wrap(f2, F(15.5, True), cw4 - 44):
            s.text(x0 + 24, ty, l, 15.5, True, DARK); ty += 25.96
        tf = F(10.5, True)
        s.rect(x0 + 24, y + chh - 34, tl("Feature", tf) + 20, 24, 12, fill=SOFT)
        s.text(x0 + 32, y + chh - 30, "Feature", 10.5, True, MAROON)
    y += chh + 42.48
    footer(s, y, "Research done. Requirements locked.",
           "Next: Persona, user stories & journey map — meet Ethan.")
    s.save("behance/section2.svg")

build_s1()
build_s2()
