# BYX Grid Type Lab

Open `dist/index.html` directly, or run `npm start` and open http://127.0.0.1:4173.
All font libraries are local; the application works without a server or network.

## Build 03

- Save recovery: unreadable saved data blocks autosave; closing an untouched page never saves defaults. Before a successful change, the previous value and the last nonempty saved list are retained as localStorage backups. Stale tabs cannot overwrite another tab's newer data.

- The specimen is one native textarea using an in-memory OpenType FontFace generated from the current geometry. Typing preserves native selection, composition, undo and caret behavior. Font replacements discard stale asynchronous loads and release the previous FontFace.
- Native soft wrapping follows the input width; explicit newlines remain in saved text. SVG exports preserve explicit newlines rather than the browser's temporary soft wraps.
- Glyph outlines and transparent 24px point hit areas share one editor surface. Point edits retain focus and immediately update the outline and live font.
- Empty left/right grid columns are omitted from glyph advances in the live font, SVG specimens and OTF exports. Internal empty columns remain. Blank glyphs/spaces retain a nonzero advance.

- Rolling-circle fillets meet the actual module outlines tangentially. Radius is measured in grid units. If opposite fillet arcs would cross, no connector is drawn; increase the radius or module size. Straight connections use the same contact points.
- Seven grids: 3×4, 3×5, 4×6, 5×7, 6×9, 7×10, 8×12, plus separately marked descender rows.
- Compact uppercase and numeral skeletons are drawn for 3×4, 3×5 and 4×6. Other starting skeletons are resampled from the independent 5×7 study. Low-resolution glyphs are experimental and may need individual editing; they are not production font masters.
- 164 characters including all printable ASCII, currency, maths, arrows and symbols. No Hangul.
- Fixed 24px editing cells and fixed 24px preview grid pitch across glyphs.
- Explicit live text input, sample shortcuts and a consistent typed phrase in the style and size comparisons.
- Named settings include parameters, text, view options and all visited grids' edited skeletons. Switching grids preserves each grid's edits.
- Browser-local autosave, named save/restore/update, deletion undo, and versioned JSON export/import. Import replaces the current working state and saved list. JSON also works across devices and file/HTTP/hosted origins.
- Older version-1 saves and JSON files migrate to version 2; the original localStorage key remains intact.
- Static OTF and SVG export start from the same geometry as the specimen. OTF export unions overlapping contours with Paper.js and rounds absolute coordinates before CFF encoding. Live preview and SVG keep the original geometry. Optical corrections, kerning, hinting and variable-font interpolation remain separate production work.
- The family ZIP exports Regular (current setting), Bold, ExtraBold and Heavy, plus geometry JSON. Heavier variants increase module weight up to 1.55 and adjust tracking to retain the original ink gap. See [export details and local packages](../docs/OTF_EXPORT.md).

The Gridular and Neue Pixel font binaries are not included. Gridular can be opened as a local, unmodified reference font. No uploaded file leaves the browser.

## Verification

`npm test` checks 63 grid/shape/join OTF round trips, fillet tangencies and validity, all ASCII mappings, JSON migration/validation, and DOM interactions for typing, grid switching, editing, named saves, reloads and undo.

The export test also checks 656 glyph silhouettes, family/style names, weight classes, style linking and native font rendering. Run `node scripts/check-export.cjs <settings-json>` for a specific saved design.

The tests render `.local/geometry-review.png` and `.local/export-review.png` for visual inspection. DOM tests are not a substitute for a final visual browser review; the new download buttons still need an end-to-end browser check.
