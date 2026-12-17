# CM-2.WBSps.ca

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
[Scanalyzers.WBSps.ca](https://github.com/WardBeckSystems/Scanalyzers.WBSps.ca) (`web/engine.ts`), so take that repo with its modules. `web/midi-file.ts` has no page code: it turns any list of windows into a Standard MIDI File.

## Controls

| Control | What it does |
|---|---|
| Screen | the notes that sound, five at most, each in its own place |
| EXPORT MIDI | saves the notes of the history as a MIDI file; off until a note sounds |
| The history | the newest at the top, 0.1 s a step, 5 minutes at most. Wheel, or one finger: back in time. Ctrl+wheel, or two fingers: zoom the time and the keys. Double click: back to now |

## Files

| File | Job |
|---|---|
| `module.json` | the card of the module: its board, its steps and its README come from it |
| `docs/example.ts` | a small example that needs no page |
| `web/CM-2.ts` | the module's face and its drawing, mounted in [Scanalyzers.WBSps.ca](https://github.com/WardBeckSystems/Scanalyzers.WBSps.ca) as `CM-2.WBSps.ca/`; it draws from that bucket's shared engine (`Scanalyzers.WBSps.ca/web/`), which the bucket's view runs once for all its modules |
| `web/midi-file.ts` | the MIDI file of the history (EXPORT MIDI) |
| `test/midi-file.test.mjs` | the test of the MIDI file |

See [TEST.md](TEST.md) for the test.

## Licence

Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca).
