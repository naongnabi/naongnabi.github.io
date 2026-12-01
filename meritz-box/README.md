# 🗂️ 메리츠 이미지 보관함

바라님의 메리츠파트너스 단톡방용 이미지(매일 1분 퀴즈·학습 Tip·시험장 안내·D-Day 독려·리워드 공지·아침 응원)만 따로 모아 둔 웹앱입니다.
언제든 꺼내서 카톡으로 보내거나 원본으로 저장할 수 있습니다.

- 라이브: https://naongnabi.github.io/meritz-box/
- 소스: `apps/meritz-box/` · 배포: `sh apps/meritz-box/publish.sh`
- 공개 사이트이므로 **실명·전화번호·주소·계좌·인원 실명은 이미지·JSON 어디에도 넣지 않습니다**(하단 서명은 `메리츠 파트너스 학습멘토`까지만).
- 현재 126장(2026-12-01 기준) · 일괄 등록 스크립트: `tools/meritz-add-20261201.py` (이미지 복사 + 480px 썸네일 + items.json 생성)

## 화면

- 상단 검색(제목·설명·태그) + 카테고리 칩: 전체 / 시험장·응시 안내 / D-Day·독려·합격 / 학습 Tip·용어정리 / 앱 가이드 / 매일 1분 퀴즈 / 리워드·공지 / 아침응원·캐릭터
- 검색어를 넣으면 **카테고리를 넘어 전체에서** 찾습니다(칩은 검색어를 지웠을 때 다시 적용)
- 2열 썸네일 카드(태블릿 3열·데스크톱 4열), 카드마다 `⬇ 저장`
- 카드를 누르면 전체화면 라이트박스 → `💬 카톡으로 보내기`(Web Share API) · `⬇ 원본 저장`
- 이미지 하나만 여는 링크: `https://naongnabi.github.io/meritz-box/?item=quiz-6` (카톡 공유가 안 되는 환경에서 이 링크를 보내면 됨)

## 새 이미지 추가 (3단계)

1. **파일 넣기**
   - 원본: `assets/<이름>.png`
   - 썸네일(480px webp): `assets/thumbs/<이름>.webp`
   ```sh
   python3 - <<'PY'
   from PIL import Image
   im = Image.open("apps/meritz-box/assets/NEW.png").convert("RGB")
   w = 480; h = round(im.height * w / im.width)
   im.resize((w, h), Image.LANCZOS).save("apps/meritz-box/assets/thumbs/NEW.webp", quality=82, method=6)
   PY
   ```
2. **`data/items.json`에 항목 추가** — `items` 배열 맨 앞(최신이 위로)에 넣기
   ```json
   {
     "id": "quiz-7",
     "cat": "quiz",
     "title": "7탄 · 소멸시효",
     "desc": "O/X 3문제 · 2년·3년",
     "tags": ["소멸시효", "O/X", "7탄"],
     "thumb": "assets/thumbs/NEW.webp",
     "full": "assets/NEW.png",
     "file": "메리츠-1분퀴즈-7탄-소멸시효.png",
     "date": "2026-12-02"
   }
   ```
   - `cat`은 `exam`(시험장·응시 안내) / `dday`(D-Day·독려·합격) / `tips`(학습 Tip·용어정리) / `guide`(앱 가이드) / `quiz` / `notice` / `morning` 중 하나
   - `file`은 저장될 때 붙는 이름(한글 OK), `date`는 `NEW` 배지 판정에 쓰임(최근 이틀)
   - `updatedLabel`·`updated`도 함께 갱신
3. **배포** `sh apps/meritz-box/publish.sh` → 1~2분 뒤 라이브 반영 (서비스워커 때문에 이미 캐시된 화면은 새로고침 한 번)

## 파일

```
index.html  style.css  app.js  manifest.json  sw.js  robots.txt  publish.sh
data/items.json          ← 카테고리·이미지 목록 (여기만 고치면 화면이 바뀜)
assets/*.png             ← 원본(고화질)
assets/thumbs/*.webp     ← 카드 썸네일
icons/                   ← 아이콘 192/512/apple-touch/favicon (make_icons.py로 재생성)
```
