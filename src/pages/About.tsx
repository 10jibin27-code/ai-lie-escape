import { Link } from 'react-router-dom'
import AdSlot from '../components/AdSlot'
import { CASES } from '../lib/cases'
import { CONTACT_EMAIL, HUB_URL, SITE_NAME, SITE_SUB, SITE_URL } from '../lib/constants'

export default function About() {
  return (
    <div className="mx-auto w-full max-w-[820px] px-4 py-10 sm:px-6">
      <p className="mono text-[10px] tracking-[0.2em] text-amber/70">ABOUT</p>
      <h1 className="mt-2 text-[28px] font-black tracking-tight text-cream sm:text-[34px]">
        {SITE_NAME} — {SITE_SUB}
      </h1>
      <p className="mt-3 text-[13px] leading-relaxed text-cream/50">
        AI 보안관 노아가 판정하는 심문실에서, 당신은 지목된 용의자입니다. 문은 하나뿐이고, 노아는 사람의
        말이 아니라 심박을 믿습니다. 상대의 심박에서 거짓을 찾아 증거로 증명하면 문이 열립니다.
      </p>

      <section className="mt-8 space-y-4">
        <h2 className="text-[18px] font-black text-cream">이 게임이 하려는 것</h2>
        <p className="text-[12.5px] leading-relaxed text-cream/45">
          대화형 추리 게임에서 흔히 빠지는 재미는 '읽는 재미'입니다. {SITE_NAME}는 대사를 읽는 대신, 상대의
          반응을 읽게 합니다. 질문 하나를 던질 때마다 심박 파형이 움직이고, 거짓과 맞닿은 답변에는 0.4초 늦은
          두 번째 산이 생깁니다. 그 산을 보고 진술을 고르고, 맞는 증거를 붙여야 문이 열립니다.
        </p>
        <div className="grid gap-2 sm:grid-cols-3">
          {[
            { t: '읽는 추리', d: 'BPM 파형·동공·말끝·땀. 숫자가 아니라 패턴이 단서입니다.' },
            { t: '턴의 압박', d: '질문 1턴, 추궁 실패는 2턴. 완벽한 판정은 짧게 끝납니다.' },
            { t: '다른 결말', d: '성공·실패·히든. 정답이 아닌 지목에서만 보이는 히든이 있습니다.' },
          ].map((item) => (
            <div key={item.t} className="panel p-4">
              <p className="text-[12.5px] font-black text-cream">{item.t}</p>
              <p className="mt-1 text-[11px] leading-relaxed text-cream/40">{item.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-[18px] font-black text-cream">사건 3건</h2>
        <div className="mt-3 divide-y divide-white/[0.07] overflow-hidden rounded-2xl border border-white/[0.07]">
          {CASES.map((item) => (
            <Link key={item.id} to={`/case/${item.id}`} className="flex items-center gap-3 bg-white/[0.02] px-4 py-3 transition hover:bg-white/[0.05]">
              <span className="mono w-8 shrink-0 text-[10px] text-cream/30">C{item.no}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[12.5px] font-bold text-cream/80">{item.title}</span>
                <span className="block truncate text-[10px] text-cream/35">{item.logline}</span>
              </span>
              <span className="shrink-0 text-[10px] text-cream/25">{item.difficultyLabel}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-[18px] font-black text-cream">만든 사람</h2>
        <p className="mt-2 text-[12.5px] leading-relaxed text-cream/45">
          트렌드토픽허브에서 만든 무료 웹게임입니다. 광고로만 운영되고, 유료 결제·회원가입·앱 설치가
          없습니다. 문의는 <a className="text-amber/80 underline decoration-amber/30" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          으로 주세요.
        </p>
      </section>

      <section className="mt-8 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
        <h2 className="text-[14px] font-black text-cream">안내</h2>
        <ul className="mt-2 space-y-1.5 text-[11.5px] leading-relaxed text-cream/40">
          <li>· 이 게임의 사건·인물·AI 보안관 '노아'는 모두 허구이며 실제 수사·판정과 무관합니다.</li>
          <li>· 심박수는 게임 연출 수치이며 의료적·수사적 판단에 사용할 수 없습니다.</li>
          <li>· 플레이는 브라우저 안에서만 이루어지고 서버로 전송되지 않습니다.</li>
          <li>· 최고 기록만 이 브라우저의 저장소에 남습니다. 기기·브라우저를 바꾸면 초기화됩니다.</li>
        </ul>
      </section>

      <div className="mt-6">
        <AdSlot />
      </div>

      <p className="mt-6 text-[11px] text-cream/25">
        <a className="hover:text-amber" href={SITE_URL}>escape.trendtopichub.com</a> ·{' '}
        <a className="hover:text-amber" href={HUB_URL} target="_blank" rel="noopener noreferrer">무료 웹앱 전체 ↗</a>
      </p>
    </div>
  )
}
