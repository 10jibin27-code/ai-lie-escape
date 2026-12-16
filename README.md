# 심문실 탈출 (Lie Detector Escape)

> **심박은 거짓말을 못 한다.**
> AI 보안관 '노아'가 가둔 심문실에서, 상대의 심박 파형을 읽고 진술+증거로 모순을 간파해 문을 여는 무료 웹게임.
> 예정 도메인: `escape.trendtopichub.com`

- 스택: React 19 + TypeScript + Vite 7 + Tailwind CSS 4 (클라이언트 전용, 서버·유료 API 0)
- 플레이: 회원가입·설치 없이 첫 화면에서 1클릭 진입, 1판 3~5분, 사건 3종
- 결과: S~D 등급, 소요 턴, 간파율, 최고 BPM, 결정적 모순, 히든 엔딩, 9:16·1:1 결과 카드 PNG

---

## 1. 게임 규칙

| 행동 | 턴 | 효과 |
|---|---|---|
| 질문 — 압박 | 1 | 심박↑, 신뢰↓, 진술 1개 확보 |
| 질문 — 회유 | 1 | 신뢰↑, 잠긴 주제 해금, 진술 1개 확보 |
| 질문 — 증거 제시 | 1 | 해당 주제의 진술에 증거를 붙여 반응 확인 (간파는 아님, 힌트) |
| 모순 추궁 — 성공 | 1 | 거짓 간파, 새 진술 해금, BPM 급상승 |
| 모순 추궁 — 실패 | 2 | 오판 +1, 신뢰 -5, 같은 조합 재시도 불가 |
| 최종 지목 | 0 | 필수 간파 수를 채우면 활성화. 오답이면 실패 |

- **BPM은 장식이 아니라 단서다.** 거짓과 맞닿은 답변은 파형에 늦은 2차 피크를 남긴다.
- **사건 3은 역반응형.** 압박에 오히려 차분해지고, 회유에서 심박이 튄다. 앞에서 익힌 판독법이 통하지 않는다.
- 히든 엔딩: 전 거짓 간파 + 오판 0 + 잔여 턴 조건. 사건 2는 **정답이 아닌 사람을 지목해야만** 보이는 결말이 있다.

## 2. 사건

| # | 사건 | 난이도 | 턴 | 필수 간파 | 트릭 |
|---|---|---|---|---|---|
| 1 | B-12 택배함 증발 | ★ | 12 | 2 | 관리카드 동선 vs "관리실을 비운 적 없다" |
| 2 | 새벽 2시, 사라진 31만 2천 원 | ★★ | 11 | 2 | 결제취소 7건 vs "손님이 거의 없었다" / 히든: 점장 지시 |
| 3 | 노아는 틀린 적이 없다 | ★★★ | 13 | 3 | VPN 세션 vs 알리바이 / 히든: 노아 스스로 문을 열었다 |

각 사건: 증거 6장(결정적 3장+함정), 질문 주제 5~6개 × 압박·회유, 거짓 진술 3개(히든 1개 포함), 최종 지목 3지선다, 성공·실패(턴/신뢰)·오답·히든 엔딩.

## 3. 구조

```
src/
  lib/
    types.ts        # 사건·상태·결과 스키마
    engine.ts       # BPM·턴·신뢰·간파·등급·히든 판정 (순수 함수)
    engine.test.ts  # 27개 단위 테스트 (데이터 무결성·최소 클리어 경로 포함)
    cases/          # 사건 3종 데이터 (case1/2/3.ts)
    card.ts         # Canvas API 결과 카드 렌더러 (1080×1920 / 1080×1080)
    storage.ts      # 최고 기록 localStorage
  components/       # Face(CSS 얼굴)·HeartMonitor·Gauge·AdSlot·Layout
  pages/            # Home·Case(심문실+결과)·About·Privacy·Terms·NotFound
public/
  ads.txt           # pub-2988340683154911
  robots.txt · sitemap.xml · favicon.svg · og-cover.png · og.html · fonts/
```

- 이미지 에셋 없음: 얼굴·조명·스캔라인은 전부 CSS, 심박 파형은 SVG, 결과 카드는 Canvas.
- 결과 카드: `document.fonts.ready` 후 Canvas API로 직접 렌더 → `toDataURL` 다운로드(워터마크 없음).
- 저장: 최고 등급/턴/히든 여부만 `localStorage`. 플레이 기록은 서버 전송 없음.

## 4. 실행·검증

```bash
cd projects/ai-lie-escape
npm install          # (이 환경에서는 node_modules 복사로 대체)
npm run dev          # http://127.0.0.1:5173
npm run build        # tsc -b && vite build
npm test             # vitest run (27 tests)
npm run preview -- --port 4173

# 실브라우저 검수 (preview 서버 실행 상태에서)
node scripts/visual-check.cjs http://127.0.0.1:4173
node scripts/case3-check.cjs  http://127.0.0.1:4173
node scripts/og-shot.cjs      http://127.0.0.1:4173
```

검수 환경 라이브러리 경로(이 컨테이너):
```bash
export PATH=$HOME/.tools/node-v22.14.0-linux-x64/bin:$PATH
export LD_LIBRARY_PATH=/workspace/.tools/chromium/xdbus/x/usr/lib/x86_64-linux-gnu:/workspace/.tools/chromium/sysroot_extract/usr/lib/x86_64-linux-gnu:/workspace/.tools/chromium/sysroot_extract/lib/x86_64-linux-gnu
```

### 검수 결과 (2026-12-08)

- `npm run build` 성공 · 테스트 **27/27 통과**
- 데스크톱 1280×800: 홈 → 사건 1 심문 → 질문 2회 → 모순 2회 간파 → 최종 지목 → 결과 A등급 → 결과 카드 PNG 저장(1.3MB, 1080×1920 확인) · 콘솔 에러 0 · 가로 스크롤 0px
- 모바일 390×844: 동일 플로우 완주 · 카드 PNG 1.3MB 저장 · 홈/심문/결과/사건2 **가로 스크롤 0px**
- 사건 3 히든 루트: 회유 4회 → 간파 3회 → 노아 원본 로그 증거 제시 → 윤태경 지목 → **HIDDEN·S등급·간파율 100%·8/13턴**, 9:16 카드 1.77MB 저장 · 콘솔 에러 0
- `/about`·`/privacy`·`/terms`·404 폴백 정상, 데스크톱·모바일 오버플로 0
- 스크린샷: `screenshots/` (desktop-01~10, mobile-01~08, case3 히든 카드, `report.json`)

## 5. SEO·애드센스

- `ca-pub-2988340683154911` 로더 + `AdSlot`(미충전/차단 시 빈 상자 대신 안내 카드)
- `public/ads.txt`, `robots.txt`, `sitemap.xml`(홈+사건 3+about/privacy/terms)
- OG/Twitter 카드(`og-cover.png` 1200×630), JSON-LD `VideoGame` + `FAQPage`
- `vercel.json`: SPA rewrite, 폰트 캐시 헤더
- 애드센스 슬롯: escape 전용 단위(escape-feed `6143750132`)

## 6. 배포 준비(승인 후)

1. GitHub `10jibin27-code/ai-lie-escape` 공개 레포 푸시 (커밋 작성자 `박지빈 <10jibin27@gmail.com>`)
2. Vercel Import → `escape.trendtopichub.com` 도메인 추가
3. 가비아 CNAME `escape` → Vercel 값, SSL/HTTP 200 확인
4. GSC·Bing·네이버 사이트맵/색인 등록, `hub.trendtopichub.com` 카드 추가
5. 애드센스 전용 슬롯 발급 후 `ADSENSE_SLOT` 교체
