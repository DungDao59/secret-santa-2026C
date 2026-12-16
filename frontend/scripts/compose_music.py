#!/usr/bin/env python3
"""'Snowfall Waltz' — an original, gentle 3/4 winter piece for the NCT Christmas Tree projector.

Everything is synthesised here (no samples): music-box melody, harp arpeggios, a warm pad,
soft bass, a few high sparkles, and a room reverb. The render loops seamlessly (the reverb
tail is wrapped back onto the start), so the page can play it with <audio loop>.
Usage (from frontend/): python3 scripts/compose_music.py out.wav
      ffmpeg -i out.wav -codec:a libmp3lame -b:a 160k public/snowfall-waltz.mp3
"""
import sys
import numpy as np
from scipy.signal import fftconvolve

SR = 44100
BPM = 80
BEAT = 60 / BPM
BAR = 3 * BEAT
rng = np.random.default_rng(21)

N = lambda name: {"C": 0, "C#": 1, "D": 2, "D#": 3, "E": 4, "F": 5, "F#": 6, "G": 7, "G#": 8, "A": 9, "A#": 10, "B": 11}[name[:-1]] + 12 * (int(name[-1]) + 1)
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)

# --- the score (D major) -------------------------------------------------------------
CHORDS = {
    "D": ["D3", "A3", "D4", "F#4"], "Bm": ["B2", "F#3", "B3", "D4"], "G": ["G2", "D3", "G3", "B3"],
    "A": ["A2", "E3", "A3", "C#4"], "A7": ["A2", "E3", "G3", "C#4"], "Em": ["E3", "B3", "E4", "G4"],
    "F#m": ["F#2", "C#3", "F#3", "A3"],
}
# (chord, beats) per bar; two chords share a bar where noted.
HARMONY = [
    [("D", 3)], [("Bm", 3)], [("G", 3)], [("A", 3)], [("D", 3)], [("Bm", 3)], [("Em", 3)], [("A", 3)],
    [("G", 3)], [("A", 3)], [("F#m", 3)], [("Bm", 3)], [("G", 3)], [("Em", 3)], [("A", 3)], [("A7", 3)],
    [("D", 3)], [("Bm", 3)], [("G", 3)], [("A", 3)], [("D", 3)], [("Bm", 3)], [("G", 2), ("A", 1)], [("D", 3)],
    [("Bm", 3)], [("G", 3)], [("D", 3)], [("A", 3)], [("Bm", 3)], [("G", 3)], [("Em", 1.5), ("A", 1.5)], [("D", 3)],
]
# Melody: one list of (note, beats) per bar. Original tune.
MELODY = [
    [("F#5", 2), ("A5", 1)], [("B5", 1.5), ("A5", .5), ("F#5", 1)], [("G5", 2), ("D5", 1)], [("E5", 3)],
    [("F#5", 2), ("A5", 1)], [("D6", 1.5), ("C#6", .5), ("B5", 1)], [("B5", 1.5), ("G5", .5), ("E5", 1)], [("A5", 3)],
    [("B5", 1), ("D6", 1), ("B5", 1)], [("C#6", 2), ("A5", 1)], [("A5", 2), ("F#5", 1)], [("B5", 3)],
    [("G5", 1), ("B5", 1), ("D6", 1)], [("E6", 1.5), ("D6", .5), ("B5", 1)], [("C#6", 1), ("B5", 1), ("A5", 1)], [("G5", 2), ("E5", 1)],
    [("F#5", 2), ("A5", 1)], [("B5", 1.5), ("A5", .5), ("F#5", 1)], [("G5", 2), ("D5", 1)], [("E5", 3)],
    [("F#5", 2), ("A5", 1)], [("D6", 1.5), ("C#6", .5), ("B5", 1)], [("B5", 1.5), ("A5", .5), ("E5", 1)], [("D5", 3)],
    [("F#5", 1), ("D5", 1), ("B4", 1)], [("G5", 2), ("D5", 1)], [("F#5", 1.5), ("E5", .5), ("D5", 1)], [("E5", 2), ("C#5", 1)],
    [("D5", 1), ("F#5", 1), ("B5", 1)], [("A5", 1.5), ("G5", .5), ("D5", 1)], [("G5", 1), ("F#5", .5), ("E5", 1.5)], [("D5", 3)],
]
BARS = len(HARMONY)
LENGTH = int(round(BARS * BAR * SR))

# --- instruments ----------------------------------------------------------------------
def env(n, attack, decay, fade=0.08):
    t = np.arange(n) / SR
    a = np.minimum(1, t / max(attack, 1e-4))
    # Cosine fade on the last few ms so no note is ever cut off mid-ring (that clicks).
    f = int(fade * SR)
    tail = np.ones(n)
    tail[-f:] = 0.5 * (1 + np.cos(np.linspace(0, np.pi, f)))
    return a * np.exp(-t / decay) * tail


