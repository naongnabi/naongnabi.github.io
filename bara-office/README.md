# 바라 비서실 (Bara Office)

바라님의 하루를 한 장에 모은 모바일 브리핑 대시보드.
매일 06:17 브리핑이 `data/dashboard.json`만 갱신하면 화면이 자동으로 새로 채워집니다.

- 라이브: https://naongnabi.github.io/bara-office/
- 배포 위치: `naongnabi/naongnabi.github.io` 저장소의 `bara-office/` 폴더
  (깃허브 연동에 저장소 생성 권한이 없어 별도 저장소 대신 같은 주소가 나오는 이 경로를 씁니다)
- 배포: 작업 폴더 `apps/bara-office`에서 `sh publish.sh` → 사이트 저장소로 복사·푸시

## 구조
- `index.html` 화면 뼈대 (PWA 메타·서비스 워커 등록)
- `style.css` 디자인
- `app.js` 렌더링 (탭·카드·이미지 확대/저장)
- `sw.js` 서비스 워커 (홈 화면 앱처럼 열리게)
- `data/dashboard.json` 오늘의 브리핑 데이터 (여기만 갱신하면 화면 반영)
- `data/accounts.json` 사이트별 아이디·연결 방식 목록 + 수익화 구글 시트 링크 (`아이디·시트` 탭, 2026-12-01 추가)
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
- `dashboard.json`과 **별도 파일**입니다. 아침 브리핑이 `dashboard.json`을 통째로 다시 써도 이 탭은 그대로 남습니다. 두 파일을 합치지 마세요.
- 구조: `sheet`(시트 제목·링크·연동 계정·탭 이름·자동 누적 문구) + `groups[]`(카테고리별 `{id, emoji, title, items[]}`) + `count` + `notice`.
- 항목: `{name, host, id, note}`. 간편로그인처럼 실제 입력값이 다른 경우 `copy`에 복사할 값을 넣고 `method: true`를 준다(예: G마켓 = 네이버 간편로그인, `copy: "allmine1981"`).
- 화면: 아이디를 누르거나 `복사` 버튼을 누르면 클립보드에 복사되고 하단 토스트가 뜬다. 맨 위 검색창은 사이트명·도메인·아이디로 실시간 필터.
- **보안**: 사이트명·로그인 아이디·연결 방식·용도 메모·시트 링크만 넣는다. **비밀번호·TOTP·카드·전화번호·주소·실명은 절대 넣지 않는다** (공개 주소임). 아이디를 추가·삭제하면 `count`도 함께 맞춘다.
