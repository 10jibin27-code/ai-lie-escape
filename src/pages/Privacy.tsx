import { CONTACT_EMAIL, SITE_NAME } from '../lib/constants'

export default function Privacy() {
  return (
    <div className="mx-auto w-full max-w-[760px] px-4 py-10 sm:px-6">
      <p className="mono text-[10px] tracking-[0.2em] text-amber/70">PRIVACY</p>
      <h1 className="mt-2 text-[26px] font-black tracking-tight text-cream sm:text-[32px]">개인정보처리방침</h1>
      <p className="mt-2 text-[11px] text-cream/30">시행일 2026년 12월 8일 · {SITE_NAME}</p>

      <div className="mt-7 space-y-6 text-[12.5px] leading-relaxed text-cream/55">
        <section>
          <h2 className="text-[15px] font-black text-cream">1. 수집하는 정보</h2>
          <p className="mt-1.5">
            {SITE_NAME}는 회원가입을 받지 않으며, 이름·전화번호·이메일 등 이용자를 식별하는 정보를 수집하지
            않습니다. 플레이 중 선택한 질문·증거·진술은 서버로 전송되지 않고 브라우저 메모리 안에서만
            처리됩니다.
          </p>
        </section>

        <section>
          <h2 className="text-[15px] font-black text-cream">2. 브라우저 저장소</h2>
          <p className="mt-1.5">
            최고 등급, 소요 턴, 히든 엔딩 여부만 이 브라우저의 로컬 저장소(localStorage)에 남습니다. 이는
            다음 방문에서 최고 기록을 보여주기 위한 목적이며, 서버로 전송되지 않습니다. 브라우저 설정에서
            저장소를 지우면 즉시 삭제됩니다.
          </p>
        </section>

        <section>
          <h2 className="text-[15px] font-black text-cream">3. 결과 카드</h2>
          <p className="mt-1.5">
            결과 카드 이미지는 이용자의 기기에서 직접 생성·저장됩니다. 이미지나 플레이 기록이 별도 서버에
            업로드되는 일은 없습니다.
          </p>
        </section>

        <section>
          <h2 className="text-[15px] font-black text-cream">4. 광고</h2>
          <p className="mt-1.5">
            본 사이트는 Google AdSense를 통해 광고를 게재합니다. Google은 광고 제공을 위해 쿠키를 사용할 수
            있으며, 이용자는{' '}
            <a className="text-amber/80 underline decoration-amber/30" href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer">
              Google 광고 설정
            </a>
            에서 맞춤 광고를 관리하거나{' '}
            <a className="text-amber/80 underline decoration-amber/30" href="https://www.aboutads.info" target="_blank" rel="noopener noreferrer">
              aboutads.info
            </a>
            에서 제3자 쿠키를 거부할 수 있습니다. 광고 수익은 사이트 운영비로 사용됩니다.
          </p>
        </section>

        <section>
          <h2 className="text-[15px] font-black text-cream">5. 제3자 제공</h2>
          <p className="mt-1.5">
            법령에 따른 요청을 제외하고, 이용자의 정보를 제3자에게 판매·제공하지 않습니다. 수집 자체가
            없으므로 제공할 정보도 없습니다.
          </p>
        </section>

        <section>
          <h2 className="text-[15px] font-black text-cream">6. 아동</h2>
          <p className="mt-1.5">
            본 게임은 만 14세 미만 아동을 대상으로 하지 않으며, 아동으로부터 개인정보를 수집하지 않습니다.
          </p>
        </section>

        <section>
          <h2 className="text-[15px] font-black text-cream">7. 문의</h2>
          <p className="mt-1.5">
            개인정보 관련 문의는{' '}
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
