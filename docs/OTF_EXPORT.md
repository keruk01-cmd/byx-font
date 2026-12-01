# OTF export · 2026-12-02

The local experiment now exports cleaned CFF contours. Each module and diagonal
connector is united using Paper.js before writing the font. Absolute coordinates
are rounded once to font units to avoid drift from rounded relative CFF deltas.
The editing geometry and saved skeletons remain unchanged.

The family ZIP includes Regular (400), Bold (700), ExtraBold (800), Heavy (900),
and a JSON record of the geometry. Regular uses the current setting. The other
weights divide the remaining range up to 1.55 into three equal steps. Tracking
increases by the module's growth to retain the Regular ink gap. A base above 1.52
is rejected rather than exporting indistinguishable weights.

Regular/Bold use a legacy style-linked pair; ExtraBold/Heavy use separate legacy
families and share the typographic family (name IDs 16/17). This follows the
[OpenType naming guidance](https://learn.microsoft.com/en-us/typography/opentype/spec/name).
[CFF does not support overlapping contours](https://learn.microsoft.com/en-us/typography/opentype/spec/glyphformatcomparison).

The user's setting 05 is the first local frozen candidate, family `BYX 05 v1`.
Its Regular/Bold/ExtraBold/Heavy module weights are 1.10/1.25/1.40/1.55.
Its private source and outputs are under `font-releases/BYX-05-v1/`, excluded
from Git. No installed fonts or hosted deployments were changed.

The saved `V2-ROUND` entry was separately extracted from the user's newer JSON
export and packaged as `BYX V2 ROUND`. Its source, four OTF files and preview
are under `font-releases/BYX-V2-ROUND/`. The ZIP at
`font-releases/BYX-V2-ROUND-family.zip` also includes an importable setting JSON
and the preview. These remain local and are excluded from Git.

| Setting | Shape | Point size | Corner radius | Fillet radius | Module weights (R/B/EB/H) | Tracking (R/B/EB/H) |
| --- | --- | --- | --- | --- | --- | --- |
| 05 | Square | 1.00 | inactive | 0.50 | 1.10 / 1.25 / 1.40 / 1.55 | 0.30 / 0.45 / 0.60 / 0.75 |
| V2-ROUND | Round | 1.20 | 0.20 | 0.50 | 1.10 / 1.25 / 1.40 / 1.55 | 1.00 / 1.18 / 1.36 / 1.54 |

Both use the saved 5×7 skeletons and fillet connections. Existing browser saves
are not replaced by packaging. To export through the app, reload the local page,
load the intended saved setting, then use the current OTF or four-weight ZIP
button. Browser-generated family names include a timestamp; the delivered local
packages use the explicit family names above.

`npm test` covers geometry, storage/UI regressions, exported naming/style bits,
and raster silhouette comparisons of all 164 glyphs across four weights.
`node scripts/check-export.cjs <settings-json>` checks a specific saved design.
The raster review uses a native font renderer, but does not establish behavior
in every design application. These are static experimental weights, not
individually optically corrected masters; Hangul and kerning are not included.

Both saved designs passed all 656 glyph comparisons. The maximum pixel mismatch
was 2.10% for setting 05 and 0.15% for V2-ROUND at the test resolution. The ZIP
download button still requires an end-to-end browser check. See the
[current handoff](STATUS_2026-12-02.md) for remaining validation and deployment work.
