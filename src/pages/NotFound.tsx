import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[56dvh] w-full max-w-[560px] flex-col items-center justify-center px-4 text-center">
      <p className="mono text-[10px] tracking-[0.24em] text-hazard/70">NOA // 404</p>
      <h1 className="mt-3 text-[26px] font-black tracking-tight text-cream">그런 심문실은 없습니다</h1>
      <p className="mt-2 text-[12px] leading-relaxed text-cream/40">
        판정 기록에 없는 주소입니다. 사건 목록으로 돌아가 다시 입장하세요.
      </p>
      <div className="mt-5 flex gap-2">
        <Link to="/" className="btn-primary px-4 py-2.5 text-[12px]">사건 목록</Link>
        <Link to="/case/b12" className="btn-ghost px-4 py-2.5 text-[12px]">첫 사건</Link>
      </div>
    </div>
  )
}
