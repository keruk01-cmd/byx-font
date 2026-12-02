"""Rename the verified 21-font package without changing glyphs or metrics."""
import sys, json, hashlib, shutil
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0,str(Path('.local/font-build-deps').resolve()))
from fontTools.ttLib import TTFont

source=Path('font-releases/BYX-08-KR-21')
output=Path('font-releases/BYX-GRID-21')
names={'Regular':('BYX GRID','BYXGRID'),'Round':('BYX GRID Round','BYXGRIDRound'),'Ultra Round':('BYX GRID Ultra Round','BYXGRIDUltraRound')}
manifest=json.loads((source/'manifest.json').read_text(encoding='utf8'))
output.mkdir(parents=True,exist_ok=True)

def rename(record):
    family,prefix=names[record['corner']]
    style=record['style']
    font=TTFont(source/record['folder']/record['file'],recalcTimestamp=False)
    original=TTFont(source/record['folder']/record['file'])
    ps=prefix+'-'+style
    identity={1,2,3,4,5,6,16,17,18,21,22,25}
    font['name'].names=[n for n in font['name'].names if n.nameID not in identity]
    values={1:family if style in ('Regular','Bold') else family+' '+style,
            2:'Bold' if style=='Bold' else 'Regular',3:'1.002;BYX;'+ps,
            4:family+' '+style,5:'Version 1.002',6:ps,16:family,17:style}
    for key,value in values.items():
        for platform,encoding,language in [(3,1,0x409),(0,4,0),(1,0,0)]:
            font['name'].setName(value,key,platform,encoding,language)
    cff=font['CFF '].cff
    cff.fontNames=[ps]
    cff.topDictIndex[0].FamilyName=family
    cff.topDictIndex[0].FullName=family+' '+style
    font['head'].fontRevision=1.002
    folder=output/record['folder']
    folder.mkdir(parents=True,exist_ok=True)
    dest=folder/(ps+'.otf')
    font.save(dest)
    result=TTFont(dest,checkChecksums=2)
    assert result.getBestCmap()==original.getBestCmap()
    assert result['hmtx'].metrics==original['hmtx'].metrics
    assert result['vmtx'].metrics==original['vmtx'].metrics
    a=original['CFF '].cff.topDictIndex[0].CharStrings
    b=result['CFF '].cff.topDictIndex[0].CharStrings
    for glyph in original.getGlyphOrder():
        assert a[glyph].bytecode==b[glyph].bytecode,glyph
    assert result['name'].getDebugName(16)==family
    assert result['name'].getDebugName(6)==ps
    assert result['OS/2'].usWeightClass==record['weight']
    result.flavor='woff2'
    web=folder/'web'
    web.mkdir(exist_ok=True)
    result.save(web/(ps+'.woff2'))
    wf=TTFont(web/(ps+'.woff2'))
    assert wf['name'].getDebugName(16)==family
    assert wf.getBestCmap()==original.getBestCmap()
    item={**record,'family':family,'file':dest.name,'sha256':hashlib.sha256(dest.read_bytes()).hexdigest(),'renamedFrom':record['file'],'renameGlyphsUnchanged':True}
    print(ps+' verified',flush=True)
    return item

with ThreadPoolExecutor(max_workers=3) as pool:
    records=list(pool.map(rename,manifest['fonts']))
manifest.update(version='1.002',displayName='BYX GRID',fonts=records)
(output/'manifest.json').write_text(json.dumps(manifest,indent=2),encoding='utf8')
plan=json.loads((source/'build-plan.json').read_text(encoding='utf8'))
plan['displayName']='BYX GRID'
for family in plan['families']:
    family['family'],family['prefix']=names[family['corner']]
(output/'build-plan.json').write_text(json.dumps(plan,indent=2),encoding='utf8')
for file in ['OFL.txt','fillet-detail.png','fillet-verification.json','latin-verification.json','sources/setting-08.json']:
    dest=output/file
    dest.parent.mkdir(parents=True,exist_ok=True)
    shutil.copyfile(source/file,dest)
for family in plan['families']:
    dest=output/family['folder']/'sources'
    dest.mkdir(exist_ok=True)
    shutil.copyfile(source/family['folder']/'sources/variants.json',dest/'variants.json')
print('All 21 fonts renamed; every glyph and metric unchanged.',flush=True)
