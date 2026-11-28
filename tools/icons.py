# Draws the Stage app icon: a lit globe with a route arc, on a deep stage-black tile.
from PIL import Image, ImageDraw, ImageFilter
import math, os, sys
out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '..', 'assets', 'icons'); os.makedirs(out, exist_ok=True)
def render(S=1024, maskable=False, rounded=True):
    ss = 4; N = S*ss
    img = Image.new('RGBA', (N, N), (0,0,0,0))
    bg = Image.new('RGBA', (N, N))
    d = ImageDraw.Draw(bg)
    for y in range(N):  # vertical gradient
        t = y/N; c = (int(16+10*t), int(18+8*t), int(26+10*t), 255); d.line([(0,y),(N,y)], fill=c)
    mask = Image.new('L', (N, N), 0); md = ImageDraw.Draw(mask)
    if rounded and not maskable: md.rounded_rectangle([0,0,N-1,N-1], radius=int(N*0.225), fill=255)
    else: md.rectangle([0,0,N,N], fill=255)
    img.paste(bg, (0,0), mask)
    R = int(N*(0.30 if maskable else 0.36)); cx, cy = N//2, int(N*0.5)
    glow = Image.new('RGBA', (N, N), (0,0,0,0)); gd = ImageDraw.Draw(glow)
    gd.ellipse([cx-R*1.18, cy-R*1.18, cx+R*1.18, cy+R*1.18], fill=(60,150,255,120))
    glow = glow.filter(ImageFilter.GaussianBlur(N*0.04)); img.alpha_composite(glow)
    sphere = Image.new('RGBA', (N, N), (0,0,0,0)); sd = ImageDraw.Draw(sphere)
    steps = 120
    for i in range(steps):  # radial light from upper-left
        t = i/steps; r = R*(1-t)
        ox, oy = cx - R*0.32*t, cy - R*0.36*t
        col = (int(8+90*t**1.2), int(60+150*t**1.1), int(150+100*t), 255)
        sd.ellipse([ox-r, oy-r, ox+r, oy+r], fill=col)
    smask = Image.new('L', (N, N), 0); ImageDraw.Draw(smask).ellipse([cx-R, cy-R, cx+R, cy+R], fill=255)
    lines = Image.new('RGBA', (N, N), (0,0,0,0)); ld = ImageDraw.Draw(lines); w = max(2, int(N*0.006))
    for k in (-0.6, -0.3, 0, 0.3, 0.6):
        yy = cy + R*k; hw = R*math.sqrt(1-k*k); ld.ellipse([cx-hw, yy-hw*0.18, cx+hw, yy+hw*0.18], outline=(255,255,255,70), width=w)
    for k in (0.35, 0.75):
        ld.ellipse([cx-R*k, cy-R, cx+R*k, cy+R], outline=(255,255,255,70), width=w)
    ld.line([cx, cy-R, cx, cy+R], fill=(255,255,255,70), width=w)
    sphere.alpha_composite(lines)
    img.paste(sphere, (0,0), smask)
    rd = ImageDraw.Draw(img); W = int(N*0.022)
    pts = [(cx - R*0.62 + R*1.24*t, cy + R*0.28 - math.sin(t*math.pi)*R*0.62) for t in [i/60 for i in range(61)]]
    rd.line(pts, fill=(255,214,10,255), width=W, joint='curve')
    for (x,y),c in ((pts[0],(255,255,255,255)),(pts[-1],(255,69,58,255))):
        r = W*1.25; rd.ellipse([x-r,y-r,x+r,y+r], fill=c, outline=(255,255,255,255), width=int(W*0.45))
    return img.resize((S, S), Image.LANCZOS)
base = render(1024)
for s in (512, 192): base.resize((s, s), Image.LANCZOS).save(f'{out}/icon-{s}.png')
render(512, maskable=True).save(f'{out}/maskable-512.png')
sq = render(1024, rounded=False); sq.resize((180,180), Image.LANCZOS).convert('RGB').save(f'{out}/apple-touch-icon.png')
base.save(f'{out}/icon-1024.png')
base.save(f'{out}/stage.ico', sizes=[(16,16),(24,24),(32,32),(48,48),(64,64),(128,128),(256,256)])
print('icons done')
