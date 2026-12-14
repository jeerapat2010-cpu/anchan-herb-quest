import json, subprocess, sys
sys.path.insert(0, '/home/claude/tools')
from points import svg, BACK, DANGER
from PIL import Image
AREAS = {'neck': ['skullBase','neckSide','trapMid','scapTop','spineNeck','scapMid'], 'shoulder': ['trapMid','scapTop','scapMid','shoulderBack','scapSide','spineNeck'],
 'lowback': ['lumbar1','lumbar2','lumbar3','glute','spineLow','flank'], 'calf': ['calf1','calf2','calf3','popliteal'], 'head': ['temple','browIn','foreMid','eyeOut','eyeball','throat'],
 'knee': ['kneeUp','kneeIn','kneeOut','kneeDown','patella','shin'], 'ankle': ['shin','ankleFront','malleolus','kneeDown'], 'hand': ['forearm','wrist','palm','fingerBase','fingerTip']}
def boxes(a):
    s = svg(a); out = {}
    for k, ids in AREAS.items():
        xs = [s[i][0] for i in ids]; ys = [s[i][1] for i in ids]
        x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
        w, h = x1 - x0, y1 - y0; pad = max(w, h) * .28 + 14
        out[k] = [round(x0 - pad, 1), round(y0 - pad, 1), round(w + 2 * pad, 1), round(h + 2 * pad, 1)]
    return out
if __name__ == '__main__':
    a = sys.argv[1]; pre = 'm017' if a == 'm' else 'f013'; s = svg(a); bx = boxes(a)
    tiles = []
    for k, ids in AREAS.items():
        view = 'back' if ids[0] in BACK else 'front'
        b = bx[k]
        P = [[s[i][0], s[i][1], i, i in DANGER] for i in ids]
        f = '/home/claude/crop_%s_%s.png' % (a, k)
        subprocess.run(['python3', '-I', '/home/claude/tools/render.py', '/home/claude/exp/' + a, pre, view, f, '4.6', json.dumps(P), json.dumps(b)], check=True)
        im = Image.open(f); im.thumbnail((420, 420)); tiles.append(im)
    W = 4 * 420; c = Image.new('RGB', (W, 840), (40, 40, 40))
    for i, t in enumerate(tiles): c.paste(t, ((i % 4) * 420, (i // 4) * 420))
    c.save('/home/claude/crops_%s.jpg' % a, quality=88)
