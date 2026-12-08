export default function Gauge({
  label,
  value,
  hint,
  accent,
  danger = false,
}: {
  label: string
  value: number
  hint?: string
  accent: string
  danger?: boolean
}) {
  const clamped = Math.max(0, Math.min(100, value))
  const color = danger ? (clamped <= 25 ? '#ff5f72' : clamped <= 50 ? '#ffb65c' : accent) : accent

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-bold tracking-wide text-cream/45">{label}</span>
        <span className="mono text-[10px] tabular-nums" style={{ color }}>
          {Math.round(clamped)}
        </span>
      </div>
      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
        <div
          className="h-full rounded-full transition-[width] duration-500"
          style={{ width: `${clamped}%`, background: color, boxShadow: `0 0 12px ${color}66` }}
        />
      </div>
      {hint && <p className="mt-1 text-[9.5px] leading-snug text-cream/30">{hint}</p>}
    </div>
  )
}
