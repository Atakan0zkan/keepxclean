// Synthesizes a tight, modern 120 BPM minimalist indie-product groove (15.6s, 44.1kHz stereo WAV)
// locked 1:1 to V010FlowScene (450 frames = 15.0s @ 30fps, exact 15 frames = 0.50s per beat!):
//   - Warm dry muted kick (beats 1 & 3), crisp wooden rim-snap (beats 2 & 4), silky 16th-note shaker pulse
//   - Clean plucked electric-piano chords on bar downbeats (stylish & upbeat, NOT noisy promo EDM)
//   - Beat-locked tactile right-click pop, snap-close, -> flip, and J keycap thock SFX!
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SR = 44100;
const FPS = 30;
const BPM = 120;
const BEAT = 60 / BPM; // 0.50s = exact 15 frames!
const DUR = 15.6; // 15.0s video + 0.6s clean tail
const N = Math.ceil(DUR * SR);

const L = new Float32Array(N);
const R = new Float32Array(N);

const midi = (m) => 440 * Math.pow(2, (m - 69) / 12);
const add = (tSec, fn, gain = 1, pan = 0) => {
  const start = Math.floor(tSec * SR);
  const gl = gain * Math.cos(((pan + 1) * Math.PI) / 4);
  const gr = gain * Math.sin(((pan + 1) * Math.PI) / 4);
  fn((i, sample) => {
    const idx = start + i;
    if (idx >= 0 && idx < N) {
      L[idx] += sample * gl;
      R[idx] += sample * gr;
    }
  });
};

let seed = 0x120b9e42;
const rand = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return (seed / 0xffffffff) * 2 - 1;
};

// 1. Tight warm dry kick (minimal, punchy, low-end pulse)
const softKick = (tSec, gain = 0.34) => {
  const len = Math.floor(0.16 * SR);
  let phase = 0;
  add(
    tSec,
    (put) => {
      for (let i = 0; i < len; i++) {
        const t = i / SR;
        const f = 46 + 98 * Math.exp(-t * 36);
        phase += (2 * Math.PI * f) / SR;
        const env = Math.exp(-t * 20) * Math.min(1, t / 0.0025);
        const click = rand() * Math.exp(-t * 240) * 0.14;
        put(i, Math.sin(phase) * env + click);
      }
    },
    gain,
    0,
  );
};

// 2. Crisp dry wooden rim-snap on beats 2 & 4 (Apple/Raycast vibe)
const rimSnap = (tSec, gain = 0.22, pan = 0.08) => {
  const len = Math.floor(0.065 * SR);
  add(
    tSec,
    (put) => {
      for (let i = 0; i < len; i++) {
        const t = i / SR;
        const wood = (Math.sin(2 * Math.PI * 1240 * t) + 0.55 * Math.sin(2 * Math.PI * 1980 * t)) * Math.exp(-t * 110);
        const air = rand() * Math.exp(-t * 145) * 0.45;
        put(i, (wood * 0.65 + air) * Math.min(1, t / 0.001));
      }
    },
    gain,
    pan,
  );
};

// 3. Delicate 16th-note brushed shaker (creates forward rhythmic momentum without clutter)
const shaker = (tSec, gain = 0.055, accent = false) => {
  const len = Math.floor((accent ? 0.048 : 0.028) * SR);
  let prev = 0;
  add(
    tSec,
    (put) => {
      for (let i = 0; i < len; i++) {
        const t = i / SR;
        const r = rand();
        const hp = r - prev * 0.85;
        prev = r;
        const env = Math.exp(-t * (accent ? 85 : 135)) * Math.min(1, t / 0.002);
        put(i, hp * env);
      }
    },
    gain,
    accent ? 0.18 : -0.14,
  );
};

// 4. Clean rhythmic plucked electric-piano chord stabs
const rhodesPluck = (tSec, notes, durSec, gain = 0.15) => {
  const len = Math.floor(durSec * SR);
  for (let idx = 0; idx < notes.length; idx++) {
    const f = midi(notes[idx]);
    const pan = -0.32 + (idx / Math.max(1, notes.length - 1)) * 0.64;
    add(
      tSec + idx * 0.012,
      (put) => {
        for (let i = 0; i < len; i++) {
          const t = i / SR;
          const att = Math.min(1, t / 0.008);
          const rel = t > durSec - 0.18 ? Math.max(0, (durSec - t) / 0.18) : 1;
          const dec = Math.exp(-t * 2.1);
          const tine = Math.exp(-t * 18) * 0.22 * Math.sin(2 * Math.PI * f * 3 * t);
          const body = Math.sin(2 * Math.PI * f * t) + 0.18 * Math.sin(2 * Math.PI * f * 2 * t);
          put(i, (body + tine) * att * rel * dec);
        }
      },
      gain / notes.length,
      pan,
    );
  }
};

