# Erzeugt alle Klänge für "Sold und Stahl" synthetisch (keine fremden Aufnahmen, frei nutzbar).
import numpy as np, wave, subprocess, os, sys
SR = 44100
OUT = sys.argv[1]
rng = np.random.default_rng(7)
os.makedirs(OUT, exist_ok=True)

def t(d): return np.arange(int(SR * d)) / SR
def noise(d): return rng.standard_normal(int(SR * d))
def env(d, a, dec):  # Anschlag a s, exponentieller Abfall dec s
    x = t(d); e = np.exp(-np.maximum(0, x - a) / dec); e[x < a] = x[x < a] / max(a, 1e-4); return e
def onepole(x, fc):  # Tiefpass
    a = np.exp(-2 * np.pi * fc / SR); y = np.empty_like(x); s = 0.0
    for i, v in enumerate(x): s = (1 - a) * v + a * s; y[i] = s
    return y
def hp(x, fc): return x - onepole(x, fc)
def bp(x, lo, hi): return hp(onepole(x, hi), lo)
def biquad_bp(x, f, q):  # Bandpass mit (zeitlich veränderlicher) Mittenfrequenz
    f = np.broadcast_to(np.asarray(f, float), x.shape); y = np.zeros_like(x); x1 = x2 = y1 = y2 = 0.0
    for i in range(len(x)):
        w = 2 * np.pi * f[i] / SR; al = np.sin(w) / (2 * q); c = np.cos(w); a0 = 1 + al
        b0 = al / a0; b2 = -al / a0; a1 = -2 * c / a0; a2 = (1 - al) / a0
        v = b0 * x[i] + b2 * x2 - a1 * y1 - a2 * y2; x2, x1 = x1, x[i]; y2, y1 = y1, v; y[i] = v
    return y
def sine_sweep(d, f0, f1, curve=4):
    x = t(d); f = f1 + (f0 - f1) * np.exp(-x * curve / d * 3); return np.sin(2 * np.pi * np.cumsum(f) / SR)
def pad(x, d):
    n = int(SR * d); return np.pad(x, (0, max(0, n - len(x))))[:n] if len(x) < n else x
def mix(*xs):
    n = max(len(x) for x in xs); return sum(np.pad(x, (0, n - len(x))) for x in xs)
def at(x, delay):
    return np.concatenate([np.zeros(int(SR * delay)), x])
def reverb(x, amt=.25, room=.08):  # einfacher Hall aus Kammfiltern
    y = x.copy()
    for dl, g in [(room, .5), (room * 1.37, .42), (room * 1.83, .35), (room * 2.41, .28)]:
        n = int(SR * dl); z = np.zeros(len(x) + n * 6); z[:len(x)] = x
        for k in range(1, 7): z[n * k:n * k + len(x)] += x * (g ** k)
        y = mix(y, onepole(z, 3500) * amt)
    return y
