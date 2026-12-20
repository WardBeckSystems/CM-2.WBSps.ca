/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The MIDI file of CM-2 NOTES: the voice lines of the history as a Standard MIDI File, format 1.
 *
 * Why: user, 2026-12-16: "the CM-2 should be able to export midi files". Track 1 has the tempo, and each voice line that
 * sounds has its own track and channel (1 … 5), so that a DAW shows the same lines as the screen.
 * No DOM here, so that test/midi-file.test.mjs runs it in Node. Used by: Scanalyzers.WBSps.ca/web/index.ts.
 */
import type { AnalysisWindow } from '../../web/engine';

/** The ticks of a quarter note. */
const PPQ = 480;
/** The time of one window, in s (engine.ts `HOP_SECONDS`). */
const STEP_S = 0.1;
/** The tempo when the rack finds none. */
const BPM = 120;

/** Gives n in `count` bytes, the high byte first. */
const be = (n: number, count: number) => Array.from({ length: count }, (_, i) => (n >>> (8 * (count - 1 - i))) & 255);
/** Gives n as a MIDI variable-length number. */
const vlq = (n: number): number[] => { const out = [n & 127]; while ((n >>>= 7)) out.unshift((n & 127) | 128); return out; };
const ascii = (s: string) => [...s].map((c) => c.charCodeAt(0));
/** Gives a track chunk of events at absolute ticks, which must be in time order. */
function track(name: string, events: { at: number; bytes: number[] }[]): number[] {
  const body = [0, 0xff, 0x03, ...vlq(name.length), ...ascii(name)];
  let last = 0;
  for (const e of events) { body.push(...vlq(e.at - last), ...e.bytes); last = e.at; }
  body.push(0, 0xff, 0x2f, 0);
  return [...ascii('MTrk'), ...be(body.length, 4), ...body];
}
/** Gives the velocity for a window's RMS: −50 dBFS = 30, −6 dBFS or more = 120. Why: the analysis has one level for all voices. */
const velocity = (rms: number) => Math.round(Math.max(30, Math.min(120, 30 + (20 * Math.log10(rms + 1e-9) + 50) * (90 / 44))));

/** True when a note sounds in the history. Why: without one there is nothing to export, and the key is off. */
export const hasNotes = (rows: readonly AnalysisWindow[]): boolean => rows.some((r) => r.voices.some((m) => !isNaN(m)));

/**
 * Gives the MIDI file of `rows` (the oldest first), or null when no note sounds. It starts at the first note.
 *
 * A note is as long as its line stays on one key. `bpm` sets the tempo and the bars only: the notes keep their time.
 * Where the analysis stopped (the rack was off the screen, and the engine's clock started again), the notes end and the
 * file goes on without the gap.
 *
 * A note of one window (0.1 s) is left out: it is a neighbour key that the analysis hears for a moment where a chord
 * changes, not a note that was played. `all` keeps them; it is used when the history has no longer note.
 */
export function notesToMidi(rows: readonly AnalysisWindow[], bpm: number, all = false): Uint8Array<ArrayBuffer> | null {
  const from = rows.findIndex((r) => hasNotes([r]));
  if (from < 0) return null;
  const tempo = bpm > 0 ? bpm : BPM;
  const tick = (s: number) => Math.round((s * tempo * PPQ) / 60);
  const lines = Array.from(rows[from]!.voices, () => ({ on: -1, since: 0, events: [] as { at: number; bytes: number[] }[] }));
  const end = (v: number, at: number) => {
    const l = lines[v]!;
    if (l.on >= 0 && !all && at - l.since < tick(STEP_S * 1.5)) l.events.pop(); // too short: take its start back
    else if (l.on >= 0) l.events.push({ at, bytes: [0x80 | v, l.on, 0] });
    l.on = -1;
  };
  let s = 0;
  for (let k = from; k < rows.length; k++) {
    const r = rows[k]!;
    if (k > from) {
      const d = r.time - rows[k - 1]!.time, gap = d <= 0 || d > 1;
      s += gap ? STEP_S : d;
      if (gap) lines.forEach((_, v) => end(v, tick(s)));
    }
    lines.forEach((l, v) => {
      const m = isNaN(r.voices[v]!) ? -1 : Math.round(r.voices[v]!);
      if (m === l.on) return;
      end(v, tick(s));
      if (m >= 0) { l.events.push({ at: tick(s), bytes: [0x90 | v, m, velocity(r.rms)] }); l.on = m; l.since = tick(s); }
    });
  }
  lines.forEach((_, v) => end(v, tick(s + STEP_S)));
  if (!all && lines.every((l) => !l.events.length)) return notesToMidi(rows, bpm, true);
  const tracks = [
    track('CM-2 NOTES', [{ at: 0, bytes: [0xff, 0x51, 3, ...be(Math.round(60e6 / tempo), 3)] }, { at: 0, bytes: [0xff, 0x58, 4, 4, 2, 24, 8] }]),
    ...lines.flatMap((l, v) => (l.events.length ? [track(`VOICE ${v + 1}`, l.events)] : [])),
  ];
  return Uint8Array.from([...ascii('MThd'), ...be(6, 4), ...be(1, 2), ...be(tracks.length, 2), ...be(PPQ, 2), ...tracks.flat()]);
}

/** Downloads the notes of `rows` as CM-2-NOTES-<date>-<time>.mid. Why: the EXPORT MIDI key. */
export function downloadMidi(rows: readonly AnalysisWindow[], bpm: number): void {
  const bytes = notesToMidi(rows, bpm);
  if (!bytes) return;
  const d = new Date(), p = (n: number) => String(n).padStart(2, '0');
  const url = URL.createObjectURL(new Blob([bytes], { type: 'audio/midi' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `CM-2-NOTES-${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}.mid`;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 150);
}
