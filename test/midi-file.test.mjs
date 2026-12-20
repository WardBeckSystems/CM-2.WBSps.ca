// Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca).
// The MIDI file of CM-2. Run: node --test test/midi-file.test.mjs (Node 22.18 or later: it reads the .ts file itself).
import test from 'node:test';
import assert from 'node:assert/strict';
import { notesToMidi } from '../web/midi-file.ts';

const N = NaN;
/** One window: the time, the voices, the level. */
const win = (time, voices, rms = 0.1) => ({ time, voices: Float32Array.from([...voices, N, N, N, N, N].slice(0, 5)), rms });

/** Reads a MIDI file back: the format, the tempo, and the notes of each track as [channel, note, start s, end s]. */
function read(b) {
  const dv = new DataView(b.buffer), str = (p, n) => String.fromCharCode(...b.slice(p, p + n));
  assert.equal(str(0, 4), 'MThd');
  const out = { format: dv.getUint16(8), tracks: [], us: 0 }, ppq = dv.getUint16(12);
  let p = 14;
  for (let k = 0; k < dv.getUint16(10); k++) {
    assert.equal(str(p, 4), 'MTrk');
    const end = p + 8 + dv.getUint32(p + 4), notes = [], on = new Map();
    let at = 0, closed = false;
    p += 8;
    const vlq = () => { let n = 0, c; do { c = b[p++]; n = (n << 7) | (c & 127); } while (c & 128); return n; };
    while (p < end) {
      at += vlq();
      const st = b[p++];
      if (st === 0xff) { const type = b[p++], n = vlq(); if (type === 0x51) out.us = (b[p] << 16) | (b[p + 1] << 8) | b[p + 2]; closed = type === 0x2f; p += n; continue; }
      const note = b[p++], vel = b[p++], sec = (at * out.us) / 1e6 / ppq;
      if (st >> 4 === 9) { assert.ok(vel > 0 && vel < 128 && !on.has(note)); on.set(note, sec); }
      else { assert.equal(st >> 4, 8); notes.push([st & 15, note, +on.get(note).toFixed(2), +sec.toFixed(2)]); on.delete(note); }
    }
    assert.ok(closed && p === end && !on.size, 'the track ends, and each note ends');
    out.tracks.push(notes);
  }
  assert.equal(p, b.length);
  return out;
}

test('silence gives no file', () => {
  assert.equal(notesToMidi([], 120), null);
  assert.equal(notesToMidi([win(1, [N])], 120), null);
});

test('each voice is a track; the file starts at the first note; the notes keep their time at each tempo', () => {
  const rows = [win(1, [N]), win(1.1, [40, 64]), win(1.2, [40, 64]), win(1.3, [43, 64]), win(1.4, [43, 64]), win(1.5, [N, 64])];
  for (const bpm of [0, 97.3, 185]) {
    const f = read(notesToMidi(rows, bpm));
    assert.equal(f.format, 1);
    assert.equal(f.us, Math.round(60e6 / (bpm || 120)));
    assert.deepEqual(f.tracks, [[], [[0, 40, 0, 0.2], [0, 43, 0.2, 0.4]], [[1, 64, 0, 0.5]]]);
  }
});

test('a note of one window is left out, unless there is nothing else', () => {
  const f = read(notesToMidi([win(1, [60]), win(1.1, [60]), win(1.2, [62]), win(1.3, [64]), win(1.4, [64])], 120));
  assert.deepEqual(f.tracks[1], [[0, 60, 0, 0.2], [0, 64, 0.3, 0.5]]);
  assert.deepEqual(read(notesToMidi([win(1, [60])], 120)).tracks[1], [[0, 60, 0, 0.1]]);
});

test('a restart of the analysis ends the notes and leaves no gap', () => {
  const f = read(notesToMidi([win(50, [60]), win(50.1, [60]), win(0.2, [60]), win(0.3, [60])], 120));
  assert.deepEqual(f.tracks[1], [[0, 60, 0, 0.2], [0, 60, 0.2, 0.4]]);
});

test('five minutes of five voices', () => {
  const rows = Array.from({ length: 3000 }, (_, k) => win(k / 10, [40, 50, 60, 70, 80].map((m) => m + ((k >> 1) % 7))));
  const f = read(notesToMidi(rows, 120));
  assert.equal(f.tracks.length, 6);
  assert.equal(f.tracks[1].length, 1500);
  assert.equal(f.tracks[1].at(-1)[3], 300);
});