// 5. Warm groovy bassline notes
const warmBass = (tSec, note, durSec, gain = 0.19) => {
  const f = midi(note);
  const len = Math.floor(durSec * SR);
  add(
    tSec,
    (put) => {
      for (let i = 0; i < len; i++) {
        const t = i / SR;
        const att = Math.min(1, t / 0.01);
        const rel = t > durSec - 0.08 ? Math.max(0, (durSec - t) / 0.08) : 1;
        const dec = Math.exp(-t * 2.8);
        const s = Math.sin(2 * Math.PI * f * t) + 0.25 * Math.sin(2 * Math.PI * f * 2 * t);
        put(i, s * att * rel * dec);
      }
    },
    gain,
    0,
  );
};

// Build crisp 120 BPM groove across beats 0..24 (0.0s .. 12.5s), then clean resolving swell on End Card (12.5s .. 15.0s)!
const chords = [
  { root: 45, notes: [57, 64, 67, 71] }, // Am7 (Bar 0: 0..2s)
  { root: 41, notes: [53, 60, 64, 69] }, // Fmaj7 (Bar 1: 2..4s)
  { root: 48, notes: [60, 64, 67, 71] }, // Cmaj7 (Bar 2: 4..6s)
  { root: 43, notes: [55, 62, 64, 67] }, // G6 (Bar 3: 6..8s)
  { root: 45, notes: [57, 64, 67, 71] }, // Am7 (Bar 4: 8..10s)
  { root: 41, notes: [53, 60, 64, 69] }, // Fmaj7 (Bar 5: 10..12s)
];

for (let bar = 0; bar < 6; bar++) {
  const bt = bar * 4 * BEAT;
  const ch = chords[bar];

  // Kick on 1, syncopated 2.5 (optional subtle bounce), 3
  softKick(bt + 0 * BEAT, 0.34);
  softKick(bt + 1.5 * BEAT, 0.16);
  softKick(bt + 2 * BEAT, 0.31);
  if (bar % 2 === 1) softKick(bt + 3.5 * BEAT, 0.15);

  // Crisp wooden rim-snap on beats 2 & 4
  rimSnap(bt + 1 * BEAT, 0.21, 0.08);
  rimSnap(bt + 3 * BEAT, 0.23, -0.06);

  // Silky 8th/16th shaker pulse
  for (let s = 0; s < 16; s++) {
    const isOff = s % 4 === 2;
    shaker(bt + s * (BEAT / 4), isOff ? 0.065 : 0.032, isOff);
  }

  // Syncopated Rhodes chord stabs + warm bass bounce
  rhodesPluck(bt + 0 * BEAT, ch.notes, 0.9, 0.22);
  rhodesPluck(bt + 1.5 * BEAT, ch.notes, 0.65, 0.16);
  rhodesPluck(bt + 3 * BEAT, ch.notes, 0.55, 0.15);

  warmBass(bt + 0 * BEAT, ch.root, 0.72, 0.2);
  warmBass(bt + 1.5 * BEAT, ch.root + 7, 0.42, 0.13);
  warmBass(bt + 2 * BEAT, ch.root, 0.72, 0.18);
  warmBass(bt + 3.5 * BEAT, ch.root + 5, 0.25, 0.12);
}

// Bar 6 beat 0 (12.0s) pickup -> Beat 25 (12.5s = f 375) crisp resolving Cmaj9 end card swell!
softKick(12.0, 0.26);
rhodesPluck(12.5, [60, 64, 67, 71, 74, 76], 2.8, 0.28);
warmBass(12.5, 48, 2.5, 0.2);

// 6. Snappy Beat-Locked UI SFX (locked 1:1 to V010FlowScene 450-frame timeline!)
const f2s = (frame) => frame / FPS;

const crispClick = (frame, gain = 0.34, pitch = 1.0) => {
  const len = Math.floor(0.032 * SR);
  add(
    f2s(frame),
    (put) => {
      for (let i = 0; i < len; i++) {
        const t = i / SR;
        const body = Math.sin(2 * Math.PI * (1620 * pitch - 680 * t * 30) * t) * Math.exp(-t * 185);
        const snap = rand() * Math.exp(-t * 340) * 0.45;
        put(i, (body * 0.66 + snap) * Math.min(1, t / 0.001));
      }
    },
    gain,
    0.04,
  );
};

