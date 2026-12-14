# สร้าง src/thai-massage/body3d-data.js จาก points.py (พิกัดจุด กรอบซูม และวงเจ็บ ของหุ่นชาย m / หุ่นหญิง f)
import sys, json, os
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here)
from points import svg
from crops import boxes
S, Y0 = 4.6, 872
def sv(x, y, back=False): return [round(200 + (-1 if back else 1) * x * S, 1), round(Y0 - y * S, 1)]
out = {}
for a in 'mf':
    m = a == 'm'
    glow = {'bp': ['front', *sv(0, 171 if m else 164), 52], 'sprainNew': ['front', *sv(-12, 8), 34],
            'fracture': ['front', *sv(-32 if m else -27, 91 if m else 92), 28], 'dvt': ['back', *sv(11.5 if m else 11, 34, True), 42],
            'shingles': ['back', *sv(-9, 128 if m else 124, True), 44]}
    out[a] = {'pts': svg(a), 'box': boxes(a), 'glow': glow}
js = '// พิกัดจุดบนหุ่น 3 มิติ (สร้างจาก tools/thai-massage-3d/points.py) m = หุ่นชาย, f = หุ่นหญิง\nconst BODY3D = ' + json.dumps(out, separators=(',', ':')) + ';\n'
open(os.path.join(here, '../../src/thai-massage/body3d-data.js'), 'w').write(js)
