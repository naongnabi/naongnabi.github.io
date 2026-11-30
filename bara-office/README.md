# 바라 비서실 (Bara Office)

바라님의 하루를 한 장에 모은 모바일 브리핑 대시보드.
매일 06:17 브리핑이 `data/dashboard.json`만 갱신하면 화면이 자동으로 새로 채워집니다.

## 구조
- `index.html` 화면 뼈대
- `style.css` 디자인
- `app.js` 렌더링 (탭·카드·이미지 확대)
- `data/dashboard.json` 오늘의 브리핑 데이터 (여기만 고치면 됨)
- `assets/` 비서실 일러스트, 메리츠 자료 이미지(원본 + thumbs)
- `icons/` 홈 화면 아이콘, `manifest.json` PWA 설정

## 데이터 갱신 규칙
- 파일 안에 개인정보(실명·연락처·주소·계좌·병원/질병명)를 넣지 않습니다. 숫자 요약만.
- `version`(ISO 시각)과 `updatedLabel`(화면 표기)을 함께 갱신합니다.
- 이미지 카드는 `{"type":"gallery","items":[{"thumb":…,"full":…}]}` 형태로 추가합니다.
