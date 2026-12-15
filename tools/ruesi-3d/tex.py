# ปรับเท็กซ์เจอร์: กางเกงว่ายน้ำ -> หนังเสือ, ผม/คิ้ว/หนวด -> สีขาวเทา, สร้าง atlas ของประดับ
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
rng = np.random.default_rng(7)
def leopard(w, h, seed=3):
    r = np.random.default_rng(seed)
    yy, xx = np.mgrid[0:h, 0:w]
    base = np.zeros((h, w, 3), np.float32)
    g = (yy / h)[..., None]
    base[:] = np.array([236, 168, 70]) * (1 - g * .25) + np.array([200, 120, 40]) * g * .25
    # noise fur
    n = r.normal(0, 1, (h // 4 + 1, w // 4 + 1)); n = np.kron(n, np.ones((4, 4)))[:h, :w]
    base *= (1 + .06 * n)[..., None]
    im = Image.fromarray(base.clip(0, 255).astype(np.uint8))
    d = ImageDraw.Draw(im)
    cell = max(w, h) // 14
    for cy in range(-cell, h + cell, cell):
        for cx in range(-cell, w + cell, cell):
            x = cx + r.uniform(-.35, .35) * cell + (cell / 2 if (cy // cell) % 2 else 0); y = cy + r.uniform(-.35, .35) * cell
            s = cell * r.uniform(.28, .4)
            # rosette: broken dark ring + brown centre
            d.ellipse([x - s * .62, y - s * .5, x + s * .62, y + s * .5], fill=(176, 98, 30))
            for k in range(5):
                a = k / 5 * 6.283 + r.uniform(0, .8)
                px, py = x + np.cos(a) * s * .7, y + np.sin(a) * s * .58
                rr = s * r.uniform(.2, .3)
                d.ellipse([px - rr, py - rr * .8, px + rr, py + rr * .8], fill=(52, 28, 12))
    return im.filter(ImageFilter.GaussianBlur(1.2))
src = '/tmp/rb/'
body = Image.open(src + 'm021_body_color.tga').convert('RGB')
b = np.asarray(body).astype(np.float32)
H, W = b.shape[:2]
lum = b.mean(2) / 255
sat = (b.max(2) - b.min(2)) / 255
yy = np.mgrid[0:H, 0:W][0] / H
trunk = (yy < 0.155) & ((lum < 0.33) | ((b[..., 2] > b[..., 0] + 25)) | ((sat < .12) & (lum > .5)))
# include anything in the trunk band where colour isn't skin-like
skinlike = (b[..., 0] > b[..., 2] + 30) & (lum > .38)
trunk |= (yy < 0.135) & ~skinlike
trunk &= (yy < 0.16)
m = Image.fromarray((trunk * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(2))
leo = leopard(W, int(H * .2), 11).resize((W, int(H * .2)))
leo_full = Image.new('RGB', (W, H)); leo_full.paste(leo, (0, 0))
body2 = Image.composite(leo_full, body, m)
body2.save('body.jpg', quality=88)
head = Image.open(src + 'm021_head_color.tga').convert('RGB')
h = np.asarray(head).astype(np.float32)
HH, HW = h.shape[:2]
lh = h.mean(2) / 255
yy = np.mgrid[0:HH, 0:HW][0] / HH
skin = np.array([205, 150, 120], np.float32)
dist = np.linalg.norm(h - skin, axis=2) / 255
# hair/brow/stubble: darker & browner than skin, in the head (not eye/mouth atlas region at bottom-left)
red = (h[...,0]-h[...,1])/np.maximum(h.mean(2),1)
hairish = (lh < 0.54) & (yy < 0.62) & (red < 0.42)
amt = np.clip((0.56 - lh) / 0.16, 0, 1) * hairish
amt = np.asarray(Image.fromarray((amt * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.5))) / 255.
grey = np.clip(250 - (0.5 - lh) * 200, 170, 248)[..., None] * np.array([1, .99, .96])
h2 = h * (1 - amt[..., None]) + grey * amt[..., None]
Image.fromarray(h2.clip(0, 255).astype(np.uint8)).save('head.jpg', quality=88)
# atlas 1024x512: [0,512) leopard, [512,768) gold, [768,1024) beard white
at = Image.new('RGB', (1024, 512))
at.paste(leopard(512, 512, 5), (0, 0))
gold = np.zeros((512, 256, 3), np.float32)
t = np.linspace(0, 1, 512)[:, None]
band = 0.5 + 0.5 * np.cos(t * 6.283 * 8)
gold[:] = (np.array([255, 236, 160]) * band + np.array([186, 120, 30]) * (1 - band))[:, None, :] * np.ones((1, 256, 1))
at.paste(Image.fromarray(gold.astype(np.uint8)), (512, 0))
bw = np.zeros((512, 256, 3), np.float32)
strands = rng.normal(0, 1, 256); strands = np.convolve(strands, np.ones(3) / 3, 'same')
vv = np.linspace(0, 1, 512)[:, None]
bw[:] = (236 + 14 * strands[None, :] - 18 * vv)[..., None] * np.array([1, 1, 1.02])
at.paste(Image.fromarray(bw.clip(0, 255).astype(np.uint8)), (768, 0))
at.save('acc.jpg', quality=88)
print('trunk px', int(trunk.sum()))
