# 🗂️ 메리츠 이미지 보관함

바라님의 메리츠파트너스 단톡방용 이미지(매일 1분 퀴즈·학습 Tip·시험장 안내·D-Day 독려·리워드 공지·아침 응원)만 따로 모아 둔 웹앱입니다.
언제든 꺼내서 카톡으로 보내거나 원본으로 저장할 수 있고, **링크를 아는 사람은 누구나 로그인 없이 `＋ 올리기`로 사진을 보탤 수 있습니다.** 지우는 건 바라님만(관리자 키) 할 수 있습니다.

- 라이브: https://naongnabi.github.io/meritz-box/
- 소스: `apps/meritz-box/` · 배포: `sh apps/meritz-box/publish.sh`
- 공개 사이트이므로 **실명·전화번호·주소·계좌·인원 실명은 이미지·JSON 어디에도 넣지 않습니다**(하단 서명은 `메리츠 파트너스 학습멘토`까지만).
- 현재 126장(2026-12-01 기준) + 공유 업로드분 · 일괄 등록 스크립트: `tools/meritz-add-20261201.py` (이미지 복사 + 480px 썸네일 + items.json 생성)

## 화면

- 상단 검색(제목·설명·태그·올린 사람) + 카테고리 칩: 전체 / 시험장·응시 안내 / D-Day·독려·합격 / 학습 Tip·용어정리 / 앱 가이드 / 매일 1분 퀴즈 / 리워드·공지 / 아침응원·캐릭터
- 검색어를 넣으면 **카테고리를 넘어 전체에서** 찾습니다(칩은 검색어를 지웠을 때 다시 적용)
- 2열 썸네일 카드(태블릿 3열·데스크톱 4열), 카드마다 `⬇ 저장`
- 카드를 누르면 전체화면 라이트박스 → `💬 카톡으로 보내기`(Web Share API) · `⬇ 원본 저장`
- 이미지 하나만 여는 링크: `https://naongnabi.github.io/meritz-box/?item=quiz-6` (공유 이미지는 `?item=sb-<uuid>`)
- 검색줄 오른쪽 **`＋ 올리기`** → 사진 선택·제목·카테고리(+설명·올린 사람) 넣고 올리면 바로 목록 맨 위에 붙습니다.

## 공유 업로드 (Supabase)

업로드는 별도 서버 없이 Supabase 무료 프로젝트 `bara-server`를 씁니다. 프론트엔드에는 **공개(publishable) 키만** 들어 있습니다.

| 항목 | 값 / 위치 |
| --- | --- |
| 프로젝트 URL | `https://ijztppjbqluklmkptaga.supabase.co` |
| 공개 키 | `apps/meritz-box/app.js`의 `SB.key` (`sb_publishable_…`) — 공개되어도 되는 키 |
| 관리자 키(Secret) | `/workspace/.supabase-bara-server.env`의 `SUPABASE_SECRET_KEY` — **코드·Git에 절대 넣지 않음** |
| 테이블 | `public.meritz_images` (`id`, `title`, `category`, `note`, `tags`, `image_url`, `storage_path`, `uploader`, `created_at`) |
| 버킷 | `meritz-images` (Public) |
| 권한 | RLS로 `SELECT`·`INSERT`만 허용, `UPDATE`·`DELETE`는 원천 차단(익명 키로는 삭제 불가) |

- 페이지를 열 때 `data/items.json`(바라님이 정리한 126장)과 `GET /rest/v1/meritz_images?order=created_at.desc`를 **병합**해서 보여 줍니다. 공유 이미지가 항상 위, 그다음 정리된 목록.
- 올릴 때 브라우저 `<canvas>`로 **최대 폭 1440px · WebP(품질 0.85)** 로 압축하고(WebP 미지원 브라우저는 JPEG), Storage REST(`POST /storage/v1/object/meritz-images/...`)로 파일 → `POST /rest/v1/meritz_images`로 정보 저장 순서입니다. 올린 사람이 없으면 `공유`로 저장됩니다.
- `category`는 `exam` / `dday` / `tips` / `guide` / `quiz` / `notice` / `morning` 중 하나로 저장합니다(DB에 `cheer`로 들어와도 화면에서는 아침응원·캐릭터로 보여 줍니다).
- `sw.js`는 사이트 밖 요청(`supabase.co`)과 `/rest/`, `/storage/` 경로를 가로채지 않습니다. 껍데기 캐시 버전(`CACHE`)은 배포 때 함께 올립니다.

### 관리자 삭제 (바라님이 요청했을 때만)

```sh
# 삭제할 행 확인
python3 .tmp/sbtool.py rows          # 또는 Supabase 대시보드 Table Editor
# DB 행 + Storage 파일 함께 삭제 (Secret Key 사용)
python3 .tmp/sbtool.py delete-row <uuid>
python3 .tmp/sbtool.py delete-obj <storage_path>
```

- 웹 화면에는 **삭제·수정 버튼이 아예 없습니다.** 지우는 일은 위처럼 관리자 키로만 합니다.
- 키는 `.supabase-bara-server.env`(workspace 루트, Git 제외)에만 두고, 스크립트·README·커밋에 옮겨 적지 않습니다.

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
   - 원본 비율이 4:5가 아니면 `"fit": "tall"`(잘리지 않고 다 보이게) 또는 `"fit": "wide"`를 넣습니다.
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
