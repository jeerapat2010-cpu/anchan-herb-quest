# ซอฟต์แวร์เรนเดอร์ภาพตรวจ (orthographic) ของเมชที่อบท่าแล้ว + วาดจุด
import sys, json, numpy as np
from PIL import Image, ImageDraw
base, prefix, view, outp = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
S = float(sys.argv[5]) if len(sys.argv) > 5 else 4.6
pts = json.loads(sys.argv[6]) if len(sys.argv) > 6 else []
box = json.loads(sys.argv[7]) if len(sys.argv) > 7 else [0, 0, 400, 900]
meta = json.load(open(base + '.json'))
pos = np.fromfile(base + '.pos', np.float32).reshape(-1, 3)
nor = np.fromfile(base + '.nor', np.float32).reshape(-1, 3)
uv = np.fromfile(base + '.uv', np.float32).reshape(-1, 2)
tri = np.fromfile(base + '.tri', np.uint8)
sgn = 1 if view == 'front' else -1
SC = 2  # supersample
W, H = int(box[2] * SC), int(box[3] * SC)
sx = (200 + sgn * pos[:, 0] * S - box[0]) * SC
sy = (872 - pos[:, 1] * S - box[1]) * SC
sz = sgn * pos[:, 2]
texs = []
for m in meta['mats']:
    kind = m.split('_')[1]
    f = '/home/claude/tex/%s_%s_color.%s' % (prefix, kind, 'png' if kind == 'opacity' else 'jpg')
    texs.append(np.asarray(Image.open(f).convert('RGBA'), np.float32) / 255)
img = np.zeros((H, W, 3), np.float32); img[:] = (0.16, 0.08, 0.19)
zb = np.full((H, W), -1e9, np.float32)
L = np.array([0.4, 0.5, 0.75]); L /= np.linalg.norm(L)
order = np.argsort([1 if t == 2 else 0 for t in tri], kind='stable')  # opacity last
for t in order:
    i = t * 3; idx = [i, i + 1, i + 2]
    xs, ys = sx[idx], sy[idx]
    x0, x1 = int(max(0, np.floor(xs.min()))), int(min(W - 1, np.ceil(xs.max())))
    y0, y1 = int(max(0, np.floor(ys.min()))), int(min(H - 1, np.ceil(ys.max())))
    if x0 > x1 or y0 > y1: continue
    d = (xs[1] - xs[0]) * (ys[2] - ys[0]) - (xs[2] - xs[0]) * (ys[1] - ys[0])
    if abs(d) < 1e-9: continue
    gx, gy = np.meshgrid(np.arange(x0, x1 + 1) + .5, np.arange(y0, y1 + 1) + .5)
    w1 = ((gx - xs[0]) * (ys[2] - ys[0]) - (xs[2] - xs[0]) * (gy - ys[0])) / d
    w2 = ((xs[1] - xs[0]) * (gy - ys[0]) - (gx - xs[0]) * (ys[1] - ys[0])) / d
    w0 = 1 - w1 - w2
    m = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
    if not m.any(): continue
    z = w0 * sz[idx[0]] + w1 * sz[idx[1]] + w2 * sz[idx[2]]
    sub = zb[y0:y1 + 1, x0:x1 + 1]
    m &= z > sub
    if not m.any(): continue
    u = w0 * uv[idx[0], 0] + w1 * uv[idx[1], 0] + w2 * uv[idx[2], 0]
    v = w0 * uv[idx[0], 1] + w1 * uv[idx[1], 1] + w2 * uv[idx[2], 1]
    T = texs[tri[t]]; th, tw = T.shape[:2]
    tx = np.clip((u % 1) * tw, 0, tw - 1).astype(int); ty = np.clip((1 - v % 1) * th, 0, th - 1).astype(int)
    col = T[ty, tx]
    nn = nor[idx].mean(0) * np.array([sgn, 1, sgn]); nn /= np.linalg.norm(nn) + 1e-9
    sh = 0.55 + 0.6 * max(0, nn @ L)
    a = col[..., 3] if tri[t] == 2 else np.ones_like(u)
    if tri[t] == 2: m &= a > 0.35
    else: sub[m] = z[m]
    reg = img[y0:y1 + 1, x0:x1 + 1]
    reg[m] = col[m, :3] * sh
im = Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8)).resize((int(box[2] * 2), int(box[3] * 2)), Image.LANCZOS)
dr = ImageDraw.Draw(im)
k = 2
for p in pts:
    x, y = (p[0] - box[0]) * k, (p[1] - box[1]) * k
    c = (255, 60, 60) if (len(p) > 3 and p[3]) else (80, 255, 120)
    dr.ellipse([x - 6, y - 6, x + 6, y + 6], outline=c, width=3)
    if len(p) > 2: dr.text((x + 8, y - 6), str(p[2]), fill=(255, 255, 0))
for gy in range(0, 900, 50):
    yy = (gy - box[1]) * k
    if 0 <= yy < im.size[1]: dr.line([0, yy, 6, yy], fill=(120, 120, 120)); dr.text((8, yy - 5), str(gy), fill=(150, 150, 150))
im.save(outp)