def save(name, x, vol=.9, br='96k'):
    x = x / (np.max(np.abs(x)) + 1e-9) * vol
    fade = min(len(x), int(SR * .01)); x[-fade:] *= np.linspace(1, 0, fade)
    w = f'/tmp/sfxgen/{name}.wav'
    with wave.open(w, 'wb') as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((x * 32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', w, '-ac', '1', '-b:a', br, f'{OUT}/{name}.mp3'], check=True)

# Hieb: Luftzug einer Klinge
d = .32; f = 600 + 2600 * np.sin(np.pi * np.clip(t(d) / d, 0, 1)) ** 2
save('hieb', biquad_bp(noise(d), f, 2.2) * np.sin(np.pi * t(d) / d) ** 1.5, .7)
# Treffer ins Fleisch: dumpfer Schlag
d = .35; x = sine_sweep(d, 140, 45) * env(d, .003, .07) + onepole(noise(d), 900) * env(d, .001, .04) * 1.6
save('treffer', reverb(x, .12, .03), .95)
# Treffer auf Rüstung: Metallklang (unharmonische Teiltöne)
d = .9; x = np.zeros(int(SR * d))
for fr, a, dc in [(523, 1, .35), (1377, .7, .22), (2213, .5, .15), (3120, .4, .1), (4410, .25, .06), (887, .35, .3)]:
    x += a * np.sin(2 * np.pi * fr * (1 + .002 * rng.standard_normal()) * t(d)) * env(d, .0005, dc)
x += hp(noise(d), 2000) * env(d, .0005, .012) * 1.2 + sine_sweep(d, 160, 60) * env(d, .002, .05) * .8
save('ruestung', reverb(x, .2, .04), .85)
# Schildblock: Holz
d = .4; x = sine_sweep(d, 260, 120) * env(d, .001, .06) + bp(noise(d), 200, 1800) * env(d, .001, .03) * 2
save('block', reverb(x, .18, .035), .9)
# Bogen: Sehne + Pfeilflug
d = .55; n = int(SR / 98); buf = rng.uniform(-1, 1, n); out = np.zeros(int(SR * d))
for i in range(len(out)):
    out[i] = buf[i % n]; buf[i % n] = .5 * (buf[i % n] + buf[(i + 1) % n]) * .993
fl = np.clip((t(d) - .03) / (d - .03), 0, 1); wh = biquad_bp(noise(d), 1200 + 2500 * fl, 3) * np.sin(np.pi * fl) * .5
save('bogen', mix(out * env(d, .001, .09) * 1.4, hp(noise(d), 1500) * env(d, .0005, .006), wh), .8)
# Armbrust: harter Bolzen-Abzug
d = .45; x = mix(sine_sweep(d, 900, 300, 8) * env(d, .0005, .03), hp(noise(d), 1200) * env(d, .0005, .012) * 1.5,
                 biquad_bp(noise(d), 2400, 4) * np.exp(-t(d) / .15) * .4)
save('armbrust', reverb(x, .15, .03), .8)
# Fall: Körper geht zu Boden
d = .7; x = mix(sine_sweep(d, 110, 38) * env(d, .004, .12) * 1.3, onepole(noise(d), 500) * env(d, .002, .09),
                at(onepole(noise(.4), 1400) * env(.4, .002, .05) * .6, .11), at(bp(noise(.3), 1500, 5000) * env(.3, .001, .04) * .3, .13))
save('fall', reverb(x, .2, .05), .95)
# Schritt
d = .18; save('schritt', onepole(noise(d), 700) * env(d, .004, .03) + sine_sweep(d, 90, 50) * env(d, .003, .03) * .5, .5)
# Trommel (Rundenbeginn)
def drum(d=.8, f0=120, f1=55):
    return sine_sweep(d, f0, f1, 5) * env(d, .002, .18) + onepole(noise(d), 1200) * env(d, .001, .03) * .7
save('trommel', reverb(mix(drum(), at(drum() * .7, .22)), .25, .06), .9)
# Horn
def horn(d, f, vib=4.5, bright=1800):
    x = t(d); ph = 2 * np.pi * np.cumsum(f * (1 + .006 * np.sin(2 * np.pi * vib * x))) / SR
    saw = sum(np.sin(k * ph) / k for k in range(1, 18)); a = np.clip(x / .12, 0, 1) * np.clip((d - x) / .25, 0, 1)
    return onepole(saw, bright) * a
save('horn', reverb(mix(horn(.75, 146.8), at(horn(1.4, 220), .7), at(drum(1.2, 90, 45) * 1.5, .0), at(drum(1.2, 90, 45), .7)), .35, .09), .85)
save('sieg', reverb(mix(horn(.4, 220, bright=2400), at(horn(.4, 277.2, bright=2400), .38), at(horn(1.5, 329.6, bright=2600), .76),
                        at(horn(1.5, 220, bright=2000) * .6, .76), drum(), at(drum(), .38), at(drum(1.2) * 1.3, .76)), .35, .09), .85)
save('niederlage', reverb(mix(horn(1.0, 196, bright=1200), at(horn(1.8, 146.8, bright=900), .9), drum(1.2, 80, 40) * 1.3,
                              at(drum(1.4, 70, 35) * 1.3, .9)), .4, .1), .8)
# Klick (Holz)
d = .06; save('klick', bp(noise(d), 800, 4000) * env(d, .0005, .006) + np.sin(2 * np.pi * 1400 * t(d)) * env(d, .0005, .01) * .5, .45, '64k')
# Münzen
d = 1.0; x = np.zeros(int(SR * d))
for k in range(6):
    s = .02 + k * .09 + rng.uniform(0, .05); dd = .35; c = np.zeros(int(SR * dd))
    for fr in rng.uniform(2800, 6200, 3): c += np.sin(2 * np.pi * fr * t(dd)) * env(dd, .0003, .05 + rng.uniform(0, .05))
    x = mix(x, at(c * (1 - k * .1), s))
save('muenzen', reverb(x, .15, .025), .55)
# Stufenaufstieg: Glocken-Arpeggio
x = np.zeros(1)
for i, fr in enumerate([392, 523.3, 659.3, 784]):
    d = 1.4; b = sum(a * np.sin(2 * np.pi * fr * m * t(d)) * env(d, .002, dc) for m, a, dc in [(1, 1, .6), (2.76, .4, .25), (5.4, .2, .1)])
    x = mix(x, at(b, i * .11))
save('stufe', reverb(x, .3, .07), .7)
# Glut / Fanfare der Wucht: tiefer Schlag für Vernichtend
d = 1.0; save('wucht', reverb(mix(sine_sweep(d, 70, 30, 3) * env(d, .002, .25) * 1.4, onepole(noise(d), 300) * env(d, .002, .1)), .3, .08), .95)
# Wind (Schleife, 8 s, nahtlos)
d = 8.0; n = noise(d + 1); b = np.cumsum(n); b = hp(b, 20); b = onepole(b, 600)
m = .55 + .45 * np.sin(2 * np.pi * t(d + 1) / (d) * 2) * np.sin(2 * np.pi * t(d + 1) / d * 3 + 1)
w = b * m; L = int(SR * d); cf = int(SR * 1.0)
loop = w[:L].copy(); loop[:cf] = loop[:cf] * np.linspace(0, 1, cf) + w[L:L + cf] * np.linspace(1, 0, cf)
x = loop / (np.max(np.abs(loop)) + 1e-9) * .6
with wave.open('/tmp/sfxgen/wind.wav', 'wb') as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((x * 32767).astype('<i2').tobytes())
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', '/tmp/sfxgen/wind.wav', '-ac', '1', '-b:a', '64k', f'{OUT}/wind.mp3'], check=True)
print('fertig')
