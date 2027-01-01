# Zeichnet die Bettdecke (assets/decke.webp) und ergänzt assets/detail.webp um „strumpf“ und „decke“. Nur Gegenstände, keine Menschen.
import numpy as np, sys
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import gaussian_filter, map_coordinates
rng = np.random.default_rng(7)
def rausch(h, w, s): a = gaussian_filter(rng.standard_normal((h, w)), s, mode='wrap'); return a / a.std()
def stoff(h, w, farbe, falten=9, tiefe=1.0):
    y, x = np.mgrid[0:h, 0:w].astype(float); u = (x / w - .5) * 2; v = y / h
    wx, wy = rausch(h, w, w / 16), rausch(h, w, w / 11); F = np.zeros((h, w))
    for i in range(falten): # lange weiche Falten, die zur Mitte hin zusammenlaufen
        c = rng.uniform(-1.3, 1.3); st = rng.uniform(.07, .17); nei = -c * rng.uniform(.25, .7); d = u - (c + nei * v + .05 * wx); F += rng.uniform(.3, .7) * np.exp(-(d / st) ** 2) * (.45 + .55 * np.clip(v * 1.6, 0, 1))
    F += .30 * wy + .035 * rausch(h, w, w / 42); F = gaussian_filter(F, w / 90); gy, gx = np.gradient(F * tiefe * w / 22); n = np.dstack([-gx, -gy, np.ones_like(F)]); n /= np.linalg.norm(n, axis=2, keepdims=True)
    l = np.array([-.55, -.6, .62]); l /= np.linalg.norm(l); d = np.clip((n * l).sum(2), 0, 1); r = np.array([.8, -.2, .5]); r /= np.linalg.norm(r); rand = np.clip((n * r).sum(2), 0, 1) ** 3
    return np.clip(np.array(farbe) * (.42 + .66 * d)[..., None] + np.array([.30, .13, .07]) * rand[..., None] * .22, 0, 1), F
def decke(aus):
    W, H = 1040, 560; f, F = stoff(H, W, (.93, .87, .83), 11); y, x = np.mgrid[0:H, 0:W].astype(float); u = (x / W - .5) * 2
    kante = 46 + 26 * u ** 2 + 9 * np.sin(u * 7 + .6) + 6 * np.sin(u * 15) + 5 * rausch(H, W, 60)[0]; a = np.clip((y - kante) / 3, 0, 1)
    saum = y - kante; wulst = np.exp(-((saum - 20) / 17) ** 2); f = f * (1 + .13 * wulst - .30 * np.exp(-((saum - 50) / 9) ** 2))[..., None]; f *= (1 - .34 * np.clip(-saum / 4 + .6, 0, 1))[..., None]; f *= (1 - .45 * np.clip(y / H - .25, 0, 1))[..., None]
    Image.fromarray((np.dstack([np.clip(f, 0, 1), a]) * 255).astype('uint8'), 'RGBA').save(aus, quality=86, method=6); return aus
def holz(W, H):
    y, x = np.mgrid[0:H, 0:W].astype(float); p = .22 * x + y; br = H * .37; n = np.floor(p / br); ton = np.array([1, .86, 1.08, .93, 1.02, .9, 1])[(n.astype(int)) % 7]
    ma = gaussian_filter(rng.standard_normal((H, W)), (2.2, 90)); ma = map_coordinates(ma / ma.std(), [np.clip(y + .22 * x, 0, H * 1.3) % H, x], order=1, mode='wrap'); f = np.array([146, 66, 30.]) * (ton * (1 + .13 * ma))[..., None]
    fuge = np.exp(-(((p / br) % 1 - .5) * br) ** 2 / 9); return f * (1 - .72 * np.roll(fuge, 0))[..., None]
