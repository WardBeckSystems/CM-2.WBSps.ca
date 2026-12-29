/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The MIDI (Musical Instrument Digital Interface) file of CM-2 NOTES: the voice lines of the history as a Standard MIDI File, format 1.
 *
 * Why: user, 2026-12-16: "the CM-2 should be able to export midi files". Track 1 has the tempo, and each voice line that
 * sounds has its own track and channel (1 … 5), so that a DAW (Digital Audio Workstation) shows the same lines as the screen.
 * No DOM (Document Object Model) here, so that test/midi-file.test.mjs runs it in Node. Used by: SUB MODULE - Scanalyzers.WBSps.ca/web/index.ts.
 */
import type { AnalysisWindow } from '../../web/engine';

/** The ticks of a quarter note (PPQ: pulses per quarter note). */
const PULSES_PER_QUARTER = 480;
/** The time of one window, in seconds (engine.ts `HOP_SECONDS`). */
const STEP_SECONDS = 0.1;
/** The tempo when the rack finds none. */
const DEFAULT_TEMPO = 120;

/** Gives the value in `count` bytes, the high byte first. */
const bigEndian = (value: number, count: number) => Array.from({ length: count }, (_, byteIndex) => (value >>> (8 * (count - 1 - byteIndex))) & 255);
/** Gives the value as a MIDI variable-length number. */
const variableLength = (value: number): number[] => { const out = [value & 127]; while ((value >>>= 7)) out.unshift((value & 127) | 128); return out; };
const ascii = (text: string) => [...text].map((character) => character.charCodeAt(0));
/** Gives a track chunk of events at absolute ticks, which must be in time order. */
function track(name: string, events: { at: number; bytes: number[] }[]): number[] {
  const body = [0, 0xff, 0x03, ...variableLength(name.length), ...ascii(name)];
  let last = 0;
  for (const event of events) { body.push(...variableLength(event.at - last), ...event.bytes); last = event.at; }
  body.push(0, 0xff, 0x2f, 0);
  return [...ascii('MTrk'), ...bigEndian(body.length, 4), ...body];
}
/** Gives the velocity for a window's RMS (root mean square) level: −50 decibels full scale = 30, −6 decibels full scale or more = 120. Why: the analysis has one level for all voices. */
const velocity = (rms: number) => Math.round(Math.max(30, Math.min(120, 30 + (20 * Math.log10(rms + 1e-9) + 50) * (90 / 44))));

/** True when a note sounds in the history. Why: without one there is nothing to export, and the key is off. */
export const hasNotes = (rows: readonly AnalysisWindow[]): boolean => rows.some((row) => row.voices.some((note) => !isNaN(note)));

/**
 * Gives the MIDI file of `rows` (the oldest first), or null when no note sounds. It starts at the first note.
 *
 * A note is as long as its line stays on one key. `bpm` sets the tempo and the bars only: the notes keep their time.
 * Where the analysis stopped (the rack was off the screen, and the engine's clock started again), the notes end and the
 * file goes on without the gap.
 *
 * A note of one window (0.1 seconds) is left out: it is a neighbour key that the analysis hears for a moment where a chord
 * changes, not a note that was played. `all` keeps them; it is used when the history has no longer note.
 */
export function notesToMidi(rows: readonly AnalysisWindow[], bpm: number, all = false): Uint8Array<ArrayBuffer> | null {
  const from = rows.findIndex((row) => hasNotes([row]));
  if (from < 0) return null;
  const tempo = bpm > 0 ? bpm : DEFAULT_TEMPO;
  const tick = (seconds: number) => Math.round((seconds * tempo * PULSES_PER_QUARTER) / 60);
  const lines = Array.from(rows[from]!.voices, () => ({ on: -1, since: 0, events: [] as { at: number; bytes: number[] }[] }));
  const end = (voice: number, at: number) => {
    const line = lines[voice]!;
    if (line.on >= 0 && !all && at - line.since < tick(STEP_SECONDS * 1.5)) line.events.pop(); // too short: take its start back
    else if (line.on >= 0) line.events.push({ at, bytes: [0x80 | voice, line.on, 0] });
    line.on = -1;
  };
  let seconds = 0;
  for (let rowIndex = from; rowIndex < rows.length; rowIndex++) {
    const row = rows[rowIndex]!;
    if (rowIndex > from) {
      const step = row.time - rows[rowIndex - 1]!.time, gap = step <= 0 || step > 1;
      seconds += gap ? STEP_SECONDS : step;
      if (gap) lines.forEach((_, voice) => end(voice, tick(seconds)));
    }
    lines.forEach((line, voice) => {
      const note = isNaN(row.voices[voice]!) ? -1 : Math.round(row.voices[voice]!);
      if (note === line.on) return;
      end(voice, tick(seconds));
      if (note >= 0) { line.events.push({ at: tick(seconds), bytes: [0x90 | voice, note, velocity(row.rms)] }); line.on = note; line.since = tick(seconds); }
    });
  }
  lines.forEach((_, voice) => end(voice, tick(seconds + STEP_SECONDS)));
  if (!all && lines.every((line) => !line.events.length)) return notesToMidi(rows, bpm, true);
  const tracks = [
    track('CM-2 NOTES', [{ at: 0, bytes: [0xff, 0x51, 3, ...bigEndian(Math.round(60e6 / tempo), 3)] }, { at: 0, bytes: [0xff, 0x58, 4, 4, 2, 24, 8] }]),
    ...lines.flatMap((line, voice) => (line.events.length ? [track(`VOICE ${voice + 1}`, line.events)] : [])),
  ];
  return Uint8Array.from([...ascii('MThd'), ...bigEndian(6, 4), ...bigEndian(1, 2), ...bigEndian(tracks.length, 2), ...bigEndian(PULSES_PER_QUARTER, 2), ...tracks.flat()]);
}

/** Downloads the notes of `rows` as CM-2-NOTES-<date>-<time>.mid. Why: the EXPORT MIDI key. */
export function downloadMidi(rows: readonly AnalysisWindow[], bpm: number): void {
  const bytes = notesToMidi(rows, bpm);
  if (!bytes) return;
  const now = new Date(), twoDigits = (value: number) => String(value).padStart(2, '0');
  const url = URL.createObjectURL(new Blob([bytes], { type: 'audio/midi' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `CM-2-NOTES-${now.getFullYear()}-${twoDigits(now.getMonth() + 1)}-${twoDigits(now.getDate())}-${twoDigits(now.getHours())}${twoDigits(now.getMinutes())}${twoDigits(now.getSeconds())}.mid`;
  document.body.appendChild(link);
  link.click();
  setTimeout(() => { link.remove(); URL.revokeObjectURL(url); }, 150);
}
