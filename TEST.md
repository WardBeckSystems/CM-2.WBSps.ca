# Test: CM-2 NOTES

The MIDI file has its own test. The face is drawn by the SCANALYZERS bucket, and the bucket's test checks it.

## Automated test

The MIDI file, in this repo (Node 22.18 or later). The test reads the file back and checks the tracks, the tempo, the time
of each note and that each note ends:

```sh
node --test test/midi-file.test.mjs
```

The face:

Run this command in the XTM ([XTM.WBSps.ca](https://github.com/WardBeckSystems/XTM.WBSps.ca)):

```sh
node tools/module-test.mjs Scanalyzers.WBSps.ca
```

The test of [Scanalyzers.WBSps.ca](https://github.com/WardBeckSystems/CM-1-Scanalyzers.WBSps.ca) (its `TEST.md`) opens the
rack headless and checks that CM-2 shows, with no part out of its module and no script error.

`npx tsc --noEmit -p .` in the XTM checks the types of `web/CM-2.ts`.

## Test by hand

See the steps in the `TEST.md` of Scanalyzers.WBSps.ca. Then press EXPORT MIDI while music plays, and open the `.mid` file in
a DAW: the tracks show the same lines as the screen.

Last test by hand: no record.
