"""Erzeugt die drei Musikstücke von „Sold und Stahl“ (eigene Komposition, keine fremden Melodien).
Start: python3 dev/musik-gen.py sfx
Braucht: pip install mido, apt install fluidsynth fluid-soundfont-gm ffmpeg.
Klangquelle: FluidR3 GM von Frank Wen u. a., MIT-Lizenz (frei nutzbar)."""
import random, subprocess, sys, os, tempfile
import mido
OUT = sys.argv[1]; SF = '/usr/share/sounds/sf2/FluidR3_GM.sf2'; TPB = 480
rnd = random.Random(11)
N = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def m(s):  # 'Bb3' -> MIDI-Nummer
    p = N[s[0]]; i = 1
    while s[i] in '#b': p += 1 if s[i] == '#' else -1; i += 1
    return p + 12 * (int(s[i:]) + 1)
class Stueck:
    def __init__(s, bpm): s.bpm = bpm; s.ev = []; s.n = 0; s.kan = {}
    def stimme(s, name, prog, vol, pan=64, hall=70):
        k = 9 if prog == 'trommel' else [i for i in range(16) if i != 9][s.n]
        if prog != 'trommel': s.n += 1
        s.kan[name] = k
        if prog != 'trommel': s.ev.append((0, 0, mido.Message('program_change', channel=k, program=prog)))
        for c, v in ((7, vol), (10, pan), (91, hall)): s.ev.append((0, 0, mido.Message('control_change', channel=k, control=c, value=v)))
    def note(s, st, t, d, p, v, streu=.012):
        p = m(p) if isinstance(p, str) else p; k = s.kan[st]; t = max(0, t + rnd.uniform(-streu, streu)); v = max(1, min(127, int(v + rnd.uniform(-5, 5))))
        s.ev.append((t, 2, mido.Message('note_on', channel=k, note=p, velocity=v))); s.ev.append((t + d, 1, mido.Message('note_off', channel=k, note=p)))
    def linie(s, st, t, folge, v, okt=0, bindung=.96):
        """folge: 'A4:1 D5:1.5 -:1' (Ton:Schläge, - = Pause)"""
        for w in folge.split():
            p, d = w.split(':'); d = float(d)
            if p != '-': s.note(st, t, d * bindung, m(p) + 12 * okt, v)
            t += d
        return t
    def schreiben(s, name, ende, lufs):
        mid = mido.MidiFile(ticks_per_beat=TPB); tr = mido.MidiTrack(); mid.tracks.append(tr); tr.append(mido.MetaMessage('set_tempo', tempo=mido.bpm2tempo(s.bpm))); alt = 0
        for t, _, e in sorted(s.ev, key=lambda x: (x[0], x[1])): z = round(t * TPB); tr.append(e.copy(time=z - alt)); alt = z
        d = tempfile.mkdtemp(); f = f'{d}/{name}'; mid.save(f + '.mid'); sek = ende * 60 / s.bpm + 3.5
        subprocess.run(['fluidsynth', '-ni', '-g', '.6', '-r', '44100', '-o', 'synth.reverb.room-size=0.82', '-o', 'synth.reverb.damp=0.35', '-o', 'synth.reverb.width=0.9', '-o', 'synth.reverb.level=0.7', '-F', f + '.wav', SF, f + '.mid'], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f + '.wav', '-t', str(sek), '-af', f'highpass=f=35,lowpass=f=11000,loudnorm=I={lufs}:TP=-2:LRA=11,afade=t=in:d=0.4,afade=t=out:st={sek-3}:d=3', '-ar', '44100', '-ac', '2', '-b:a', '80k', f'{OUT}/{name}.mp3'], check=True)
        print(name, round(sek, 1), 's', os.path.getsize(f'{OUT}/{name}.mp3') // 1024, 'KB')

AK = {'Dm': 'D3 A3 D4 F4', 'C': 'C3 G3 C4 E4', 'Am': 'A2 E3 A3 C4', 'F': 'F2 C3 F3 A3', 'G': 'G2 D3 G3 B3', 'Em': 'E2 B2 E3 G3', 'E': 'E2 B2 E3 G#3', 'Bb': 'Bb2 F3 Bb3 D4', 'A': 'A2 E3 A3 C#4', 'Gm': 'G2 D3 G3 Bb3'}

def karte():  # Wandern: Laute, Flöte, später Fidel; 3/4 in d-dorisch
    s = Stueck(92); s.stimme('laute', 24, 96, 50, 60); s.stimme('floete', 74, 84, 76, 95); s.stimme('fidel', 110, 58, 40, 95); s.stimme('cello', 42, 74, 58, 90); s.stimme('streicher', 48, 46, 64, 100); s.stimme('tr', 'trommel', 72, 64, 80)
    A = 'Dm C Dm Am Dm F C Dm'.split(); Bt = 'F C G Am F C Am Dm'.split()
    mA = 'A4:1 D5:1.5 E5:.5 E5:1 D5:1 C5:1 D5:1 F5:1.5 E5:.5 E5:2 -:1 A5:1 G5:1 F5:1 F5:1 E5:.5 D5:.5 C5:1 E5:1.5 D5:.5 C5:1 D5:2.6 -:.4'
    mB = 'F5:1.5 G5:.5 A5:1 G5:1 E5:1 C5:1 B4:1 D5:1 G5:1 E5:2.6 -:.4 A5:1.5 G5:.5 F5:1 E5:1 G5:1 E5:1 C5:1 D5:.5 C5:.5 A4:1 D5:2.6 -:.4'
    zweit = 'F4:3 E4:3 F4:3 C4:3 D4:3 C4:3 E4:3 D4:2.6 -:.4'
    plan = ['Dm', 'Dm', 'C', 'Dm'] + A + Bt + A + ['Dm', 'C', 'Dm', 'Dm']
    for i, a in enumerate(plan):
        T = [m(x) for x in AK[a].split()]; t = i * 3; leis = i < 4 or i >= 28
        for j, q in enumerate([0, 2, 1, 3, 2, 1]):
            if i == len(plan) - 1 and j: break
            s.note('laute', t + j * .5, 1.4 if j else 2.6, T[q], (74 if j == 0 else 54 if j % 2 else 60) - (8 if leis else 0))
        if 4 <= i < 28: s.note('cello', t, 2.9, T[0] if T[0] >= 38 else T[0] + 12, 52)
        if 12 <= i < 28:
            for p in T[1:]: s.note('streicher', t, 3, p, 44)
        if 12 <= i < 28: s.note('tr', t, .3, 41, 58); s.note('tr', t + 2, .3, 45, 36); (i % 2 and s.note('tr', t + 2.5, .2, 45, 30))
    s.linie('floete', 12, mA, 76); s.linie('floete', 36, mB, 80); s.linie('fidel', 60, mA, 70, -1); s.linie('floete', 60, zweit, 58, 1)
    s.linie('floete', 84, 'A4:3 G4:3 D4:5', 56); s.schreiben('musik-karte', 96, -21)

def lager():  # Nacht am Feuer: Harfe, Cello, leiser Chor; 4/4 in a-Moll
    s = Stueck(66); s.stimme('harfe', 46, 92, 70, 95); s.stimme('cello', 42, 86, 52, 95); s.stimme('chor', 52, 38, 64, 110); s.stimme('oboe', 68, 60, 80, 100); s.stimme('bass', 43, 50, 60, 80)
    plan = 'Am Am | Am F C G Am F Dm E | F C Dm Am F G Am Am'.replace('|', '').split()
    for i, a in enumerate(plan):
        T = [m(x) for x in AK[a].split()]; L = T + [T[1] + 12, T[2] + 12]; t = i * 4
        for j, q in enumerate([0, 1, 2, 3, 5, 3, 2, 1]):
            if i == len(plan) - 1 and j > 4: break
            s.note('harfe', t + j * .5, 2.2, L[q], 66 if j == 0 else 50, .02)
        if i >= 2: s.note('bass', t, 3.8, T[0], 46)
        if i >= 6:
            for p in T[1:]: s.note('chor', t, 4, p + (12 if p < 52 else 0), 44)
    s.linie('cello', 8, 'E4:3 D4:.5 C4:.5 C4:2 A3:2 G3:1 C4:1 E4:2 D4:3 B3:1 C4:1.5 B3:.5 A3:2 A3:1 C4:1 F4:2 E4:1 D4:1 F4:2 E4:3.6 -:.4', 70)
    s.linie('oboe', 40, 'A4:1 C5:1 F5:2 E5:1.5 D5:.5 C5:2 D5:1 F5:1 A5:1 F5:1 E5:3.5 -:.5 F5:1 E5:1 C5:2 D5:1 B4:1 G4:2 A4:3.6 -:.4', 62)
    s.linie('cello', 40, 'F3:4 G3:4 A3:4 C4:3 B3:1 A3:4 B3:4 A3:7', 56); s.schreiben('musik-lager', 72, -23)

def kampf():  # Gefecht: Trommeln, treibende tiefe Streicher, Hörner; 4/4 in d-Moll
    s = Stueck(108); s.stimme('tief', 48, 88, 50, 60); s.stimme('spicc', 45, 74, 44, 50); s.stimme('horn', 60, 84, 78, 95); s.stimme('pos', 57, 58, 70, 85); s.stimme('chor', 52, 52, 64, 110); s.stimme('taiko', 116, 104, 64, 70); s.stimme('pauke', 47, 92, 60, 85); s.stimme('hoch', 48, 56, 84, 90)
    A = 'Dm Dm Bb C Dm Dm Gm A'.split(); Bt = 'Bb F C Dm Bb F Gm A'.split(); plan = ['Dm'] * 4 + A + Bt + A
    for i, a in enumerate(plan):
        T = [m(x) for x in AK[a].split()]; g = T[0] if T[0] >= 43 else T[0]; t = i * 4; stark = i >= 4
        for j in range(8):
            p = g if j in (0, 1, 3, 4, 6) else T[1] if j in (2, 7) else T[2]
            s.note('tief', t + j * .5, .32, p, (84 if j in (0, 3, 6) else 62) - (0 if stark else 14)); s.note('spicc', t + j * .5, .25, p + 12, 66 if j in (0, 3, 6) else 46)
        for j, v in ((0, 104), (1.5, 82), (3, 92)): s.note('taiko', t + j, .5, 40, v - (0 if stark else 18))
        if i % 2: [s.note('taiko', t + 3.5 + q * .25, .2, 45, 66 + q * 10) for q in range(2)]
        if stark and i % 4 == 0: s.note('pauke', t, 1.5, 38, 88)
        if i % 8 == 3: [s.note('pauke', t + 2 + q * .25, .25, 45, 46 + q * 6) for q in range(8)]
        if stark:
            for p in T[1:]: s.note('chor' if i < 12 or i >= 20 else 'hoch', t, 3.9, p + 12, 56)
        if i >= 20:
            for p in T[:3]: s.note('pos', t, .9, p, 78); s.note('pos', t + 3, .5, p, 66)
    h1 = 'D4:3 F4:1 E4:1 D4:1 A3:2 Bb3:3 D4:1 C4:2 E4:2 F4:3 E4:.5 F4:.5 G4:1 F4:1 D4:2 Bb3:2 D4:2 C#4:3.6 -:.4'
    h2 = 'D5:2 F5:2 C5:3 A4:1 G4:1 C5:1 E5:2 D5:3.6 -:.4 F5:2 D5:2 C5:2 A4:1 C5:1 Bb4:2 D5:2 E5:1 D5:1 C#5:1.6 -:.4'
    s.linie('horn', 16, h1, 84); s.linie('hoch', 48, h2, 76); s.linie('horn', 48, h2, 62, -1); s.linie('horn', 80, h1, 94); s.linie('hoch', 80, h1, 66, 1)
    for p in ('D2', 'A2', 'D3', 'F3'): s.note('pos', 112, 3, p, 84); s.note('tief', 112, 3, p, 80)
    s.note('taiko', 112, 1, 40, 118); s.note('pauke', 112, 2, 38, 100); s.schreiben('musik-kampf', 115, -20)

os.makedirs(OUT, exist_ok=True); [f() for f in (karte, lager, kampf)]
