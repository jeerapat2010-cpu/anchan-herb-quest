# ตำแหน่งจุดบนหุ่น 3 มิติ (หน่วย ซม. ในพิกัดโมเดล: x+ = ซ้ายของผู้ป่วย, y = สูงจากพื้น)
# ข้างขวาของผู้ป่วย = x ติดลบ
import json, sys
def pts(a):
    m = a == 'm'
    P = {}
    # ---- ด้านหลัง ----
    P['skullBase'] = (-3.8, 158.8 if m else 152.4)
    P['neckSide'] = (-2.8, 155.2 if m else 148.6)
    P['spineNeck'] = (0.0, 153.6 if m else 147.2)
    P['trapMid'] = (-11.0, 147.5) if m else (-8.8, 140.2)
    P['scapTop'] = (-9.5, 138.5) if m else (-8.8, 134.0)
    P['scapMid'] = (-10.5, 130.5 if m else 126.0)
    P['shoulderBack'] = (-18.0, 138.0 if m else -15.5 and 133.0)
    P['scapSide'] = (-14.5, 123.0) if m else (-12.6, 121.0)
    P['lumbar1'] = (-3.6, 114.0 if m else 115.0)
    P['lumbar2'] = (-3.6, 108.0 if m else 109.0)
    P['lumbar3'] = (-3.6, 102.0 if m else 103.0)
    P['spineLow'] = (0.0, 108.0 if m else 109.0)
    P['flank'] = (-9.5, 117.0 if m else 117.5)
    P['glute'] = (-11.5, 85.0 if m else 86.0)
    P['popliteal'] = (-11.0 if m else -10.4, 48.5)
    P['calf1'] = (-11.3 if m else -10.8, 40.0)
    P['calf2'] = (-11.5 if m else -11.0, 32.0)
    P['calf3'] = (-11.8 if m else -11.4, 20.0)
    # ---- ด้านหน้า ----
    P['temple'] = (-7.0, 171.2) if m else (-6.8, 162.6)
    P['browIn'] = (-1.6, 170.3 if m else 162.6)
    P['foreMid'] = (0.0, 174.0 if m else 165.0)
    P['eyeOut'] = (-5.4, 168.4 if m else 161.0)
    P['eyeball'] = (-3.2, 168.6 if m else 161.2)
    P['throat'] = (0.0, 152.0 if m else 146.0)
    P['kneeUp'] = (-11.0 if m else -10.4, 57.0)
    P['patella'] = (-11.0 if m else -10.4, 50.5)
    P['kneeIn'] = (-5.6 if m else -5.2, 50.0)
    P['kneeOut'] = (-16.2 if m else -15.6, 50.0)
    P['kneeDown'] = (-11.0 if m else -10.4, 44.5)
    P['shin'] = (-13.8 if m else -13.2, 30.0)
    P['ankleFront'] = (-11.8, 9.5)
    P['malleolus'] = (-15.6, 6.0)
    if m:
        P['forearm'] = (-29.4, 104.5); P['wrist'] = (-32.2, 91.0); P['palm'] = (-33.0, 84.0); P['fingerBase'] = (-33.8, 79.0); P['fingerTip'] = (-34.8, 72.4)
    else:
        P['forearm'] = (-24.6, 104.0); P['wrist'] = (-27.0, 92.0); P['palm'] = (-28.2, 85.5); P['fingerBase'] = (-29.3, 80.8); P['fingerTip'] = (-30.6, 72.8)
    P['shoulderBack'] = (-18.0, 138.0) if m else (-14.6, 132.0)
    return P
BACK = {'skullBase','neckSide','spineNeck','trapMid','scapTop','scapMid','shoulderBack','scapSide','lumbar1','lumbar2','lumbar3','spineLow','flank','glute','popliteal','calf1','calf2','calf3'}
DANGER = {'spineNeck','spineLow','popliteal','flank','eyeball','throat','patella','fingerTip'}
S, Y0 = 4.6, 872
def svg(a):
    out = {}
    for k, (x, y) in pts(a).items():
        sg = -1 if k in BACK else 1
        out[k] = [round(200 + sg * x * S, 1), round(Y0 - y * S, 1)]
    return out
if __name__ == '__main__':
    a, view = sys.argv[1], sys.argv[2]
    s = svg(a)
    print(json.dumps([[v[0], v[1], k, k in DANGER] for k, v in s.items() if (k in BACK) == (view == 'back')]))
