# ตัดผมหางม้า/มวยผมที่บังต้นคอ: ตัดสามเหลี่ยมผม (วัสดุ opacity หรือ head ที่สีเข้ม) ที่อยู่ต่ำกว่า ycut และอยู่หลังศีรษะ
import sys, json, numpy as np
from PIL import Image
a, ycut, zcut = sys.argv[1], float(sys.argv[2]), float(sys.argv[3])
pre = {'m': 'm017', 'f': 'f013'}[a]
B = '/home/claude/bake/' + a
pos = np.fromfile(B + '.pos', np.float32).reshape(-1, 3); nor = np.fromfile(B + '.nor', np.float32).reshape(-1, 3)
uv = np.fromfile(B + '.uv', np.float32).reshape(-1, 2); tri = np.fromfile(B + '.tri', np.uint8)
head = np.asarray(Image.open('/home/claude/tex/%s_head_color.jpg' % pre).convert('L'), np.float32) / 255
c = pos.reshape(-1, 3, 3).mean(1); cu = uv.reshape(-1, 3, 2).mean(1)
hh, ww = head.shape
lum = head[((1 - cu[:, 1]) * (hh - 1)).clip(0, hh - 1).astype(int), (cu[:, 0] * (ww - 1)).clip(0, ww - 1).astype(int)]
drop = (c[:, 1] < ycut) & (c[:, 2] < zcut) & ((tri == 2) | ((tri == 1) & (lum < .22)))
# ผมหน้าม้าแบบแผ่นโปร่งใสที่หน้าผากของหุ่นหญิงแสดงเป็นแถบสีอ่อน ตัดออก (ผมจากเท็กซ์เจอร์ศีรษะยังอยู่)
if len(sys.argv) > 4:
    eyeY = json.load(open(B + '.json'))['land']['Bip01_REye'][1]
    drop |= (tri == 2) & (c[:, 2] > float(sys.argv[4])) & (c[:, 1] > eyeY + 2.5)
keep = ~drop; kv = np.repeat(keep, 3)
O = '/home/claude/exp/' + a
pos[kv].tofile(O + '.pos'); nor[kv].tofile(O + '.nor'); uv[kv].tofile(O + '.uv'); tri[keep].tofile(O + '.tri')
np.save(O + '_keep.npy', keep)
m = json.load(open(B + '.json')); m['n'] = int(kv.sum()); json.dump(m, open(O + '.json', 'w'))
print(a, 'dropped', int(drop.sum()))
