#!/usr/bin/env python3
"""Generates the NCT tree art and its geometry.

Writes public/tree-light.svg, public/tree-dark.svg and src/config/tree.ts (48 hanging slots + fairy lights).
Run from frontend/:  python3 scripts/generate_tree.py
Seeds are fixed, so the output is reproducible; change them to get a different-looking tree.
"""
import json, math, random
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
T = [(60, 200, 92), (130, 310, 148), (230, 430, 204), (340, 550, 252), (450, 650, 292)]  # tiers: top y, bottom y, half width
cx = 310

PAL={'light':['#0f3521','#164a2e','#1f5e3b','#2a744a','#3a8a5a','#55a370','#7cbd8c'],
     'dark': ['#0a2417','#0f3221','#16442c','#1f5939','#2a6d47','#3d855a','#5a9f72']}
def hw(t,y):
    y0,y1,w=t; return w*max(0,(y-y0))/(y1-y0)
def frond(rng,x0,y0,ang,L,droop,nlen):
    segs=[]; spine=[]
    n=max(5,int(L/6))
    pts=[]
    for i in range(n+1):
        t=i/n
        x=x0+math.cos(ang)*L*t
        y=y0+math.sin(ang)*L*t+droop*t*t
        pts.append((x,y))
    for i in range(1,n+1):
        (xa,ya),(xb,yb)=pts[i-1],pts[i]
        tx,ty=xb-xa,yb-ya; d=math.hypot(tx,ty) or 1; tx/=d; ty/=d
        t=i/n; l=nlen*(1-0.55*t)*rng.uniform(0.8,1.15)
        for s in (-1,1):
            a=math.radians(38+rng.uniform(-8,8))*s
            dx=(tx*math.cos(a)-ty*math.sin(a))*l; dy=(tx*math.sin(a)+ty*math.cos(a))*l+l*0.25
            segs.append(f"M{xb:.0f} {yb:.0f}l{dx:.0f} {dy:.0f}")
    spine="M"+" ".join(f"{x:.0f} {y:.0f}" for x,y in pts[::2]+[pts[-1]])
    return "".join(segs), spine, pts[-1], (pts[-1][0]-pts[-3][0], pts[-1][1]-pts[-3][1])
