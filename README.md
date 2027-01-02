# 오늘도득템 — 모바일 웹앱 (PWA)

[![첫선 Verified Debut](https://cheotseon.com/expo/verified/entry-mxlp9pbz-bdf18.svg)](https://cheotseon.com/expo/cert/CS-R1-E0038)

`@naong_nabi`(오늘도득템)의 **오늘의 특가 · 초대권 · 경품 퀴즈 · 앱테크** 큐레이션 앱입니다.

> **2026-12-18 바라님 지시** — `🎁 무료 체험단` 탭을 없애고 **`🎟️ 초대권` 탭(`/invite/`)** 으로 전면 교체했습니다.
> 사이트에는 일반 체험단(레뷰·리뷰노트·리뷰플레이스 등)을 싣지 않고, 영화 시사회·연극·뮤지컬·클래식 공연 초대권만 담습니다.
> 예전 `/exp/` 주소는 `/invite/` 로 안내·이동만 합니다. (개인 대리 신청용 0원 체험단 검색은 그대로 유지)
>
> **2026-12-19 애드센스 보강** — 얇은 페이지 `/exp/`(이동 안내)·`/privacy.html` 은 `noindex, follow` + `sitemap.xml` 제외를 유지하고, 색인하는 탭(`/quiz/` `/invite/` `/deal/` `/contest/` `/apptech/`)에 목록 위 고유 해설·체크리스트(`.tabintro ul.tabcheck`)와 목록 아래 탭 전용 FAQ 5문항(`#tabFaq`, `tools/build_tabs.py` 의 `TAB_FAQ`)을 넣었습니다. 체류 3장(타로·환급·소비 성향)에도 점검 질문·조회 순서·실천 항목을 보강했고, `validate.py` 의 `check_noindex`·`check_adsense_depth` 가 이를 검사합니다. **2027-01-01** — 공모전이 33건으로 늘어 `/contest/` 도 `index, follow` + 사이트맵 포함으로 전환(당시 `TAB_FAQ` 에 contest 5문항 추가), 미러 저장소 `naongnabi/onen1-deuktem` 의 GitHub Pages 게시는 중단했습니다(저장소·백업 푸시는 유지).
> 로그인 없이 열리고, 팝업·전면광고 없이 **1초 안에 가격·혜택·마감·플랫폼**을 볼 수 있게 만든 정적 웹앱입니다.

- 기준 데이터: **2026-12-18 확인분** (특가 120 · 초대권 10 · 퀴즈 27 · 공모전 7 · 앱테크 13)
- 실제 확인한 항목만 넣었습니다. 가격·마감일은 `확인 시점 기준`임을 카드마다 표시합니다.
- 앱테크 탭은 **매일 참여 가능한 공식 출석·퀴즈·포인트 이벤트**만 올립니다(앱 안에서만 참여되는 것은 공식 안내 페이지로 연결).

---

## 1. 화면 구성

| 영역 | 내용 |
|---|---|
| 상단 고정 헤더 | 로고 · 검색창 · 찜 개수 · **블로그 / 쓰레드 / 유튜브 바로가기**(아이콘 버튼 4개, 320px까지 한 줄) |
| 대가성 안내 | 공정위 문구를 **스크롤해도 항상 상단에 고정** (계정 정지 리스크 방지) |
| 🔮 금전운 타로 배너 | **2026-11-29부터** 기존 '지금 제일 핫한 특가' 자리를 대신하는 **1단 슬림 배너**(약 72px, `.tarot-banner`) → `/tarot/`. 목록과 겹치던 핫 TOP 카드를 내리고 진입·체류를 높이기 위한 교체입니다(`#hotBlock` 은 HTML 에서 제거, `tools/prerender.py` 의 hot 구역은 optional) |
| 🏆 선봄 출품작 배지 | **2026-12-06부터** 계산기 타일 아래·탭 줄 위(옛 '시즌 TOP 3' 자리)에 한 칸(`.seonbom`, 높이 약 76px) — 선봄이 발급한 공식 SVG 배지(180×40) + `부스 구경하기` 칩 + `연말정산·전기요금·셀러 마진 계산기 5종 출품 / 매주 월요일 투표 리셋` 두 줄. 부스 링크는 **페이지당 이 하나뿐**(푸터 중복 링크 제거). 목록이 없는 안내·참여 페이지는 크럼 아래 같은 모양으로 한 칸 |
| 카테고리 탭 | 🔥 오늘의 특가 / 🎟️ 초대권 / 🎯 경품 퀴즈 / 🏆 공모전 / 💸 앱테크 / **📖 꿀팁 가이드** / **🔮 금전운 타로** / **💸 숨은 돈 체크** / **🧠 소비 성향 테스트** — **가로 스크롤 없이 2~4줄로 줄바꿈**(`flex-wrap:wrap`, 390·360·320px 모두 넘침 0) · 스크롤 시 상단 고정 · **2026-12-09부터 '전체 164' 버튼 제거** — 홈에서는 카테고리 버튼을 누르면 그 카테고리 페이지(`/deal/` 등)로 이동하고, 카테고리 페이지끼리도 같은 방식으로 넘어갑니다 |
| 홈 첫 화면 | **2026-12-09 바라님 지시** — 홈(`/`)에는 **카드 목록·정렬 칩·건수 줄·구역별 '전체 보기' 버튼을 두지 않습니다.** 꿀팁 가이드 35편·가이드 미리 읽기 6편·자주 묻는 질문 11개·이용 안내와 체류 도구(타로·연말정산 계산기)만 남깁니다. 검색창에 말을 넣거나 `찜한 항목만 보기`를 켜면 그때만 164건을 대상으로 목록이 열립니다(`tools/prerender.py` 가 홈 정적 HTML 에 `hidden` 을 달고, `assets/app.js` 가 같은 요소를 같은 규칙으로 감춥니다) |
| 카드 | 플랫폼 배지 · **NEW**(오늘·어제 올린 항목) · D-day · **상품 사진 80×80 썸네일** · 제목 · 가격/경품 · 마감·확인일 · 메모 · **보기 / 블로그 / 찜 / 공유** |
| 정렬 | 목록 바로 위 **`최신순`(기본) / `마감임박순`** 칩 — 기본은 `verifiedAt` 내림차순(같은 날은 `items.json` 순서), 고른 정렬은 `localStorage`(`deuktem.sort`)에 기억 |
| 광고 | **2026-12-10 바라님 지시 — 디스플레이 광고는 카카오 애드핏 상단 1자리(`#adfitSlot` 320×100, 스토어 배너 아래)만.** 목록 속 텐핑 배너(`#adSlot`)·애드픽 카드·중간(300×250)·하단(320×100) 슬롯은 모두 제거 |
| 푸터 | 홈 화면 추가(PWA 설치) · 채널 링크(**블로그 후기 · 쓰레드 · 유튜브**) · 대가성 안내 재노출 · 마지막 확인일 · **🏅 첫선 AI 등단전 1회차 Verified Debut 공식 배지(CS-R1-E0038, 맨 아래 `.foot-debut`)** |

**수익 구조**: 카드의 `보기` 버튼이 3사 제휴 링크(쿠팡 파트너스 · 네이버 쇼핑 커넥트 · 토스 셰어링크)로 바로 이동하고,
`블로그` 버튼과 헤더/푸터의 블로그 링크가 `blog.naver.com/allmine1981`으로 연결됩니다(제휴 수수료 + 애드포스트 유입).

---

## 2. 폴더 구조

```
apps/oneul-deuktem/
├─ index.html               # 화면 (원본 · 탭별 페이지의 template)
├─ guide/index.html         # 📖 꿀팁 가이드 목록 (생성기: tools/build_guide.py)
├─ guide/<slug>.html        #   ↳ 가이드 글 21편 (자체 콘텐츠 · 직접 수정 금지)
├─ content/guide/*.md       # ★ 가이드 글 원본 (여기만 고치면 됨)
├─ about.html               # 사이트 소개 (생성기: tools/build_pages.py)
├─ privacy.html             #   ↳ 개인정보처리방침 (애드센스·GA4·애드핏 쿠키 고지)
├─ contact.html             #   ↳ 문의하기 (오류 제보·수정 요청·제휴)
├─ content/pages/*.md       # ★ 신뢰 페이지 3장 원본 (여기만 고치면 됨)
├─ quiz/index.html          # 탭별 페이지 — 생성기(tools/build_tabs.py)가 만듭니다 (직접 수정 금지)
├─ invite/index.html        #   ↳ 🎟️ 초대권 (생성기: tools/build_tabs.py)
├─ exp/index.html           #   ↳ 옛 무료 체험단 주소 — /invite/ 로 안내·이동만 (직접 쓴 정적 페이지)
├─ deal/index.html          #   ↳ 오늘의 특가
├─ contest/index.html       #   ↳ 공모전
├─ apptech/index.html       #   ↳ 앱테크
├─ tarot/                   # 🔮 금전운 타로 (정성으로 쓴 한 장 페이지 · index.html·tarot.css·tarot.js)
├─ refund-check/            # 💸 숨은 돈·환급금 체크리스트 12 (정성 페이지 · index.html·refund.css·refund.js)
├─ spending-test/           # 🧠 소비 성향 5문항 테스트 (정성 페이지 · index.html·spending.css·spending.js)
├─ sitemap.xml              # 생성기가 items.json 의 updatedAt 으로 갱신 (31개 URL — 홈·탭 5·가이드 22·안내 3)
├─ manifest.webmanifest     # PWA 매니페스트
├─ sw.js                    # 서비스 워커 (앱 껍데기 캐시, 네트워크 우선)
├─ assets/
│  ├─ styles.css            # 디자인 (코랄 #FF5A36)
│  ├─ guide.css             # 꿀팁 가이드 글 전용 타이포·체크리스트
│  ├─ app.js                # 렌더·검색·찜·공유·PWA 설치 로직
│  └─ thumbs/               # 상품 사진 21장 (정사각 168×168 WebP, 장당 2~9KB)
├─ data/
│  ├─ items.json            # ★ 원본 데이터 (여기만 고치면 됨)
│  └─ items.js              # items.json 에서 자동 생성 (직접 수정 금지)
├─ icons/
│  ├─ icon.svg, icon-192.png, icon-512.png
│  ├─ icon-maskable-192.png, icon-maskable-512.png
│  ├─ apple-touch-icon.png, favicon-32.png
│  └─ make_icons.py         # 아이콘 재생성 스크립트
├─ tools/
│  ├─ prerender.py          # index.html 목록·핫 TOP 에 실제 카드 HTML 을 미리 넣기 (크롤러용 정적 프리렌더)
│  ├─ build_tabs.py         # index.html → 탭별 페이지(/quiz/ …)·sitemap.xml 생성 (탭 카드까지 프리렌더)
│  ├─ build_guide.py        # content/guide/*.md → /guide/ 목록·글 페이지 + sitemap 목록
│  ├─ build_pages.py        # content/pages/*.md → /about.html · /privacy.html · /contact.html (신뢰 페이지)
│  ├─ qa_guide.py           # 가이드 페이지 점검 (가로 넘침·애드핏 슬롯·외부 링크 0·콘솔 에러)
│  ├─ qa_adfit.py           # 애드핏 점검 (상단 1자리 · ba.min.js 1회 · 뺀 슬롯 자국 0)
│  ├─ validate.py           # 데이터 검증 + items.js 동기화 + 6개 HTML 프리렌더·탭 페이지 재생성 + 링크 확인
│  ├─ build_preview.py      # 한 파일 미리보기(downloads/oneul-deuktem-preview.html) 생성 — 상품 사진은 data URI 로 인라인
│  ├─ deploy.sh             # 검증 → 커밋 → GitHub Pages 푸시 (매일 갱신용)
│  ├─ qa_tarot.py           # 🔮 타로 페이지 점검(390·320 렌더링·카드 뽑기·기억·행운템)
│  ├─ qa_features.py        # 💸 숨은 돈 체크·🧠 소비 성향 테스트 점검(진행률·저장·필터·5문항·추천·공유·320px)
│  ├─ qa_share_season.py    # 🏆 선봄 배지·💬 카톡 비교 훅 공유 점검(홈 390·320 배지 두께·첫 화면 여부, 세 페이지 공유·클립보드·토스트, 공유 링크 착지 + 비교 배너)
│  ├─ qa_live.py            # 배포된 실제 URL 점검 + 스크린샷
│  ├─ qa_prerender.py       # 프리렌더 점검 — JS 끈 HTML 원문 + JS 켠 화면·콘솔 에러·탭/검색/찜
│  ├─ qa_pages_path.py      # 서브패스(/onen1-deuktem/) 배포 환경 재현 점검
│  ├─ thumbs-sources.json   # 상품 사진 원본 주소(og:image) 기록
│  ├─ qa.py                 # 실제 브라우저 자동 점검 + 스크린샷 (http)
│  ├─ qa_images.py          # 상품 사진 로드·깨짐 점검 (http + file://)
│  └─ qa_preview_file.py    # 미리보기 파일을 file:// 로 열어 탭·검색·카드 열기 점검
├─ preview_mobile.png       # 390×844 첫 화면
├─ preview_tabs.png         # 탭 3종 비교
└─ preview_desktop.png      # 1440×900
```

모든 경로가 **상대 경로**라 폴더째 어디에 올려도 그대로 동작합니다.

---

## 3. 로컬에서 보기

```bash
cd apps/oneul-deuktem
python3 -m http.server 8000
# 브라우저에서 http://localhost:8000
```

> `index.html`을 더블클릭(file://)해도 화면은 뜨지만, 서비스 워커·PWA 설치는 http(s)에서만 동작합니다.

---

## 4. 배포 (GitHub Pages — 운영 방식)

| 항목 | 값 |
|---|---|
| 공개 주소(검색 노출) | **https://oneuldeuktem.com/** (루트 저장소 `naongnabi.github.io`) |
| 미러 저장소 | `naongnabi/onen1-deuktem` (public) — **백업 푸시 전용**. 2027-01-01 GitHub Pages 게시 중단(`has_pages:false`) → `https://oneuldeuktem.com/onen1-deuktem/` 는 404 (Search Console 중복 색인 원인 제거) |
| 저장소 | `naongnabi/onen1-deuktem` (public) · 브랜치 `main` · 폴더 `/ (root)` |
| 배포용 로컬 경로 | `apps/oneul-deuktem` (이 폴더 자체가 git 저장소, origin = 위 저장소) |

> 저장소 이름을 `oneul-deuktem`으로 바꾸면 주소도 `https://oneuldeuktem.com/oneul-deuktem/` 가 됩니다(로컬 origin URL도 함께 수정).
> 미러 저장소 `onen1-deuktem` 의 Pages 를 다시 켜면 같은 내용이 `/onen1-deuktem/` 아래에 또 게시되어 중복 색인이 생기므로 켜지 않습니다(저장소 Settings → Pages 의 Source 를 None 으로 둠).

### 참여형 페이지 — 숨은 돈 체크 · 소비 성향 테스트 · 2026-11-29 추가
| 페이지 | 주소 | 내용 |
|---|---|---|
| 숨은 돈·환급금 체크리스트 | `/refund-check/` | 놓치기 쉬운 환급금·지원금 **12개**(카드포인트·통신비 미환급금·국세·지방세·건강보험·숨은 보험금·휴면예금·잠자는 증권·K-패스·국민연금·상품권·연말정산 미리보기) — 항목별 **1분 조회 방법 아코디언 · 공식 조회처 링크 12개 · 체크→진행률(localStorage `deuktem.refund.v1`) · "안 챙긴 항목만 보기" 필터 · 연말정산 D-day 자동 계산** |
| 소비 성향 5문항 테스트 | `/spending-test/` | 5문항 → **6유형**(계획형 짠테크 마스터·가성비 헌터·충동형 득템러·집사·살림 올인러·감성 선물 플래너·무지출 실천러). 결과에 **유형 설명 + 돈 새는 구멍 + 처방전 3가지**, `data/items.js` 의 **마감 지나지 않은 특가·체험단 2건 자동 추천**(하드코딩 없음·제휴 고지), 결과 공유·다시 하기 |

> 두 페이지 모두 **직접 쓴 정적 HTML + 페이지 전용 CSS/JS**입니다(생성기 없음). 홈 탭 줄·푸터,
> 가이드·신뢰 페이지 머리/푸터(`build_guide.py`·`build_pages.py`), `sitemap.xml`(`build_tabs.py`)에 링크가 들어갑니다.
> 광고는 애드센스 스크립트만 두고 애드핏 슬롯은 넣지 않습니다(타로·신뢰 페이지와 같은 방침).
> 점검: `python3 tools/qa_features.py` (390×844·320×720 실제 렌더링 · 콘솔 오류 0 · 스크린샷 `qa_feat_*.png`)

### 사이트 안내(신뢰) 페이지 · 2026-11-26 추가
| 페이지 | 주소 | 역할 |
|---|---|---|
| 사이트 소개 | `/about.html` | 무엇을 어떤 기준으로 검수해 정리하는지·운영 채널·제휴 고지 |
| 개인정보처리방침 | `/privacy.html` | 애드센스·GA4(`G-7X9PJ9433D`)·애드핏 쿠키, 맞춤형 광고 끄는 법, 제휴 링크, 회원가입·개인정보 수집 없음 |
| 문의하기 | `/contact.html` | 오류 제보·정보 수정·제휴·권리 침해 신고 창구(`allmine19811981@gmail.com`) |

> 원본은 `content/pages/*.md` 이고 `python3 tools/build_pages.py` 가 루트에 3장을 만듭니다.
> 푸터의 세 링크는 `build_guide.foot_trust()` 가 홈·탭 5장·가이드 22장·안내 3장 모두에 넣습니다.
> 이 세 페이지에는 **애드핏 광고단위를 넣지 않습니다**(광고 도배 방지, 애드센스 스크립트만 유지).
> `validate.py` 가 푸터 링크·광고 0·방침 고지 문구·편수 표시를 검사합니다.

### 웹 분석 (Google 애널리틱스 4 · 2026-11-24 설치)
| 항목 | 값 |
|---|---|
| 계정 / 속성 | `오늘도득템` (시간대 대한민국·통화 KRW) |
| 측정 ID | **`G-7X9PJ9433D`** (웹 스트림 `오늘도득템` · `https://oneuldeuktem.com`) |
| 대시보드 | https://analytics.google.com/analytics/web/#/a417375684p565718283/reports/intelligenthome |

> 스니펫은 **`index.html` 의 `<head>`**(탭 5장은 `build_tabs.py` 가 이 파일에서 복사)와
> **`tools/build_guide.py`·`tools/build_pages.py` 의 `head()`**(가이드 22장 + 안내 3장)에 들어 있습니다.
> 측정 ID를 바꿀 때는 이 두 곳(`GA_ID`)만 고치고 `python3 tools/validate.py --sync` 로 다시 만들면 전 페이지에 반영됩니다.
> `validate.py` 가 배포 전에 31개 HTML 전부에 스니펫이 있는지 검사합니다(누락 시 FAIL).

### 매일 데이터 갱신 → 라이브 반영 (한 줄)
```bash
cd apps/oneul-deuktem && bash tools/deploy.sh          # 검증 → 커밋 → 푸시 → 라이브 확인
bash tools/deploy.sh --no-push                        # 커밋까지만
bash tools/deploy.sh "커밋 메시지 직접 지정"
```
푸시 후 GitHub Pages가 1~2분 안에 다시 빌드합니다(CDN 캐시로 최대 10분 지연될 수 있음).

> **탭별 페이지**(`/quiz/`, `/invite/`, `/deal/`, `/contest/`, `/apptech/`)와 `sitemap.xml`은
> `index.html` 하나에서 **`tools/build_tabs.py`** 가 만들어 냅니다. `deploy.sh` 가 배포 전에 자동으로
> 다시 만들므로 고칠 곳은 `index.html` 하나뿐이고, 커밋된 `quiz/index.html` 같은 파일은 직접 고치지 마세요.
> 루트(`naongnabi.github.io`) 기준 상대 경로라 하위 경로로 옮겨도 동작합니다(미러 `/onen1-deuktem/` Pages 게시는 2027-01-01 중단).
> 확인: `python3 tools/build_tabs.py --check` (달라진 파일이 있으면 exit 1).

> **검색 색인용 정적 프리렌더**: 6개 HTML 은 목록·핫 TOP 카드를 **자바스크립트 없이도** 담고 있습니다
> (`#list` 안의 `<!--prerender:lead-->` · `<!--prerender:rest-->`, `#hotTrack` 안의 `<!--prerender:hot-->` 구역).
> `python3 tools/validate.py --sync` 한 번이면 `items.js` → `index.html` 프리렌더 → 탭 5장·`sitemap.xml`
> 순서로 전부 최신이 됩니다. 배포 후 확인은 `python3 tools/qa_prerender.py`.
> 브라우저에서 `app.js` 가 돌면 `paintList()` 가 이 정적 카드를 지우고 같은 카드를 다시 그리므로
> 화면·필터·탭·검색·찜·조회수 카운터는 예전과 똑같이 동작합니다.

### 처음 배포할 때 (다시 할 일이 생기면)
1. GitHub에서 **public** 저장소를 만들고 이 폴더를 푸시
   ```bash
   gh repo create <아이디>/<저장소> --public      # 또는 GitHub 웹에서 생성
   cd apps/oneul-deuktem && git remote add origin https://github.com/<아이디>/<저장소>.git
   git push -u origin main
   ```
2. 저장소 → **Settings → Pages** → Source `Deploy from a branch` → Branch `main` / `/ (root)` → Save
3. 1~2분 뒤 `https://<아이디>.github.io/<저장소>/` 확인

> Pages 활성화는 저장소 관리자만 할 수 있습니다. Pickle 쪽 GitHub 연결에는 Pages 설정 권한이 없어서, 새로 배포할 때는 이 2번 클릭만 직접 해 주셔야 합니다.

배포 파일은 git이 추적하는 것만 나갑니다: `index.html`, `manifest.webmanifest`, `sw.js`, `.nojekyll`, `assets/`, `data/`, `icons/` (+ `README.md`). `tools/`, `preview_*.png`, `qa-*.json`은 `.gitignore`로 제외.

### 다른 정적 호스팅으로 옮길 때
- **Netlify Drop**: https://app.netlify.com/drop 에 폴더 전체를 끌어다 놓기 → `https://xxx.netlify.app`
- **Cloudflare Pages**: `Create project → Direct upload` → 폴더 업로드

### 배포 후 확인
- 폰에서 주소 열기 → 메뉴의 **홈 화면에 추가**(또는 푸터의 `앱으로 추가` 버튼) → 주소창 없는 앱처럼 열림
- 배포 주소가 https 이면 서비스 워커가 등록되어 두 번째 방문부터 더 빨리 열립니다.
- 자동 점검: `python3 tools/qa_live.py` (기본 주소) 또는 `--url <주소>` → `preview_live_pages.png` 저장

---

## 5. 매일 데이터 갱신 (자동화용)

```bash
# 1) data/items.json 만 수정
# 2) 검증 + items.js 재생성
python3 tools/validate.py --sync

# 링크가 실제로 열리는지까지 확인 (느림, 배포 전 1회 권장)
python3 tools/validate.py --sync --check-links
```

`validate.py`가 잡아 주는 것: JSON 문법 · 필수 필드 · `cat`/`pkey` 허용값 · **id 중복** · 마감일 형식/과거 여부 ·
**URL 형식·제휴 도메인** · **상품 사진(`image`) 형식·파일 존재·용량** · `verifiedAt` 미래 여부 · **퀴즈 정답(`answer`) 누락·길이** · `items.js` 동기화 · (옵션) 깨진 링크.
실패가 하나라도 있으면 종료 코드 1로 끝나므로 자동 갱신 스크립트에서 그대로 막을 수 있습니다.

### 항목 필드

| 필드 | 설명 |
|---|---|
| `id` | 고유 ID. 찜 저장 키로 쓰이므로 한 번 정하면 유지 |
| `cat` | `deal`(특가) · `invite`(초대권) · `quiz`(경품 퀴즈) · `contest`(공모전) · `apptech`(앱테크) |
| `hot` | 같은 날 확인한 항목끼리 핫 TOP 순서를 정하는 값(1,2,3…). 없으면 `null`. **핫 TOP 6장은 이 값 없이도 최신 `verifiedAt` 순으로 자동 선택됩니다** |
| `platform`, `pkey` | 배지 이름 / 색상 키 `toss·coupang·naver·ali·gov·revu·rnote·kakaopay·kb·shinhan·etc` (공모전은 주최가 공공이면 `gov`, 기업이면 `etc`) |
| `tag` | 종류 태그(생필품, 고양이, 가전·디지털, 커피 …). 초대권 탭은 `연극·뮤지컬` · `클래식·공연` · `영화` · `전시·기타` 로 묶입니다 |
| `title` | 상품·이벤트 이름 그대로 (과장 금지) |
| `highlight`, `highlightSub` | 카드의 큰 글씨(가격 또는 경품) / 보조 설명(단가·할인율·모집 인원) |
| `answer` | **경품 퀴즈 정답.** 문자열 또는 문자열 배열(문항이 여러 개면 `["1번 쐬러", "2번 담갔다"]`). 카드 안 노란 박스에 빨간 굵은 글씨로 표시되고, `정답 없음`이 들어가면 파란 글씨로 표시됩니다. `cat: quiz` 는 필수 |
| `deadline` | `YYYY-MM-DD`. 지나면 앱이 자동으로 숨김. 기한 없는 특가는 `null` |
| `deadlineText` | `deadline`이 `null`일 때 배지 문구 (`가격 변동`, `마감 미확인` 등) |
| `meta` | 주관 기관·발표일 등 작은 정보(배열) |
| `note` | 확인 시점·변동 가능성 등 꼭 같이 읽어야 하는 한 줄 |
| `image` | 상품 사진. `assets/thumbs/<id>.webp`(168×168) 또는 상품 이미지 https 주소. 없으면 카테고리 아이콘으로 대신 표시 |
| `url` | 실제 이동 링크(제휴 링크 포함) |
| `cta` | 버튼 문구 |
| `verifiedAt` | 마지막 확인일 |

### 자동 갱신에 붙이는 방법
기존 `scheduled-actions/🎁-매일-저녁-체험단-퀴즈-확인-및-응모`(매일 21:45)가 확인한 결과를
`data/items.json`의 `items` 배열로 덮어쓰고 `python3 tools/validate.py --sync`만 실행하면 됩니다.
`updatedAt`을 갱신하면 앱 상단 날짜와 푸터의 "마지막 확인"이 함께 바뀝니다.

---

## 6. 검증 결과 (2026-11-18 13:20 실행)

`python3 tools/qa.py` — 실제 Chromium으로 확인. **44개 항목 전부 통과**

- 모바일 390×844 · 데스크톱 1440×900 · 320px 좁은 화면 모두 가로 넘침 0px
- 탭 전환(전체/특가/초대권/퀴즈/**앱테크**) · URL 파라미터 · 검색 · 결과 없음 화면
- 찜 저장 → 새로고침 후 유지 → 찜만 보기 → 해제 (`localStorage: deuktem.favs`)
- 공유 버튼: `navigator.share` 없으면 링크 복사 + 토스트
- 외부 링크 **92개 전부** `target="_blank" rel="noopener noreferrer"`
- `manifest.webmanifest` 200 · 필수 필드 · 아이콘 5종 200 · apple-touch-icon
- 서비스 워커 `activated` · 스크롤 시 탭 상단 고정
- **콘솔 에러 0건 · 페이지 예외 0건 · 실패 요청 0건**

`python3 tools/qa_images.py` — 상품 사진 점검(http·file:// 둘 다). **20개 항목 전부 통과**

- 특가 21장 + 핫 TOP 3장 = 사진 24장 모두 로드(`naturalWidth > 0`), 깨진 사진 0건·빈 사진칸 0건
- "오늘의 특가" 카드 21장 전부 사진 있음 · 가로 넘침 0px · 콘솔 에러 0건
- 썸네일은 정사각 168×168 WebP(장당 2~9KB, 전체 79KB). 원본 주소는 `tools/thumbs-sources.json`

`python3 tools/qa_preview_file.py` — 미리보기 파일을 **file:// 로 열어** 확인. **27개 항목 전부 통과**

- 탭 5개 전환 · 앱테크 5장 · 검색 '앱테크' → 앱테크 5장 · 결과 없음 화면
- 카드 본문 / CTA 클릭 → 해당 주소로 새 창 · 찜 · 가로 넘침 0px · 스크롤 시 탭 고정
- 광고는 상단 애드핏 배너 1자리(2026-12-10 정리). 목록 안 광고 자리 없음
- **콘솔 에러 0건 · 페이지 예외 0건**(file:// 에서도 `history.replaceState` 예외 없음)

`python3 tools/qa_quiz_answer.py` — **경품 퀴즈 정답 표시 점검 (2026-11-18). 10개 카드 전부 통과**

- 390×844 로 `?tab=quiz` 를 열어 카드마다 정답 박스(`.card-answer`)·빨간 굵은 글씨(`rgb(200,27,6)`, \"정답 없음\"은 파랑)·노란 형광 하이라이트 유무 확인
- 카드 가로 넘침 0px · 정답 글자 잘림 0 · 우리 페이지 콘솔 오류 **0건**
- 스크린샷 `preview_quiz_answer.png` · `preview_quiz_card_multi.png` · `preview_quiz_card_single.png`

상세 결과: `tools/qa-report.json` · `tools/qa-preview-file-report.json` · `tools/qa-images-report.json`

`python3 tools/qa_pages_path.py` — **GitHub Pages 서브패스 환경 그대로**(`/onen1-deuktem/`) 재현 점검. **34개 항목 전부 통과**

- 배포 파일만 복사해 `http://127.0.0.1:PORT/onen1-deuktem/` 로 서빙(실제 Pages와 동일한 경로 구조)
- 페이지·manifest·sw.js·items.json·아이콘 6종 전부 200 · 상품 사진 24장 `naturalWidth>0`
- 탭 5개(42/21/6/10/5) · 채널 버튼 3개 · 카드 CTA 새 창 · 가로 넘침 0px
- 서비스 워커 범위 `/onen1-deuktem/` · 콘솔 에러 0 · 페이지 예외 0 · 실패 요청 0

```bash
pip install playwright && playwright install chromium
python3 tools/qa.py
```

> 이 작업 환경에는 chromium 실행에 필요한 시스템 라이브러리(libatk 등)가 없어 로컬 캐시에 따로 받아 두었습니다.
> 다른 환경에서 결과가 같게 나오면 그대로 쓰시면 되고, 같은 환경에서 다시 돌릴 때는
> `LD_LIBRARY_PATH=/workspace/.cache/chromium-libs PLAYWRIGHT_BROWSERS_PATH=/workspace/.cache/ms-playwright python3 tools/qa.py`
> 로 실행하면 됩니다. (라이브러리 폴더를 다시 받아야 하면 `python3 /workspace/.cache/chromium-libs/build-libs.py`)

`python3 tools/qa_prerender.py` — **정적 프리렌더 점검 (2026-11-22). 22개 항목 전부 통과**

- 자바스크립트를 끈 상태에서도 카드가 그대로 있음: `/` 0장(홈은 가이드·도구만) · `/quiz/` 27 · `/invite/` 10 · `/deal/` 120 · `/contest/` 7 · `/apptech/` 13
- JS 를 켜면 `paintList()` 가 정적 카드를 지우고 같은 카드를 다시 그림 — 카드 수 동일, 중복 0장
- 6개 페이지 모두 **콘솔 에러 0 · 페이지 예외 0**(광고 테넷·애드샌스 프레임 메시지는 제외)
- 탭 전환 · 검색(`고양이` 4건) · 찜 카운터 · `/quiz/` → `/deal/` 이동 모두 정상
- 탭 페이지 정적 카드의 사진 경로는 `../assets/thumbs/…` 로 나가 서브패스 배포에서도 보임
- 스크린샷: JS 끈 `nojs-*.png` / JS 켠 `live-*.png` (`/workspace/tmp/prerender-qa/`)

---

## 7. 지켜야 할 표기

- 대가성 문구는 **헤더 바로 아래 고정 + 푸터 재노출** 구조를 유지하세요. 문구를 지우거나 접으면 공정위 고지 의무 위반 소지가 있습니다.
  `일부 링크는 쿠팡 파트너스·네이버 쇼핑 커넥트·토스 쉐어링크 제휴 활동의 일환으로 일정액의 수수료를 제공받을 수 있습니다.`
- 가격은 확인 시점 기준임을 카드마다 표시합니다(`note`). "최저가 보장", "가격 오류" 같은 표현은 검증 스크립트가 경고합니다.
- 초대권은 **누구나 응모할 수 있는 것**(응모처·마감·초대 일시·장소·매수가 공지에 적힌 것)만 올립니다. 일반 체험단(레뷰·리뷰노트·리뷰플레이스 등)은 사이트에 싣지 않습니다(2026-12-18).
- 초대권 카드의 `tag` 는 `연극·뮤지컬` · `클래식·공연` · `영화` · `전시·기타` 네 가지로만 씁니다(탭 묶음 기준).
- 확인하지 못한 항목(마감일 미확인 등)은 지어내지 않고 `마감 미확인`으로 표시합니다.

---

## 8. 아이콘 바꾸기

```bash
cd icons && python3 make_icons.py    # 512·192·maskable·apple-touch 전부 재생성
```
색·모양을 바꾸려면 `make_icons.py`의 `gradient()` / `bag_layer()` 값을 수정하고,
헤더 로고(`index.html`의 `.brand-mark` SVG)도 같은 비율로 맞춰 주세요.

---

## 9. 📖 꿀팁 가이드 (자체 콘텐츠) — 카카오 애드핏 심사 대응

카카오 애드핏 매체 심사에서 **"대부분의 콘텐츠가 아웃링크로 연결되어 보류"** 사유를 받아,
사이트 안에서 끝까지 읽히는 **자체 오리지널 콘텐츠 14편**을 `/guide/` 에 두었습니다.

| 항목 | 값 |
|---|---|
| 목록 | `guide/index.html` (`https://oneuldeuktem.com/guide/`) |
| 글 | `guide/<slug>.html` — 14편, 편당 본문 약 900~1,100자(공백 제외) |
| 원본 | `content/guide/*.md` — 앞머리(메타) + 마크다운. **여기만 고치면 됩니다** |
| 생성 | `python3 tools/build_guide.py` (또는 `validate.py --sync` 한 번으로 함께 갱신) |
| 진입 경로 | **카테고리 탭 줄 끝의 `📖 꿀팁 가이드`**(= `/guide/` 이동) · 홈 상단 **꿀팁 가이드 가로 카드 7장** · 탭 페이지(같은 구역이 `../guide/` 로 재작성) · 푸터 `📖 꿀팁 가이드` |
| 탭 구현 | `.tab` 은 `app.js` 가 클릭을 탭 전환으로 처리하므로, 가이드 탭은 `a.tab-link` 로 따로 두었습니다(생성기·JS 수정 없이 링크만 추가) |

**지켜야 할 규칙**
- 가이드 본문에는 **외부(outbound) 링크를 넣지 않습니다.** 사이트 안의 다른 가이드·탭으로만 연결해요.
  (본문에 `http` 링크가 있으면 `build_guide.py` 가 `GuideError` 로 멈춥니다 — 애드핏 보류 사유가 아웃링크 비중이었기 때문)
- 애드핏 코드는 **목록·글 페이지 전부** 같은 마크업으로 들어가며, 2026-12-10 부터 페이지당 **상단 1곳(#adfitSlot)** 만 둡니다 — [10. 광고 단위](#10--광고-단위-카카오-애드핏-상단-1곳) 참고.
- 글을 추가하려면 `content/guide/<slug>.md` 하나만 추가하고 `python3 tools/validate.py --sync` 를 실행하세요.
  앞머리 필드: `slug · order · emoji · category · title · summary · keywords · takeaway · updated`
- 확인: `python3 tools/validate.py --today $(date +%Y-%m-%d)` → `꿀팁 가이드 16편 · 본문 합계 …자`,
  `가이드 페이지 37장 — 애드핏 상단 1곳 · 중간·하단·텐핑·애드픽 없음 · 외부 링크 0` 두 줄이 통과해야 합니다.
- 화면 점검: `python3 tools/qa_guide.py` (390·360·320px 탭 3줄·가로 넘침 0, 목록 16편, 본문 글자수, 애드핏 슬롯,
  콘솔 에러 0 → `preview_guide_home.png` · `preview_guide_index.png` · `preview_guide_article.png`)

---

## 10. 📢 광고 단위 (카카오 애드핏 상단 1곳)

**2026-12-10 바라님 지시: "애드핏 상단 1자리만 남기고 나머지 광고를 정리해 주세요."**
그래서 지금은 **페이지당 배너 광고 1곳**만 둡니다. 목록 속 텐핑 동영상 배너·애드픽 대체 카드는
코드에서 완전히 뺐고(`assets/app.js` 의 광고 채우기 로직·`data/adpick.js`·`tools/fetch_adpick.py` 삭제),
중간 300×250(#adfitSquare)·하단 320×100(#adfitBottom) 슬롯도 없습니다.

| 자리 | id | 광고단위 | 크기 | 위치 |
|---|---|---|---|---|
| 상단 | `#adfitSlot` | `DAN-uGDXjD28L8ogr0Vq` (2026-11-23) | 320×100 | 스토어 배너 바로 아래 (가이드 글은 제목·요약 아래) |

- **스크립트는 페이지당 한 번만**: `ba.min.js` 는 `#adfitSlot` 안에서 한 번 부릅니다.
- **마크업 규칙**: `<ins class="kakao_ad_area" style="display:none;" data-ad-unit=… data-ad-width=… data-ad-height=…>`
  (애드핏 규격대로 `display:none` 으로 두고 스크립트가 채우면 스스로 보입니다).
- **원본 위치**: 목록 6장은 `index.html` 한 장이 원본이고 나머지 5장은 `tools/build_tabs.py` 가 다시 만듭니다.
  가이드 페이지는 `tools/build_guide.py` 의 `ADFIT` 상수로 생성되고, 체류 3장(타로·숨은 돈·소비 성향)은
  손으로 쓴 HTML 입니다. → 광고 코드를 고칠 때는 **index.html + build_guide.py + 체류 3장**을 함께 보고
  `python3 tools/validate.py --sync`.
- **검증**: `python3 tools/validate.py --today $(date +%Y-%m-%d)` →
  `가이드 페이지 … — 애드핏 상단 1곳 · 중간·하단·텐핑·애드픽 없음 · 외부 링크 0` ·
  `체류 콘텐츠 3장 … 애드핏 상단 1곳` · `텐핑 완전 제거` · `아웃링크 비중 정상` 통과.
- 광고가 채워지지 않으면 `AD 광고` 라벨만 남습니다(빈 흰 박스 없음).
- **애드센스**는 스크립트(`ca-pub-8406690795825886`)만 유지(소유확인·자동 광고). 승인 전이라
  `#adsenseSlot` 은 `hidden` 자리로만 두었습니다.
- 광고 단위 수익(애드핏 콘솔)은 코드로 확인할 수 없습니다 — 콘솔에서 직접 봅니다.

---

## 11. 🔮 금전운 타로 (`/tarot/`) — 2026-11-29 추가

체류시간·재방문을 높이려고 만든 **하루 한 장 타로 코너**입니다. 다른 페이지와 달리 생성기로 만들지 않고 손으로 쓴 한 장짜리 페이지예요.

| 항목 | 값 |
|---|---|
| 주소 | `https://oneuldeuktem.com/tarot/` |
| 파일 | `tarot/index.html` · `tarot/tarot.css` · `tarot/tarot.js` |
| 카드 | **16장**(태양·금화 에이스/3/10·황제·여황제·별·달·바보·마법사·힘·수레바퀴·정의·은둔자·연인·탑) — 카드마다 키워드 3개 · 금전운 4줄 · 짠테크 1개 · 행운 숫자·색 · 분위기 태그 |
| 카드 데이터 | `tarot/tarot.js` 의 `/*CARDS_START*/ ~ /*CARDS_END*/` 사이가 **JSON 그대로** — 카드 도감(HTML)도 이 내용과 맞춰 둡니다 |
| 1일 1카드 | `localStorage` 키 **`deuktem.tarot.v1`** = `{date:'YYYY-MM-DD', card:'sun', at:'ISO'}` (서울 날짜 기준, 날짜가 바뀌면 새로 뽑기) |
| 한 장 더 | '🔁 다른 운세 한 번 더 뽑기' — 오늘 카드는 그대로 두고 참고용 카드를 한 장 더(오늘 카드 제외) |
| 행운템 | `../data/items.js`(`window.DEUKTEM_DATA`)를 그대로 읽어 **마감 안 지난 특가·invite** 중 카드 분위기 태그가 맞는 1~2건. 광고비로 순서를 정하지 않음(페이지 안에 고지) |
| 광고 | 애드센스 스크립트·GA4 는 다른 페이지와 동일, **애드핏은 상단 1자리만**(2026-12-10 정리 — 중간·하단 없음) |
| 사이트맵 | `tools/build_tabs.py` 의 `sitemap()` 에 `tarot/` 행이 있어 `validate.py --sync` 때 다시 만들면 유지됩니다 |
| 진입점 | 홈·탭 5장의 상단 배너(`.tarot-banner`) + 탭 줄 `🔮 금전운 타로` + 푸터 · 가이드 25편·안내 3장의 헤더/푸터 메뉴 |
| 점검 | `python3 tools/qa_tarot.py` — 390×844·320 렌더링, 카드 뒤집기, 새로고침 기억, 한 장 더, 행운템 링크·썸네일, 콘솔 오류 0 |

> 카드 문구를 고칠 때는 **`tarot.js` 의 CARDS 배열**과 `index.html` 의 **카드 도감(`.t-codex`)** 을 함께 맞춰 주세요.
> 타로 페이지는 `validate.py` 의 대상 목록(6개 HTML·가이드·안내)에 넣지 않았습니다. 대신 GA4·푸터 안내 링크·제휴 고지는 페이지 안에 직접 넣어 두었습니다.

---

---

## 12. 결과 공유 버튼 · 카톡 비교 훅 · 홈 상단 배지 — 2026-12-03 · 공유 개편 2026-12-04 · 배지 개편 2026-12-06

3인 토의 합의 2순위. **체류 콘텐츠 결과를 카톡으로 퍼뜨리는 고리**와, 홈 첫 화면에서 12월 수요가 큰 것 3개를 바로 여는 스트립입니다.
2026-12-04에는 공유 문장을 '내 결과 소개'에서 **친구의 비교를 부르는 문장**으로 바꾸고, 링크를 받은 사람에게 **비교 배너**를 띄웠습니다(쓰레드 유입 공백을 카톡 공유로 메우는 목적).

### 💬 결과 공유 (`assets/share-result.js`)
| 항목 | 값 |
|---|---|
| 붙는 곳 | `/tarot/` 결과 아래(`#tShare`) · `/spending-test/` 결과 맨 아래(`#spShare`) · `/refund-check/` 진행률 패널 아래(`#rfShare`) — 모두 `💬 카톡에 보내고 친구랑 비교하기` |
| 동작 | 휴대폰은 **`navigator.share`** 로 카톡·쓰레드 공유 창 → 취소하면 아무 안내도 띄우지 않음. 데스크톱·미지원·실패는 **클립보드 복사 + 토스트** `결과가 복사됐어요! 카톡에 붙여넣기 해보세요` |
| 복사되는 문장 (비교 훅) | ① 내 결과 한 줄 ② 비교를 부르는 한 줄 ③ 시작 화면 주소 — 타로 `오늘 내 금전운 타로 뽑았는데 '황금 열쇠' 떴어 ✨ … 너도 오늘 운세 뭐 나오는지 뽑아봐! 👀` · 소비 성향 `내 소비 유형은 '가성비 헌터' 🔍 나왔는데, 너는 무슨 유형 나와? … 5문항 1분이면 비교 끝 👀` · 숨은 돈 `숨은 돈 체크해 보니 12개 중 5개 챙겼어! · 지금까지 카드 포인트 통합조회·통신비 미환급금 챙겼어 · 너는 12개 중 몇 개 나올까?` |
| 공유 주소 규격 | `https://oneuldeuktem.com/<페이지>/?utm_source=kakao_share&utm_medium=viral&utm_campaign=<캠페인>&utm_content=<결과 id>&ref=<결과 라벨>` — 세 페이지가 `DeuktemShare.shareUrl(page, {campaign, content, ref})` 하나로 만듭니다. `ref` 에는 **카드명·유형명·개수** 같은 화면 라벨만 넣고 이름·연락처 같은 개인정보는 넣지 않습니다 |
| 착지 | 링크를 받은 사람은 결과 화면이 아니라 **시작 화면**(카드 뽑기 3장·1번 문항·0/12)으로 들어오고, 위에 **비교 배너**가 먼저 뜹니다 |
| 통계 | `gtag('event','share_result',{page, method:'web_share'\|'clipboard'})` · 착지 배너 `share_landing` · 배너 버튼 `share_landing_cta` |
| OG | 세 페이지 `og:title`·`og:description`·`twitter:*` 를 공유용 문구로 다듬음(결과·1분·호기심) |
| 점검 | `python3 tools/qa_share_season.py` — 390·320 렌더, 버튼 클릭 → 클립보드 문장(비교 훅·kakao_share 규격·선봄 배지 한 줄)·토스트, 공유 링크 착지 + 비교 배너, 홈 배지 두께·첫 화면 여부 |

### 👀 착지 비교 배너 (`[data-sl-kind]`)
- 각 페이지 크럼 아래 `<div class="share-landing" data-sl-kind="…" data-sl-start="…" hidden>` 자리에 `share-result.js` 가 채웁니다.
- 공유 파라미터(`utm_source=kakao_share` 또는 예전 `share` / `utm_medium=viral`)가 있을 때만 뜨고, 일반 방문에는 뜨지 않습니다.
- 문구: `👀 친구가 보낸 결과` → `친구는 '가성비 헌터' 유형이 나왔대요` → `너는 어떤 유형일까? 5문항이면 1분 만에 비교돼요` → 버튼 `나도 5문항 해보기`. 버튼을 누르면 그 페이지의 시작 지점(`#tSpread`·`#spStage`·`.rf-prog`)으로 스크롤합니다.
- 닫기(✕)를 누르면 `sessionStorage(deuktem-sl-<kind>)` 로 그 탭에서는 다시 뜨지 않습니다.
- `ref` 가 없거나 예전 규격 링크면 `친구가 …를 뽑았어요` 같은 일반 문구로 대신합니다.

### 🏆 선봄 AI 부업 박람회 출품작 배지 (`.seonbom`)
- **2026-12-06 바라님 지시로 '지금 많이 찾는 시즌 TOP 3'(2026-12-03)를 없애고 그 자리에 놓았습니다.** 시즌 3칸(약 153px) → 배지 한 칸(약 76px)이라 목록이 오히려 조금 올라옵니다.
- 구성: 선봄이 발급한 공식 SVG 배지(180×40 · `https://seonbom.com/badge.svg`, 안 뜨면 `onerror` 로 `.is-noimg` → 글자만) + `부스 구경하기` 칩 + 두 줄 `연말정산·전기요금·셀러 마진 계산기 5종 출품` / `매주 월요일 투표 리셋`. 320px 에서는 배지를 150×33·글자 10px 로 줄입니다.
- 안내 문구는 **선봄 원문 기준**(2026-12-06 팩트체크)입니다: 투표는 **매주 월요일 새로 시작(리셋)**, 관마다 1등은 첫 화면·소식 메일에 소개, **12/14 는 출품 마감**. 예전에 적었던 '본선 투표 12/15~21' 은 사실과 달라 지웠습니다.
- 링크는 `https://seonbom.com/b/ondo-deukteem-year-end-tax-ele-8721p?f=badge` **페이지당 하나**입니다. 같은 링크가 있던 푸터 칸은 지웠습니다(중복·아웃링크 비중).
- 위치: 홈·탭 5장(`/quiz/` 등)은 `index.html` 의 이 구역 하나를 `tools/build_tabs.py` 가 복사하고, 목록이 없는 `about·privacy·contact`(생성기 `tools/build_pages.py` → `bg.SEONBOM_TOP`)·`tarot·refund-check·spending-test`(직접 HTML)는 크럼 아래에 같은 모양으로 둡니다. 가이드 글 30편은 외부 링크 0 조건(`validate.check_guide`)이라 넣지 않습니다.
- 결과 공유 문구: `assets/share-result.js` 가 세 페이지 공유 문구 맨 아래에 `🏆 선봄 AI 박람회 출품작 구경하기 → https://seonbom.com/b/ondo-deukteem-year-end-tax-ele-8721p` 한 줄을 붙입니다.
- 점검: `python3 tools/qa_share_season.py` — 홈 390·320 에서 배지 1칸·두께 90px 이하·첫 화면 안·옛 시즌 칸 0·푸터 중복 0, 타로 클립보드에 배지 한 줄.

### 🏅 첫선 AI 등단전 1회차 Verified Debut 배지 (`.foot-debut`)
- **2027-01-02** 첫선(`cheotseon.com`)이 「오늘도득템」에 발급한 공식 **Verified Debut** 인증서 **CS-R1-E0038**(작품명·제작자 오늘도득템 · 분야 생활 · 등록일 2026-12-13 · 제1회 2026.12.12~2027.01.31 · ARCHIVE NO. 0038)의 공식 배지입니다. 확인서: `https://cheotseon.com/expo/cert/CS-R1-E0038`
- 첫선이 발급한 코드 그대로 — Markdown(README 상단): `[![첫선 Verified Debut](https://cheotseon.com/expo/verified/entry-mxlp9pbz-bdf18.svg)](https://cheotseon.com/expo/cert/CS-R1-E0038)` · HTML(푸터): `<a href="https://cheotseon.com/expo/cert/CS-R1-E0038" target="_blank" rel="noopener noreferrer"><img src="https://cheotseon.com/expo/verified/entry-mxlp9pbz-bdf18.svg" alt="첫선 Verified Debut" width="350" height="48" /></a>` (임의 제작 이미지 없음 · 첫선 공식 SVG 350×48 그대로)
- 위치: 푸터 맨 아래(`.foot-meta` 뒤)의 조용한 인증 줄 — 한 줄 캡션 `첫선 AI 등단전 1회차 · 공식 Verified Debut` + 배지 1개. 광고 영역·상단 내비게이션·본문 레이아웃은 건드리지 않습니다. 데스크톱 263×36, 320px 에서는 폭에 맞춰 비율 유지(styles.css `.foot-debut`).
- 들어가는 페이지: 홈·탭 5장(`index.html` → `tools/build_tabs.py` 가 복사) · 신뢰 4장(`tools/build_pages.py` → `bg.FOOT_DEBUT`) · 체류 3장(`tarot`·`refund-check`·`spending-test` 직접 HTML). **꿀팁 가이드 글은 '외부 링크 0' 조건(`validate.check_guide`)이라 넣지 않습니다.**
- 외부 링크는 `target="_blank" rel="noopener noreferrer"` · 배지 그림은 `loading="lazy"`.
