"""Build a current-user Windows installer ZIP without installing fonts."""
import hashlib
import json
from pathlib import Path
import shutil
import zipfile

root = Path(__file__).resolve().parents[2]
source = root / 'font-releases/BYX-GRID-21'
output = root / 'font-releases/BYX-GRID-Windows-Installer'
templates = Path(__file__).parent / 'windows-font-installer'
fonts = sorted(source.glob('*/*.otf'))
assert len(fonts) == 21
(output / 'Fonts').mkdir(parents=True, exist_ok=True)
entries = []
for font in fonts:
    shutil.copy2(font, output / 'Fonts' / font.name)
    prefix, style = font.stem.split('-')
    family = {'BYXGRID': 'BYX GRID', 'BYXGRIDRound': 'BYX GRID Round',
              'BYXGRIDUltraRound': 'BYX GRID Ultra Round'}[prefix]
    entries.append(dict(file=font.name, name=family + ' ' + style,
                        sha256=hashlib.sha256(font.read_bytes()).hexdigest()))
(output / 'fonts.json').write_text(json.dumps(entries, indent=2), encoding='utf-8')
for name in ('Install.cmd', 'Install.ps1'):
    text = (templates / name).read_text(encoding='utf-8')
    (output / name).write_bytes(text.replace('\n', '\r\n').encode('utf-8-sig' if name.endswith('.ps1') else 'ascii'))
for name in ('OFL.txt', 'README-KO.txt'):
    shutil.copy2(source / name, output / name)
(output / '설치 안내.txt').write_text('''BYX GRID — Windows 21종 일괄 설치

1. ZIP 파일을 먼저 모두 압축 해제하세요.
2. 압축 해제한 폴더에서 Install.cmd를 더블 클릭하세요.
3. Installed all 21 BYX GRID fonts 문구가 나오면 설치 완료입니다.
4. 사용 중인 디자인 프로그램을 종료하고 다시 여세요.

Windows 10/11용이며 관리자 권한 없이 현재 사용자 계정에 설치됩니다.
BYX GRID / BYX GRID Round / BYX GRID Ultra Round, 각각 7가지 굵기입니다.
같은 버전을 다시 실행해도 파일을 중복 생성하지 않습니다.
다른 버전의 폰트를 사용 중이라 교체가 실패하면 관련 프로그램을 닫고 재실행하세요.
삭제는 Windows 설정 > 개인 설정 > 글꼴에서 BYX GRID를 검색해 진행할 수 있습니다.
기존 BYX 08 KR 등 다른 이름의 폰트는 삭제하지 않습니다.

폰트 라이선스와 원본 저작권은 동봉한 OFL.txt, README-KO.txt를 참고하세요.
''', encoding='utf-8-sig')
archive = output.with_suffix('.zip')
with zipfile.ZipFile(archive, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    for file in sorted(output.rglob('*')):
        if file.is_file():
            z.write(file, output.name + '/' + file.relative_to(output).as_posix())
with zipfile.ZipFile(archive) as z:
    assert z.testzip() is None
    assert sum(n.endswith('.otf') for n in z.namelist()) == 21
    for entry in entries:
        data = z.read(output.name + '/Fonts/' + entry['file'])
        assert hashlib.sha256(data).hexdigest() == entry['sha256']
print(f'Verified 21 fonts and ZIP integrity: {archive} ({archive.stat().st_size:,} bytes)')
