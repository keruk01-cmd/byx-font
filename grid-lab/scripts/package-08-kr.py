"""Build the prepared setting-08 families; reuse the verified CFF merger."""
import importlib.util, json
from pathlib import Path
spec = importlib.util.spec_from_file_location('kr', Path(__file__).with_name('package-kr.py'))
kr = importlib.util.module_from_spec(spec)
spec.loader.exec_module(kr)
root = Path('font-releases/BYX-08-KR-21')
plan = json.loads((root/'build-plan.json').read_text(encoding='utf8'))
records = []
for family in plan['families']:
    for variant in family['variants']:
        record = kr.build(variant['style'],variant['weight'],root/family['folder'],family['family'],family['prefix'])
        records.append(dict(**record,corner=family['corner'],family=family['family'],folder=family['folder'],state=variant['state']))
assert len(records) == 21
assert len({r['sha256'] for r in records}) == 21
(root/'OFL.txt').write_bytes(Path('.local/LINE-Seed-OFL.txt').read_bytes())
(root/'manifest.json').write_text(json.dumps(dict(version='1.001',setting=plan['settingName'],base=plan['base'],fonts=records),indent=2),encoding='utf8')
print('21 combined OTFs and WOFF2s verified.',flush=True)
