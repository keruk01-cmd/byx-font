const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {createCanvas,GlobalFonts}=require('@napi-rs/canvas');
const {fflate,opentype}=require('./export-runtime.cjs');
const dir=path.resolve('font-releases/BYX-KR-Round');
const manifest=JSON.parse(fs.readFileSync(path.join(dir,'manifest.json'),'utf8'));
const canvas=createCanvas(1500,1620),ctx=canvas.getContext('2d');
ctx.fillStyle='#f4f5f0';ctx.fillRect(0,0,canvas.width,canvas.height);
ctx.fillStyle='#20241f';ctx.font='30px sans-serif';ctx.fillText('BYX KR Round / Korean + Latin',50,55);
const coverage='가나다라마바사아자차카타파하힣ㄱㄴㄷㅏㅑㅓ 0123456789 AaZz !?., ₩';
for(const [i,item]of manifest.fonts.entries()){
 const bytes=fs.readFileSync(path.join(dir,item.file));
 const font=opentype.parse(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength));
 for(const char of coverage)assert(font.charToGlyphIndex(char)>0,'Missing '+char);
 const name='BYXKRQA'+i;
 assert(GlobalFonts.register(bytes,name),'Native font registration failed');
 const top=110+i*365;
 ctx.fillStyle='#62675e';ctx.font='20px sans-serif';ctx.fillText(`${item.style} ${item.weight} / Hangul: LINE Seed KR ${i===0?'Regular':'Bold'}`,50,top);
 ctx.fillStyle='#20241f';ctx.font=`64px ${name}`;ctx.fillText('BYX 새로운 공간을 만드는 일',50,top+95);
 ctx.font=`48px ${name}`;ctx.fillText('가나다라마바사 0123456789',50,top+170);
 ctx.font=`28px ${name}`;ctx.fillText('한글과 English를 한 폰트로. 공간의 가능성을 발견합니다.',50,top+230);
 ctx.font=`18px ${name}`;ctx.fillText('2026.12.02 / 서울 Seoul / 설계·공간·사람 / 문의 hello@byx.kr',50,top+270);
 ctx.strokeStyle='#ced2c8';ctx.beginPath();ctx.moveTo(50,top+310);ctx.lineTo(1450,top+310);ctx.stroke();
}
fs.writeFileSync(path.join(dir,'preview.png'),canvas.toBuffer('image/png'));
const css=manifest.fonts.map(f=>`@font-face {\n  font-family: 'BYX KR Round';\n  src: url('./${f.file.replace('.otf','.woff2')}') format('woff2');\n  font-style: normal;\n  font-weight: ${f.weight};\n  font-display: swap;\n}`).join('\n\n')+"\n\n/* Apply: font-family: 'BYX KR Round', sans-serif; */\n";
fs.writeFileSync(path.join(dir,'web/BYX-KR-Round.css'),css);
const readme=`BYX KR Round v1.001 — 설치용 한글·영문 통합 패키지

구성
- 영문·숫자·BYX 지원 기호: 저장된 V2-ROUND + 직선 연결 개선 적용.
- 한글·나머지 문자: LINE Seed KR 원본. 한글 윤곽과 글자 폭을 변경하지 않았습니다.
- Regular: BYX Regular + LINE Seed KR Regular.
- Bold: BYX Bold + LINE Seed KR Bold. 먼저 비교하기 좋은 조합입니다.
- ExtraBold / Heavy: BYX 영문은 더 굵어지고, 한글은 LINE Seed KR Bold 그대로입니다.
  LINE Seed KR에 없는 한글 굵기를 인위적으로 만들지 않았습니다.
- 한글 완성형 11,172자 지원. 한글 입력 시 다른 폰트를 선택할 필요가 없습니다.

설치 (Windows)
1. ZIP을 먼저 압축 해제합니다.
2. 최상위 폴더의 OTF 파일 4개를 선택하고 우클릭 → 설치를 누릅니다.
3. 디자인 프로그램을 다시 열고 BYX KR Round를 선택합니다.
4. 일부 프로그램에서는 ExtraBold와 Heavy가 별도 패밀리 이름으로 표시됩니다.
   Regular/Bold는 스타일 연결된 한 패밀리입니다.
기존 BYX 패키지와 원본 LINE Seed를 대체하거나 자동 설치하지 않습니다.

웹 사용
web 폴더의 CSS와 WOFF2 파일을 함께 올리고 BYX-KR-Round.css를 불러옵니다.
font-family: 'BYX KR Round', sans-serif;

원본 및 제작 기록
- LINE Seed KR 공식 배포처: https://seed.line.me/index_kr.html
- 공식 다운로드: https://seed.line.me/src/images/fonts/LINE_Seed_Sans_KR.zip
- 원본 폴더 버전: LINE_SeedKR_2023.09.06 / 폰트 내부 Version 1.000.
- sources/BYX-settings.json: 실험실에서 불러올 수 있는 기준 세팅.
- sources/BYX-Latin-*.otf: 결합에 사용한 영문 폰트 (설치할 필요 없음).
- manifest.json: 굵기 대응·원본 및 결과물 SHA-256·검증 기록.
- preview.png: 실제 생성 폰트를 사용한 혼합 문장 미리보기.

검증 범위
한글 완성형 전체 수록, 원본 한글 등 미교체 글리프의 CFF 명령·폭 보존,
BYX 글리프 윤곽·폭 보존, OTF/WOFF2 재읽기, 네이티브 렌더링을 확인했습니다.
한글 원본에는 한글 전용 GSUB가 없으며, 원본 라틴의 합자·대체·커닝 기능은
BYX 글자가 원본 영문으로 바뀌는 것을 막기 위해 통합본에서 제외했습니다.
개별 디자인 프로그램에서의 실제 설치와 인쇄까지 검증한 것은 아닙니다.

라이선스 및 출처
LINE Seed KR: © LY Corporation.
Original design credits: LINE VX Design & Sandoll Inc & Dalton Maag Ltd.
BYX 영문 및 통합 작업: BYX contributors, 2026.
이 패키지는 원본 제작사의 공식 제품이 아닌 독립적인 결합본입니다.
통합 폰트는 SIL Open Font License 1.1로 배포됩니다. OFL.txt를 함께 보관하세요.
개인·상업적 디자인 작업에 사용할 수 있습니다. 폰트 파일 자체의 단독 판매는 불가합니다.
재배포 시 저작권 안내와 OFL 라이선스를 포함해야 합니다.
`;
fs.writeFileSync(path.join(dir,'README-KO.txt'),'\ufeff'+readme);
const files={};
function collect(folder,prefix='BYX-KR-Round/'){
 for(const entry of fs.readdirSync(folder,{withFileTypes:true})){
  const target=path.join(folder,entry.name),name=prefix+entry.name;
  if(entry.isDirectory())collect(target,name+'/');else files[name]=new Uint8Array(fs.readFileSync(target));
 }
}
collect(dir);
const zip=fflate.zipSync(files,{level:6}),dest=path.resolve('font-releases/BYX-KR-Round-family.zip');
fs.writeFileSync(dest,zip);
const unpacked=fflate.unzipSync(zip);
assert.equal(Object.keys(unpacked).length,Object.keys(files).length);
for(const name of Object.keys(files))assert.deepEqual(unpacked[name],files[name]);
console.log(`${Object.keys(files).length} files packaged and verified: ${dest} (${zip.length} bytes)`);
