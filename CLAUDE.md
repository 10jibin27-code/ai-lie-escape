# CLAUDE.md

이 문서는 Claude Code(터미널)와 클라우드 스레드가 이 저장소에서 작업할 때 따르는 규칙입니다.

> 공개 저장소다. 비밀값·내부 계정·수익 정보·비공개 저장소 이름을 커밋하지 않는다.

## 0. 프로젝트
- 이름: 심문실 탈출 (`ai-lie-escape`)
- 한 줄 소개: AI 보안관 '노아'의 심문실에서 심박(BPM) 파형으로 거짓을 간파해 문을 여는 3~5분 추리 웹게임 (사건 3종)
- 형태: 웹게임 (정적 프론트엔드, 서버·유료 API 0원)
- 도메인: `https://escape.trendtopichub.com/`
- 스택: React 19 + TypeScript 5.9 + Vite 7 + Tailwind CSS 4 + react-router-dom 7 + vitest 3
- 배포: Vercel (`vercel.json`: SPA rewrite + 폰트 캐시 헤더)

## 1. 명령 (이것만 쓴다)
```bash
npm ci
npm run dev           # vite (127.0.0.1)
npm run build         # tsc -b && vite build
npm test              # vitest run (사건 데이터 무결성·최소 클리어 경로 포함)
npm run preview -- --port 4173
node scripts/visual-check.cjs http://127.0.0.1:4173   # 실브라우저 검수
node scripts/case3-check.cjs  http://127.0.0.1:4173   # 사건 3 히든 루트
node scripts/og-shot.cjs      http://127.0.0.1:4173   # OG 이미지 재생성
```
- 커밋 전 필수: `npm run build` → `npm test`. 하나라도 실패하면 **커밋하지 않는다**.
- 배포: main 푸시 → Vercel 자동 배포.

## 2. 승인 경계 (위반 시 작업 중단)
스스로 해도 되는 것: 파일 읽기, 코드 수정, 로컬 빌드·테스트, 브랜치 생성, 커밋.
**먼저 물어야 하는 것**:
1. `main` 머지·푸시, 태그 푸시, `git push --force`
2. Vercel 프로덕션 배포·도메인/CNAME/DNS 변경
3. 유료 API·결제·외부 스크립트 추가
4. 파일 삭제, `ads.txt`·`robots.txt`·`sitemap.xml`·`vercel.json` 수정
5. 비밀키·토큰이 필요한 단계
- 비밀값은 절대 커밋하지 않는다. `dist/`·`node_modules/`·`screenshots/` 커밋 금지(검수 산출물은 필요 시 별도 확인).

## 3. 작업 절차
1. 관련 파일을 먼저 읽고 현재 동작을 한 줄로 요약한다.
2. 계획을 **3줄 이내**로 먼저 쓰고(무엇을·왜·영향 범위), 그다음 코드를 고친다.
3. 변경은 **최소 diff**. 요청 밖 리팩터링·포맷팅·의존성 업그레이드를 섞지 않는다.
4. 빌드·테스트를 실제로 돌리고 출력을 그대로 붙인다. 못 돌렸으면 "못 돌림"이라고 쓴다.
5. 1커밋 = 1목적. 메시지는 `feat|fix|chore|refactor|docs(scope): 한국어 요약`.

## 4. 코드 규칙
- TypeScript `strict`. `any`·`@ts-ignore` 금지(불가피하면 `unknown` + 타입 가드).
- 판정 로직(BPM·턴·신뢰·간파·등급·히든)은 `src/lib/engine.ts`의 순수 함수. 컴포넌트에 규칙을 넣지 않는다.
- 사건 데이터는 `src/lib/cases/case1.ts`·`case2.ts`·`case3.ts`에만 둔다. 밸런스 수치(턴·필수 간파·BPM)는 각 파일 상단 상수 블록에 모은다.
- 사건 데이터를 고치면 `src/lib/engine.test.ts`(데이터 무결성·최소 클리어 경로)를 반드시 통과시킨다. 기대값을 바꿔야 하면 이유를 커밋 메시지에 적는다.
- 이미지 에셋 없음: 얼굴·조명·스캔라인은 CSS, 심박 파형은 SVG, 결과 카드는 `src/lib/card.ts` Canvas(1080×1920 / 1080×1080).
- 스타일은 Tailwind 4 유틸만. 문구는 한국어. 모바일 360px 가로 스크롤 0, 터치 타깃 44px 이상.
- 저장은 최고 기록만 `localStorage`(`src/lib/storage.ts`). 플레이 기록을 서버로 보내지 않는다.

