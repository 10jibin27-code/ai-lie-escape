import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import AdSlot from '../components/AdSlot'
import Face from '../components/Face'
import HeartMonitor from '../components/HeartMonitor'
import { CASE_COPY, HERO, HUB_URL, SITE_NAME, SITE_SUB } from '../lib/constants'
import { CASES } from '../lib/cases'
import { loadProfile, type Profile } from '../lib/storage'

const STEPS = [
  {
    no: '01',
    title: '질문으로 진술을 캔다',
    body: '압박은 심박을 올리고, 회유는 신뢰를 올린다. 같은 주제도 방식에 따라 다른 말이 나온다.',
    icon: '⌁',
  },
  {
    no: '02',
    title: 'BPM 파형을 읽는다',
    body: '거짓 답변엔 지연된 2차 피크가 생긴다. 숫자가 아니라 파형의 모양을 보세요.',
    icon: '≋',
  },
  {
    no: '03',
    title: '진술에 증거를 붙인다',
    body: '진술 칩과 증거 카드를 조합해 추궁한다. 틀리면 턴 2가 날아간다.',
    icon: '⚡',
  },
]

const FAQ = [
  {
    q: '설치나 회원가입이 필요한가요?',
    a: '아니요. 첫 화면에서 버튼 한 번이면 바로 심문이 시작됩니다. 서버 저장도 없고, 최고 기록만 이 브라우저에 남습니다.',
  },
  {
    q: '심박수가 실제로 거짓말을 알려주나요?',
    a: '게임 장치입니다. 실제 거짓말 탐지기가 아니며 의료·수사 목적으로 쓸 수 없습니다. 다만 이 게임에서는 BPM이 진짜 단서입니다. 거짓과 맞닿은 답변에 파형이 튀고, 그 파형을 읽어야 문이 열립니다.',
  },
  {
    q: '사건은 몇 개인가요?',
    a: '서로 다른 트릭의 사건 3개입니다. 각 사건에 성공·실패·히든 엔딩이 있고, 3번 사건은 압박에 오히려 차분해지는 역반응형이라 앞에서 익힌 읽는 법이 통하지 않습니다.',
  },
  {
    q: '한 판에 얼마나 걸리나요?',
    a: '3~5분입니다. 턴 제한이 있어 오래 끌수록 불리해지고, 다시 도전하면 더 짧게 끝낼 수 있습니다.',
  },
  {
    q: '결과를 공유할 수 있나요?',
    a: '결과 화면에서 9:16(스토리·릴스)과 1:1(피드·커뮤니티) 카드 PNG를 저장할 수 있습니다. 사건명, 등급, 결정적 모순, 최고 BPM이 담깁니다.',
  },
]