def music_box(m, vel, dur=3.5):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = hz(m)
    out = np.zeros(n)
    # Inharmonic "tine" partials give the glassy music-box tone.
    for ratio, amp, dec in [(1, 1.0, 1.6), (2.0, 0.22, 0.9), (3.01, 0.08, 0.5), (5.4, 0.05, 0.18)]:
        out += amp * np.sin(2 * np.pi * f * ratio * t) * env(n, 0.003, dec)
    return vel * out


def harp(m, vel, dur=2.4):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = hz(m)
    out = sum(a * np.sin(2 * np.pi * f * k * t) * env(n, 0.004, d) for k, a, d in [(1, 1, 1.2), (2, .35, .7), (3, .15, .4), (4, .06, .25)])
    return vel * out


def bass(m, vel, dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = hz(m)
    out = (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t)) * env(n, 0.01, 1.8)
    return vel * out


def pad(notes, dur):
    n = int((dur + 1.2) * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for m in notes:
        for cents in (-5, 0, 5):
            f = hz(m + 12) * 2 ** (cents / 1200)
            out += np.sin(2 * np.pi * f * t + rng.uniform(0, 6.28)) * (1 + 0.15 * np.sin(2 * np.pi * 0.25 * t))
    # Slow swell in, gentle fade out past the bar line (overlaps the next chord).
    a = np.minimum(1, t / 0.9)
    r = np.clip((dur + 1.2 - t) / 1.2, 0, 1)
    return out * a * r / (len(notes) * 3)


# --- render ---------------------------------------------------------------------------
L = np.zeros(LENGTH + SR * 8)
R = np.zeros_like(L)


def place(sig, start, pan=0.0, gain=1.0):
    i = int(start * SR)
    j = min(i + len(sig), len(L))
    lg, rg = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    L[i:j] += sig[: j - i] * gain * lg
    R[i:j] += sig[: j - i] * gain * rg


for b in range(BARS):
    t0 = b * BAR
    # Melody (music box), with a touch of human timing.
    beat = 0.0
    for note, beats in MELODY[b]:
        swing = rng.uniform(-0.008, 0.008)
        place(music_box(N(note), 0.55), t0 + beat * BEAT + swing, pan=0.05)
        beat += beats
    # Harmony: bass on the downbeat, pad under the bar, harp arpeggio in eighths.
    beat = 0.0
    for chord, beats in HARMONY[b]:
        notes = [N(x) for x in CHORDS[chord]]
        place(bass(notes[0] - 12 if notes[0] > 45 else notes[0], 0.42, beats * BEAT + 1.5), t0 + beat * BEAT)
        place(pad(notes[1:], beats * BEAT), t0 + beat * BEAT, gain=0.32)
        arp = [notes[1], notes[2], notes[3], notes[2] + 12, notes[3], notes[2]]
        for k in range(int(beats * 2)):
            place(harp(arp[k % len(arp)], 0.16 if k else 0.2), t0 + (beat + k / 2) * BEAT + 0.004, pan=-0.45 if k % 2 else 0.45)
        beat += beats
    # Occasional high sparkles, like light catching snow.
    if rng.random() < 0.55:
        for _ in range(rng.integers(1, 4)):
            m = N(rng.choice(["A6", "B6", "D7", "E7", "F#7"]))
            place(music_box(m, 0.07, 2.0), t0 + rng.uniform(0, BAR), pan=rng.uniform(-0.9, 0.9))

# --- room: a soft, wide hall reverb (decaying stereo noise impulse) ---------------------
ir_len = int(3.2 * SR)
ti = np.arange(ir_len) / SR
decay = np.exp(-ti / 0.9)
early = np.zeros(ir_len)
for d in (0.011, 0.019, 0.027, 0.041):
    early[int(d * SR)] = 0.5
irL = (rng.standard_normal(ir_len) * decay + early) * np.minimum(1, ti / 0.02)
irR = (rng.standard_normal(ir_len) * decay + early) * np.minimum(1, ti / 0.02)
# Darken the tail so it sounds like a warm room, not hiss.
k = np.exp(-np.arange(200) / 30.0)
irL, irR = (np.convolve(x, k / k.sum(), "same") for x in (irL, irR))
irL /= np.abs(irL).sum() ** 0.5 * 9
irR /= np.abs(irR).sum() ** 0.5 * 9

wetL = fftconvolve(L, irL)[: len(L)]
wetR = fftconvolve(R, irR)[: len(R)]
mixL = L * 0.75 + wetL * 0.55
mixR = R * 0.75 + wetR * 0.55

# Seamless loop: fold everything that rings past the end back onto the start.
outL = mixL[:LENGTH].copy()
outR = mixR[:LENGTH].copy()
tail = len(mixL) - LENGTH
outL[:tail] += mixL[LENGTH:]
outR[:tail] += mixR[LENGTH:]

stereo = np.stack([outL, outR], axis=1)
stereo *= 10 ** (-1.5 / 20) / np.abs(stereo).max()  # peak at -1.5 dBFS

from scipy.io import wavfile

wavfile.write(sys.argv[1] if len(sys.argv) > 1 else "snowfall-waltz.wav", SR, (stereo * 32767).astype(np.int16))
print(f"{BARS} bars at {BPM} bpm -> {LENGTH / SR:.1f} s loop")
