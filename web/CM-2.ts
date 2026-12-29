/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * CM-2 NOTES: at most five voice lines over a keyboard.
 *
 * Why: one module, one repository (CM = Code Module, software only). Used by: SUB MODULE - Scanalyzers.WBSps.ca/web/index.ts (the rack), where this repository is mounted as `SUB MODULE - CM-2.WBSps.ca/`.
 */
import type { AnalysisWindow } from '../../web/engine';
import { VOICES, noteName } from '../../web/glide';
import { zoom, LABEL, type Surface } from '../../web/kit';

/** Draws the voice lines over a keyboard, MIDI (Musical Instrument Digital Interface) 28 (E1) … 100 (E7) across. Why: the history of CM-2. */
export function drawNotes(surface: Surface, rows: AnalysisWindow[]): void {
  const { context, width, height } = surface;
  const top = 14, keyWidth = width / (zoom.highestNote - zoom.lowestNote);
  const horizontal = (note: number) => (note - zoom.lowestNote) * keyWidth;
  for (let note = Math.ceil(zoom.lowestNote); note <= Math.floor(zoom.highestNote); note++) {
    const black = [1, 3, 6, 8, 10].includes(note % 12);
    context.fillStyle = black ? '#111' : '#e8e4d8';
    context.fillRect(horizontal(note - 0.5), 0, keyWidth - 0.4, black ? 8 : 12);
    if (note % 12 === 0) { context.fillStyle = surface.dim; context.fillRect(horizontal(note) - 0.5, top, 1, height - top); }
    // When the zoom is large enough, each key shows its name.
    if (keyWidth >= 16 && !black) { context.fillStyle = surface.ink; context.font = LABEL; context.textAlign = 'center'; context.fillText(noteName(note), horizontal(note), top + 9); }
  }
  context.lineWidth = 4; context.lineCap = 'round';
  for (let voice = 0; voice < VOICES; voice++) {
    context.strokeStyle = voice % 2 ? surface.mark2 : surface.mark; // Lines next to each other have different colours: ink, red, ink …
    context.beginPath();
    let pen = false, lastNote = NaN;
    rows.forEach((row, rowIndex) => {
      const vertical = top + rowIndex * zoom.row + zoom.row / 2;
      if (vertical > height) return;
      const note = row.voices[voice]!;
      if (isNaN(note)) { pen = false; lastNote = NaN; return; }
      if (pen && Math.abs(note - lastNote) <= 2) context.lineTo(horizontal(note), vertical);
      else { context.moveTo(horizontal(note), vertical); context.lineTo(horizontal(note), vertical + 0.5); }
      pen = true; lastNote = note;
    });
    context.stroke();
  }
}
