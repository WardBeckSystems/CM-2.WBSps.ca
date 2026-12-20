// Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca).
// The MIDI (Musical Instrument Digital Interface) file of CM-2. Run: node --test test/midi-file.test.mjs (Node 22.18 or later: it reads the .ts file itself).
import test from 'node:test';
import assert from 'node:assert/strict';
import { notesToMidi } from '../web/midi-file.ts';

const QUIET = NaN;
/** One window: the time, the voices, the level. */
const analysisWindow = (time, voices, rms = 0.1) => ({ time, voices: Float32Array.from([...voices, QUIET, QUIET, QUIET, QUIET, QUIET].slice(0, 5)), rms });

/** Reads a MIDI file back: the format, the tempo, and the notes of each track as [channel, note, start seconds, end seconds]. */
function read(bytes) {
  const view = new DataView(bytes.buffer), text = (position, length) => String.fromCharCode(...bytes.slice(position, position + length));
  assert.equal(text(0, 4), 'MThd');
  const out = { format: view.getUint16(8), tracks: [], microsecondsPerQuarter: 0 }, pulsesPerQuarter = view.getUint16(12);
  let position = 14;
  for (let trackIndex = 0; trackIndex < view.getUint16(10); trackIndex++) {
    assert.equal(text(position, 4), 'MTrk');
    const end = position + 8 + view.getUint32(position + 4), notes = [], on = new Map();
    let at = 0, closed = false;
    position += 8;
    const variableLength = () => { let value = 0, byte; do { byte = bytes[position++]; value = (value << 7) | (byte & 127); } while (byte & 128); return value; };
    while (position < end) {
      at += variableLength();
      const status = bytes[position++];
      if (status === 0xff) {
        const type = bytes[position++], length = variableLength();
        if (type === 0x51) out.microsecondsPerQuarter = (bytes[position] << 16) | (bytes[position + 1] << 8) | bytes[position + 2];
        closed = type === 0x2f; position += length; continue;
      }
      const note = bytes[position++], velocity = bytes[position++], seconds = (at * out.microsecondsPerQuarter) / 1e6 / pulsesPerQuarter;
      if (status >> 4 === 9) { assert.ok(velocity > 0 && velocity < 128 && !on.has(note)); on.set(note, seconds); }
      else { assert.equal(status >> 4, 8); notes.push([status & 15, note, +on.get(note).toFixed(2), +seconds.toFixed(2)]); on.delete(note); }
    }
    assert.ok(closed && position === end && !on.size, 'the track ends, and each note ends');
    out.tracks.push(notes);
  }
  assert.equal(position, bytes.length);
  return out;
}

test('silence gives no file', () => {
  assert.equal(notesToMidi([], 120), null);
  assert.equal(notesToMidi([analysisWindow(1, [QUIET])], 120), null);
});

test('each voice is a track; the file starts at the first note; the notes keep their time at each tempo', () => {
  const rows = [analysisWindow(1, [QUIET]), analysisWindow(1.1, [40, 64]), analysisWindow(1.2, [40, 64]), analysisWindow(1.3, [43, 64]), analysisWindow(1.4, [43, 64]), analysisWindow(1.5, [QUIET, 64])];
  for (const bpm of [0, 97.3, 185]) {
    const file = read(notesToMidi(rows, bpm));
    assert.equal(file.format, 1);
    assert.equal(file.microsecondsPerQuarter, Math.round(60e6 / (bpm || 120)));
    assert.deepEqual(file.tracks, [[], [[0, 40, 0, 0.2], [0, 43, 0.2, 0.4]], [[1, 64, 0, 0.5]]]);
  }
});

test('a note of one window is left out, unless there is nothing else', () => {
  const file = read(notesToMidi([analysisWindow(1, [60]), analysisWindow(1.1, [60]), analysisWindow(1.2, [62]), analysisWindow(1.3, [64]), analysisWindow(1.4, [64])], 120));
  assert.deepEqual(file.tracks[1], [[0, 60, 0, 0.2], [0, 64, 0.3, 0.5]]);
  assert.deepEqual(read(notesToMidi([analysisWindow(1, [60])], 120)).tracks[1], [[0, 60, 0, 0.1]]);
});

test('a restart of the analysis ends the notes and leaves no gap', () => {
  const file = read(notesToMidi([analysisWindow(50, [60]), analysisWindow(50.1, [60]), analysisWindow(0.2, [60]), analysisWindow(0.3, [60])], 120));
  assert.deepEqual(file.tracks[1], [[0, 60, 0, 0.2], [0, 60, 0.2, 0.4]]);
});

test('five minutes of five voices', () => {
  const rows = Array.from({ length: 3000 }, (_, windowIndex) => analysisWindow(windowIndex / 10, [40, 50, 60, 70, 80].map((note) => note + ((windowIndex >> 1) % 7))));
  const file = read(notesToMidi(rows, 120));
  assert.equal(file.tracks.length, 6);
  assert.equal(file.tracks[1].length, 1500);
  assert.equal(file.tracks[1].at(-1)[3], 300);
});
