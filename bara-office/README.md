# 바라 비서실 (Bara Office)

바라님의 하루를 한 장에 모은 모바일 브리핑 대시보드.
매일 06:17 브리핑이 `data/dashboard.json`만 갱신하면 화면이 자동으로 새로 채워집니다.

**🔒 비공개 전환 (2026-12-23)**: 개인 계정 목록(`data/accounts.json`)·일일 브리핑(`data/dashboard.json`)·질환 가이드 PDF(`assets/works/cancer-guide/endometrial_cancer_guide.pdf`)는 공개 저장소에 올리지 않고 로컬(`apps/bara-office/`, 백업 `state/bara-office-private/20261223/`)에만 보관합니다. 배포 화면에는 "🔒 비공개 전환됨 (로컬 보관)" 안내만 표시됩니다. 다시 공개하지 말 것.

- 라이브: https://naongnabi.github.io/bara-office/
- 배포 위치: `naongnabi/naongnabi.github.io` 저장소의 `bara-office/` 폴더
  (깃허브 연동에 저장소 생성 권한이 없어 별도 저장소 대신 같은 주소가 나오는 이 경로를 씁니다)
- 배포: 작업 폴더 `apps/bara-office`에서 `sh publish.sh` → 사이트 저장소로 복사·푸시

## 구조
- `index.html` 화면 뼈대 (PWA 메타·서비스 워커 등록)
- `style.css` 디자인
- `app.js` 렌더링 (탭·카드·이미지 확대/저장)
- `sw.js` 서비스 워커 (홈 화면 앱처럼 열리게)
- `data/dashboard.json` 오늘의 브리핑 데이터 (여기만 갱신하면 화면 반영) — **🔒 2026-12-23 비공개 전환**: 로컬에만 보관, 공개 저장소 추적 제외. 배포본에서는 404라 `app.js`가 "🔒 브리핑은 보안을 위해 비공개 전환됨 (로컬 보관)" 안내 탭을 보여준다.
- `data/accounts.json` 사이트별 아이디·연결 방식 목록 + 수익화 구글 시트 링크 (`아이디·시트` 탭, 2026-12-01 추가 → **2026-12-23 비공개 전환**: 공개 저장소에 올리지 않고 로컬에만 보관. 배포 화면에는 "비공개 전환됨" 안내만 표시)
- `assets/` 비서실 일러스트, 메리츠 자료 이미지(원본 + thumbs)
- `icons/` 홈 화면 아이콘, `manifest.json` PWA 설정

## 디자인 (2026-11-30 레드 톤 리뉴얼)
- 테마: 따뜻한 체리 레드(`#D6223C`) + 코랄 포인트(`#E2603F`) + 로즈·크림 배경(`#FFF7F4`). 색은 `style.css`의 `:root` 변수 안에서만 바꾼다.
- 상단 일러스트 `assets/office-hero.webp`(1254²)·`office-hero-720.webp`(720²): 바라 캐릭터(높은 똥머리·잔머리·베이지 니트)가 노트북 앞에 앉고, 러그에 나옹이(회색 러시안블루)·나비(삼색)가 나란히 쉬는 레드 톤 3D 아이소메트릭 방. 원본은 `work/bara-office-red/`.
- 아이콘 `icons/icon-192·512.png`, `icons/apple-touch-icon.png`, `favicon.png`: 같은 바라 캐릭터 얼굴(레드 그라데이션 배경).
- `manifest.json`의 `theme_color`는 `#D6223C`, `background_color`는 `#FFF7F4`.
- **캐시 주의**: `style.css`·`app.js`·이미지·`manifest.json`을 고치면 `index.html`의 `?v=` 값을 **한꺼번에 올리고**, `sw.js`의 `CACHE` 이름도 함께 올린다(안 그러면 홈 화면 앱이 옛 파일을 계속 쓴다).

## 데이터 갱신 규칙
- 파일 안에 개인정보(실명·연락처·주소·계좌·병원/질병명)를 넣지 않습니다. 숫자 요약만.
- `version`(ISO 시각)과 `updatedLabel`(화면 표기)을 함께 갱신합니다.
- 카드 종류: `dday`(날짜만 주면 D-n 자동 계산) · `kpis` · `gallery` · `list` · `timeline`
- 이미지 카드는 `{"type":"gallery","items":[{"thumb":…,"full":…,"title":…,"caption":…}]}` 형태로 추가합니다.

