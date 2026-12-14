# รวมหุ่น 3 มิติ (mesh + texture) เป็นไฟล์เดียว .bin ต่อหุ่น
import sys, json, io, struct
import numpy as np
from PIL import Image
a = sys.argv[1]
name, pre = {'m': ('Male_Adult_09', 'm017'), 'f': ('Sports_Female_02', 'f013')}[a]
src = '/home/claude/rbsrc/%s/' % name
pos = np.fromfile('/home/claude/exp/%s.pos' % a, np.float32).reshape(-1, 3)
nor = np.fromfile('/home/claude/exp/%s.nor' % a, np.float32).reshape(-1, 3)
uv = np.fromfile('/home/claude/exp/%s.uv' % a, np.float32).reshape(-1, 2)
tri = np.fromfile('/home/claude/exp/%s.tri' % a, np.uint8)
meta = json.load(open('/home/claude/exp/%s.json' % a))
eyeY = meta['land']['Bip01_REye'][1]
# quantize
qp = np.round(pos * 100).astype(np.int16)
nn = nor / np.maximum(np.linalg.norm(nor, axis=1, keepdims=True), 1e-6)
qn = np.round(nn * 127).astype(np.int8)
qu = np.round((uv + .05) / 1.1 * 65535).clip(0, 65535).astype(np.uint16)
key = np.concatenate([qp.view(np.uint8).reshape(-1, 6), qn.view(np.uint8).reshape(-1, 3), qu.view(np.uint8).reshape(-1, 4)], 1)
# group by material: sort triangles
order = np.argsort(tri, kind='stable')
vidx = (order[:, None] * 3 + np.arange(3)).reshape(-1)
key = key[vidx]; matv = np.repeat(tri[order], 3)
uk, inv = np.unique(key, axis=0, return_inverse=True)
inv = inv.reshape(-1)
nv = len(uk); assert nv < 65536
P = uk[:, :6].copy().view(np.int16).reshape(-1, 3)
N = uk[:, 6:9].copy().view(np.int8).reshape(-1, 3)
U = uk[:, 9:13].copy().view(np.uint16).reshape(-1, 2)
# hair flag per vertex (head/opacity material, above brows or back of head)
vm = np.zeros(nv, np.uint8); np.maximum.at(vm, inv, matv)  # material id per vertex (max)
y = P[:, 1] / 100; z = P[:, 2] / 100
hair = (((vm >= 1) & ((y > eyeY + 2.6) | ((y > eyeY - 9) & (z < -4.5))))).astype(np.uint8)
idx = inv.astype(np.uint16)
groups = []
for m in range(3):
    s = int(np.searchsorted(np.sort(tri), m) * 3); c = int((tri == m).sum() * 3)
    groups.append([s, c, m])
def jpg(im, size, q=84):
    im = im.convert('RGB')
    if im.size[0] > size: im = im.resize((size, int(im.size[1] * size / im.size[0])), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'JPEG', quality=q, optimize=True, progressive=True); return b.getvalue()
tex = {}
tex['body'] = jpg(Image.open(src + pre + '_body_color.tga'), 1024)
tex['bodyN'] = jpg(Image.open(src + pre + '_body_normal.tga'), 512)
tex['head'] = jpg(Image.open(src + pre + '_head_color.tga'), 1024, 86)
tex['headN'] = jpg(Image.open(src + pre + '_head_normal.tga'), 512)
op = Image.open(src + pre + '_opacity_color.tga')
tex['hairC'] = jpg(op, 1024)
tex['hairA'] = jpg(op.getchannel('A'), 1024, 80)
blobs = [('pos', P.tobytes()), ('nor', N.tobytes()), ('uv', U.tobytes()), ('hair', hair.tobytes()), ('idx', idx.tobytes())] + [(k, v) for k, v in tex.items()]
head = {'nv': nv, 'ni': len(idx), 'groups': groups, 'eyeY': eyeY, 'blobs': {}}
off = 0; body = b''
for k, b in blobs:
    head['blobs'][k] = [off, len(b)]; body += b; pad = (-len(body)) % 4; body += b'\0' * pad; off = len(body)
hj = json.dumps(head).encode(); hj += b' ' * ((-len(hj)) % 4)
out = b'TMB1' + struct.pack('<I', len(hj)) + hj + body
open('/home/claude/pack/%s.bin' % a, 'wb').write(out)
print(a, nv, len(idx) // 3, 'tris', len(out) // 1024, 'KB', {k: len(v) // 1024 for k, v in tex.items()}, 'hairV', int(hair.sum()))