const popOpenSfx = (frame, pitch = 1.0) => {
  crispClick(frame, 0.34, 0.96 * pitch);
  const len = Math.floor(0.085 * SR);
  add(
    f2s(frame + 1),
    (put) => {
      for (let i = 0; i < len; i++) {
        const t = i / SR;
        const f = (380 + 520 * (1 - Math.exp(-t * 38))) * pitch;
        put(i, Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 38) * Math.min(1, t / 0.004));
      }
    },
    0.19,
    0,
  );
};

const snapCloseSfx = (frame) => {
  crispClick(frame, 0.3, 0.88);
  const len = Math.floor(0.07 * SR);
  add(
    f2s(frame + 1),
    (put) => {
      for (let i = 0; i < len; i++) {
        const t = i / SR;
        const f = 540 - 260 * (t / 0.07);
        put(i, Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 48) * Math.min(1, t / 0.003));
      }
    },
    0.15,
    0,
  );
};

const keyThock = (frame, pitch = 1.0) => {
  const len = Math.floor(0.05 * SR);
  add(
    f2s(frame),
    (put) => {
      for (let i = 0; i < len; i++) {
        const t = i / SR;
        const thock = Math.sin(2 * Math.PI * (250 * pitch) * t) * Math.exp(-t * 78);
        const click = Math.sin(2 * Math.PI * (2050 * pitch) * t) * Math.exp(-t * 250) * 0.48;
        put(i, (thock * 0.74 + click) * Math.min(1, t / 0.001));
      }
    },
    0.36,
    -0.04,
  );
};

// EXACT BEAT-LOCKED TRIGGERS (every single trigger sits cleanly on a 15-frame 120 BPM beat!):
popOpenSfx(15, 1.0); // Beat 1  (0.5s): Right-click Video #1 POP!
snapCloseSfx(75); // Beat 5  (2.5s): Right-click SNAP CLOSE!
popOpenSfx(90, 1.08); // Beat 6  (3.0s): Right-click Photo #2 POP!
keyThock(120, 1.15); // Beat 8  (4.0s): -> Flip to Photo 2/2!
snapCloseSfx(165); // Beat 11 (5.5s): Right-click SNAP CLOSE!
popOpenSfx(180, 1.14); // Beat 12 (6.0s): Right-click Long Post #3 POP!
keyThock(255, 1.04); // Beat 17 (8.5s): J Vertical Card Slide -> GIF #4!
popOpenSfx(256, 1.2); // Accent pop as Split-Theatre slides open!
snapCloseSfx(330); // Beat 22 (11.0s): Right-click SNAP CLOSE back to x.com/home!

let peak = 0;
for (let i = 0; i < N; i++) {
  const t = i / SR;
  const fadeIn = Math.min(1, t / 0.06);
  const fadeOut = t > 14.5 ? Math.max(0, (15.5 - t) / 1.0) : 1;
  const env = fadeIn * fadeOut;
  L[i] = Math.tanh(L[i] * env * 1.15);
  R[i] = Math.tanh(R[i] * env * 1.15);
  peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
}
const norm = peak > 0 ? 0.86 / peak : 1;

const outBuf = Buffer.alloc(44 + N * 4);
outBuf.write('RIFF', 0);
outBuf.writeUInt32LE(36 + N * 4, 4);
outBuf.write('WAVE', 8);
outBuf.write('fmt ', 12);
outBuf.writeUInt32LE(16, 16);
outBuf.writeUInt16LE(1, 20);
outBuf.writeUInt16LE(2, 22);
outBuf.writeUInt32LE(SR, 24);
outBuf.writeUInt32LE(SR * 4, 28);
outBuf.writeUInt16LE(4, 32);
outBuf.writeUInt16LE(16, 34);
outBuf.write('data', 36);
outBuf.writeUInt32LE(N * 4, 40);

for (let i = 0; i < N; i++) {
  outBuf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(L[i] * norm * 32767))), 44 + i * 4);
  outBuf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(R[i] * norm * 32767))), 44 + i * 4 + 2);
}

const outPath = resolve(dirname(fileURLToPath(import.meta.url)), '../public/flow-audio-v010.wav');
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, outBuf);
console.log(`wrote ${outPath} (${DUR.toFixed(2)} s, 120 BPM groove, peak norm ×${norm.toFixed(2)})`);