def build(theme,seed=5):
    rng=random.Random(seed); P=PAL[theme]
    out=[f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 620 720" width="620" height="720">']
    # ground snow + trunk
    out.append('<defs><clipPath id="c"><rect width="620" height="700"/></clipPath></defs><g clip-path="url(#c)">')
    out.append('<path d="M290 600 L330 600 L336 690 L284 690Z" fill="#4a3220"/><path d="M310 600 L330 600 L336 690 L310 690Z" fill="#3a2718"/>')
    for k in range(len(T)-1,-1,-1):
        y0,y1,w=T[k]
        # dark core silhouette
        core=f"M{cx},{y0+14} L{cx+w*0.62:.0f},{y1-14} Q{cx},{y1+4} {cx-w*0.62:.0f},{y1-14}Z"
        out.append(f'<path d="{core}" fill="{P[1]}"/>')
        fr=[]
        H=y1-y0
        cnt=int(24+w*0.30)
        for i in range(cnt):
            # sample y within tier, biased to lower part
            fy=y0+H*(0.12+0.88*math.sqrt(rng.random()))
            half=hw(T[k],fy)
            side=rng.choice((-1,1))
            depth=rng.random()   # 0 inner .. 1 outer
            sx=cx+side*half*(0.0+0.5*depth)
            L=(half*(1-0.55*depth)+12)*rng.uniform(0.75,1.05)
            L=min(L, (w+6)-abs(sx-cx), w*0.75)
            ang=math.radians(rng.uniform(14,34)) if side>0 else math.pi-math.radians(rng.uniform(14,34))
            droop=L*rng.uniform(0.12,0.3)
            nlen=4+w*0.035
            fr.append((depth,fy,side,sx,ang,L,droop,nlen))
        for i in range(int(10+w*0.08)):
            fy=y0+H*(0.15+0.85*rng.random()); half=hw(T[k],fy); side=rng.choice((-1,1))
            sx=cx+side*half*rng.uniform(0,0.3)
            L=min(half*0.55+14, w*0.4)*rng.uniform(0.8,1.1)
            a=rng.uniform(48,72); ang=math.radians(a) if side>0 else math.pi-math.radians(a)
            fr.append((0.3+0.2*rng.random(),fy,side,sx,ang,L,L*0.1,4+w*0.03))
        fr.sort(key=lambda f:(round(f[0]*5),f[1]))
        bands={}
        for depth,fy,side,sx,ang,L,droop,nlen in fr:
            # light from upper-left: left side lighter, outer lighter, top of tier lighter
            lv=1.2+3.2*depth+(0.9 if side<0 else -0.4)+rng.uniform(-0.7,0.7)-1.0*((fy-y0)/H)*0.6
            ci=max(1,min(len(P)-1,round(lv)))
            needles,spine,tip,tv=frond(rng,sx,fy,ang,L,droop,nlen)
            b=bands.setdefault(round(depth*5),{})
            b.setdefault(('s',P[max(0,ci-2)]),[]).append(spine)
            b.setdefault(('n',P[ci]),[]).append(needles)
            if depth>0.55 and rng.random()<0.5:
                ax=math.degrees(math.atan2(tv[1],tv[0]))
                mx,my=tip[0]-tv[0]*0.9, tip[1]-tv[1]*0.9-3
                b.setdefault(('w','#ffffff'),[]).append(f"M{mx-4:.0f} {my:.0f}a5 2.2 {ax:.0f} 1 0 10 0a5 2.2 {ax:.0f} 1 0 -10 0")
        for bk in sorted(bands):
            for (kind,col),ds in bands[bk].items():
                if kind=='w': continue
                sw = '2.4' if kind=='s' else '2'
                out.append(f'<path d="{"".join(ds)}" fill="none" stroke="{col}" stroke-width="{sw}" stroke-linecap="round"/>')
            ws=bands[bk].get(('w','#ffffff'))
            if ws: out.append(f'<path d="{"".join(ws)}" fill="#ffffff" opacity="0.85"/>')
    pass
    # snow drifts at base
    out.append('</g>')
    out.append('<path d="M6 700 Q60 664 130 680 Q200 656 270 674 Q330 652 400 672 Q470 654 540 676 Q590 664 614 700 Q310 730 6 700Z" fill="'+('#FFFFFF' if theme=='light' else '#DCE6F2')+'"/>')
    out.append('<path d="M40 690 Q130 670 220 684 M330 666 Q420 656 520 680" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity="0.7"/>')
    out.append('</svg>')
    return "\n".join(out)


def inside(x, y, m):
    for y0, y1, w in T:
        if y0 + 28 <= y <= y1 + 4 and abs(x - cx) < w * (y - y0) / (y1 - y0) - m:
            return True
    return False


def slots(seed=3, count=48, gap=50):
    rng = random.Random(seed)
    pts = []
    while len(pts) < count:
        x, y = rng.uniform(30, 590), rng.uniform(90, 655)
        if inside(x, y, 36) and all((x - a) ** 2 + (y - b) ** 2 >= gap**2 for a, b in pts):
            pts.append((x, y))
    pts = sorted([(round(a), round(b)) for a, b in sorted(pts, key=lambda p: (p[1], p[0]))], key=lambda p: (p[1], p[0]))
    # Golden-ratio stagger: slot 0, 1, 2… land far apart, so a half-empty tree still looks evenly decorated.
    order = sorted(range(len(pts)), key=lambda i: (i * 0.6180339887) % 1)
    return [list(pts[i]) for i in order]


def lights():
    out = []
    for y0, y1, w in T:
        for j in range(9):
            f = (j + 0.5) / 9
            x = cx - w * 0.85 + 1.7 * w * 0.85 * f
            y = y1 - 55 + 22 * math.sin(math.pi * f)
            if inside(x, y, 10):
                out.append([round(x), round(y)])
    return out


if __name__ == "__main__":
    for theme in ("light", "dark"):
        (ROOT / "public" / f"tree-{theme}.svg").write_text(build(theme))
    ts = (ROOT / "src" / "config" / "tree.ts").read_text()
    head, rest = ts.split("export const SLOTS", 1)
    _, tail = rest.split("// Percent position", 1)
    (ROOT / "src" / "config" / "tree.ts").write_text(
        head
        + f"export const SLOTS: ReadonlyArray<readonly [number, number]> = {json.dumps(slots())};\n\n"
        + "// Fairy-light positions along the garlands.\n"
        + f"export const LIGHTS: ReadonlyArray<readonly [number, number]> = {json.dumps(lights())};\n\n"
        + "// Percent position"
        + tail
    )
    print("Wrote public/tree-light.svg, public/tree-dark.svg and src/config/tree.ts")
