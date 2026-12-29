#!/usr/bin/env python3
"""WayWeGo Behance case study — pages 1 & 2 as Figma-editable SVG.
Editorial, story-driven layout. Black placeholders mark where the team's
own images go (named PLACEHOLDER-* for easy layer lookup in Figma)."""
import io, base64
from PIL import Image, ImageChops, ImageDraw, ImageFont

W = 1400; M = 80; CW = W - 2 * M
TOTAL_PAGES = "12"

REG = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"

MAROON = "#8f2c3e"; DEEP = "#651828"; DARK = "#4e1220"
SOFT = "#fdf2f3"; SOFT2 = "#f9e0e2"; BG = "#f8f4f3"; CARD = "#ffffff"
INK = "#2b2024"; BODY = "#4a3a3f"; SUB = "#5a4a4f"; MUTED = "#806d73"
LINE = "#eadbdc"; GREEN = "#047857"; GSOFT = "#ecfdf5"; GLINE = "#a7f3d0"
AMBER = "#b45309"; PINK = "#f0bfc4"; GRAY = "#d7ccce"; GRAY2 = "#b5a5a9"
PLACE = "#101010"

_fc = {}
def F(size, bold=False):
    k = (size, bold)
    if k not in _fc: _fc[k] = ImageFont.truetype(BOLD if bold else REG, int(size * 2))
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
    def __init__(self, w):
        self.w = w; self.defs = []; self.body = []; self._g = 0
    def g_open(self, name=None):
        if name: self.body.append(f'<g id="{esc(name)}">')
        else:
            self._g += 1; self.body.append("<g>")
    def g_close(self):
        self.body.append("</g>")
    def rect(self, x, y, w, h, r=0, fill=None, stroke=None, sw=1, opacity=None):
        a = f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}"'
        if r: a += f' rx="{r:.1f}"'
        if fill: a += f' fill="{fill}"'
        else: a += ' fill="none"'
        if stroke: a += f' stroke="{stroke}" stroke-width="{sw}"'
        if opacity: a += f' opacity="{opacity}"'
        self.body.append(a + "/>")
    def circle(self, cx, cy, r, fill=None, stroke=None, sw=1, opacity=None):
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
        p = " ".join(f"{x:.1f},{y:.1f}" for x, y in pts)
        a = f'<polygon points="{p}"'
        if fill: a += f' fill="{fill}"'
        else: a += ' fill="none"'
        if stroke: a += f' stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="round"'
        self.body.append(a + "/>")
    def line(self, pts, stroke, sw=1):
        d = "M " + " L ".join(f"{x:.1f} {y:.1f}" for x, y in pts)
        self.body.append(f'<path d="{d}" fill="none" stroke="{stroke}" '
                         f'stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round"/>')
    def text(self, x, y, s, size, bold=False, fill="#000", anchor="start", spacing=None):
        ya = y + size * 0.75
        sp = f' letter-spacing="{spacing}"' if spacing else ""
        self.body.append(f'<text x="{x:.1f}" y="{ya:.1f}" font-family="Inter, \'Segoe UI\', Arial, sans-serif" '
                         f'font-size="{size}" font-weight="{700 if bold else 400}" fill="{fill}" '
                         f'text-anchor="{anchor}"{sp}>{esc(s)}</text>')
    def image(self, x, y, w, h, data):
        b64 = base64.b64encode(data).decode()
        self.body.append(f'<image x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" '
                         f'preserveAspectRatio="none" href="data:image/png;base64,{b64}"/>')
    def grad(self, gid, stops):
        s = "".join(f'<stop offset="{o}" stop-color="{c}"/>' for o, c in stops)
        self.defs.append(f'<linearGradient id="{gid}" x1="0" y1="0" x2="0" y2="1">{s}</linearGradient>')
    def save(self, path, h):
        svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{self.w}" height="{h}" '
               f'viewBox="0 0 {self.w} {h}">'
               f'<defs>{"".join(self.defs)}</defs>'
               f'<rect width="{self.w}" height="{h}" fill="{BG}"/>'
               + "".join(self.body) + "</svg>")
        with open(path, "w") as f: f.write(svg)
        print("saved", path, len(svg) // 1024, "KB")

# ---------------------------------------------------------------- shared parts
def header(s, page_no):
    s.g_open("Running header")
    y = 48
    s.rect(M, y, 40, 40, 12, fill=MAROON)
    s.text(M + 20, y + 10, "W", 20, True, "#ffffff", anchor="middle")
    s.text(M + 54, y + 4, "WayWeGo", 20, True, DARK)
    s.text(M + 54, y + 27, "Sustainable carpooling — UX case study", 12.5, False, MUTED)
    s.text(W - M, y + 14, f"{page_no} / {TOTAL_PAGES}", 13.5, True, MUTED, anchor="end")
    s.g_close()

def footer(s, y, page_no, transition):
    s.g_open("Page footer")
    s.line([(M, y + 10), (W - M, y + 10)], LINE, 1)
    s.text(M, y + 26, "WayWeGo — designed by students, for students.", 13, False, MUTED)
    s.text(W - M, y + 26, transition, 13, False, MAROON, anchor="end")
    s.text(W - M, y + 48, f"{page_no} / {TOTAL_PAGES}", 12, True, MUTED, anchor="end")
    s.g_close()
    return y + 72

def section_title(s, y, kicker, title, note=None):
    s.g_open("Section — " + title)
    s.text(M, y, kicker, 12.5, True, MAROON, spacing="2")
    s.text(M, y + 26, title, 40, True, INK)
    if note:
        f = F(15)
        ny = y + 84
        for l in wrap(note, f, 620):
            s.text(M, ny, l, 15, False, MUTED); ny += 24
        s.g_close()
        return ny + 16
    s.g_close()
    return y + 76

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
    s.ellipse(cx - r, cy - r * 0.9, r, r * 0.625, fill=col)
    s.ellipse(cx, cy - r * 0.9, r, r * 0.625, fill=col)
    s.poly([(cx - r * 0.92, cy + r * 0.1), (cx + r * 0.92, cy + r * 0.1), (cx, cy + r * 1.05)], fill=col)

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
def page1():
    s = SVG(W)
    y = 0
    header(s, "01")

    # ---- hero
    y = 128
    hh = 560
    s.g_open("Hero band")
    s.grad("hero1", [("0", DARK), ("0.55", "#761f31"), ("1", MAROON)])
    s.rect(M, y, CW, hh, 28, fill="url(#hero1)")
    s.circle(W - 170, y + hh / 2, 230, fill="#ffffff", opacity=0.05)
    cx0 = M + 48
    s.text(cx0, y + 52, "01 — PROJECT OVERVIEW", 13, True, PINK, spacing="3")
    s.text(cx0, y + 100, "Your sustainable", 64, True, "#ffffff")
    s.text(cx0, y + 172, "commute, shared.", 64, True, PINK)
    f = F(18)
    yy = y + 236
    for l in wrap("Every morning in the UAE, thousands of students drive to campus alone. "
                  "Traffic eats their time, petrol eats their wallet, and the planet picks up the bill. "
                  "We kept living that problem — so we decided to fix it.", f, 560):
        s.text(cx0, yy, l, 18, False, blend("#ffffff", DEEP, 0.14)); yy += 30
    yy += 22
    roles = [("RIDE", "book a seat with someone already going your way"),
             ("DRIVE", "post your trip and fill the empty seats")]
    for k, v in roles:
        s.circle(cx0 + 8, yy + 12, 7, fill=PINK)
        s.text(cx0 + 28, yy, k, 15, True, "#ffffff")
        s.text(cx0 + 28 + tl(k, F(15, True)) + 12, yy, "— " + v, 15, False, blend("#ffffff", DEEP, 0.2))
        yy += 34
    # illustration panel
    hero = Image.open("assets/section1-hero.png").convert("RGB")
    bgI = Image.new("RGB", hero.size, hero.getpixel((0, 0)))
    diff = ImageChops.difference(hero, bgI).convert("L").point(lambda p: 255 if p > 225 else 0)
    bbox = diff.getbbox()
    if bbox:
        pad = 20
        hero = hero.crop((max(0, bbox[0] - pad), max(0, bbox[1] - pad),
                          min(hero.width, bbox[2] + pad), min(hero.height, bbox[3] + pad)))
    panel_w = 520; ih = int(panel_w * hero.height / hero.width)
    if ih > 360:
        ih = 360; panel_w = int(360 * hero.width / hero.height)
        hero = hero.resize((panel_w, ih), Image.LANCZOS)
    buf = io.BytesIO(); hero.save(buf, "PNG", optimize=True)
    ppad = 18
    pw_full = panel_w + 2 * ppad; ph_full = ih + 2 * ppad
    px0 = W - M - 48 - pw_full; py0 = y + (hh - ph_full) // 2
    s.rect(px0, py0, pw_full, ph_full, 20, fill="#ffffff")
    s.image(px0 + ppad, py0 + ppad, panel_w, ih, buf.getvalue())
    s.g_close()
    y += hh + 72

    # ---- what is waywego + user image placeholder
    y = section_title(s, y, "THE SHORT VERSION", "What is WayWeGo?")
    s.g_open("Introduction")
    tw = 620
    f = F(17)
    yy = y
    for para in [
        "WayWeGo is a carpooling app for university students across the UAE. One app, two roles: riders book seats that match their route, time and comfort — drivers share theirs, and choose who comes along.",
        "Both sides use the same account, wallet and rewards. Every shared trip saves money and cuts carbon — and earns credits for the next ride.",
        "It began as a classroom project at Middlesex University Dubai, and grew — through research, testing and competitions — into a working app.",
    ]:
        for l in wrap(para, f, tw):
            s.text(M, yy, l, 17, False, BODY); yy += 29
        yy += 14
    phw = CW - tw - 48
    placeholder(s, M + tw + 48, y - 6, phw, 330,
                "Poster, cover art or app screens", "Swap this box with your own image in Figma")
    yy += 26
    facts = [
        (ic_magnifier, MAROON, "Researched, not guessed",
         "50 surveys, 10 interviews, usability tests and an expert review shaped every decision on these pages."),
        (ic_grad_cap, MAROON, "Built for students first",
         "Designed around real commutes between Dubai and Sharjah, where the team studies and travels."),
        (ic_leaf, GREEN, "Sustainability built in",
         "Every shared ride earns eco credits — money off future trips — so going green pays back."),
    ]
    fw = (CW - 48) / 3
    fx_max = 0
    for i, (ic, col, t1, t2) in enumerate(facts):
        x0 = M + i * (fw + 24)
        ic(s, x0 + 14, yy + 12, 13, col)
        s.text(x0 + 40, yy, t1, 16, True, INK)
        ly = yy + 30
        for l in wrap(t2, F(14), fw - 44):
            s.text(x0 + 40, ly, l, 14, False, SUB); ly += 21
        fx_max = max(fx_max, ly)
    s.g_close()
    y = fx_max + 56

    # ---- problem statement
    y = section_title(s, y, "PROBLEM STATEMENT", "Why students need a better commute",
                      "The UAE keeps building roads, but mornings still jam. Before proposing anything, we traced the problem to its causes.")
    s.g_open("Problem statement")
    # big stat card
    sw_ = 420; sh_ = 330
    s.rect(M, y, sw_, sh_, 24, fill=DARK)
    s.text(M + 36, y + 44, "THE NUMBER THAT STARTED IT", 12.5, True, PINK, spacing="2")
    s.text(M + 32, y + 96, "71%", 110, True, "#ffffff")
    f = F(16)
    yy = y + 226
    for l in wrap("of UAE drivers face traffic congestion every single day.", f, sw_ - 76):
        s.text(M + 36, yy, l, 16, False, blend("#ffffff", DARK, 0.15)); yy += 24
    s.text(M + 36, yy + 12, "Health and Environment Conference, 2017", 12.5, False, PINK)
    # two problem rows
    px0 = M + sw_ + 40; pw_ = CW - sw_ - 40
    probs = [
        (ic_jam, MAROON, "More solo cars, more harm",
         "Solo trips mean more pollution, more stress and higher petrol costs — and students feel those costs first."),
        (ic_cloud, GREEN, "The commute is a carbon problem",
         "Every empty seat driving to campus is avoidable CO₂. Sharing rides cuts emissions without asking anyone to give up their car."),
    ]
    pyy = y
    for ic, col, t1, t2 in probs:
        hgt = 155
        s.rect(px0, pyy, pw_, hgt, 20, fill=CARD, stroke=LINE, sw=1)
        s.rect(px0, pyy, 6, hgt, 3, fill=col)
        s.rect(px0 + 28, pyy + 28, 56, 56, 16, fill=SOFT if col == MAROON else GSOFT)
        if ic is ic_jam:
            ic_jam(s, px0 + 56, pyy + 56, 24, MAROON, "#c8757f")
        else:
            ic_cloud(s, px0 + 56, pyy + 56, 24, GREEN)
        s.text(px0 + 104, pyy + 30, t1, 21, True, INK)
        ly = pyy + 66
        for l in wrap(t2, F(15.5), pw_ - 132):
            s.text(px0 + 104, ly, l, 15.5, False, SUB); ly += 23
        pyy += hgt + 20
    # idea in one picture
    s.g_open("The idea in one picture")
    dy = y + sh_ + 56
    s.text(M, dy, "The idea in one picture", 22, True, INK)
    s.text(M, dy + 32, "Same three students, same campus. Three cars — or one.", 15, False, MUTED)
    gy = dy + 120
    for i in range(3):
        ic_car(s, M + 150 + i * 200, gy, 180, GRAY, GRAY2, heads=("#2b2024",))
    s.line([(M + 90, gy + 110), (M + 560, gy + 110)], MAROON, 4)
    s.poly([(M + 546, gy + 100), (M + 572, gy + 110), (M + 546, gy + 120)], fill=MAROON)
    t = "3 cars · 3 drivers · full petrol cost"
    s.text(M + 330, gy + 140, t, 15, True, MUTED, anchor="middle")
    t = "more traffic · more emissions"
    s.text(M + 330, gy + 166, t, 14, False, MUTED, anchor="middle")
    ic_car(s, W - M - 330, gy - 10, 320, MAROON, DEEP, heads=("#2b2024", GREEN, AMBER))
    t = "1 car · 3 students"
    s.text(W - M - 330, gy + 140, t, 15, True, DARK, anchor="middle")
    t = "shared cost · less CO₂ · new friends"
    s.text(W - M - 330, gy + 166, t, 14, False, GREEN, anchor="middle")
    ly = gy + 210; lx = W / 2 - 360
    for lbl, c in [("Solo driving", GRAY2), ("WayWeGo carpool", MAROON), ("Lower impact", GREEN)]:
        s.circle(lx + 6, ly + 6, 6, fill=c)
        s.text(lx + 22, ly, lbl, 14, True, SUB)
        lx += tl(lbl, F(14, True)) + 64
    s.g_close()
    y = ly + 66
    s.g_close()
    y += 40

    # ---- objectives
    y = section_title(s, y, "OBJECTIVES", "What WayWeGo had to prove",
                      "Eight objectives, written before we designed anything. Every screen on every later page had to answer to them.")
    s.g_open("Objectives")
    objs = [
        ("1", "Easy to find a ride", "Rides that match what a student actually needs."),
        ("2", "Flexible travel", "Schedule a ride in advance, on your own time."),
        ("3", "Affordable commute", "Split the cost; use reward credits for future rides."),
        ("4", "Comfortable commute", "Set preferences and choose who you travel with."),
        ("5", "Drive and earn", "Register your car, post rides, accept riders you choose."),
        ("6", "Stay updated", "Live updates, chat, notifications and requests."),
        ("7", "Convenient matching", "Matched by route and time, not by luck."),
        ("8", "Reward sustainability", "Recognise carbon saved, not just money spent."),
    ]
    ow = (CW - 32) / 2; oh = 108
    for i, (n, t1, t2) in enumerate(objs):
        x0 = M + (i % 2) * (ow + 32); y0 = y + (i // 2) * (oh + 16)
        s.rect(x0, y0, ow, oh, 18, fill=CARD, stroke=LINE, sw=1)
        s.text(x0 + 26, y0 + 20, n, 30, True, PINK)
        s.text(x0 + 76, y0 + 24, t1, 18, True, INK)
        ly = y0 + 56
        for l in wrap(t2, F(14.5), ow - 108):
            s.text(x0 + 76, ly, l, 14.5, False, MUTED); ly += 21
    s.g_close()
    y += 4 * (oh + 16) + 44

    # ---- target market
    y = section_title(s, y, "WHO IT'S FOR", "Students first, then everyone")
    s.g_open("Target market")
    mw2 = (CW - 32) / 2; mh = 250
    mk = [
        (ic_grad_cap, MAROON, SOFT, "Now — university students",
         "They commute daily, hold UAE driving licences, and don't hold back their opinions. Perfect first users — and our toughest critics.",
         "LAUNCH GROUP", DARK),
        (ic_case, GREEN, GSOFT, "Next — professionals, then the UAE",
         "Once the student trial proves the model, WayWeGo opens to working professionals — and eventually to everyone who commutes.",
         "ROADMAP", GREEN),
    ]
    for i, (ic, col, cbg, t1, t2, tag, tagc) in enumerate(mk):
        x0 = M + i * (mw2 + 32)
        s.rect(x0, y, mw2, mh, 22, fill=CARD, stroke=LINE, sw=1)
        s.rect(x0 + 30, y + 30, 56, 56, 16, fill=cbg)
        ic(s, x0 + 58, y + 58, 21, col)
        s.text(x0 + 104, y + 40, t1, 20, True, INK)
        ly = y + 112
        for l in wrap(t2, F(15.5), mw2 - 60):
            s.text(x0 + 30, ly, l, 15.5, False, SUB); ly += 24
        tf = F(12, True); twd = tl(tag, tf) + 24
        s.rect(x0 + 30, ly + 16, twd, 28, 14, fill=tagc)
        s.text(x0 + 42, ly + 22, tag, 12, True, "#ffffff", spacing="1")
    s.g_close()
    y += mh + 48

    # ---- business model
    y = section_title(s, y, "BUSINESS MODEL", "How it stays free")
    s.g_open("Business model")
    biz = [
        (ic_down, "Free to download", "On Google Play and the App Store — no paywall at the door."),
        (ic_clock, "A small service fee", "A minimal cut of each ride, not each user. Fair for students."),
        (ic_crown, "Premium subscriptions", "Extra features for the people who use it every day."),
    ]
    bw = (CW - 48) / 3; bh = 170
    for i, (ic, t1, t2) in enumerate(biz):
        x0 = M + i * (bw + 24)
        s.rect(x0, y, bw, bh, 20, fill=CARD, stroke=LINE, sw=1)
        s.rect(x0 + 28, y + 28, 52, 52, 15, fill=SOFT)
        ic(s, x0 + 54, y + 54, 20, MAROON)
        s.text(x0 + 96, y + 44, t1, 18, True, INK)
        ly = y + 104
        for l in wrap(t2, F(14.5), bw - 56):
            s.text(x0 + 28, ly, l, 14.5, False, SUB); ly += 22
    s.g_close()
    y += bh + 56
    footer(s, y, "01", "Next — how we learned what students actually need.")
    s.save("behance/section1.svg", y + 100)

# ================================================================ PAGE 2
def page2():
    s = SVG(W)
    y = 0
    header(s, "02")

    # ---- hero
    y = 128
    hh = 400
    s.g_open("Hero band")
    s.grad("hero2", [("0", DARK), ("0.55", "#761f31"), ("1", MAROON)])
    s.rect(M, y, CW, hh, 28, fill="url(#hero2)")
    s.circle(W - 150, y + hh / 2, 200, fill="#ffffff", opacity=0.05)
    cx0 = M + 48
    s.text(cx0, y + 52, "02 — RESEARCH", 13, True, PINK, spacing="3")
    s.text(cx0, y + 100, "We didn't guess.", 56, True, "#ffffff")
    s.text(cx0, y + 164, "We listened.", 56, True, PINK)
    f = F(17)
    yy = y + 216
    for l in wrap("Before anyone opened Figma, we spent weeks listening — to data, to apps we "
                  "compete with, and mostly to students. Six steps took us from a raw problem "
                  "to a set of design requirements we could defend.", f, 760):
        s.text(cx0, yy, l, 17, False, blend("#ffffff", DEEP, 0.14)); yy += 27
    yy += 20
    px = cx0
    for ptext in ["Microsoft Teams", "Miro", "SurveyMonkey", "Excel"]:
        fx = F(13.5, True); pw = tl(ptext, fx) + 28
        s.rect(px, yy, pw, 36, 18, fill=blend("#ffffff", DEEP, 0.87), stroke=blend("#ffffff", DEEP, 0.78), sw=1)
        s.text(px + 14, yy + 10, ptext, 13.5, True, "#ffffff")
        px += pw + 12
    s.g_close()
    y += hh + 64

    # ---- timeline
    y = section_title(s, y, "RESEARCH PROCESS", "How the research ran")
    steps = [
        (ic_target, "01", "Choosing the challenge",
         "Five design briefs were on the table. We picked the commute — the problem we lived every day — "
         "and built a team of five around it: thinkers, designers, an analyst and UX/UI hands. "
         "Microsoft Teams and Miro kept everyone on the same page.", "Microsoft Teams · Miro boards"),
        (ic_fishbone, "02", "Tracing root causes",
         "Traffic is a symptom, not the disease. A fishbone diagram traced congestion back to solo-driving "
         "habits, costs and missing alternatives — so we'd fix causes, not effects.", "Root-cause analysis"),
        (ic_magnifier, "03", "Grading the competition",
         "We ran a heuristics evaluation of existing transport apps — checking them against known usability "
         "rules. Booking and payments worked well; comfort, trust and green rewards were missing. "
         "That gap became our opening.", "Heuristics evaluation"),
        (ic_clip, "04", "Asking 50 students",
         "Our survey went out on SurveyMonkey and came back with 50 responses from licensed students. "
         "Clustering the numbers in Excel, two themes kept surfacing: cost and comfort.", "Survey · Excel clustering"),
        (ic_chat, "05", "Talking to 10 students",
         "Numbers say what; interviews say why. Ten scripted interviews with licensed students were "
         "transcribed and clustered with behavioural mapping.", "Interviews · Behavioural mapping"),
        (ic_triangle, "06", "Triangulating",
         "Where the survey, the interviews and the heuristics agreed, we locked a design requirement. "
         "Nothing entered the design on a hunch. (Denzin, 2015)", "Triangulation"),
    ]
    rail_x = M + 34
    for i, (ic, num, t1, t2, tools) in enumerate(steps):
        s.g_open("Step " + num)
        row_h = 118
        # rail
        if i < len(steps) - 1:
            s.line([(rail_x, y + 74), (rail_x, y + row_h + 18)], SOFT2, 4)
        s.circle(rail_x, y + 44, 30, fill=CARD if i % 2 else SOFT, stroke=MAROON if i < 2 else (GREEN if i >= 4 else "#c8757f"), sw=2.5)
        s.text(rail_x, y + 34, num, 16, True, MAROON if i < 4 else GREEN, anchor="middle")
        cx = rail_x + 64
        s.text(cx, y + 14, t1, 22, True, INK)
        f = F(16)
        ly = y + 52
        for l in wrap(t2, f, CW - 140):
            s.text(cx, ly, l, 16, False, BODY); ly += 24
        fx = F(12.5, True)
        twd = tl(tools, fx) + 24
        s.rect(cx, ly + 6, twd, 26, 13, fill=SOFT)
        s.text(cx + 12, ly + 11, tools, 12.5, True, MAROON)
        s.g_close()
        y += row_h + 18
        # placeholders after steps 2 and 4
        if i == 1:
            placeholder(s, M + 40, y + 6, CW - 80, 300,
                        "Fishbone diagram", "Your Miro export — replace this box in Figma")
            y += 330
        if i == 3:
            phw = (CW - 104) / 2
            placeholder(s, M + 40, y + 6, phw, 260,
                        "Excel clustering", "Survey data screenshots")
            placeholder(s, M + 40 + phw + 24, y + 6, phw, 260,
                        "Interview board", "Miro affinity notes or photos")
            y += 290

    y += 48

    # ---- stat band
    s.g_open("Research numbers")
    bh = 150
    s.rect(M, y, CW, bh, 24, fill=DARK)
    stats = [("50", "survey responses"), ("10", "student interviews"),
             ("5 → 1", "design challenge chosen"), ("6", "research steps")]
    colw = CW / 4
    for i, (n, lbl) in enumerate(stats):
        sx = M + i * colw + colw / 2
        s.text(sx, y + 34, n, 46, True, "#ffffff", anchor="middle")
        s.text(sx, y + 102, lbl, 14.5, False, blend("#ffffff", DARK, 0.3), anchor="middle")
        if i > 0:
            s.line([(M + i * colw, y + 36), (M + i * colw, y + 114)], blend("#ffffff", DARK, 0.72), 1)
    s.g_close()
    y += bh + 60

    # ---- what we heard
    s.g_open("What we heard")
    fh_ = 330
    s.rect(M, y, CW, fh_, 24, fill=CARD, stroke=LINE, sw=1)
    s.rect(M, y, 6, fh_, 3, fill=MAROON)
    s.text(M + 36, y + 34, "WHAT WE HEARD", 12.5, True, MAROON, spacing="2")
    s.text(M + 36, y + 76, "\u201C Price gets students interested — comfort, trust", 25, True, DARK)
    s.text(M + 36, y + 110, "and rewards make them switch. \u201D", 25, True, DARK)
    # margin note (human touch)
    nx = M + 36; ny = y + 168
    s.rect(nx, ny, 4, 84, 2, fill=PINK)
    s.text(nx + 20, ny + 2, "This exact line came up in 7 of our 10 interviews.", 14.5, False, SUB)
    s.text(nx + 20, ny + 26, "We underlined it in Miro and never forgot it.", 14.5, False, SUB)
    findings = [
        "Comfort preferences — music, A/C, chatting, luggage, no smoking",
        "Choosing who they ride with, and transparent pricing",
        "Flexible, schedulable rides that match route and time",
        "Rewards that recognise going green",
    ]
    fy = ny + 84
    for i, txt in enumerate(findings):
        bx = M + 36 + (i % 2) * ((CW - 72) / 2); by = fy + (i // 2) * 40
        s.circle(bx + 10, by + 11, 10, fill=GSOFT)
        s.text(bx + 6, by + 5, "✓", 12, True, GREEN)
        s.text(bx + 32, by, txt, 15.5, False, BODY)
    s.g_close()
    y += fh_ + 60

    # ---- findings to features
    y = section_title(s, y, "FROM FINDINGS TO FEATURES", "Every insight became a feature",
                      "Research didn't sit in a report. Each recurring pain point was mapped to something the app would actually do.")
    s.g_open("Findings to features")
    conns = [
        ("Cost worries", "Fare splitting + wallet"),
        ("Long, fixed commutes", "Route & time matching"),
        ("Travelling with strangers", "Preferences + profiles"),
        ("No reason to go green", "W Rewards eco credits"),
    ]
    gw = (CW - 32) / 2; gh = 170
    for i, (f1, f2) in enumerate(conns):
        x0 = M + (i % 2) * (gw + 32); y0 = y + (i // 2) * (gh + 24)
        s.rect(x0, y0, gw, gh, 20, fill=CARD, stroke=LINE, sw=1)
        s.text(x0 + 30, y0 + 28, f1, 16, False, MUTED)
        ay = y0 + 76
        s.line([(x0 + 30, ay), (x0 + 72, ay)], MAROON, 4)
        s.poly([(x0 + 66, ay - 9), (x0 + 86, ay), (x0 + 66, ay + 9)], fill=MAROON)
        s.text(x0 + 110, ay - 10, f2, 21, True, DARK)
        tf = F(11.5, True)
        s.rect(x0 + 30, y0 + gh - 46, tl("BECAME A FEATURE", tf) + 24, 28, 14, fill=SOFT)
        s.text(x0 + 42, y0 + gh - 40, "BECAME A FEATURE", 11.5, True, MAROON, spacing="1")
    s.g_close()
    y += 2 * (gh + 24) + 40
    footer(s, y, "02", "Next — meet Ethan, the student we designed for.")
    s.save("behance/section2.svg", y + 100)

page1()
page2()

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
    y = 0
    header(s, "03")

    # ---- hero
    y = 128
    hh = 380
    s.g_open("Hero band")
    s.grad("hero3", [("0", DARK), ("0.55", "#761f31"), ("1", MAROON)])
    s.rect(M, y, CW, hh, 28, fill="url(#hero3)")
    s.circle(W - 150, y + hh / 2, 200, fill="#ffffff", opacity=0.05)
    cx0 = M + 48
    s.text(cx0, y + 52, "03 — PERSONA, STORIES & JOURNEY", 13, True, PINK, spacing="3")
    s.text(cx0, y + 104, "Meet Ethan.", 56, True, "#ffffff")
    f = F(17)
    yy = y + 156
    for l in wrap("Fifty surveys and ten interviews later, the same person kept appearing in the data. "
                  "So we gave that person a name, a face and a Monday morning. Ethan Kapoor is not a real "
                  "student — he is everyone we interviewed, folded into one, and every screen that follows "
                  "is built to survive his commute.", f, 900):
        s.text(cx0, yy, l, 17, False, blend("#ffffff", DEEP, 0.14)); yy += 27
    s.g_close()
    y += hh + 64

    # ---- persona card
    y = section_title(s, y, "THE PERSONA", "Ethan, in one card",
                      "Built with Cooper's goal-directed method: one archetypal user, designed for relentlessly.")
    s.g_open("Persona card")
    ch_ = 470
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
        s.text(lx, yy, l, 14.5, False, SUB); yy += 23
    yy += 14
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
        s.text(lx, yy, l, 15.5, True, DARK); yy += 24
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
        gy += 24
    gy += 26
    s.text(gx, gy, "MOTIVATIONS", 12, True, GREEN, spacing="2")
    gy += 34
    px = gx
    for mot in ["Save money", "Green that pays back", "Good company", "Control & safety"]:
        fxx = F(12.5, True); pw = tl(mot, fxx) + 24
        if px + pw > M + CW - 40:
            px = gx; gy += 40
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
        fy += 24
    s.g_close()
    y += ch_ + 46

    # ---- how ethan was built + placeholder
    s.g_open("How the persona was built")
    row_h = 250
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
            s.text(x0 + 20, ly, l, 15, True, INK); ly += 21
        ly += 4
        for l in wrap(t2, F(13), bw2 - 36):
            s.text(x0 + 20, ly, l, 13, False, MUTED); ly += 18
        if i < 3:
            s.line([(x0 + bw2 + 8, byy + 84), (x0 + bw2 + 34, byy + 84)], SOFT2, 3)
            s.poly([(x0 + bw2 + 30, byy + 78), (x0 + bw2 + 42, byy + 84), (x0 + bw2 + 30, byy + 90)], fill=SOFT2)
    s.text(M, y + row_h + 18, "Goal-directed design (Cooper): we didn't design for \u201Cusers\u201D — we designed for Ethan, then checked it against every story.", 14, False, MUTED)
    s.g_close()
    y += row_h + 66

    # ---- monday scenario band
    s.g_open("A Monday in Ethan's life")
    bh2 = 190
    s.rect(M, y, CW, bh2, 24, fill=SOFT, stroke=SOFT2, sw=1)
    s.text(M + 40, y + 34, "A MONDAY IN ETHAN'S LIFE", 12.5, True, MAROON, spacing="2")
    f = F(16.5)
    yy = y + 68
    for l in wrap("Sunday night, Ethan prices the week's petrol and sighs. Monday 7:20, he's on the app: "
                  "Sharjah to campus, 9 AM class, music and A/C. By 7:26 he's matched with a third-year "
                  "design student in a maroon sedan. By 8:55 he's scanned a QR, split a fare three ways, "
                  "and earned his first eco credits. This is the journey we mapped — one he'd actually take.", f, CW - 96):
        s.text(M + 40, yy, l, 16.5, False, BODY); yy += 27
    s.g_close()
    y += bh2 + 56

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
    gw = (CW - 28) / 2; gh2 = 156
    role_col = {"rider": (MAROON, SOFT, SOFT2), "driver": (GREEN, GSOFT, GLINE), "both": (DARK, BG, LINE)}
    for i, (num, role, line1, line2, obj) in enumerate(stories):
        x0 = M + (i % 2) * (gw + 28); y0 = y + (i // 2) * (gh2 + 20)
        col, cbg, cln = role_col[role]
        s.rect(x0, y0, gw, gh2, 18, fill=CARD, stroke=LINE, sw=1)
        s.text(x0 + 26, y0 + 18, num, 22, True, PINK)
        tf = F(11.5, True); twd = tl(role.upper(), tf) + 22
        s.rect(x0 + 26 + tl(num, F(22, True)) + 18, y0 + 20, twd, 26, 13, fill=cbg, stroke=cln, sw=1)
        s.text(x0 + 26 + tl(num, F(22, True)) + 29, y0 + 25, role.upper(), 11.5, True, col, spacing="1")
        ly = y0 + 62
        for l in wrap(line1, F(15), gw - 52):
            s.text(x0 + 26, ly, l, 15, False, INK); ly += 22
        ly += 2
        for l in wrap(line2, F(14), gw - 52):
            s.text(x0 + 26, ly, l, 14, False, SUB); ly += 20
        fxx = F(11, True); ow_ = tl(obj, fxx) + 22
        s.rect(x0 + 26, y0 + gh2 - 38, ow_, 24, 12, fill=BG, stroke=LINE, sw=1)
        s.text(x0 + 37, y0 + gh2 - 34, obj, 11, True, MUTED)
    s.g_close()
    y += 4 * (gh2 + 20) + 44

    # ---- journey map
    y = section_title(s, y, "JOURNEY MAP", "Ethan's Monday, end to end",
                      "What he does, what he thinks, how he feels — and where WayWeGo earns its place in his week.")
    s.g_open("Journey map")
    jw = (CW - 56) / 3; jh = 330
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
        x0 = M + (i % 3) * (jw + 28); y0 = y + (i // 3) * (jh + 56)
        s.rect(x0, y0, jw, jh, 20, fill=CARD, stroke=LINE, sw=1)
        s.rect(x0, y0, jw, 5, 2, fill=mcol)
        s.text(x0 + 24, y0 + 22, kick, 11, True, MAROON, spacing="1")
        s.text(x0 + 24, y0 + 50, title, 20, True, INK)
        face(s, x0 + jw - 58, y0 + 52, 26, mood, mcol)
        s.text(x0 + jw - 58, y0 + 92, moodw, 10.5, True, mcol, anchor="middle")
        s.text(x0 + 24, y0 + 96, "DOING", 10.5, True, MUTED, spacing="2")
        ly = y0 + 118
        for l in wrap(doing, F(13.5), jw - 120):
            s.text(x0 + 24, ly, l, 13.5, False, BODY); ly += 19
        ly += 8
        s.text(x0 + 24, ly, "THINKING", 10.5, True, MUTED, spacing="2")
        ly += 22
        for l in wrap(think, F(13.5), jw - 48):
            s.text(x0 + 24, ly, l, 13.5, True, DARK); ly += 19
        ly += 10
        s.text(x0 + 24, ly, "OUR ANSWER", 10.5, True, MAROON, spacing="2")
        ly += 22
        for l in wrap(ans, F(13.5), jw - 48):
            s.text(x0 + 24, ly, l, 13.5, False, SUB); ly += 19
        fxx = F(11, True); ow_ = tl(obj, fxx) + 22
        s.rect(x0 + 24, y0 + jh - 42, ow_, 26, 13, fill=SOFT)
        s.text(x0 + 35, y0 + jh - 36, obj, 11, True, MAROON)
    # connector between rows
    ry = y + jh + 24
    s.text(W / 2, ry, "the same Monday, continued", 13, True, MUTED, anchor="middle")
    s.line([(W / 2 - 180, ry + 22), (W / 2 + 180, ry + 22)], SOFT2, 3)
    s.poly([(W / 2 - 180, ry + 16), (W / 2 - 196, ry + 22), (W / 2 - 180, ry + 28)], fill=SOFT2)
    s.g_close()
    y += 2 * (jh + 56) + 30
    footer(s, y, "03", "Next — turning Ethan's stories into screens: features & information architecture.")
    s.save("behance/section3.svg", y + 100)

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
    y = 0
    header(s, "04")

    # ---- hero
    y = 128
    hh = 360
    s.g_open("Hero band")
    s.grad("hero4", [("0", DARK), ("0.55", "#761f31"), ("1", MAROON)])
    s.rect(M, y, CW, hh, 28, fill="url(#hero4)")
    s.circle(W - 150, y + hh / 2, 200, fill="#ffffff", opacity=0.05)
    cx0 = M + 48
    s.text(cx0, y + 52, "04 — FEATURES & INFORMATION ARCHITECTURE", 13, True, PINK, spacing="3")
    s.text(cx0, y + 104, "From insights to blueprint.", 52, True, "#ffffff")
    f = F(17)
    yy = y + 154
    for l in wrap("Research gave us requirements. Features gave them a shape. Information architecture "
                  "gave them a home. We took every recurring pain point and asked one question — "
                  "\u201Cwhat would actually fix this for Ethan?\u201D — then organised the answers into an app "
                  "a stressed student could navigate at 7:20 in the morning.", f, 1020):
        s.text(cx0, yy, l, 17, False, blend("#ffffff", DEEP, 0.14)); yy += 27
    s.g_close()
    y += hh + 64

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
    fw = (CW - 48) / 3; fh_ = 218
    for i, (ic, col, t1, t2, why, hyps) in enumerate(feats):
        x0 = M + (i % 3) * (fw + 24); y0 = y + (i // 3) * (fh_ + 22)
        s.rect(x0, y0, fw, fh_, 20, fill=CARD, stroke=LINE, sw=1)
        s.rect(x0, y0, fw, 4, 2, fill=col)
        s.rect(x0 + 26, y0 + 26, 52, 52, 15, fill=SOFT if col == MAROON else GSOFT)
        ic(s, x0 + 52, y0 + 52, 20, col)
        s.text(x0 + 92, y0 + 44, t1, 20, True, INK)
        ly = y0 + 96
        for l in wrap(t2, F(14.5), fw - 52):
            s.text(x0 + 26, ly, l, 14.5, False, BODY); ly += 21
        ly += 6
        s.rect(x0 + 26, ly, 3, 38, 1.5, fill=col)
        ly += 3
        for l in wrap(why, F(13, True), fw - 60):
            s.text(x0 + 40, ly, l, 13, True, DARK); ly += 18
        fxx = F(11.5, True); hw = tl(hyps, fxx) + 22
        s.rect(x0 + 26, y0 + fh_ - 40, hw, 26, 13, fill=BG, stroke=LINE, sw=1)
        s.text(x0 + 37, y0 + fh_ - 34, hyps, 11.5, True, col)
    s.g_close()
    y += 2 * (fh_ + 22) + 40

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
            s.text(x0 + 24, ly, l, 15.5, True, INK); ly += 20
        ly += 2
        for l in wrap(t2, F(12.5), dw - 44):
            s.text(x0 + 24, ly, l, 12.5, False, MUTED); ly += 17
    s.g_close()
    y = dyy + dh + 52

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
    y = pb_y + 64 + 24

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
        ly += 24
        for l in wrap(t2, F(14), dw2 - 40):
            s.text(M + 20, ly, l, 14, False, SUB); ly += 20
        dyy2 = ly + 18
    y = max(dyy2, y - 30 + 220) + 40

    # ---- blueprint to prototype band
    s.g_open("Blueprint to prototype")
    bh3 = 110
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
    y += bh3 + 46
    footer(s, y, "04", "Next — low-fi sketches to the tested prototype: the design process.")
    s.save("behance/section4.svg", y + 100)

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
    y = 0
    header(s, "05")

    # ---- hero
    y = 128
    hh = 360
    s.g_open("Hero band")
    s.grad("hero5", [("0", DARK), ("0.55", "#761f31"), ("1", MAROON)])
    s.rect(M, y, CW, hh, 28, fill="url(#hero5)")
    s.circle(W - 150, y + hh / 2, 200, fill="#ffffff", opacity=0.05)
    cx0 = M + 48
    s.text(cx0, y + 52, "05 — DESIGN PROCESS", 13, True, PINK, spacing="3")
    s.text(cx0, y + 104, "Sketch it. Wire it. Test it.", 50, True, "#ffffff")
    f = F(17)
    yy = y + 154
    for l in wrap("We never designed the whole app in one sitting. Three rounds took us from paper "
                  "sketches to a clickable prototype to a working build — and each round had to answer "
                  "one question before we moved on. Agile in practice: build a little, test it, revise, repeat.", f, 1020):
        s.text(cx0, yy, l, 17, False, blend("#ffffff", DEEP, 0.14)); yy += 27
    s.g_close()
    y += hh + 64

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
            s.text(x0 + 24, ly, l, 16, True, INK); ly += 22
        ly += 12
        for l in wrap(body, F(13), rw - 48):
            s.text(x0 + 24, ly, l, 13, False, SUB); ly += 19
        if i < 2:
            s.line([(x0 + rw + 6, y + 150), (x0 + rw + 26, y + 150)], SOFT2, 3)
            s.poly([(x0 + rw + 22, y + 144), (x0 + rw + 32, y + 150), (x0 + rw + 22, y + 156)], fill=SOFT2)
    s.g_close()
    y += rh + 48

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
            s.text(M + 20, ly, l, 13.5, False, SUB); ly += 20
        lyy = ly + 20
    s.g_close()
    y = max(lyy, y + 320) + 40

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
            s.text(x0 + 22, ly, l, 13.5, False, SUB); ly += 20
    s.g_close()
    y = myy + 148 + 48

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
    y = ph_y + 260 + 52

    # ---- testing-ready band
    s.g_open("Testing ready")
    bh5 = 132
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
    y += bh5 + 48
    footer(s, y, "05", "Next — how the tests went, and what students taught us.")
    s.save("behance/section5.svg", y + 100)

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
    y = 0
    header(s, "06")

    # ---- hero
    y = 128
    hh = 370
    s.g_open("Hero band")
    s.grad("hero6", [("0", DARK), ("0.55", "#761f31"), ("1", MAROON)])
    s.rect(M, y, CW, hh, 28, fill="url(#hero6)")
    s.circle(W - 150, y + hh / 2, 200, fill="#ffffff", opacity=0.05)
    cx0 = M + 48
    s.text(cx0, y + 52, "06 — USABILITY TESTING", 13, True, PINK, spacing="3")
    s.text(cx0, y + 104, "We watched. We listened.", 50, True, "#ffffff")
    f = F(17)
    yy = y + 154
    for l in wrap("Ten students. Five scenarios. One rule: think out loud. We gave people the mid-fi "
                  "prototype, asked them to narrate every tap, and said nothing while they struggled — "
                  "because every stumble was free design advice.", f, 1000):
        s.text(cx0, yy, l, 17, False, blend("#ffffff", DEEP, 0.14)); yy += 27
    s.g_close()
    y += hh + 64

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
    tw = (CW - 72) / 4; th = 170
    for i, (ic, t1, t2) in enumerate(tiles):
        x0 = M + i * (tw + 24)
        s.rect(x0, y, tw, th, 18, fill=CARD, stroke=LINE, sw=1)
        s.rect(x0 + 24, y + 24, 46, 46, 13, fill=SOFT if i % 2 == 0 else GSOFT)
        ic(s, x0 + 47, y + 47, 17, MAROON if i % 2 == 0 else GREEN)
        ly = y + 86
        s.text(x0 + 24, ly, t1, 17, True, INK)
        ly += 28
        for l in wrap(t2, F(13), tw - 48):
            s.text(x0 + 24, ly, l, 13, False, SUB); ly += 18
    s.g_close()
    y += th + 48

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
    sw2 = (CW - 96) / 5; sh2 = 250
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
            s.text(x0 + 22, ly, l, 15.5, True, INK); ly += 21
        ly += 6
        for l in wrap(t2, F(12.5), sw2 - 44):
            s.text(x0 + 22, ly, l, 12.5, False, SUB); ly += 18
    s.g_close()
    y += sh2 + 46

    # ---- what we measured
    s.g_open("Metrics")
    mh2 = 210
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
        qly += 26
    qx = M + 32 + half + 32
    s.text(qx, y + 66, "QUANTITATIVE — what we counted", 14.5, True, INK)
    qly = y + 96
    for qtxt in ["Clicks per task — fewer means clearer",
                 "Time on task — longer means confusion",
                 "Success or fail, per participant"]:
        s.circle(qx + 6, qly + 8, 4, fill=GLINE)
        s.text(qx + 22, qly, qtxt, 14, False, BODY)
        qly += 26
    s.g_close()
    y += mh2 + 46

    # ---- a moment we kept
    s.g_open("A moment we kept")
    bh6 = 210
    s.rect(M, y, CW, bh6, 22, fill=SOFT, stroke=SOFT2, sw=1)
    s.text(M + 34, y + 30, "A MOMENT WE KEPT", 12.5, True, MAROON, spacing="2")
    s.text(M + 34, y + 66, "\u201CI never saw the Edit button.\u201D", 24, True, DARK)
    f = F(15.5)
    ly = y + 104
    for l in wrap("Participant 7, scenario 1, task 4: instead of tapping Edit to change preferences, "
                  "she tapped the preference chips directly — finished in 24 seconds with 2 clicks. "
                  "The \u201Cwrong\u201D path was actually the right one. The fix wrote itself: remove the "
                  "Edit step, let toggles work directly.", f, 760):
        s.text(M + 34, ly, l, 15.5, False, BODY); ly += 24
    nx = M + 34 + 800
    s.rect(nx, y + 96, 4, 84, 2, fill=PINK)
    s.text(nx + 20, y + 98, "Best UX lesson of the", 14, True, MAROON)
    s.text(nx + 20, y + 120, "project: watch what people", 14, True, MAROON)
    s.text(nx + 20, y + 142, "do, not what they say.", 14, True, MAROON)
    s.g_close()
    y += bh6 + 46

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
        cyy += 42
    s.text(rx, y + sh3 - 40, "Majority, SUS verbal responses", 11.5, False, MUTED)
    s.g_close()
    y += sh3 + 40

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
        x0 = M + (i % 3) * (rw2 + 24); y0 = y + (i // 3) * (rh2 + 20)
        s.rect(x0, y0, rw2, rh2, 16, fill=CARD, stroke=LINE, sw=1)
        s.text(x0 + 22, y0 + 18, num, 20, True, PINK)
        s.text(x0 + 58, y0 + 20, t1, 15.5, True, INK)
        ly = y0 + 54
        for l in wrap(t2, F(13), rw2 - 44):
            s.text(x0 + 22, ly, l, 13, False, SUB); ly += 18
    s.g_close()
    y += 3 * (rh2 + 20) + 30

    # ---- placeholder
    placeholder(s, M, y, CW, 240,
                "Testing photos & session notes", "Consent forms, session recordings, Miro notes — replace in Figma")
    y += 240 + 46
    footer(s, y, "06", "Next — four industry experts weigh in: the cognitive walkthrough.")
    s.save("behance/section6.svg", y + 100)

def ic_team_ico(s, cx, cy, r, col):
    for dx, c, sc_ in [(-0.5, GRAY2, 0.8), (0.5, GRAY2, 0.8), (0, col, 1.0)]:
        hx_ = cx + r * dx
        s.rect(hx_ - r * 0.4 * sc_, cy + r * 0.1, r * 0.8 * sc_, r * 0.75 * sc_, r * 0.3 * sc_, fill=c)
        s.circle(hx_, cy - r * 0.45, r * 0.24 * sc_, fill=c)

page6()

# ================================================================ PAGE 7
def page7():
    s = SVG(W)
    y = 0
    header(s, "07")

    # ---- hero
    y = 128
    hh = 360
    s.g_open("Hero band")
    s.grad("hero7", [("0", DARK), ("0.55", "#761f31"), ("1", MAROON)])
    s.rect(M, y, CW, hh, 28, fill="url(#hero7)")
    s.circle(W - 150, y + hh / 2, 200, fill="#ffffff", opacity=0.05)
    cx0 = M + 48
    s.text(cx0, y + 52, "07 — EXPERT EVALUATION", 13, True, PINK, spacing="3")
    s.text(cx0, y + 104, "Then the pros picked it apart.", 50, True, "#ffffff")
    f = F(17)
    yy = y + 154
    for l in wrap("Students told us what confused them. Before we fixed anything, we wanted a second, "
                  "colder set of eyes: four industry experts in UX and business, running a formal "
                  "cognitive walkthrough of the same prototype. Two different lenses on one design — "
                  "and wherever they agreed, we fixed with confidence.", f, 1000):
        s.text(cx0, yy, l, 17, False, blend("#ffffff", DEEP, 0.14)); yy += 27
    s.g_close()
    y += hh + 64

    # ---- setup band
    y = section_title(s, y, "THE SETUP", "One campus afternoon, four breakouts")
    s.g_open("Setup band")
    bh7 = 150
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
    y += bh7 + 48

    # ---- roles
    y = section_title(s, y, "THE ROLES", "Nobody improvised",
                      "Every breakout ran on three assigned roles — set before the session, so the walkthrough stayed disciplined.")
    s.g_open("Roles")
    roles = [
        (ic_target, MAROON, "Facilitator", "Kept the session moving and neutral — no hints, no leading questions, no rescue."),
        (ic_magnifier, MAROON, "Presenter", "Walked the prototype task by task, demonstrating exactly what the expert asked to see."),
        (ic_clip, GREEN, "Recorder", "Captured every flag with its task and moment — the raw material for the fix list."),
    ]
    rw3 = (CW - 48) / 3; rh3 = 170
    for i, (ic, col, t1, t2) in enumerate(roles):
        x0 = M + i * (rw3 + 24)
        s.rect(x0, y, rw3, rh3, 18, fill=CARD, stroke=LINE, sw=1)
        s.rect(x0 + 26, y + 26, 50, 50, 15, fill=SOFT if col == MAROON else GSOFT)
        ic(s, x0 + 51, y + 51, 18, col)
        s.text(x0 + 92, y + 44, t1, 19, True, INK)
        ly = y + 92
        for l in wrap(t2, F(14), rw3 - 52):
            s.text(x0 + 26, ly, l, 14, False, SUB); ly += 21
    s.g_close()
    y += rh3 + 48

    # ---- the four questions
    s.g_open("Walkthrough questions")
    bh8 = 128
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
    y += bh8 + 48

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
    tw7 = (CW - 72) / 4; th7 = 210
    for i, (num, col, t1, t2, cover) in enumerate(tasks):
        x0 = M + i * (tw7 + 24)
        s.rect(x0, y, tw7, th7, 18, fill=CARD, stroke=LINE, sw=1)
        s.rect(x0, y, tw7, 4, 2, fill=col)
        s.text(x0 + 22, y + 26, num, 22, True, PINK)
        ly = y + 60
        for l in wrap(t1, F(16, True), tw7 - 44):
            s.text(x0 + 22, ly, l, 16, True, INK); ly += 21
        ly += 8
        for l in wrap(t2, F(13), tw7 - 44):
            s.text(x0 + 22, ly, l, 13, False, BODY); ly += 18
        fxx = F(11.5, True)
        cwd = tl(cover, fxx) + 20
        s.rect(x0 + 22, y + th7 - 46, min(cwd, tw7 - 44), 30, 15, fill=BG, stroke=LINE, sw=1)
        s.text(x0 + 32, y + th7 - 38, cover, 11.5, True, MUTED)
    s.g_close()
    y += th7 + 48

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
                ly2 += 20
            ly = max(ly2, ly + 34) + 14
    s.g_close()
    y += 420 + 44

    # ---- agreement band
    s.g_open("Agreement band")
    bh9 = 128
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
    s.text(W - M - 34, y + 62, "every fix on page 08 \u2192", 14.5, True, MAROON, anchor="end")
    s.g_close()
    y += bh9 + 44

    # ---- placeholder
    placeholder(s, M, y, CW, 240,
                "Walkthrough evidence", "Session photos, task cards, expert notes — replace in Figma")
    y += 240 + 46
    footer(s, y, "07", "Next — every flag becomes a fix: the revised prototype.")
    s.save("behance/section7.svg", y + 100)

page7()

# ================================================================ PAGE 8
def page8():
    s = SVG(W)
    y = 0
    header(s, "08")

    # ---- hero
    y = 128
    hh = 360
    s.g_open("Hero band")
    s.grad("hero8", [("0", DARK), ("0.55", "#761f31"), ("1", MAROON)])
    s.rect(M, y, CW, hh, 28, fill="url(#hero8)")
    s.circle(W - 150, y + hh / 2, 200, fill="#ffffff", opacity=0.05)
    cx0 = M + 48
    s.text(cx0, y + 52, "08 — THE REVISED PROTOTYPE", 13, True, PINK, spacing="3")
    s.text(cx0, y + 104, "Every flag became a fix.", 50, True, "#ffffff")
    f = F(17)
    yy = y + 154
    for l in wrap("Twelve changes went back into the prototype — no debates, no defensiveness. "
                  "Students and experts had pointed at the same sore spots from two different rooms; "
                  "the fixes almost wrote themselves. Here's every one, before and after.", f, 1000):
        s.text(cx0, yy, l, 17, False, blend("#ffffff", DEEP, 0.14)); yy += 27
    s.g_close()
    y += hh + 64

    # ---- source band
    s.g_open("Where the fixes came from")
    bh10 = 120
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
    y += bh10 + 46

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
    gw8 = (CW - 28) / 2; ch8 = 168
    for i, (num, who, title, before, after, note) in enumerate(changes):
        x0 = M + (i % 2) * (gw8 + 28); y0 = y + (i // 2) * (ch8 + 20)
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
            s.text(x0 + 26, ly, l, 13, False, SUB); ly += 18
    s.g_close()
    y += 6 * (ch8 + 20) + 34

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
    y = ph_y + 320 + 50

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
            s.text(x0 + 26, ly, l, 14, False, SUB); ly += 21
    s.g_close()
    y += ph9 + 48
    footer(s, y, "08", "Next — the payoff: W Rewards and the sustainability story.")
    s.save("behance/section8.svg", y + 100)

page8()
