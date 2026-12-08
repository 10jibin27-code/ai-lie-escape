import { useEffect, useRef, useState } from 'react'
import { ADSENSE_CLIENT, ADSENSE_SLOT, HUB_URL } from '../lib/constants'

declare global {
  interface Window {
    adsbygoogle?: Array<Record<string, unknown>>
  }
}

/**
 * 애드센스 슬롯. 스크립트가 없거나 차단된 환경(로컬 검수·광고차단)에서는
 * 빈 상자를 남기지 않고 같은 자리에 자체 안내 카드를 보여준다.
 */
export default function AdSlot({ className = '' }: { className?: string }) {
  const insRef = useRef<HTMLModElement>(null)
  const [status, setStatus] = useState<'checking' | 'pending' | 'filled' | 'unfilled'>('checking')

  useEffect(() => {
    if (!import.meta.env.PROD) {
      setStatus('unfilled')
      return
    }
    let timer = 0
    let startedAt = Date.now()
    const poll = () => {
      if (typeof window.adsbygoogle === 'undefined') {
        if (Date.now() - startedAt > 4500) setStatus('unfilled')
        else timer = window.setTimeout(poll, 350)
        return
      }
      try {
        window.adsbygoogle.push({})
        setStatus('pending')
      } catch {
        setStatus('unfilled')
        return
      }
      startedAt = Date.now()
      const check = window.setInterval(() => {
        const current = insRef.current?.getAttribute('data-ad-status')
        if (current === 'filled') {
          setStatus('filled')
          window.clearInterval(check)
        } else if (current === 'unfilled' || Date.now() - startedAt > 5000) {
          setStatus('unfilled')
          window.clearInterval(check)
        }
      }, 400)
    }
    poll()
    return () => {
      window.clearTimeout(timer)
    }
  }, [])

  if (status !== 'pending' && status !== 'filled') {
    return (
      <aside
        className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/[0.07] bg-white/[0.025] px-4 py-3.5 ${className}`}
        aria-label="트렌드토픽허브 안내"
      >
        <p className="text-[11px] font-semibold text-cream/50">
          이 판정, 친구는 통과할까? <span className="text-cream/30">도전장을 보내 보세요.</span>
        </p>
        <a
          href={HUB_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[11px] font-bold text-amber/80 hover:text-amber"
        >
          무료 웹앱 전체 보기 ↗
        </a>
      </aside>
    )
  }

  return (
    <div className={`max-h-[300px] overflow-hidden rounded-2xl border border-white/[0.07] px-2 py-2 ${className}`}>
      <p className="px-2 pb-1 text-[9px] tracking-[0.2em] text-dim">광고</p>
      <ins
        ref={insRef}
        className="adsbygoogle block"
        style={{ display: 'block', minHeight: 80, maxHeight: 250 }}
        data-ad-client={ADSENSE_CLIENT}
        data-ad-slot={ADSENSE_SLOT}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  )
}
