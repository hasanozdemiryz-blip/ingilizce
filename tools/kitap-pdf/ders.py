# HAFTALIK SESLI DERS: ham Serkan kayitlarini boler, Hasan'in kurgusuyla birlestirir (2 Ocak 2027).
#   python tools/kitap-pdf/ders.py 2026-12-26 curtain,drag,...   (kelime sirasi = kitapcik sirasi; test sirasi TEST)
# Ham: instagram/varliklar/seslendirme/ders-<tarih>/ham/<kelime>.mp3  "EN [1s] TR [1s] EN cumle [1s] TR cumle"
import json, subprocess, sys
from pathlib import Path
import numpy as np
SR = 44100
KOK = Path(__file__).resolve().parents[2]
tarih, kel = sys.argv[1], sys.argv[2].split(',')
TEST = sys.argv[3].split(',')
D = KOK / f'instagram/varliklar/seslendirme/ders-{tarih}'

def oku(f):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).copy()

def zarf(x, w=441):
    n = len(x) // w
    return np.sqrt((x[:n * w].reshape(n, w) ** 2).mean(1) + 1e-12)

def kirp(x):
    i = np.nonzero(zarf(x) > 0.008)[0]
    a, b = max(0, i[0] * 441 - 1700), min(len(x), (i[-1] + 1) * 441 + 5000)
    y = x[a:b].copy(); k = 400
    y[:k] *= np.linspace(0, 1, k); y[-k:] *= np.linspace(1, 0, k)
    e = zarf(y); return y * (0.09 / np.sqrt((e[e > 0.01] ** 2).mean()))   # ayni ses duzeyi

def bol(x, n):
    """En uzun n-1 ic sessizlikten boler."""
    s = zarf(x) < 0.008; ara, bas = [], None
    for i, v in enumerate(np.append(s, False)):
        if v and bas is None: bas = i
        elif not v and bas is not None: ara.append((bas, i)); bas = None
    ara = [(a, b) for a, b in ara if a > 5 and b < len(s) - 5]
    if n == 4:   # kelime kaydi: ilk bosluk + sondaki iki uzun bosluk (cumlelerin icinde uzun bosluk olmuyor)
        uzun = [g for g in ara if g[1] - g[0] > 45]; sec = [uzun[0], *uzun[-2:]]
    else: sec = sorted(sorted(ara, key=lambda t: t[0] - t[1])[:n - 1])
    assert len(set(sec)) == n - 1 and min(b - a for a, b in sec) > 45, ('bolunemedi', [(b - a) / 100 for a, b in sec])
    k = [0] + [(a + b) // 2 * 441 for a, b in sec] + [len(x)]
    return [kirp(x[k[i]:k[i + 1]]) for i in range(n)]

def logo():
    """Aklima geldi: yukari cikan uc yumusak nota, sonda ding."""
    y = np.zeros(int(2.0 * SR))
    def nota(t, f, g, son, harm):
        n = len(y) - int(t * SR); z = np.arange(n) / SR
        w = sum(a * np.sin(2 * np.pi * f * m * z) * np.exp(-z * d) for m, a, d in harm) * np.minimum(z / .006, 1) * np.exp(-z / son)
        y[-n:] += g * w
    mar = [(1, 1, 2), (4, .18, 14), (2, .12, 7)]; cin = [(1, 1, 1), (2, .3, 3), (3, .1, 6)]
    nota(0, 392.00, .5, .45, mar); nota(.17, 493.88, .5, .45, mar); nota(.34, 587.33, .55, .5, mar); nota(.62, 783.99, .5, .7, cin); nota(.62, 1174.66, .14, .6, cin)
    y[-4000:] *= np.linspace(1, 0, 4000)
    return (y / abs(y).max() * .3).astype(np.float32)

P = {k: bol(oku(D / f'ham/{k}.mp3'), 4) for k in kel}
T = bol(oku(D / 'ham/test.mp3'), 15)
(D / 'parca').mkdir(exist_ok=True)
for k in kel:
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', str(D / f'parca/{k}.wav')], input=np.concatenate([np.append(x, np.zeros(SR * 3 // 2, np.float32)) for x in P[k]]).astype(np.float32).tobytes(), check=True)
    print(k.ljust(11), *(f'{len(x) / SR:.2f}' for x in P[k]))
print('test', *(f'{len(x) / SR:.2f}' for x in T))

def kur(ad, acilis, kapanis):
    out, im, t = [], [], 0.0
    def ekle(x, olay=None, **a):
        nonlocal t
        if olay: im.append({'t': round(t, 2), 'olay': olay, **a})
        out.append(x); t += len(x) / SR
    def sus(s): ekle(np.zeros(int(s * SR), np.float32))
    ekle(logo(), 'logo'); sus(.15); ekle(kirp(oku(D / f'ham/{acilis}.mp3')), 'acilis'); sus(1.2)
    for k in kel:
        en, tr, cen, ctr = P[k]
        ekle(en, 'kelime', k=k); sus(1); ekle(tr, 'anlam', k=k); sus(.5); ekle(en); sus(2); ekle(en); sus(2)
        ekle(cen, 'cumle', k=k); sus(.6); ekle(ctr, 'ceviri', k=k); sus(.6); ekle(cen); sus(3)
    ekle(T[0], 'test'); sus(1)
    for k, q in zip(TEST, T[1:]): ekle(q, 'soru', k=k); sus(4); ekle(P[k][0], 'cevap', k=k); sus(1.2)
    ekle(kirp(oku(D / f'ham/{kapanis}.mp3')), 'kapanis'); sus(.5)
    y = np.concatenate(out); y = np.clip(y, -.98, .98).astype(np.float32)
    f = D / f'{ad}.mp3'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '96k', str(f)], input=y.tobytes(), check=True)
    (D / f'{ad}.json').write_text(json.dumps({'sure': round(t, 2), 'olaylar': im}, ensure_ascii=False, indent=1), encoding='utf-8')
    print(ad, f'{int(t // 60)}:{int(t % 60):02d}', f'{f.stat().st_size / 1e6:.1f} MB')
assert sorted(TEST) == sorted(kel)
kur('ders', 'acilis', 'kapanis'); kur('ders-youtube', 'acilis-genel', 'kapanis-genel')
w = logo(); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '192k', str(D / 'ses-logosu.mp3')], input=w.tobytes(), check=True)
