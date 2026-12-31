"""產生寫實材質：石子、木板、凹洞、木碗。光源一律在左上。
用法：python3 tools/textures.py   （輸出到 img/，需 numpy、pillow）"""
import numpy as np, os
from PIL import Image
rng = np.random.default_rng(77)
OUT = os.path.join(os.path.dirname(__file__), '..', 'img')
L = np.array([-.48, -.62, .62]); L /= np.linalg.norm(L)
Hv = L + [0, 0, 1]; Hv /= np.linalg.norm(Hv)
smooth = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
mix = lambda a, b, t: a + (b - a) * t[..., None]
rgb = lambda s: (np.array([int(s[i:i + 2], 16) for i in (0, 2, 4)]) / 255) ** 2.2

def noise(h, w, sx, sy):
    """高斯平滑雜訊，sx、sy 為特徵尺寸（像素），標準差 1"""
    fy, fx = np.fft.fftfreq(h)[:, None], np.fft.fftfreq(w)[None]
    n = np.fft.ifft2(np.fft.fft2(rng.standard_normal((h, w))) * np.exp(-2 * np.pi ** 2 * ((fx * sx) ** 2 + (fy * sy) ** 2))).real
    return (n - n.mean()) / n.std()
def blur(a, s):
    fy, fx = np.fft.fftfreq(a.shape[0])[:, None], np.fft.fftfreq(a.shape[1])[None]
    return np.fft.ifft2(np.fft.fft2(a) * np.exp(-2 * np.pi ** 2 * s * s * (fx ** 2 + fy ** 2))).real
