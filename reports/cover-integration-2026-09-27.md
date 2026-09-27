# Cover integration — 27 September 2026

The book now has 107 digital pages. Original front and back artwork was cropped from the supplied cover spread, excluding the spine and print marks.

| Digital page | Content | Video |
| --- | --- | --- |
| 1 (`index.html`) | Front cover | `page_1.mp4` |
| 2 (`pg002_sec001.html`) | Former first page: title and approval certificate | `page_2.mp4` |
| 3–106 | Former pages 2–105 | `page_3.mp4` through `page_106.mp4` |
| 107 (`pg107_sec001.html`) | Back cover | `page_107.mp4` |

The two cover videos were copied byte for byte from `Covers - Compressed`. The originals remain intact. The 105 previous videos were shifted forward by one page. Page HTML files, media filenames, text/audio/image IDs, word timings, page-specific styles and scripts, accessibility references, navigation, offline embedded content and the SCORM file inventory were updated together. Original printed page labels and interior PDF provenance are retained.

Fifteen new audio clips use the existing `sw-TZ-RehemaNeural` voice, including both cover descriptions and the back-cover book list. Each clip has matching text, audio and word-timing entries. Narration text, generation voice and timings are recorded in `cover-narration-2026-09-27.json`.

## Verification

- All 107 navigation pages return HTTP 200 from the existing server.
- All local HTML resource references and mapped audio files resolve.
- Hash checks confirm the pre-existing media are unchanged at their renamed paths: 2,655 MP3 files, 105 MP4 files and 726 image files across runtime directories and existing root assets.
- Both cover videos match the supplied compressed sources exactly.
- All 15 new MP3 clips parse successfully and their word timings fit their durations.
- Embedded offline resources match the live files; every SCORM file reference exists.
- JavaScript syntax checks passed for the runtime scripts.
- Browser checks confirmed narration on both covers, decoded playback of `page_1.mp4` and `page_107.mp4`, shifted title/copyright media, page 65 handwriting activities and images, and navigation from page 106 to the back cover. The back cover displays 107/107 and disables forward navigation. No browser console errors were observed during these checks.

The migration was verified before release cleanup. Its temporary working directory was then removed; the narration and verification reports remain in `reports/`. Some obsolete media listed in the historical pre-cleanup verification were removed during the final release. Older August reports retain their historical page numbering.
