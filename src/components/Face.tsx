import type { Mood, Tell } from '../lib/types'

const SKIN = {
  a: { hi: '#8a6b57', skin: '#4b3831', lo: '#1b1414', iris: '#523725', irisHi: '#9a7048', hair: '#120e0e', hairHi: '#2c2220', shirt: '#1a2028', shirtHi: '#2b3541' },
  b: { hi: '#95745f', skin: '#523c34', lo: '#1d1516', iris: '#422c22', irisHi: '#8a5f45', hair: '#161114', hairHi: '#2f2429', shirt: '#16241f', shirtHi: '#274238' },
  c: { hi: '#7f6a5d', skin: '#43342f', lo: '#171315', iris: '#2c3846', irisHi: '#73889e', hair: '#0e1015', hairHi: '#262c36', shirt: '#151a26', shirtHi: '#283044' },
}

export default function Face({
  look,
  bpm,
  mood,
  tell,
  accent,
  name,
  className = '',
}: {
  look: 'a' | 'b' | 'c'
  bpm: number
  mood: Mood
  tell: Tell
  accent: string
  name: string
  className?: string
}) {
  const band = bpm >= 140 ? 'max' : bpm >= 110 ? 'high' : bpm >= 88 ? 'mid' : 'low'
  const skin = SKIN[look]

  return (
    <div
      className={`face-stage ${className}`}
      data-mood={mood}
      data-tell={tell}
      data-bpm-band={band}
      style={
        {
          '--skin-hi': skin.hi,
          '--skin': skin.skin,
          '--skin-lo': skin.lo,
          '--iris': skin.iris,
          '--iris-hi': skin.irisHi,
          '--hair': skin.hair,
          '--hair-hi': skin.hairHi,
          '--shirt': skin.shirt,
          '--shirt-hi': skin.shirtHi,
          accentColor: accent,
        } as React.CSSProperties
      }
      aria-label={`${name}의 심문 모습`}
    >
      <div className="face-glow" style={{ background: `radial-gradient(closest-side, ${accent}2e, transparent 75%)` }} />
      <div className="lamp" aria-hidden="true" />
      <div className="chair" aria-hidden="true" />
      <div className="head" data-look={look}>
        <div className="ear left" />
        <div className="ear right" />
        <div className="skin" />
        <div className="hair" />
        <div className="brow left" />
        <div className="brow right" />
        <div className="eye left">
          <div className="iris">
            <div className="pupil" />
          </div>
          <div className="eyelid" />
        </div>
        <div className="eye right">
          <div className="iris">
            <div className="pupil" />
          </div>
          <div className="eyelid" style={{ animationDelay: '0.08s' }} />
        </div>
        {look === 'c' && (
          <div className="glasses" aria-hidden="true">
            <span className="lens left" />
            <span className="lens right" />
            <span className="bridge" />
          </div>
        )}
        <div className="nose" />
        <div className="cheek left" />
        <div className="cheek right" />
        <div className="mouth" />
        <div className="sweat s1" />
        <div className="sweat s2" />
        <div className="sweat s3" />
        <div className="collar" />
      </div>
      <div className="table" aria-hidden="true" />
      <div className="face-glass" />
      <div className="scan" />
      <span className="face-corner tl" />
      <span className="face-corner tr" />
      <span className="face-corner bl" />
      <span className="face-corner br" />
      <div className="face-hud">
        <span>SUBJECT // {name}</span>
        <span style={{ color: accent }}>REC ●</span>
      </div>
    </div>
  )
}
