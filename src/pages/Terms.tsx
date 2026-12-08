import { CONTACT_EMAIL, SITE_NAME } from '../lib/constants'

export default function Terms() {
  return (
    <div className="mx-auto w-full max-w-[760px] px-4 py-10 sm:px-6">
      <p className="mono text-[10px] tracking-[0.2em] text-amber/70">TERMS</p>
      <h1 className="mt-2 text-[26px] font-black tracking-tight text-cream sm:text-[32px]">이용약관</h1>
      <p className="mt-2 text-[11px] text-cream/30">시행일 2026년 12월 8일 · {SITE_NAME}</p>

      <div className="mt-7 space-y-6 text-[12.5px] leading-relaxed text-cream/55">
        <section>
          <h2 className="text-[15px] font-black text-cream">1. 목적</h2>
          <p className="mt-1.5">
            본 약관은 트렌드토픽허브가 제공하는 무료 웹게임 {SITE_NAME}(이하 "게임")의 이용 조건을
            정합니다. 게임을 시작하면 본 약관에 동의한 것으로 봅니다.
          </p>
        </section>

        <section>
          <h2 className="text-[15px] font-black text-cream">2. 게임의 성격</h2>
          <p className="mt-1.5">
            게임의 사건·인물·AI 보안관 '노아'는 모두 허구입니다. 심박수, 동요 게이지, 모순 판정은 게임
            연출이며 실제 거짓말 탐지나 수사·의료적 판단을 대체하지 않습니다.
          </p>
        </section>

        <section>
          <h2 className="text-[15px] font-black text-cream">3. 이용료</h2>
          <p className="mt-1.5">
            게임은 무료이며, 회원가입이나 결제를 요구하지 않습니다. 사이트 운영을 위해 광고가 표시됩니다.
          </p>
        </section>

        <section>
          <h2 className="text-[15px] font-black text-cream">4. 금지 행위</h2>
          <ul className="mt-1.5 list-inside list-disc space-y-1">
            <li>게임을 자동화 도구로 대량 실행해 서버나 광고에 부담을 주는 행위</li>
            <li>결과 카드나 게임 화면을 실제 판정·수사 결과로 오인하게 사용하는 행위</li>
            <li>타인의 명예를 훼손하거나 허위 사실을 유포하는 데 결과 화면을 이용하는 행위</li>
            <li>서비스 운영을 방해하거나 법령을 위반하는 행위</li>
          </ul>
        </section>

        <section>
          <h2 className="text-[15px] font-black text-cream">5. 지식재산권</h2>
          <p className="mt-1.5">
            게임의 시나리오·대사·그래픽·결과 카드 디자인에 대한 권리는 운영자에게 있습니다. 결과 카드
            이미지는 개인 SNS·커뮤니티에 게임을 소개하는 목적으로 자유롭게 공유할 수 있습니다. 상업적
            재판매나 무단 복제는 금합니다.
          </p>
        </section>

        <section>
          <h2 className="text-[15px] font-black text-cream">6. 서비스 변경·중단</h2>
          <p className="mt-1.5">
            운영상 필요에 따라 게임의 내용·사건·기능을 변경하거나 서비스를 중단할 수 있습니다. 무료
            서비스이므로 중단으로 인한 별도의 보상은 제공하지 않습니다.
          </p>
        </section>

        <section>
          <h2 className="text-[15px] font-black text-cream">7. 책임의 한계</h2>
          <p className="mt-1.5">
            게임은 "있는 그대로" 제공되며, 이용이 가능하다는 보장이나 특정 목적에 적합하다는 보장을 하지
            않습니다. 게임 내용을 근거로 한 판단과 그 결과는 이용자에게 있습니다.
          </p>
        </section>

        <section>
          <h2 className="text-[15px] font-black text-cream">8. 준거법</h2>
          <p className="mt-1.5">
            본 약관은 대한민국 법령에 따릅니다. 문의는{' '}
            <a className="text-amber/80 underline decoration-amber/30" href={`mailto:${CONTACT_EMAIL}`}>
              {CONTACT_EMAIL}
            </a>
            로 보내 주세요.
          </p>
        </section>
      </div>
    </div>
  )
}
