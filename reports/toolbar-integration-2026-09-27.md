# Responsive reader toolbar — 27 September 2026

The reader now uses the toolbar implementation from `WRITING STD 1 PB/Writing-Pupil-s-Book-Standard-1-adt`. The shared runtime, compiled utility stylesheet, sign-language player, and media independence scripts match that reference. The mobile drawer drag script has Kiswahili handle labels.

Below 768px the dock has a contents button, page navigation, and an accessibility menu. Contents, glossary, language, and settings use bottom drawers; the drawers support dragging down to close. Tablet and desktop retain the reference toolbar and popovers. Below 400px the floating read-aloud bar uses two rows, retaining 44px controls and keeping its speed and volume menus inside the viewport.

All 131 reader documents load the shared toolbar assets. The original lesson styles are preserved in `assets/kuandika-content.css`, and the existing narration/description enhancements are preserved in `assets/book-reader-enhancements.js`. Page numbering, contents, source-page mapping, text, audio, video, and timecode metadata are unchanged. The reference book was not modified.

The interface translations, cache version, embedded offline resources, and existing SCORM file manifest were updated. Temporary integration files were removed during final release cleanup; verification records remain in `reports/`.

Validation:

- Mobile at 320×568 and 375×812: compact dock, contents search and navigation, accessibility drawer, settings drawer, drag-to-close, narration, speed/volume controls, and back-cover video.
- Tablet at 768×1024 and desktop at 1280×800: dock controls fit; desktop settings open correctly.
- Interior page 65: lesson images and writing canvases load, and sign-language playback resolves to `page_65.mp4`.
- All local HTML asset references, embedded offline entries, interface translation keys, and SCORM entries checked. Protected content metadata hashes are unchanged.
- JavaScript syntax checks passed for the shared runtime, preserved enhancements, mobile drawer script, and offline preloader.

See `toolbar-integration-verification-2026-09-27.json` for the verification summary.
