"""Merge BYX into the original LINE Seed CFF without rebuilding Korean outlines.

Run from repo root, with fonttools and brotli installed in .local/font-build-deps.
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path('.local/font-build-deps').resolve()))
import json, hashlib
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import RecordingPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.cffLib import FontDict, PrivateDict
from fontTools.misc.psCharStrings import T2CharString

OUT = Path('font-releases/BYX-KR-Round')
SOURCE = Path('.local/line-seed-source/LINE_SeedKR_2023.09.06/OTF')
FAMILY = 'BYX KR Round'

def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def outline(font, name):
    p = RecordingPen()
    font.getGlyphSet()[name].draw(p)
    # The Type2 pen may omit zero-length segments; their removal is exact.
    result, current = [], None
    for op, points in p.value:
        if op in ('lineTo', 'curveTo') and all(pt == current for pt in points):
            continue
        if op == 'lineTo' and len(result) >= 2 and result[-1][0] == 'lineTo' and result[-2][1]:
            a, b, c = result[-2][1][-1], current, points[-1]
            u, v = (b[0]-a[0],b[1]-a[1]), (c[0]-b[0],c[1]-b[1])
            if u[0]*v[1] == u[1]*v[0] and u[0]*v[0]+u[1]*v[1] >= 0:
                result.pop()
        result.append((op,points))
        if points:
            current = points[-1]
        elif op == 'closePath':
            current = None
    return result

def build(style, weight, output=OUT, family=FAMILY, ps_prefix='BYXKRRound'):
    output = Path(output)
    donor = SOURCE / ('LINESeedKR-Th.otf' if weight <= 300 else 'LINESeedKR-Rg.otf' if weight <= 500 else 'LINESeedKR-Bd.otf')
    font, original = TTFont(donor), TTFont(donor)
    latin = TTFont(output / 'sources' / f'BYX-Latin-{style}.otf')
    assert font['head'].unitsPerEm == latin['head'].unitsPerEm == 1000
    top = font['CFF '].cff.topDictIndex[0]
    latin_top = latin['CFF '].cff.topDictIndex[0]
    assert not latin['CFF '].cff.GlobalSubrs and not getattr(latin_top.Private,'Subrs',[])
    # Preserve BYX Type2 bytecode in a separate private dictionary, avoiding
    # drawing-pen simplification of coincident or collinear curve segments.
    latin_fd = FontDict()
    latin_fd.Private = PrivateDict()
    latin_fd.Private.rawDict = dict(latin_top.Private.rawDict)
    latin_fd_index = len(top.FDArray)
    top.FDArray.append(latin_fd)
    cmap, replacement = font.getBestCmap(), latin.getBestCmap()
    original_order = font.getGlyphOrder()[:]
    vertical = font['vmtx'].metrics if 'vmtx' in font else None
    order = original_order[:]
    touched = set()
    for code, latin_name in replacement.items():
        name = cmap.get(code)
        if name is None:
            name = f'cid{len(order):05d}'
            order.append(name)
            index = len(top.CharStrings.charStringsIndex)
            top.CharStrings.charStrings[name] = index
            top.CharStrings.charStringsIndex.append(None)
            top.FDSelect.gidArray.append(0)
            top.charset.append(name)
            cmap[code] = name
        glyph_index = order.index(name)
        top.FDSelect.gidArray[glyph_index] = latin_fd_index
        private = latin_fd.Private
        width, lsb = latin['hmtx'][latin_name]
        source_cs = latin_top.CharStrings[latin_name]
        if source_cs.bytecode is None:
            source_cs.compile()
        cs = T2CharString(bytecode=source_cs.bytecode,private=private,globalSubrs=font['CFF '].cff.GlobalSubrs)
        top.CharStrings[name] = cs
        font['hmtx'][name] = (width, lsb)
        if vertical is not None:
            bounds = BoundsPen(latin.getGlyphSet())
            latin.getGlyphSet()[latin_name].draw(bounds)
            origin = font['VORG'].VOriginRecords.get(name,font['VORG'].defaultVertOriginY) if 'VORG' in font else 880
            vertical[name] = (vertical.get(name,(1000,0))[0],origin - (bounds.bounds[3] if bounds.bounds else 0))
        for table in font['cmap'].tables:
            if table.isUnicode() and (table.format in (12, 13) or code <= 0xFFFF):
                table.cmap[code] = name
        touched.add(name)
    font.setGlyphOrder(order)
    top.CIDCount = len(order)
    font['maxp'].numGlyphs = len(order)
    # Donor shaping has only Latin/Cyrillic/Greek/DFLT liga/calt/frac/locl/kern.
    # Do not let those features substitute donor Latin for the BYX outlines.
    for tag in ('GSUB', 'GPOS', 'DSIG'):
        if tag in font:
            del font[tag]
    # Preserve source credit/license records; replace all identity records.
    identity_ids = {1, 2, 3, 4, 5, 6, 16, 17, 18, 21, 22, 25}
    font['name'].names = [n for n in font['name'].names if n.nameID not in identity_ids]
    linked = style in ('Regular', 'Bold')
    legacy_family = family if linked else family + ' ' + style
    ps = ps_prefix + '-' + style
    names = {1:legacy_family, 2:'Bold' if style == 'Bold' else 'Regular',
             3:'1.001;BYX;' + ps, 4:family + ' ' + style, 5:'Version 1.001',
             6:ps, 16:family, 17:style,
             0:'LINE Seed KR: © LY Corporation. BYX Latin outlines and integration: BYX contributors, 2026.',
             10:'BYX Latin and symbols combined with unmodified LINE Seed KR outlines. Independent derivative; not an official LINE product.',
             13:'Licensed under the SIL Open Font License, Version 1.1. See OFL.txt.',
             14:'https://openfontlicense.org'}
    for name_id, value in names.items():
        for platform, encoding, language in [(3,1,0x409), (0,4,0)]:
            font['name'].setName(value,name_id,platform,encoding,language)
    font['CFF '].cff.fontNames = [ps]
    top.FamilyName = family
    top.FullName = family + ' ' + style
    top.Weight = style
    top.Notice = names[0]
    font['OS/2'].usWeightClass = weight
    font['OS/2'].fsSelection = (font['OS/2'].fsSelection & ~0x61) | (0x20 if style == 'Bold' else 0x40)
    font['OS/2'].fsType = 0
    font['head'].macStyle = 1 if style == 'Bold' else 0
    font['head'].fontRevision = 1.001
    # Keep original vertical metrics; expand only if the BYX descenders need it.
    font['hhea'].ascent = max(font['hhea'].ascent, latin['hhea'].ascent)
    font['hhea'].descent = min(font['hhea'].descent, latin['hhea'].descent)
    font['OS/2'].usWinAscent = max(font['OS/2'].usWinAscent, latin['OS/2'].usWinAscent)
    font['OS/2'].usWinDescent = max(font['OS/2'].usWinDescent, latin['OS/2'].usWinDescent)
    dest = output / (ps + '.otf')
    font.save(dest)
    result = TTFont(dest, checkChecksums=2)
    assert result.getGlyphOrder()[:len(original_order)] == original_order
    outmap = result.getBestCmap()
    hangul = range(0xAC00, 0xD7A4)
    assert all(code in outmap for code in hangul)
    # Untouched charstrings (including hints) and metrics must survive byte-for-byte.
    src_cs, dst_cs = original['CFF '].cff.topDictIndex[0].CharStrings, result['CFF '].cff.topDictIndex[0].CharStrings
    preserved = 0
    for name in original_order:
        if name not in touched:
            assert src_cs[name].bytecode == dst_cs[name].bytecode, ('changed source outline',name)
            assert original['hmtx'][name] == result['hmtx'][name]
            if vertical is not None:
                assert original['vmtx'][name] == result['vmtx'][name]
            preserved += 1
    for code, name in replacement.items():
        source_cs = latin_top.CharStrings[name]
        if source_cs.bytecode is None:
            source_cs.compile()
        assert result['CFF '].cff.topDictIndex[0].CharStrings[outmap[code]].bytecode == source_cs.bytecode
        assert outline(result,outmap[code]) == outline(latin,name), ('changed BYX outline',code)
        assert result['hmtx'][outmap[code]] == latin['hmtx'][name]
    assert result['name'].getDebugName(16) == family
    assert result['OS/2'].usWeightClass == weight
    result.flavor = 'woff2'
    web = output / 'web' / (ps+'.woff2')
    web.parent.mkdir(exist_ok=True)
    result.save(web)
    wf = TTFont(web)
    assert wf.getBestCmap() == outmap
    record = dict(style=style,weight=weight,file=dest.name,sha256=digest(dest),
                  koreanSource=donor.name,koreanSourceSHA256=digest(donor),
                  hangulSyllables=11172,preservedGlyphs=preserved,byxCharacters=len(replacement))
    print(json.dumps(record),flush=True)
    return record

def main():
    records = [build(style,weight) for style,weight in [('Regular',400),('Bold',700),('ExtraBold',800),('Heavy',900)]]
    (OUT/'OFL.txt').write_bytes(Path('.local/LINE-Seed-OFL.txt').read_bytes())
    (OUT/'manifest.json').write_text(json.dumps(dict(family=FAMILY,version='1.001',
        sourceURL='https://seed.line.me/src/images/fonts/LINE_Seed_Sans_KR.zip',
        sourceZIP_SHA256=digest(Path('.local/LINE_Seed_Sans_KR.zip')),fonts=records),indent=2),encoding='utf8')
    print('4 OTF and 4 WOFF2 fonts created; Hangul and BYX preservation checks passed.')

if __name__ == '__main__':
    main()
