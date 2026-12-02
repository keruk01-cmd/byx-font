// Run from repository root after prepare-08-package.cjs and package-08-kr.py.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {createCanvas,GlobalFonts}=require('@napi-rs/canvas');
const {fflate,opentype}=require('./export-runtime.cjs');
const root=path.resolve(process.argv[2]||'font-releases/BYX-08-KR-21');
const manifest=JSON.parse(fs.readFileSync(path.join(root,'manifest.json'),'utf8'));
const plan=JSON.parse(fs.readFileSync(path.join(root,'build-plan.json'),'utf8'));
const displayName=plan.displayName||'BYX 08 KR';
assert.equal(manifest.fonts.length,21);
const labels=['ExtraLight','Light','Regular','Medium','Bold','ExtraBold','Heavy'],corners=['Regular','Round','Ultra Round'];
const fonts=new Map(),outlineHashes=new Set();
for(const [i,f]of manifest.fonts.entries()){
 const bytes=fs.readFileSync(path.join(root,f.folder,f.file));
 assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),f.sha256);
 const font=opentype.parse(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength));
 // The donor retains Mac attribution records; merged identities are encoded
 // in the Windows/Unicode name tables used by modern font managers.
 assert.equal(font.names.windows.preferredFamily.en,f.family);
 assert.equal(font.names.windows.preferredSubfamily.en,f.style);
 assert.equal(font.tables.os2.usWeightClass,f.weight);
 for(let cp=0xac00;cp<=0xd7a3;cp++)assert(font.charToGlyphIndex(String.fromCodePoint(cp))>0);
 const outlines=[...'AaGg018'].map(c=>font.charToGlyph(c).path.commands);
 outlineHashes.add(crypto.createHash('sha256').update(JSON.stringify(outlines)).digest('hex'));
 const alias='BYX08Review'+i;
 assert(GlobalFonts.register(bytes,alias),'Native registration: '+f.file);
 fonts.set(f.corner+'/'+f.style,{...f,alias});
}
assert.equal(outlineHashes.size,21,'All 21 Latin designs must differ, not only their names.');
function background(ctx,w,h){ctx.fillStyle='#f4f5f0';ctx.fillRect(0,0,w,h);ctx.fillStyle='#20241f';}
function text(ctx,font,value,x,y){ctx.font=font;ctx.fillText(value,x,y);}
const sheet=createCanvas(1800,2370),ctx=sheet.getContext('2d');background(ctx,1800,2370);
text(ctx,'32px sans-serif',displayName+' / 3 corners × 7 weights',40,55);
text(ctx,'18px sans-serif','Setting 08 · size + fillet progression · ExtraLight: separate points',40,88);
corners.forEach((corner,col)=>{
 const x=col*600+35;
 text(ctx,'bold 25px sans-serif',corner.toUpperCase(),x,145);
 text(ctx,'17px sans-serif','Corner radius '+[0,20,50][col]+'%',x,177);
 labels.forEach((style,row)=>{
  const f=fonts.get(corner+'/'+style),y=230+row*300;
  ctx.fillStyle='#62675e';text(ctx,'18px sans-serif',style+' / '+f.weight,x,y);
  ctx.fillStyle='#20241f';
  text(ctx,`58px ${f.alias}`,'BYX Aa Gg',x,y+75);
  text(ctx,`45px ${f.alias}`,'0123456789',x,y+137);
  text(ctx,`30px ${f.alias}`,'새로운 공간 BYX 08',x,y+194);
  text(ctx,`18px ${f.alias}`,'한글과 English를 함께 씁니다.',x,y+232);
  ctx.strokeStyle='#ced2c8';ctx.beginPath();ctx.moveTo(x,y+258);ctx.lineTo(x+530,y+258);ctx.stroke();
 });
});
fs.writeFileSync(path.join(root,'preview-all-21.png'),sheet.toBuffer('image/png'));
for(const corner of corners){
 const detail=createCanvas(1500,2280),c=detail.getContext('2d');background(c,1500,2280);
 text(c,'32px sans-serif',fonts.get(corner+'/Regular').family+' / 7 weights',45,55);
 labels.forEach((style,row)=>{
  const f=fonts.get(corner+'/'+style),y=115+row*305;
  c.fillStyle='#62675e';text(c,'19px sans-serif',`${style} ${f.weight} / point ${f.state.size} / fillet ${f.state.bridge} / Hangul ${f.weight<=300?'Thin':f.weight<=500?'Regular':'Bold'}`,45,y);
  c.fillStyle='#20241f';text(c,`62px ${f.alias}`,'BYX 새로운 공간을 만드는 일',45,y+86);
  text(c,`43px ${f.alias}`,'Aa Bb Gg Qq 0123456789',45,y+155);
  text(c,`27px ${f.alias}`,'한글과 English를 한 폰트로. 공간의 가능성을 발견합니다.',45,y+215);
  text(c,`18px ${f.alias}`,'2026.12.02 / 서울 Seoul / 설계·공간·사람 / REGULAR MEDIUM BOLD',45,y+255);
 });
 const folder=corner.replace(/ /g,'-');
 fs.writeFileSync(path.join(root,folder,'preview.png'),detail.toBuffer('image/png'));
 const entries=manifest.fonts.filter(f=>f.corner===corner);
 const css=entries.map(f=>`@font-face {\n  font-family: '${f.family}';\n  src: url('./${f.file.replace('.otf','.woff2')}') format('woff2');\n  font-style: normal;\n  font-weight: ${f.weight};\n  font-display: swap;\n}`).join('\n\n');
 fs.writeFileSync(path.join(root,folder,'web/fonts.css'),css+'\n');
}
const readme=`${displayName} — 세팅 08 기준 21종 패키지

총 21종 = 모서리 3종 × 굵기 7종
모서리: Regular (네모, 0%) / Round (20%) / Ultra Round (50%)
굵기: ExtraLight 200 / Light 300 / Regular 400 / Medium 500 / Bold 700 / ExtraBold 800 / Heavy 900
모서리 Regular와 굵기 Regular는 별개의 구분입니다.

기준 데이터
세팅: ${plan.settingName} (${plan.settingId})
그리드 ${plan.base.grid}, 포인트 크기 ${plan.base.size}, 필렛 반경 ${plan.base.bridge},
기준 자간 ${plan.base.tracking}, 직선 연결 ${plan.base.straight?'켜짐':'꺼짐'}.
편집된 글자 골격은 세팅 08 그대로입니다. 크기·필렛은 요청한 아래 기준으로 변경했습니다.
ExtraLight: 포인트 0.6000 / 필렛 없음 / 직선 연결 끔 (포인트가 서로 떨어짐)
Light:      포인트 0.7500 / 필렛 0.65
Regular:    포인트 1.0000 / 필렛 0.50
Medium:     포인트 1.0875 / 필렛 0.45
Bold:       포인트 1.1750 / 필렛 0.40
ExtraBold:  포인트 1.2625 / 필렛 0.35
Heavy:      포인트 1.3500 / 필렛 0.30
굵기 배율은 모두 1.00입니다. Light 이상은 직선 연결을 유지합니다.
자간은 Regular 1.00에서 포인트 크기 증감만큼 함께 조절해 글자 사이 여백을 유지합니다.
모서리 변경은 BYX 영역에만 적용합니다. 한글 모양은 원본 그대로입니다.

한글 결합
ExtraLight, Light → LINE Seed KR Thin
Regular, Medium → LINE Seed KR Regular
Bold, ExtraBold, Heavy → LINE Seed KR Bold
LINE Seed KR에 없는 굵기를 인위적으로 만들지 않았습니다.
따라서 21종은 BYX 모서리·굵기 조합이며, 한글은 위의 원본 3굵기를 공유합니다.
영문·숫자·기존 BYX 지원 기호는 BYX, 한글 및 나머지 문자는 LINE Seed KR입니다.
한글 완성형 11,172자를 모두 지원합니다.

설치
1. ZIP 전체를 압축 해제합니다.
2. Regular, Round, Ultra-Round 폴더의 OTF 파일 각 7개, 총 21개를 설치합니다.
3. 사용 프로그램을 다시 열어 다음 패밀리를 선택합니다.
   ${plan.families.map(f=>f.family).join(' / ')}
4. 일부 프로그램에서는 ExtraLight, Light, Medium, ExtraBold, Heavy가 별도 패밀리로 표시됩니다.
   Regular와 Bold는 스타일 연결된 한 패밀리입니다.
기존 BYX 폰트를 삭제하거나 자동으로 설치하지 않습니다.

웹 사용
각 모서리 폴더의 web 폴더에 WOFF2 7개와 fonts.css가 들어 있습니다.
CSS와 WOFF2를 함께 배치한 뒤 해당 CSS를 불러오면 됩니다.

함께 제공하는 파일
preview-all-21.png: 전체 21종 비교
fillet-detail.png: 교차·대각선 연결부 확대 비교
각 모서리 폴더의 preview.png: 굵기별 한글·영문 혼합 문장
sources/setting-08.json: 실험실에 불러올 수 있는 세팅 08 원본
build-plan.json / manifest.json: 생성값, 원본 JSON SHA-256, 폰트별 검증 및 SHA-256
각 모서리 폴더의 sources/variants.json: 굵기별 설정
OFL.txt: 라이선스 전문

검증
총 21개의 서로 다른 BYX 윤곽, 이름·굵기·한글 수록, OTF/WOFF2 재읽기,
원본 한글 CFF 명령·폭 보존, BYX 윤곽·폭 보존, 네이티브 렌더링을 검사했습니다.
원본 라틴의 합자·대체·커닝 기능은 BYX 영문으로 통일하기 위해 제외했습니다.
개별 디자인 프로그램의 실제 설치·인쇄 검증은 포함하지 않습니다.

라이선스와 출처
LINE Seed KR: © LY Corporation.
Original design: LINE VX Design & Sandoll Inc & Dalton Maag Ltd.
공식 배포처: https://seed.line.me/index_kr.html
원본 ZIP: https://seed.line.me/src/images/fonts/LINE_Seed_Sans_KR.zip
원본 폴더 버전: LINE_SeedKR_2023.09.06 / 폰트 내부 Version 1.000.
BYX 영문 및 통합 작업: BYX contributors, 2026.
원본 제작사의 공식 제품이 아닌 독립적인 결합본입니다.
통합 폰트는 SIL Open Font License 1.1로 배포됩니다.
개인·상업적 디자인에 사용할 수 있으며 폰트 파일 자체의 단독 판매는 불가합니다.
재배포 시 저작권 안내와 OFL.txt를 함께 포함하세요.
`;
fs.writeFileSync(path.join(root,'README-KO.txt'),'\ufeff'+readme);
const files={};
function collect(folder,prefix=path.basename(root)+'/'){
 for(const e of fs.readdirSync(folder,{withFileTypes:true})){
  const p=path.join(folder,e.name),name=prefix+e.name;
  if(e.isDirectory())collect(p,name+'/');
  else if(!e.name.startsWith('BYX-Latin-'))files[name]=new Uint8Array(fs.readFileSync(p));
 }
}
collect(root);
assert.equal(Object.keys(files).filter(n=>n.endsWith('.otf')).length,21,'Ship exactly 21 installable fonts.');
assert.equal(Object.keys(files).filter(n=>n.endsWith('.woff2')).length,21);
const zip=fflate.zipSync(files,{level:6});
const dest=root+'-family.zip';fs.writeFileSync(dest,zip);
const check=fflate.unzipSync(zip);
assert.deepEqual(Object.keys(check).sort(),Object.keys(files).sort());
for(const name of Object.keys(files))assert.deepEqual(check[name],files[name]);
console.log(`Verified 21 distinct designs, 234612 Hangul coverage checks, native previews and ${Object.keys(files).length} ZIP entries. ${zip.length} bytes: ${dest}`);
