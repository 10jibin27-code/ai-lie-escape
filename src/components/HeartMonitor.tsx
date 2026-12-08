export default function HeartMonitor({
  bpm,
  trace,
  accent,
  flat = false,
  compact = false,
}: {
  bpm: number
  trace: number[]
  accent: string
  flat?: boolean
  compact?: boolean
}) {
  const width = 260
  const height = compact ? 46 : 64
  const samples = trace.length > 2 ? trace.slice(-30) : [bpm, bpm - 2, bpm + 1, bpm]
  const min = Math.min(...samples) - 10
  const max = Math.max(...samples) + 10
  const step = width / Math.max(1, samples.length - 1)
  const points = samples
    .map((value, index) => {
      const x = index * step
      const y = flat ? height * 0.62 : height - 8 - ((value - min) / Math.max(1, max - min)) * (height - 16)
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')

  const zone = bpm >= 140 ? '붕괴 직전' : bpm >= 110 ? '동요' : bpm >= 88 ? '경계' : '안정'
  const zoneColor = bpm >= 140 ? '#ff5f72' : bpm >= 110 ? '#ffb65c' : bpm >= 88 ? '#9aa8ff' : '#4ee8c4'

  return (
    <div className="panel-tight relative overflow-hidden px-3 py-2.5">
      <div className="flex items-end justify-between">
        <div className="flex items-center gap-1.5">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-60" style={{ background: accent }} />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full" style={{ background: accent }} />
          </span>
          <span className="mono text-[9px] text-cream/40">HEART RATE</span>
        </div>
        <span className="mono text-[9px]" style={{ color: zoneColor }}>{zone}</span>
      </div>

      <div className="mt-0.5 flex items-baseline gap-1.5">
        <span
          className="mono text-[30px] font-bold leading-none tabular-nums"
          style={{ color: bpm >= 140 ? '#ff5f72' : '#f5f1e8', textShadow: bpm >= 140 ? '0 0 18px rgba(255,95,114,0.45)' : 'none' }}
        >
          {flat ? '—' : bpm}
        </span>
        <span className="mono text-[10px] text-cream/40">BPM</span>
        {!flat && (
          <span className="mono ml-auto text-[10px]" style={{ color: zoneColor }}>
            {bpm >= 110 ? '▲' : bpm <= 80 ? '▼' : '·'}
          </span>
        )}
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="mt-1 w-full" role="img" aria-label={`심박 파형 ${bpm} BPM`}>
        <defs>
          <linearGradient id="hr-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={accent} stopOpacity="0.35" />
            <stop offset="100%" stopColor={accent} stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((ratio) => (
          <line key={ratio} x1="0" y1={height * ratio} x2={width} y2={height * ratio} stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
        ))}
        <polyline points={points} fill="none" stroke={accent} strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" />
        <polygon points={`0,${height} ${points} ${width},${height}`} fill="url(#hr-fill)" opacity="0.5" />
      </svg>
    </div>
  )
}
