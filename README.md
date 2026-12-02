# BYX Font

최신 배포본은 세팅 08 기반 **BYX GRID 21종**입니다. BYX GRID·Round·Ultra Round에 각각 ExtraLight부터 Heavy까지 7가지 두께와 LINE Seed KR 한글을 포함합니다. OTF·WOFF2 전체 패키지와 Windows 일괄 설치 ZIP은 로컬 `font-releases/`에 보관합니다. [웹사이트 적용 및 일괄 설치 안내](docs/WEBFONT_USAGE.md), [최신 작업 상태](docs/STATUS_2026-12-02.md)를 참고하세요.

그리드 기반 BYX 전용 폰트를 설계하고, 형태를 비교하고, 글자 골격을 편집하는 실험실입니다.

## 실행

저장소를 내려받은 뒤 [grid-lab/dist/index.html](grid-lab/dist/index.html)을 브라우저에서 엽니다. 라이브러리가 포함되어 있어 설치나 인터넷 연결 없이 실행할 수 있습니다.

로컬 서버를 사용하려면:

```powershell
cd grid-lab
npm ci
npm start
```

브라우저에서 http://127.0.0.1:4173 을 엽니다.

## 현재 기능

- 실제 생성 폰트로 직접 타이핑하고, 영역 너비에 맞춰 자동 줄바꿈합니다.
- 3×4, 3×5, 4×6, 5×7, 6×9, 7×10, 8×12 그리드를 비교합니다.
- 굵기와 포인트 크기는 가로·세로에 함께 적용됩니다. 모든 슬라이더는 숫자를 직접 입력할 수 있습니다.
- 네모·둥근 네모·원, 연결 없음·접선 필렛·직선 연결을 지원합니다.
- 글자 윤곽 위의 24px 클릭 영역으로 포인트를 추가·제거합니다.
- 글자 좌우의 빈 열을 제외해 글자 폭을 계산합니다. 내부의 빈 열과 공백 문자는 유지합니다.
- 영문·숫자·문장부호·통화·수학·화살표·도형 등 164자를 지원합니다. 한글은 미지원입니다.
- 이름 붙인 세팅, 그리드별 편집 골격, 입력 문장을 저장하고 JSON으로 내보내거나 불러올 수 있습니다.
- 현재 형태를 정적 OTF 또는 SVG로 내보냅니다.
- OTF는 겹친 윤곽과 좌표 반올림 오차를 정리하며, Regular·Bold·ExtraBold·Heavy 4종을 ZIP으로 받을 수 있습니다.

## 폰트 패키지 현황

세팅 05를 1차 기준본으로 보관했고, V2-ROUND도 같은 방식으로 4종 패키지를 만들었습니다. 두 패키지의 원본 JSON·OTF·미리보기는 로컬 `font-releases/`에 있으며 Git에는 포함하지 않습니다. 굵기 생성 규칙과 검증 범위는 [OTF 내보내기](docs/OTF_EXPORT.md)를 참고합니다.

## 저장과 복원

브라우저 저장은 **프로필과 페이지 주소별로 분리**됩니다. 로컬 파일, localhost, 온라인 사이트 사이에서는 저장 목록이 자동 공유되지 않습니다.

다른 환경으로 이동하거나 중요한 세팅을 보관할 때는 **세팅 JSON 파일로 저장**을 사용합니다. JSON 불러오기는 현재 작업과 저장 목록을 파일 내용으로 교체합니다.

2026-12-01에 복구한 개인 세팅 3개는 로컬에 별도로 보관되어 있으며 GitHub에는 포함하지 않습니다. 해당 PC의 로컬 복구 파일이 있으면 첫 실행 시 자동 복원되고, 이후 작업은 덮어쓰지 않습니다. 자세한 동작은 [저장·복구 기록](docs/STORAGE_RECOVERY.md)을 참고합니다.

## 검증

```powershell
cd grid-lab
npm ci
npm test
```

63개 그리드·형태·연결 조합의 OTF 생성/재읽기, 필렛 접선, 글자 폭, DOM 입력·편집·저장·복원과 데이터 보호를 검사합니다. 내보내기 검사에서는 164자 × 4종의 윤곽, 폰트 이름·굵기 정보와 네이티브 렌더링도 확인합니다. 실제 브라우저의 화면 배치·IME·자동 줄바꿈 및 다운로드 버튼의 최종 동작은 추가 확인이 필요합니다.

## BYX 웹사이트 연결 상태

대상은 [keruk01-cmd/byx_website](https://github.com/keruk01-cmd/byx_website), 운영 주소는 https://byx-website.vercel.app 입니다.

**폰트 자동 생성·저장소 간 반영·운영 배포는 아직 연결하지 않았습니다.** 로컬 패키지 비교 후 웹사이트용 폰트와 적용 범위를 확정하여 진행합니다. [연동 계획](docs/WEBSITE_INTEGRATION.md)을 참고합니다.

## 문서

- [현재 작업 상태와 인수인계](docs/STATUS_2026-12-02.md)
- [OTF 내보내기와 패키지](docs/OTF_EXPORT.md)
- [저장·복구 기록](docs/STORAGE_RECOVERY.md)
- [BYX 웹사이트 연동 계획](docs/WEBSITE_INTEGRATION.md)
- [실험실 구현 상세](grid-lab/README.md)

Gridular와 Neue Pixel은 디자인 참고 자료입니다. 원본 폰트 파일은 배포하지 않으며 실험실의 기본 골격은 별도로 작성했습니다. 포함된 opentype.js의 라이선스는 [OPENTYPE-LICENSE.txt](grid-lab/dist/OPENTYPE-LICENSE.txt)에 있습니다.
윤곽 합치기와 ZIP 생성에 사용하는 라이브러리의 라이선스는 [PAPER-LICENSE.txt](grid-lab/dist/PAPER-LICENSE.txt), [FFLATE-LICENSE.txt](grid-lab/dist/FFLATE-LICENSE.txt)에 있습니다.
