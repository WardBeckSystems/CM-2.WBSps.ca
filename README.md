# CM-2.WBSps.ca

<!-- made:top -->
| Module | What it does | Live module | Archive document | Core code |
|---|---|---|---|---|
| **CM-2 Notes** | UP TO FIVE NOTES OVER A KEYBOARD | [#scanalyzers](https://xtm.wbsps.ca/#scanalyzers) | new module | [web/glide.ts](https://github.com/WardBeckSystems/CM-1-Scanalyzers.WBSps.ca/blob/main/web/glide.ts) |
<!-- /made:top -->

**CM-2 NOTES**, a Code Module (software only) of the Ward-Beck XTM's SCANALYZERS bucket, 3 units wide: the sounding notes: up to five voice lines over a keyboard, E1 … E7.

**EXPORT MIDI** downloads the notes of the whole history (5 minutes at most) as `CM-2-NOTES-<date>-<time>.mid`, a Standard
MIDI File, format 1: the tempo that CM-3 found (120 BPM when it found none), then a track and a channel for each voice line.

- The file starts at the first note. The key is off until a note sounds.
- A note is as long as its line stays on one key, in steps of 0.1 s. The same note played again with no gap is one long note.
- A note of one step (0.1 s) is left out: at a chord change the analysis hears a neighbour key for a moment.
- The velocity is the level of the whole sound, the same for all voices: the analysis has no level for each voice.
- The history grows only while the module is on the screen. The file has no gap for the time it was off.

It listens to what the XTM meters: the sound card, a browser tab or a flow from the Ward-Beck Audio Tap. It changes no sound.
It works only while it is on the screen.

To reuse it: the drawing is a plain function over a list of analysed windows. The analysis (`ScanEngine`) is in
[Scanalyzers.WBSps.ca](https://github.com/WardBeckSystems/CM-1-Scanalyzers.WBSps.ca) (`web/engine.ts`), so take that repo with its modules. `web/midi-file.ts` has no page code: it turns any list of windows into a Standard MIDI File.

## Manual

<!-- made:manual -->
The same manual is in the console: put the pointer on the module and press **?**.

### CM-2 Notes

#### What it is for

The CM-2 writes the notes that sound, up to five at a time. Use it to see a melody, or to take the notes of a recording to a music program. The file format is MIDI (Musical Instrument Digital Interface).

#### How it works

The page finds the pitches in the metered sound each 0.1 s and joins them into lines, one line for each voice. The window shows these lines over a keyboard from E1 to E7. EXPORT MIDI makes a file from the full history, which is five minutes at most.

#### On the face

| No. | Control | What it does |
|---|---|---|
| 1 | **Note screen** | Shows the names of the notes that sound now. |
| 2 | **EXPORT MIDI** | Saves a MIDI file with one track for each voice. The key works after the first note. The module leaves out notes that are only 0.1 s long. |
| 3 | **Note window** | Shows the lines of the voices, low notes at the left. The newest sound is at the top. Turn the wheel, or move one finger, to go back up to five minutes. Hold Ctrl and turn the wheel to zoom. A double-click goes back to now. The zoom also makes the keys wider. |

#### How to save a melody as a MIDI file

1. Hold the key of INPUT 1 to open the list of inputs.
2. Pick the source that you want to see.
3. Play the melody one time, alone if possible.
4. Push EXPORT MIDI.
5. Open the file in your music program.

**Result:** The browser saves a file that starts with CM-2-NOTES. Its tempo is the tempo of the CM-3, or 120 when no tempo is found.

#### How to check the notes of a singer

1. Select the microphone of the singer as the input.
2. Ask the singer to hold a note.
3. Read the Note screen.
4. Look at the line in the Note window.

**Result:** A straight line is a steady note. A line that leans is a note that rises or falls.

#### If something is wrong

| What you see or hear | Why | What to do |
|---|---|---|
| EXPORT MIDI does nothing. | No note has sounded yet. | Play music and wait until the Note screen shows a note. |
| The file has more notes than the melody. | The history also holds the notes of the band and of earlier sounds. | Play the melody alone, from a source without other instruments. |
| The screen does not react to a quiet sound. | The module takes a sound below about −50 dBFS as silence. | Turn the source up at its fader or its own output. |
<!-- /made:manual -->

## Front

<!-- made:front -->
<img src="docs/front.png" alt="The front of the CM-2 Notes" height="560">
<!-- /made:front -->

## In its bucket

<!-- made:bucket -->
<img src="docs/bucket.png" alt="The whole bucket: SCANALYZERS in the XTM" width="100%">
<!-- /made:bucket -->

## Its board

<!-- made:board -->
Hold the model number CM-2 for 0.6 s: the board opens.

<img src="docs/pcb.png" alt="The board: IN, GUIDE, CIRCUIT, SETTINGS, OUT" width="100%">
<!-- /made:board -->

## How to use

<!-- made:use -->
Open the XTM at [#scanalyzers](https://xtm.wbsps.ca/#scanalyzers).

1. HOLD input key 1 to open the list.
2. PICK a source with music.
3. WATCH each line run over its key.
4. TURN the wheel to see older sound.
5. PUSH EXPORT MIDI to save the notes.
6. WATCH a new file arrive in your downloads.
<!-- /made:use -->

## Controls

| Control | What it does |
|---|---|
| Screen | the notes that sound, five at most, each in its own place |
| EXPORT MIDI | saves the notes of the history as a MIDI file; off until a note sounds |
| The history | the newest at the top, 0.1 s a step, 5 minutes at most. Wheel, or one finger: back in time. Ctrl+wheel, or two fingers: zoom the time and the keys. Double click: back to now |

## Ins and outs

<!-- made:io -->
In: audio; out: nothing.

It runs in the page of the XTM: no engine in the Audio Tap, so no MXL flow of its own.
<!-- /made:io -->

## Hooks and handles

<!-- made:hooks -->
### Face

| Export | File | What it is |
|---|---|---|
| `drawNotes(surface, rows)` | [web/CM-2.ts](web/CM-2.ts) | Draws the voice lines over a keyboard, MIDI (Musical Instrument Digital Interface) 28 (E1) … 100 (E7) across. |
| `const hasNotes` | [web/midi-file.ts](web/midi-file.ts) | True when a note sounds in the history. |
| `notesToMidi(rows, bpm, all)` | [web/midi-file.ts](web/midi-file.ts) | Gives the MIDI file of `rows` (the oldest first), or null when no note sounds. |
| `downloadMidi(rows, bpm)` | [web/midi-file.ts](web/midi-file.ts) | Downloads the notes of `rows` as CM-2-NOTES-&lt;date>-&lt;time>.mid. |
<!-- /made:hooks -->

## Build with it

<!-- made:build -->
The example [docs/example.ts](docs/example.ts):

```ts
// A chord held for one second, as a MIDI (Musical Instrument Digital Interface) file. It needs no page.
import type { AnalysisWindow } from '../../web/engine';
import { notesToMidi } from '../web/midi-file';

const voices = Float32Array.from([48, 52, 55, NaN, NaN]); // C, E and G; NaN: a voice that is quiet
const rows = Array.from({ length: 10 }, (_, windowIndex) => ({ time: windowIndex / 10, voices, rms: 0.1 }) as AnalysisWindow); // ten windows of 0.1 seconds
const file = notesToMidi(rows, 120); // the bytes of a .mid file, or null when no note sounds
console.log(file?.length, 'bytes');
```

Build and test:

```sh
# the face, in the XTM
git clone --recurse-submodules https://github.com/WardBeckSystems/XTM.WBSps.ca && cd XTM.WBSps.ca
npm install && npx vite
```
<!-- /made:build -->

## Reuse it

<!-- made:reuse -->
- **As a face**: the XTM mounts this repo as `Scanalyzers.WBSps.ca/CM-2.WBSps.ca/`. The face imports the parts that it shares (the module shell, the dot screens) from the `src/` of the XTM, so it runs inside the XTM or a page with that folder.
- **Licence**: Apache 2.0 ([LICENSE](LICENSE), [NOTICE](NOTICE)). Keep the notices. Ward-Beck Systems is a trademark; the licence does not cover the name.
<!-- /made:reuse -->

## Test

<!-- made:test -->
The tests and the procedure by hand: [TEST.md](TEST.md).
<!-- /made:test -->

## Files

| File | Job |
|---|---|
| `module.json` | the card of the module: its board, its steps and its README come from it |
| `docs/example.ts` | a small example that needs no page |
| `web/CM-2.ts` | the module's face and its drawing, mounted in [Scanalyzers.WBSps.ca](https://github.com/WardBeckSystems/CM-1-Scanalyzers.WBSps.ca) as `CM-2.WBSps.ca/`; it draws from that bucket's shared engine (`Scanalyzers.WBSps.ca/web/`), which the bucket's view runs once for all its modules |
| `web/midi-file.ts` | the MIDI file of the history (EXPORT MIDI) |
| `test/midi-file.test.mjs` | the test of the MIDI file |

See [TEST.md](TEST.md) for the test.

## Licence

Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca).
