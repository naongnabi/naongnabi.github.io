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
- `assets/` 비서실 일러스트, 메리츠 자료 이미지(원본 + thumbs)
- `icons/` 홈 화면 아이콘, `manifest.json` PWA 설정

## 데이터 갱신 규칙
- 파일 안에 개인정보(실명·연락처·주소·계좌·병원/질병명)를 넣지 않습니다. 숫자 요약만.
- `version`(ISO 시각)과 `updatedLabel`(화면 표기)을 함께 갱신합니다.
- 카드 종류: `dday`(날짜만 주면 D-n 자동 계산) · `kpis` · `gallery` · `list` · `timeline`
- 이미지 카드는 `{"type":"gallery","items":[{"thumb":…,"full":…,"title":…,"caption":…}]}` 형태로 추가합니다.