def strumpf(tw, th):
    """Ein Seidenstrumpf mit Laufmasche auf dem Dielenboden: Band, Wade, Ferse, Spitze"""
    S = 3; W, H = tw * S, th * S; n = 700; t = np.linspace(0, 1, n)
    P = np.array([[.04, .30], [.20, .24], [.36, .27], [.52, .37], [.66, .50], [.735, .60], [.765, .70], [.70, .785], [.57, .815], [.44, .80]]); from scipy.interpolate import CubicSpline
    s = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; s /= s[-1]; C = CubicSpline(s, P)(t); cx, cy = C[:, 0] * W, C[:, 1] * H
    br = np.interp(t, [0, .10, .30, .45, .58, .66, .72, .80, .93, .975, 1], [.128, .122, .104, .096, .066, .060, .078, .060, .056, .042, .004]) * H; br = gaussian_filter(br, 6) * (1 + .035 * np.sin(t * 31) + .02 * np.sin(t * 57 + 1)); br[-1] = 1
    dx, dy = np.gradient(cx), np.gradient(cy); l = np.hypot(dx, dy); nx, ny = -dy / l, dx / l; U = np.linspace(-1, 1, 260)
    X = (cx[:, None] + nx[:, None] * br[:, None] * U).ravel(); Y = (cy[:, None] + ny[:, None] * br[:, None] * U).ravel(); T = np.repeat(t, 260); Q = np.tile(U, n)
    from scipy.interpolate import griddata; gy, gx = np.mgrid[0:H:3, 0:W:3]; ti = griddata((X, Y), T, (gx, gy), 'linear'); qi = griddata((X, Y), Q, (gx, gy), 'linear')
    M = Image.new('L', (W, H)); D = ImageDraw.Draw(M); e = list(zip(cx + nx * br, cy + ny * br)) + list(zip(cx - nx * br, cy - ny * br))[::-1]; D.polygon(e, fill=255); m = gaussian_filter(np.asarray(M) / 255., 1.6)
    gr = lambda a: np.asarray(Image.fromarray(np.nan_to_num(a).astype('float32')).resize((W, H), Image.BILINEAR)); ti, qi = gr(ti), gr(qi)
    f = holz(W, H); sch = gaussian_filter(np.roll(m, (16, 12), (0, 1)), 11); f = f * (1 - .5 * sch * (1 - m))[..., None]
    fa = .5 + .5 * np.sin(qi * 3.2 + 7 * ti + .9 * rausch(H, W, 40)); d = .40 + .34 * np.abs(qi) ** 5 + .17 * fa; band = np.clip((.115 - ti) / .006, 0, 1); zehe = np.clip((ti - .905) / .012, 0, 1); ferse = np.clip(1 - np.hypot((ti - .715) / .055, (qi + .55) / .75), 0, 1) ** .5
    lm = .10 + .13 * np.sin(ti * 11); lb = np.interp(ti, [.15, .24, .40, .575, .60], [.20, .25, .17, .05, 0]); z = (ti > .135) * (ti < .6); in_ = np.clip((lb - np.abs(qi - lm)) / .03, 0, 1) * z; spr = np.clip(np.sin(ti * 620) * 2.2 - .5, 0, 1)
    d = d * (1 - in_ * .93) + in_ * .46 * spr; d = np.maximum(d, band * .93); d = np.maximum(d, np.maximum(zehe, ferse) * .78)
    gl = np.exp(-((qi + .42) / .15) ** 2) * (.4 + .6 * fa) * (1 - in_); far = np.array([30, 17, 24.]) + gl[..., None] * np.array([118, 92, 98.]) * (.35 + .65 * (1 - band))[..., None]; far += (band * (.5 + .5 * np.sin(ti * 900)) * (.5 + .5 * np.sin(qi * 46)))[..., None] * np.array([88, 20, 40.]); far += (np.exp(-((np.abs(qi - lm) - lb) / .03) ** 2) * z * (lb > .03) * 46)[..., None]
    a = (m * d)[..., None]; f = f * (1 - a) + far * a; y, x = np.mgrid[0:H, 0:W].astype(float); f *= np.clip(1.28 - .95 * np.hypot(x / W - .34, (y / H - .34) * .9), .25, 1.3)[..., None]
    return Image.fromarray(np.clip(f, 0, 255).astype('uint8')).resize((tw, th), Image.LANCZOS)
if __name__ == '__main__':
    decke('assets/decke.webp'); B = Image.open('assets/detail.webp').convert('RGB'); tw, th = B.width // 6, B.height // 5; B.paste(strumpf(tw, th), (2 * tw, 4 * th)); B.save(sys.argv[1] if len(sys.argv) > 1 else 'assets/detail.webp', quality=86, method=6)
