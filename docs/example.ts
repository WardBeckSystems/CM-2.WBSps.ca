/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
// A chord held for one second, as a MIDI (Musical Instrument Digital Interface) file. It needs no page.
import type { AnalysisWindow } from '../../web/engine';
import { notesToMidi } from '../web/midi-file';

const voices = Float32Array.from([48, 52, 55, NaN, NaN]); // C, E and G; NaN: a voice that is quiet
const rows = Array.from({ length: 10 }, (_, windowIndex) => ({ time: windowIndex / 10, voices, rms: 0.1 }) as AnalysisWindow); // ten windows of 0.1 seconds
const file = notesToMidi(rows, 120); // the bytes of a .mid file, or null when no note sounds
console.log(file?.length, 'bytes');