## 아이디·시트 탭 (`data/accounts.json`, 2026-12-01 추가)
- **🔒 2026-12-23 비공개 전환**: 개인 계정 아이디·이메일 목록이 담긴 `data/accounts.json`은 공개 저장소(`naongnabi/naongnabi.github.io`·`naongnabi/onen1-deuktem`) 추적에서 제거하고 `.gitignore`로 다시 올라가지 않게 막았다. `publish.sh`도 이 파일을 복사·푸시하지 않는다(라이브 클론에 남아 있으면 삭제). 원본은 로컬 `apps/bara-office/data/accounts.json`(백업 `state/bara-office-private/`)에만 보관한다.
- 배포된 화면에서는 `data/accounts.json`이 404라 `아이디·시트` 탭이 **"🔒 보안을 위해 비공개 전환됨 (로컬 보관)"** 안내 카드만 보여준다. 로컬에 파일이 있을 때만 예전처럼 아이디 목록이 보인다.
- **다시 공개하지 말 것**: 비밀번호·인증번호·카드·전화번호·주소가 없어도 이메일·아이디가 개인정보이므로 공개 주소(또는 다른 이름의 공개 파일)로 옮기지 않는다.
- `dashboard.json`과 **별도 파일**입니다. 아침 브리핑이 `dashboard.json`을 통째로 다시 써도 이 탭은 그대로 남습니다. 두 파일을 합치지 마세요.
- 구조: `sheet`(시트 제목·링크·연동 계정·탭 이름·자동 누적 문구) + `groups[]`(카테고리별 `{id, emoji, title, items[]}`) + `count` + `notice`.
- 항목: `{name, host, url, id, note}`. `url`은 그 사이트의 공식 주소(예: `https://kmong.com/`). 간편로그인처럼 실제 입력값이 다른 경우 `copy`에 복사할 값을 넣고 `method: true`를 준다(예: G마켓 = 네이버 간편로그인, `copy: "allmine1981"`).
- 화면: 사이트명이나 `🔗 열기` 버튼을 누르면 `url`이 **새 탭**(`target="_blank" rel="noopener noreferrer"`)으로 열린다. 아이디를 누르거나 `복사` 버튼을 누르면 클립보드에 복사되고 하단 토스트가 뜬다. 맨 위 검색창은 사이트명·도메인·아이디로 실시간 필터.
- `url`은 반드시 실제로 열리는 공식 주소만 넣는다(추측 금지). 항목을 추가하면 `url`도 함께 넣고 `count`도 맞춘다.
- **보안**: 사이트명·로그인 아이디·연결 방식·용도 메모·시트 링크만 넣는다. **비밀번호·TOTP·카드·전화번호·주소·실명은 절대 넣지 않는다** (공개 주소임). 아이디를 추가·삭제하면 `count`도 함께 맞춘다.

## 🎨 작업물 보관함 탭 (`data/works.json`, 2026-12-03 추가)
- 지금까지 만든 이모티콘·인스타툰·책·스톡·굿즈·공모전 작업물을 한 화면에서 보고 크게 보는 탭. `dashboard.json`·`accounts.json`과 **별도 파일**이라 아침 브리핑이 매일 갱신돼도 그대로 남습니다.
- 구조: `categories[]`(칩) + `items[]`. 항목 하나가 카드 하나이고, 값은 아래와 같습니다.
  - `id`, `cat`(emoji·webtoon·book·stock·contest), `title`, `desc`, `platform`, `status`, `tone`(win·wait·run), `date`, `tags[]`
  - `thumb`·`cover`: 1:1 카드 썸네일 경로(`assets/works/<id>/…webp`)
  - `images[]`: `{src, thumb, caption}` — 모달에서 큰 이미지 + 썸네일 띠로 넘겨 봄
  - `pdfs[]`: `{label, href, size}` — 모달에서 새 창 열기·저장. 유료 책 4종(KDP 학습플래너 32p·시니어 퍼즐 내지 108p·크몽 학습플래너 32p·크몽 워크시트 136p)도 **전체 PDF 원본**을 그대로 올린다(2026-12-03 바라님 선택). 공개 주소라 URL만 알면 받아갈 수 있다는 점은 알고 진행한 결정이니, 빌드 스크립트에서 `"sample"`(4장 미리보기)을 다시 붙이지 말 것.
  - `link`: `{label, href}` — 상품·스토어 바로가기, `note` — 한 줄 메모
- 이미지 규칙: 카드 썸네일 360px·큰 이미지 820px WebP(q78), 세트물 커버는 1,400px 격자 시트. 원본 원본은 만들지 않는다(공개 주소라 용량·개인정보 주의).
- 다시 만들 때: `work/bara-works/build_works.py`가 원본 경로 목록을 갖고 `assets/works/`와 `data/works.json`을 통째로 다시 씁니다. 원본을 옮기면 이 스크립트의 경로만 고치면 됩니다.
- 개인정보(주민번호·계좌·주소·전화번호·비밀번호)가 들어간 파일은 올리지 않습니다. 메리츠 학습자료는 `meritz-box`로 분리되어 여기에 넣지 않습니다.
- **🔒 2026-12-23 비공개 전환**: `cancer-guide`(전자책 「어쩌다 암 환자, 1,700만 원짜리 생존기」)의 PDF 원본 `assets/works/cancer-guide/endometrial_cancer_guide.pdf`는 공개 저장소 추적에서 제거하고 로컬에만 보관합니다. `works.json`의 해당 항목은 표지·설명만 남기고 PDF 링크를 빼고 `note`에 "🔒 가이드 PDF 원본은 보안을 위해 비공개 전환됨 (로컬 보관)" 안내를 붙였습니다. `work/bara-works/build_works.py`의 `pdfs`에도 다시 넣지 마세요(빌드하면 공개 링크가 다시 생깁니다).

## 🔒 비공개 파일 (공개 저장소 제외)
- 대상: `data/accounts.json` · `data/dashboard.json` · `assets/works/cancer-guide/endometrial_cancer_guide.pdf` (예전 사본 `bara-office/dashboard.json`도 제거)
- 공개 저장소(`naongnabi/naongnabi.github.io`·`naongnabi/onen1-deuktem`)의 `.gitignore`와 `publish.sh` tar 제외·푸시 전 가드로 다시 올라가지 않게 막았습니다.
- 원본은 삭제하지 않고 `apps/bara-office/`와 `state/bara-office-private/20261223/`(권한 700/600)에 백업합니다.
- 프런트엔드는 404를 받으면 에러 화면 대신 안내 카드를 보여줍니다(`app.js`의 `briefingPrivateSection`·`accountsPrivateSection`).
- 커밋 히스토리에는 남아 있음(force push 안 함) — 완전 삭제는 별도 승인 필요.
