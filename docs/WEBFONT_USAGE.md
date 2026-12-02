# BYX GRID 웹사이트 적용

## 배포 파일

`font-releases/BYX-GRID-21-family.zip`의 WOFF2와 CSS를 사용합니다. Windows 설치용 ZIP은 PC용 OTF만 포함하므로 웹 배포에는 전체 패키지가 필요합니다. 방문자의 PC에 폰트를 설치할 필요는 없습니다.

| 패키지 폴더 | CSS font-family |
|---|---|
| `Regular/web` | `BYX GRID` |
| `Round/web` | `BYX GRID Round` |
| `Ultra-Round/web` | `BYX GRID Ultra Round` |

각 패밀리는 ExtraLight 200, Light 300, Regular 400, Medium 500, Bold 700, ExtraBold 800, Heavy 900을 제공합니다. 600은 포함하지 않습니다. 한글은 LINE Seed KR 원본을 결합했으며 모서리 변형은 BYX 글자에만 적용합니다. 한글 원본은 Thin/Regular/Bold 세 두께이므로 일곱 스타일 모두 한글 모양이 다른 것은 아닙니다.

## 파일 배치와 CSS

Round 예시: `Round/web` 폴더의 `fonts.css`와 WOFF2 파일을 웹사이트의 정적 경로 `/fonts/byx-grid/`에 복사합니다. CSS와 폰트의 상대 위치를 유지합니다. `OFL.txt`도 함께 배포합니다.

```html
<link rel="stylesheet" href="/fonts/byx-grid/fonts.css">
```

```css
/* 적용 범위에 맞게 선택 */
.byx-heading {
  font-family: 'BYX GRID Round', sans-serif;
  font-weight: 700;
}

/* 전체 적용을 선택한 경우 */
body {
  font-family: 'BYX GRID Round', sans-serif;
  font-weight: 400;
}
```

동봉 CSS는 각 굵기의 `@font-face`와 `font-display: swap`을 포함합니다. 서로 다른 모서리 패밀리를 함께 사용하면 별도 하위 폴더에 각각 업로드하고 CSS를 각각 연결합니다. 실제로 필요한 굵기만 사용할 수도 있습니다. 이 경우 남긴 WOFF2에 해당하는 `@font-face`만 유지합니다.

## BYX 웹사이트 연결

대상 저장소는 `keruk01-cmd/byx_website`입니다. 이전 조사에서 단일 `index.html`, 제목용 `--font-display`, 본문용 SUIT Variable 구조를 확인했습니다. 실제 변경 전에 최신 코드와 해당 저장소의 `AGENTS.md`를 다시 확인합니다.

제목 적용을 선택한다면 CSS 연결 후 해당 변수의 기존 선언을 다음과 같이 수정할 수 있습니다.

```css
:root {
  --font-display: 'BYX GRID Round', sans-serif;
}
```

변수를 실제로 사용하는 요소에만 적용됩니다. 제목·메뉴·본문·슬롯머신 로고 중 적용 범위와 모서리 스타일은 아직 확정하지 않았습니다. 이 문서는 적용 안내이며 운영 사이트를 변경하거나 배포하지 않았습니다.

## 적용 후 확인

- 개발자 도구 Network에서 CSS와 WOFF2가 정상 응답하는지 확인합니다.
- 영문·숫자·한글과 필요한 굵기가 실제 BYX GRID로 렌더링되는지 확인합니다.
- 데스크톱과 모바일에서 긴 제목, 메뉴 줄바꿈, 버튼 폭, 로고 정렬을 확인합니다.
- 새 버전은 폴더나 파일 URL을 변경하여 이전 캐시와 구분합니다.

생성물과 개인 설정은 Git에서 제외됩니다. 저장소 clone만으로 폰트 파일이 생기지 않으므로 전달한 전체 ZIP에서 파일을 가져와야 합니다. 재생성과 라이선스 기록은 [OTF 패키지 문서](OTF_EXPORT.md)를 참고하세요.

## Windows 일괄 설치

PC 설치용은 `font-releases/BYX-GRID-Windows-Installer.zip`입니다. 전체 압축 해제 후 `Install.cmd`를 실행하면 현재 Windows 사용자 계정에 21종을 등록합니다. 관리자 권한은 필요하지 않습니다. 설치 후 디자인 프로그램을 다시 실행합니다.

```powershell
python -B grid-lab/scripts/build-grid-installer.py
powershell.exe -NoProfile -ExecutionPolicy Bypass -File font-releases/BYX-GRID-Windows-Installer/Install.ps1 -VerifyOnly
```

빌드에는 기존 `BYX-GRID-21` 결과물이 필요합니다. `-VerifyOnly`는 21개 파일의 SHA-256을 검사하며 설치하지 않습니다. 패키지 생성·ZIP 무결성·검증 모드는 확인했으며 실제 Windows 폰트 설치는 수행하지 않았습니다.