## 5. 게임 규칙
- 첫 화면에서 1클릭으로 심문 시작. 튜토리얼로 진입을 막지 않는다.
- 사건 3은 역반응형(압박에 차분, 회유에 심박 상승) — 다른 사건과 규칙을 섞지 않는다.
- 히든 엔딩 조건(전 거짓 간파 + 오판 0 + 잔여 턴)을 바꾸면 README §1·§2 표도 같이 갱신한다.
- 결과 화면 등급 S~D·소요 턴·간파율·최고 BPM·결정적 모순 표기를 유지한다.

## 6. AdSense·개인정보 (필수)
- `public/ads.txt`(pub-2988340683154911)를 지우거나 도메인을 바꾸지 않는다.
- AdSense 로더는 실서비스 도메인(`*.trendtopichub.com`)에서만 동적으로 로드한다(프리뷰 가드).
- 광고 슬롯 ID는 `src/lib/constants.ts`의 `ADSENSE_SLOT`(escape 전용 `6143750132`) 한 곳에서만 읽는다. 컴포넌트에 하드코딩 금지.
- `AdSlot`은 미충전·차단 시 빈 상자 대신 안내 카드를 보여준다. 이 폴백을 유지한다.
- 개인정보처리방침 `/privacy`(`src/pages/Privacy.tsx`), 약관 `/terms`(`src/pages/Terms.tsx`), `/about` 푸터 링크 유지.
- 광고가 선택지·타이머 등 게임 조작을 가리지 않게 모바일 390px에서 확인한다. 실제 광고 ID로 자체 클릭 금지.

## 7. SEO·공유 규칙
- `index.html`·`public/og-cover.png`·JSON-LD(VideoGame + FAQPage)를 유지한다.
- 결과 카드는 `document.fonts.ready` 뒤 Canvas로 직접 렌더 → `toDataURL` 다운로드(워터마크 없음).

## 8. 배포·검증 점검 (푸시 후)
| # | 항목 | 확인 |
|---|---|---|
| 1 | 빌드 | `tsc -b && vite build` 통과, 경고 0 |
| 2 | 테스트 | `vitest run` 전부 통과 |
| 3 | 도메인 | `https://escape.trendtopichub.com/` HTTP 200, 콘솔 에러 0 |
| 4 | 광고·방침 | `/ads.txt` 200, `/privacy`·`/about`·`/terms`·404 폴백 정상 |
| 5 | 플레이 | 사건 1 클리어 → 결과 → 카드 PNG 저장, 사건 3 히든 루트 1회 |
| 6 | 모바일 | 390×844 가로 스크롤 0, 홈·심문·결과 |

## 9. 커밋·PR
```bash
npm run build && npm test
git add -A && git commit -m "fix(case): 변경 요약"
git push origin <branch>
```
- PR 본문: ①무엇을 ②왜 ③검증(명령 출력) ④사용자 영향 ⑤롤백 방법.

## 10. 응답 형식
1. 결론 1줄
2. 변경 파일 목록(경로 + 한 줄 설명)
3. 실행한 명령과 결과 요약(실패는 그대로)
4. 다음에 운영자가 할 일(있다면 번호로)
5. 승인이 필요한 항목이 있으면 맨 끝에 `승인 필요: …` 한 줄

## 11. 하지 말 것
- 요청 없는 의존성 추가·메이저 업그레이드
- 승인 없는 프로덕션 배포·결제 연동·광고 슬롯 변경
- 확인 없이 "배포 완료"라고 쓰기
- 사용자 데이터·키를 로그에 출력
- 광고 클릭 유도 문구, 실제 광고 ID로 자체 테스트

---

<!-- 초안 생성 2026-12-20 · documents/coding-setup/CLAUDE_AGENTS_PATCH_PLAN.md · 승인 후 커밋 -->
