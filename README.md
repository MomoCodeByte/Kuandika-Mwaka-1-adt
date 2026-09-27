# Kuandika — Mwaka wa Kwanza

Accessible Kiswahili pupil's book with 107 pages, Rehema narration, sign-language videos, handwriting activities, and a responsive reading toolbar.

[Open the published book](https://momocodebyte.github.io/Kuandika-Mwaka-1-adt/).

This is a static site. GitHub Pages builds and deploys the root of `main` after a push. No ZIP or SCORM package is required for this deployment. The existing LMS compatibility files are retained.

## Release verification

Run from the repository root with Python 3:

```powershell
python tools/verify_release.py
python tools/verify_release.py --http-base http://127.0.0.1:5500
```

The audit checks page numbering, HTML and CSS references, audio/video mappings, dynamically named handwriting images, embedded offline resources, and the existing compatibility manifest. The optional HTTP check verifies all reader documents against a running server.

Keep the companion section documents: the reader loads many of them dynamically. Keep the image filenames assembled by `assets/validator-simple-sample.js` and `assets/writing-activities.js`. The offline preloader's embedded HTML and JSON must be refreshed whenever those source files change.

## Current release

- [Release notes and verification](reports/release-2026-09-27.md)
- [Resource audit](reports/release-verification-2026-09-27.json)
- [Cleanup record](reports/release-cleanup-2026-09-27.json)
- [Cover integration](reports/cover-integration-2026-09-27.md)
- [Responsive toolbar integration](reports/toolbar-integration-2026-09-27.md)

The `reports` directory records editorial and accessibility work. `tools/audit_full_book.py` supports comparison against the original PDF; the release audit uses only Python's standard library.