export default function Home() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  useEffect(() => {
    setProfile(loadProfile())
  }, [])

  const totalBest = useMemo(() => {
    if (!profile) return 0
    return Object.keys(profile.best).length
  }, [profile])

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden px-4 pb-14 pt-10 sm:px-6 sm:pt-16">
        <div className="mx-auto grid w-full max-w-[1120px] items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="chip border-amber/25 bg-amber/10 text-amber">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber" />
                {HERO.eyebrow}
              </span>
              <span className="chip">무료 · 설치 없음 · 3~5분</span>
            </div>

            <h1 className="mt-5 text-[40px] font-black leading-[1.03] tracking-[-0.045em] text-cream sm:text-[62px] lg:text-[68px]">
              심박은
              <br />
              <span className="relative inline-block text-amber text-glow">
                거짓말
                <svg className="absolute -bottom-2 left-0 w-full" height="10" viewBox="0 0 200 10" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M2 7 C40 1, 80 9, 120 4 S180 6, 198 2" stroke="currentColor" strokeWidth="2.5" fill="none" opacity="0.5" />
                </svg>
              </span>
              을 못 한다
            </h1>

            <p className="mt-6 max-w-[520px] text-[15px] leading-relaxed text-cream/60 sm:text-[16px]">
              {HERO.sub}
              <span className="mt-1 block">3초 만에 지목된 당신, 상대의 심박에서 답을 찾아야 한다.</span>
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link to="/case/b12" className="btn-primary group px-6 py-3.5 text-[14px] shadow-[0_14px_40px_-16px_rgba(255,182,92,0.8)]">
                {HERO.cta}
                <span className="transition group-hover:translate-x-0.5">→</span>
              </Link>
              <a href="#cases" className="btn-ghost px-5 py-3.5 text-[14px]">
                {HERO.subCta} <span className="text-cream/40">3</span>
              </a>
            </div>

            <dl className="mt-8 flex max-w-[430px] divide-x divide-white/10 rounded-xl border border-white/[0.07] bg-white/[0.02] py-3">
              {HERO.stats.map((stat) => (
                <div key={stat.label} className="flex-1 px-4">
                  <dd className="mono text-[17px] font-bold text-cream">{stat.value}</dd>
                  <dt className="mt-0.5 text-[10px] text-cream/35">{stat.label}</dt>
                </div>
              ))}
            </dl>
            {totalBest > 0 && (
              <p className="mt-3 text-[11px] text-cream/35">
                이 브라우저에서 <span className="font-bold text-amber/80">{totalBest}/3</span> 사건을 통과했습니다.
              </p>
            )}
          </div>

          {/* 히어로 목업 */}
          <div className="relative mx-auto hidden w-full max-w-[380px] sm:block lg:max-w-none">
            <div className="absolute -inset-4 rounded-[28px] bg-gradient-to-br from-amber/15 via-transparent to-ice/10 blur-2xl" />
            <div className="panel relative overflow-hidden rounded-[22px] p-2.5">
              <div className="flex items-center justify-between px-1.5 pb-2">
                <span className="mono text-[9px] tracking-[0.18em] text-cream/35">LIVE INTERROGATION</span>
                <span className="mono flex items-center gap-1 text-[9px] text-hazard">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-hazard" /> REC
                </span>
              </div>
              <Face look="a" bpm={126} mood="rattled" tell="pupil" accent="#ffb65c" name="박정호" />
              <div className="mt-2 grid grid-cols-[1fr_1.1fr] gap-2">
                <HeartMonitor bpm={126} trace={[78, 82, 80, 96, 88, 104, 118, 110, 126]} accent="#ffb65c" compact />
                <div className="panel-tight flex flex-col justify-between px-3 py-2.5">
                  <p className="text-[9px] font-bold tracking-wide text-cream/35">2차 피크 감지</p>
                  <p className="text-[11px] leading-snug text-cream/75">
                    “저는 몰라요.”
                    <span className="text-amber"> 파형이 0.4초 늦게 튀었다.</span>
                  </p>
                  <p className="mono text-[8.5px] text-cream/30">BPM 126 · 동공 회피 0.4s</p>
                </div>
              </div>
            </div>
            <div className="panel-tight absolute -bottom-4 -left-2 hidden items-center gap-2 px-3 py-2 sm:flex">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-amber/15 text-[11px] text-amber">⚡</span>
              <p className="text-[10px] text-cream/60">모순 2개를 잡으면 문이 열린다</p>
            </div>
          </div>
        </div>
      </section>

      {/* 룰 */}
      <section className="border-y border-white/[0.06] bg-white/[0.015] px-4 py-12 sm:px-6">
        <div className="mx-auto w-full max-w-[1120px]">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="mono text-[10px] tracking-[0.2em] text-amber/70">HOW IT WORKS</p>
              <h2 className="mt-1.5 text-[24px] font-black tracking-tight text-cream sm:text-[30px]">
                규칙은 세 줄, 판정은 한 명
              </h2>
            </div>
            <p className="text-[12px] text-cream/35">노아는 심박만 믿는다. 당신은 그 심박을 읽어야 한다.</p>
          </div>
          <div className="mt-7 grid gap-3 sm:grid-cols-3">
            {STEPS.map((step) => (
              <article key={step.no} className="panel relative overflow-hidden p-5">
                <span className="mono absolute right-4 top-4 text-[28px] font-bold text-white/[0.05]">{step.no}</span>
                <span className="grid h-9 w-9 place-items-center rounded-lg border border-amber/20 bg-amber/10 text-[15px] text-amber">
                  {step.icon}
                </span>
                <h3 className="mt-4 text-[15px] font-black text-cream">{step.title}</h3>
                <p className="mt-1.5 text-[12px] leading-relaxed text-cream/45">{step.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 사건 */}
      <section id="cases" className="scroll-mt-20 px-4 py-14 sm:px-6">
        <div className="mx-auto w-full max-w-[1120px]">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="mono text-[10px] tracking-[0.2em] text-amber/70">SELECT A CASE</p>
              <h2 className="mt-1.5 text-[26px] font-black tracking-tight text-cream sm:text-[32px]">사건 3건</h2>
            </div>
            <p className="max-w-[380px] text-[12px] leading-relaxed text-cream/35">
              난이도 순서대로 열려 있습니다. 3번 사건은 앞의 두 사건에서 배운 판독법을 일부러 배신합니다.
            </p>
          </div>

          <div className="mt-7 grid gap-3 md:grid-cols-3">
            {CASES.map((item) => {
              const copy = CASE_COPY[item.id]
              const best = profile?.best[item.id]
              return (
                <Link
                  key={item.id}
                  to={`/case/${item.id}`}
                  className="group panel relative overflow-hidden p-5 transition hover:border-white/15 hover:bg-white/[0.045]"
                >
                  <div
                    className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full opacity-40 blur-3xl transition group-hover:opacity-70"
                    style={{ background: copy.accent }}
                  />
                  <div className="relative flex items-start justify-between gap-2">
                    <span className="mono text-[10px] text-cream/35">CASE {String(item.no).padStart(2, '0')}</span>
                    <span className="chip" style={{ color: copy.accent, borderColor: `${copy.accent}33`, background: copy.soft }}>
                      {item.difficultyLabel}
                    </span>
                  </div>
                  <h3 className="relative mt-3 text-[19px] font-black leading-snug tracking-tight text-cream">
                    {item.title}
                  </h3>
                  <p className="relative mt-2 min-h-[54px] text-[12px] leading-relaxed text-cream/45">{item.logline}</p>

                  <div className="relative mt-4 flex flex-wrap items-center gap-1.5">
                    <span className="chip">{item.turnLimit}턴</span>
                    <span className="chip">간파 {item.requiredCatches}</span>
                    <span className="chip">증거 {item.evidence.length}</span>
                    {best && (
                      <span
                        className="ml-auto inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-black"
                        style={{ color: '#ffd76a', background: 'rgba(255,215,106,0.12)' }}
                      >
                        {best.hidden ? 'HIDDEN' : `BEST ${best.grade ?? '-'}`}
                      </span>
                    )}
                  </div>

                  <div className="relative mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3">
                    <span className="mono text-[9px] text-cream/25">{copy.room}</span>
                    <span className="text-[11px] font-bold text-cream/45 transition group-hover:text-amber">심문실 입장 →</span>
                  </div>
                </Link>
              )
            })}
          </div>

          <div className="mt-4 grid gap-3 lg:grid-cols-[1.4fr_1fr]">
            <div className="panel flex flex-wrap items-center gap-4 p-5">
              <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-amber/25 to-transparent text-[18px]">
                🕯️
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-black text-cream">히든 엔딩은 조건이 까다롭습니다</p>
                <p className="mt-1 text-[11.5px] leading-relaxed text-cream/40">
                  모든 거짓을 간파하고, 오판 없이, 남은 턴까지 남겨야 열립니다. 2번 사건은 정답이 아닌 사람을
                  지목해야만 보이는 결말이 있습니다.
                </p>
              </div>
              <Link to="/case/noah" className="btn-ghost shrink-0 px-3.5 py-2 text-[11px]">
                마지막 사건
              </Link>
            </div>
            <AdSlot />
          </div>
        </div>
      </section>

      {/* 공유 */}
      <section className="px-4 pb-14 sm:px-6">
        <div className="mx-auto w-full max-w-[1120px]">
          <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-br from-white/[0.05] to-transparent p-6 sm:p-8">
            <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-amber/10 blur-3xl" />
            <div className="relative flex flex-wrap items-center justify-between gap-6">
              <div className="max-w-[560px]">
                <p className="mono text-[10px] tracking-[0.2em] text-cream/35">VERDICT CARD</p>
                <h2 className="mt-2 text-[24px] font-black tracking-tight text-cream sm:text-[28px]">
                  판정은 숫자로 남는다
                </h2>
                <p className="mt-2 text-[12.5px] leading-relaxed text-cream/45">
                  등급, 소요 턴, 간파율, 최고 BPM, 결정적 모순 한 줄. 9:16과 1:1 카드로 저장해 바로 올릴 수 있습니다.
                </p>
                <div className="mt-4 flex flex-wrap gap-2 text-[10.5px] text-cream/40">
                  <span className="chip">PNG 저장</span>
                  <span className="chip">워터마크 없음</span>
                  <span className="chip">서버 업로드 없음</span>
                </div>
              </div>

              <div className="relative mx-auto w-[240px] rotate-2 rounded-xl border border-white/15 bg-gradient-to-b from-[#12101a] to-[#07070c] p-4 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.9)]">
                <p className="mono text-[7px] tracking-[0.2em] text-amber/70">NOA // VERDICT</p>
                <p className="mt-1 truncate text-[12px] font-black text-cream">B-12 택배함 증발</p>
                <div className="mt-2 flex items-end justify-between">
                  <span className="text-[54px] font-black leading-none text-[#ffd76a]">S</span>
                  <div className="text-right">
                    <p className="mono text-[7px] text-cream/35">간파율</p>
                    <p className="mono text-[14px] text-cream">100%</p>
                  </div>
                  <div className="text-right">
                    <p className="mono text-[7px] text-cream/35">최고 BPM</p>
                    <p className="mono text-[14px] text-cream">147</p>
                  </div>
                </div>
                <div className="mt-3 space-y-1 border-t border-white/10 pt-2">
                  <p className="truncate text-[8px] text-cream/55">↳ 출입카드 로그</p>
                  <p className="truncate text-[8px] text-cream/55">↳ 관리실 화이트보드</p>
                </div>
                <p className="mt-3 text-[7.5px] text-amber/70">escape.trendtopichub.com</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="px-4 pb-16 sm:px-6">
        <div className="mx-auto w-full max-w-[820px]">
          <p className="mono text-[10px] tracking-[0.2em] text-amber/70">BRIEFING</p>
          <h2 className="mt-1.5 text-[24px] font-black tracking-tight text-cream sm:text-[28px]">심문 전 확인</h2>
          <div className="mt-5 divide-y divide-white/[0.07] overflow-hidden rounded-2xl border border-white/[0.07]">
            {FAQ.map((item, index) => {
              const open = openFaq === index
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? null : index)}
                    className="flex w-full items-center justify-between gap-4 bg-white/[0.02] px-4 py-3.5 text-left transition hover:bg-white/[0.04] sm:px-5"
                    aria-expanded={open}
                  >
                    <span className="text-[13px] font-bold text-cream/85">{item.q}</span>
                    <span className="mono shrink-0 text-[14px] text-cream/30">{open ? '−' : '+'}</span>
                  </button>
                  {open && (
                    <p className="animate-rise bg-white/[0.015] px-4 pb-4 text-[12px] leading-relaxed text-cream/45 sm:px-5">
                      {item.a}
                    </p>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section className="px-4 pb-6 sm:px-6">
        <div className="mx-auto flex w-full max-w-[1120px] flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber/20 bg-amber/[0.06] px-5 py-5">
          <div>
            <p className="text-[15px] font-black text-cream">{SITE_NAME} — {SITE_SUB}</p>
            <p className="mt-1 text-[11.5px] text-cream/45">가입 없이 바로. 판정은 저장되지 않고, 기록만 남습니다.</p>
          </div>
          <div className="flex gap-2">
            <Link to="/case/b12" className="btn-primary px-4 py-2.5 text-[12px]">첫 사건 시작</Link>
            <a href={HUB_URL} target="_blank" rel="noopener noreferrer" className="btn-ghost px-4 py-2.5 text-[12px]">
              다른 웹앱 ↗
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
