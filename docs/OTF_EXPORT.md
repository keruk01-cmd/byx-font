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

## BYX KR Round combined package

`font-releases/BYX-KR-Round-family.zip` combines the saved V2-ROUND design
with straight runs enabled and the official LINE Seed KR OTFs downloaded from
`https://seed.line.me/src/images/fonts/LINE_Seed_Sans_KR.zip`.
The independent family name is `BYX KR Round`, version 1.001.

Regular uses LINE Seed KR Regular. Bold, ExtraBold and Heavy all use the
unchanged LINE Seed KR Bold: only the BYX portion differs between those three
weights. No synthetic Korean weights or redesigned Korean contours are used.
All 164 BYX characters replace their donor counterparts (missing characters
are appended); other donor glyphs, including all 11,172 modern Hangul
syllables, retain their original CFF instructions and metrics.

The CFF merge retains donor glyph IDs, hinting and subroutines. Donor Latin
GSUB/GPOS features are removed so substitutions cannot replace the BYX Latin
with the donor's original ligatures. The donor has no Hangul-specific GSUB.
The output includes four OTFs, four WOFF2s and CSS, a native-rendered preview,
Korean installation notes, source settings and Latin outlines, the official
OFL text, and a manifest with input/output SHA-256 hashes. The combined fonts
are distributed under OFL 1.1 with the original attribution retained.

Rebuild from the repository root (requires the official extracted donor ZIP,
OFL.txt saved as `.local/LINE-Seed-OFL.txt`, and fonttools/brotli installed in
`.local/font-build-deps` or the Python environment):

```text
node grid-lab/scripts/prepare-kr-package.cjs
python -B grid-lab/scripts/package-kr.py
node grid-lab/scripts/review-kr-package.cjs
```

The build verifies the saved OTF's untouched donor charstrings and metrics,
exact BYX outlines (ignoring zero-length/redundant collinear segments), Korean
coverage, family names and weights, WOFF2 cmap preservation, native rendering,
and ZIP byte-for-byte round trips. Manual installation and application-specific
printing remain outside this validation. Packaging does not install fonts or
change browser settings.

## Setting 08: three corners and seven weights

`font-releases/BYX-08-KR-21-family.zip` is built from the explicitly saved
`세팅 08` entry in the user's `BYX-grid-settings (2).json`, ID `mx5gkw0k`.
The source JSON SHA-256 is
`3549705e2f1e20e55c86bfb0879af1b0ed3d287c5f580eac315cd072cc1e54ce`.
The baseline is 5×7, point size 1.20, weight 1.00, round .20, fillet .30,
tracking 1.00, and straight runs enabled. Edited skeletons are preserved.

Corner families are `BYX 08 KR Regular` (square, radius 0),
`BYX 08 KR Round` (radius .20), and `BYX 08 KR Ultra Round` (radius .50).
The diagonal fillet and straight-run settings are identical across the three.
Corner-family "Regular" is independent of weight "Regular".

The user's revised size/fillet schedule replaces the original five-weight
proposal. Every weight uses multiplier 1.00, so effective point diameter equals
the requested point size. ExtraLight disables both fillets and straight joins
to keep all points separated; Light and above retain straight joins.

| Weight | OpenType weight | Point size / fillet | Tracking | Unmodified Korean source |
| --- | --- | --- | --- | --- |
| ExtraLight | 200 | .6000 / none | .6000 | LINE Seed KR Thin |
| Light | 300 | .7500 / .65 | .7500 | LINE Seed KR Thin |
| Regular | 400 | 1.0000 / .50 | 1.0000 | LINE Seed KR Regular |
| Medium | 500 | 1.0875 / .45 | 1.0875 | LINE Seed KR Regular |
| Bold | 700 | 1.1750 / .40 | 1.1750 | LINE Seed KR Bold |
| ExtraBold | 800 | 1.2625 / .35 | 1.2625 | LINE Seed KR Bold |
| Heavy | 900 | 1.3500 / .30 | 1.3500 | LINE Seed KR Bold |

All 21 Latin designs are distinct. Korean shapes are shared between the
specified weights and do not receive corner modification or synthetic weight.
The delivered ZIP contains exactly 21 installable OTFs, plus 21 WOFF2s,
three CSS files, native-rendered comparison and fillet-detail images, source settings,
variant values, manifests, verification results and licensing/install notes.
Intermediate Latin-only OTFs stay local and are excluded from the delivery.

```text
node grid-lab/scripts/prepare-08-package.cjs "<settings-export.json>"
node grid-lab/scripts/check-08-latin.cjs
node grid-lab/scripts/review-08-fillets.cjs
python -B grid-lab/scripts/package-08-kr.py
node grid-lab/scripts/review-08-package.cjs
```

The 3,444 Latin glyph raster comparisons measure the exported silhouettes
against the unquantized source. The combined-font checks also validate the original Hangul instructions and
metrics, each variant's BYX outlines, name/weight metadata, complete modern
Hangul coverage and ZIP contents. Native preview inspection supplements these
checks; installation in individual design applications is not performed.

During this build, exact tangencies in Paper.js unions were found to leave
reversed internal contours in Ultra Round at size 1.00 (notably `&` and `X`).
Before union, components are expanded by one part per million about their
centers: less than .001 font units in this generator, below integer CFF
quantization. This resolves the ambiguous contacts without a visible stroke
change. All 21 exported Latin variants are also scanned for tangent turns
above 120 degrees between curves at least one font unit long. Detailed numeric
results accompany the package; these checks supplement visual inspection.

The CFF merger now assigns BYX a dedicated private dictionary and copies the
source Type2 bytecode directly. Both the BYX instructions and unmodified donor
instructions are verified byte-for-byte, avoiding drawing-pen simplification
of the BYX paths.

## Final family name: BYX GRID

At the user's request, the verified 21-font package is renamed to version
1.002 under `font-releases/BYX-GRID-21-family.zip`:

- Square corners: `BYX GRID`, files `BYXGRID-<weight>.otf`.
- Round corners: `BYX GRID Round`, files `BYXGRIDRound-<weight>.otf`.
- Ultra Round corners: `BYX GRID Ultra Round`, files `BYXGRIDUltraRound-<weight>.otf`.

`rename-grid-package.py` updates the OTF/WOFF2 family, style, full, PostScript,
unique and CFF names in Windows, Unicode and Macintosh records. Every glyph's
CFF bytecode, cmap and horizontal/vertical metrics are checked against the
previous 21-font build. Existing packages remain untouched.

```text
python -B grid-lab/scripts/rename-grid-package.py
node grid-lab/scripts/review-08-package.cjs font-releases/BYX-GRID-21
```

The review step regenerates comparison images, CSS, installation notes and
the ZIP using the renamed families, and verifies exactly 21 installable OTFs.