def light(z):
    gy, gx = np.gradient(z); n = np.stack([-gx, -gy, np.ones_like(z)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
    return n, np.clip(n @ L, 0, 1), np.clip(n @ Hv, 0, 1)
def save(name, c, a=None, q=86):
    im = np.clip(c, 0, 1) ** (1 / 2.2)
    if a is not None: im = np.dstack([im, np.clip(a, 0, 1)])
    Image.fromarray((im * 255 + .5).astype('uint8')).save(f'{OUT}/{name}.webp', quality=q, method=6)
def over(c, a, shadow):
    """石子疊在影子上，影子是暖黑色"""
    A = a + shadow * (1 - a)
    return (c * a[..., None] + rgb('140803') * (shadow * (1 - a))[..., None]) / np.maximum(A, 1e-4)[..., None], A

def wood(h, w, scale=1.0):
    """相思木 koa：直木紋、深淺色帶、橫向閃光紋、細導管"""
    y, x = np.mgrid[0:h, 0:w].astype(float)
    warp = noise(h, w, 90 * scale, 420 * scale) * 34 * scale + noise(h, w, 26 * scale, 260 * scale) * 6 * scale
    u = (x + warp) / scale
    ring = .5 + .5 * np.sin(u / 17 + 1.6 * np.sin(u / 61)); ring = ring ** 1.7
    band = smooth(-1.3, 1.3, noise(h, w, 75 * scale, 700 * scale))
    fine = noise(h, w, 1.3 * scale, 55 * scale)
    c = mix(rgb('8f4e26'), rgb('b87440'), band); c = c * (1 - .42 * ring[..., None]) * (1 + .09 * fine[..., None])
    curl = noise(h, w, 60 * scale, 13 * scale) * smooth(-.6, 1.4, noise(h, w, 170 * scale, 170 * scale)); c = c * (1 + .13 * curl[..., None])
    pore = smooth(1.75, 2.6, noise(h, w, .8 * scale, 9 * scale)); c = c * (1 - .55 * pore[..., None])
    return c, fine * .1 - pore * .7

def pebble(kind, T=224):
    y, x = (np.mgrid[0:T, 0:T] - T / 2 + .5)
    R = T / 1.3 / 2 * rng.uniform(.93, 1.0); x = x - rng.uniform(-3, 3); y = y - rng.uniform(-3, 3)
    th = np.arctan2(y, x); r = np.ones_like(x)
    for k, a in ((2, .062), (3, .036), (4, .018), (5, .012)): r += rng.uniform(.35, 1) * a * np.cos(k * th + rng.uniform(0, 7))
    r = r / r.max() * R; d = np.hypot(x, y) / r
    a = smooth(1.012, .985, d)
    dome = np.sqrt(np.clip(1 - np.clip(d, 0, 1) ** rng.uniform(2.2, 2.9), 0, 1)) * R * rng.uniform(.5, .62)
    z = dome + noise(T, T, 24, 24) * 1.5 + noise(T, T, 9, 9) * .35
    if kind == 'k':     # 海浪磨圓的熔岩：細氣孔、微亮
        hole = smooth(1.9, 2.5, noise(T, T, 2.0, 2.0)) * smooth(-.5, .9, noise(T, T, 26, 26)); grit = noise(T, T, .8, .8)
        z = z - hole * 1.5 + grit * .07
        alb = mix(rgb('262527'), rgb('3a3634'), smooth(-1.5, 1.5, noise(T, T, 30, 30))) * (1 + .13 * grit[..., None]) * (1 - .6 * hole[..., None])
        n, df, h = light(z); c = alb * (.34 + 1.25 * df[..., None]) + (.16 * h ** 26 + .12 * h ** 110)[..., None] * (1 - .7 * hole[..., None])
    else:               # 珊瑚：霧面、成群小孔、奶油色斑
        hole = smooth(1.15, 1.9, noise(T, T, 2.5, 2.5)) * smooth(-.9, .7, noise(T, T, 22, 22)); grit = noise(T, T, 1.0, 1.0)
        z = z - hole * 1.25 + grit * .1
        alb = mix(rgb('f1e6d0'), rgb('e0cba6'), smooth(-.8, 2, noise(T, T, 28, 28))) * (1 + .025 * grit[..., None]) * (1 - .32 * hole[..., None])
        n, df, h = light(z); c = alb * (.36 + .72 * df[..., None]) + (.035 * h ** 14)[..., None]
    edge = np.clip(d, 0, 1) ** 7
    c = c * (1 - .42 * edge[..., None]) + rgb('a85f2f') * (edge * np.clip(n[..., 0] * .5 + n[..., 1] * .6, 0, 1) * (.1 if kind == 'k' else .22))[..., None]  # 木板反光
    sh = np.roll(blur((d < .97).astype(float), 7), (9, 6), (0, 1)) * .62 + np.roll(blur((d < 1).astype(float), 2.5), (3, 2), (0, 1)) * .3
    return over(c, a, np.clip(sh, 0, .85))
def sheet(name, f, n=4):
    t = [f() for _ in range(n * n)]
    g = lambda k: np.vstack([np.hstack([t[r * n + c][k] for c in range(n)]) for r in range(n)])
    save(name, g(0), g(1))

def pit(T=160):
    """鑿出來的淺洞：左上壁背光、右下壁受光；輸出為半透明明暗，疊在木紋上"""
    y, x = np.mgrid[0:T, 0:T] - T / 2 + .5; th = np.arctan2(y, x)
    r = T * .36 * (1 + sum(rng.uniform(.3, 1) * a * np.cos(k * th + rng.uniform(0, 7)) for k, a in ((2, .02), (3, .018), (5, .012))))
    d = np.hypot(x, y) / r
    z = -np.sqrt(np.clip(1 - np.clip(d, 0, 1) ** 2.4, 0, 1)) * T * .17; z = blur(z, 1.6) + noise(T, T, 4, 4) * .22 * (d < 1)
    _, df, _ = light(z); s = df / L[2] * (1 - .5 * smooth(1.05, .35, d))
    s = 1 + (s - 1) * smooth(1.25, 1.02, d)
    dark = np.clip(1 - s, 0, 1) * 1.08; lit = np.clip(s - 1, 0, 1) * .9
    a = np.clip(dark + lit, 0, .93); return mix(rgb('160803'), rgb('e9a766'), lit / np.maximum(dark + lit, 1e-4)), a

def bowl(T=640):
    y, x = np.mgrid[0:T, 0:T] - T / 2 + .5; R = T / 1.24 / 2; d = np.hypot(x, y) / R
    z = np.where(d < .84, -np.sqrt(np.clip(1 - (np.clip(d, 0, .84) / .84) ** 2.6, 0, 1)) * R * .55, np.sqrt(np.clip(1 - ((d - .91) / .092) ** 2, 0, 1)) * R * .07)
    z = blur(z, 2.2); c, rough = wood(T, T, 1.15); _, df, h = light(z + rough * .5)
    ao = .3 + .7 * smooth(.0, 1.0, (d / .84) ** 1.6); ao = np.where(d < .86, ao, 1)
    cast = smooth(.80, 1.02, np.hypot(x - R * .2, y - R * .26) / (R * .84)) * (d < .85)      # 碗緣投在碗內的影子
    c = c * .82 * ((.3 + 1.1 * df) * ao * (1 - .5 * cast))[..., None] + ((.10 * h ** 30 + .05 * h ** 8) * (d > .8))[..., None]
    c = c * (1 - .5 * smooth(.95, 1.0, d))[..., None]; a = smooth(1.003, .99, d)
    sh = np.roll(blur((d < .98).astype(float), 17), (26, 14), (0, 1)) * .6
    save('bowl', *over(c, a, np.clip(sh, 0, .8)))

def lehua(T=200, S=4):
    """ʻōhiʻa lehua：一團放射狀花絲，頂端有黃色花藥；左紅、右金"""
    from PIL import ImageDraw
    rng = np.random.default_rng(5)  # 自己的亂數，不影響其他貼圖
    im = Image.new('RGBA', (2 * T * S, T * S))
    dr = ImageDraw.Draw(im)
    for f, (lo, hi, tip) in enumerate((((122, 8, 16), (236, 52, 44), (255, 214, 96)), ((168, 96, 6), (255, 204, 60), (255, 240, 170)))):
        cx, cy = (f + .5) * T * S, T * S / 2
        for k in range(230):
            far = 1 - k / 230; th = rng.uniform(0, 2 * np.pi); r = T * S * .47 * (.42 + .58 * far) * rng.uniform(.82, 1); bend = rng.uniform(-.22, .22)
            shade = np.clip(.5 + .33 * (np.cos(th) * -.6 + np.sin(th) * -.75) + rng.uniform(-.2, .25) + .22 * (1 - far), 0, 1)
            col = tuple(int(lo[i] + (hi[i] - lo[i]) * shade) for i in range(3)) + (255,)
            pts = [(cx + r * u * np.cos(th + bend * u * u), cy + r * u * np.sin(th + bend * u * u)) for u in np.linspace(.04, 1, 9)]
            dr.line(pts, fill=col, width=int(S * 1.7), joint='curve'); x, y = pts[-1]; q = S * 2.1
            dr.ellipse((x - q, y - q, x + q, y + q), fill=tip + (255,))
    im.resize((2 * T, T), Image.LANCZOS).save(f'{OUT}/lehua.webp', quality=86, method=6)

if __name__ == '__main__':
    lehua()
    sheet('black', lambda: pebble('k')); sheet('white', lambda: pebble('w')); sheet('pit', pit, 2); bowl()
    c, rough = wood(1300, 1300, 1.35); _, df, h = light(rough * .45)
    yy, xx = np.mgrid[0:1300, 0:1300] / 1300
    save('board', c * (.32 + 1.05 * df)[..., None] * (1.12 - .3 * (xx + yy) / 2)[..., None] + (.03 * h ** 40)[..., None], q=80)
