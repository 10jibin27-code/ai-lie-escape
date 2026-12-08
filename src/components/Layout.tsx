import { useEffect } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { CONTACT_EMAIL, HUB_URL, NAV, SITE_NAME, SITE_SUB } from '../lib/constants'

function Header() {
  const { pathname } = useLocation()
  const inRoom = pathname.startsWith('/case/')

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-void/75 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-[1120px] items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link to="/" className="flex min-w-0 items-center gap-2.5" aria-label={`${SITE_NAME} 홈`}>
          <span className="relative grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.05]">
            <span className="absolute h-4 w-4 rounded-full border border-amber/70" />
            <span className="h-1.5 w-1.5 rounded-full bg-amber shadow-[0_0_10px_#ffb65c]" />
          </span>
          <span className="min-w-0 leading-tight">
            <span className="block truncate text-[14.5px] font-black tracking-tight text-cream">{SITE_NAME}</span>
            <span className="mono hidden text-[9px] tracking-[0.16em] text-dim sm:block">LIE DETECTOR ESCAPE</span>
          </span>
        </Link>

        <nav className="flex shrink-0 items-center gap-1">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="hidden rounded-full px-3 py-2 text-[12px] font-bold text-cream/55 transition hover:text-cream sm:block"
            >
              {item.label}
            </Link>
          ))}
          <Link
            to={inRoom ? '/' : '/#cases'}
            className="rounded-full border border-amber/30 bg-amber/10 px-3.5 py-2 text-[12px] font-black text-amber transition hover:bg-amber/15"
          >
            {inRoom ? '사건 목록' : '심문 시작'}
          </Link>
        </nav>
      </div>
    </header>
  )
}

function Footer() {
  return (
    <footer className="mt-16 border-t border-white/[0.07] px-4 pb-10 pt-10 sm:px-6">
      <div className="mx-auto w-full max-w-[1120px]">
        <div className="flex flex-wrap items-start justify-between gap-8">
          <div className="max-w-[460px]">
            <div className="flex items-center gap-2.5">
              <span className="relative grid h-8 w-8 place-items-center rounded-lg border border-white/10 bg-white/[0.05]">
                <span className="absolute h-3.5 w-3.5 rounded-full border border-amber/60" />
                <span className="h-1 w-1 rounded-full bg-amber" />
              </span>
              <div>
                <p className="text-[13px] font-black text-cream">{SITE_NAME}</p>
                <p className="text-[11px] text-dim">{SITE_SUB}</p>
              </div>
            </div>
            <p className="mt-4 text-[11px] leading-relaxed text-cream/30">
              이 게임은 픽션입니다. 등장하는 인물·사건·AI 보안관 '노아'는 모두 허구이며 실제 수사·판정·채용과
              무관합니다. 심박수는 게임 연출 수치이고 의료적 판단에 쓸 수 없습니다. 입력이나 플레이 기록은
              서버로 전송되지 않으며 최고 기록만 이 브라우저에 남습니다.
            </p>
          </div>
          <nav className="flex flex-wrap gap-x-5 gap-y-2.5 text-[12px] text-cream/55">
            <Link className="hover:text-amber" to="/about">게임 소개</Link>
            <Link className="hover:text-amber" to="/privacy">개인정보처리방침</Link>
            <Link className="hover:text-amber" to="/terms">이용약관</Link>
            <Link className="hover:text-amber" to="/#cases">사건 3종</Link>
            <a className="hover:text-amber" href={`mailto:${CONTACT_EMAIL}`}>문의 {CONTACT_EMAIL}</a>
            <a className="hover:text-amber" href={HUB_URL} target="_blank" rel="noopener noreferrer">
              무료 웹앱 전체 ↗
            </a>
          </nav>
        </div>
        <p className="mt-8 text-[11px] text-cream/20">
          © {new Date().getFullYear()} 트렌드토픽허브 · {SITE_NAME}. All rights reserved.
        </p>
      </div>
    </footer>
  )
}

export default function Layout() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="relative z-10 flex min-h-dvh flex-col">
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="grid-floor absolute inset-0 opacity-40" />
        <div className="absolute -left-40 top-0 h-[420px] w-[420px] rounded-full bg-amber/[0.06] blur-[110px]" />
        <div className="absolute -right-40 top-1/3 h-[460px] w-[460px] rounded-full bg-[#3d2bff]/[0.08] blur-[120px]" />
        <div className="absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-void to-transparent" />
      </div>
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
