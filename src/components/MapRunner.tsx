import { useEffect, useMemo, useRef, useState } from 'react'

interface MapRunnerProps {
  tick: number
  boost?: boolean
}

export default function MapRunner({ tick, boost }: MapRunnerProps) {
  const [speedMul, setSpeedMul] = useState<number>(1)
  const containerRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!boost) return
    setSpeedMul(1.75)
    const t = window.setTimeout(() => setSpeedMul(1), 900)
    return () => window.clearTimeout(t)
  }, [boost, tick])

  // Derive pseudo-random angles from tick to vary the road directions
  const { angle1, angle2, angle3 } = useMemo(() => {
    const rng = (seed: number) => (Math.sin(seed * 12.9898) * 43758.5453) % 1
    const a1 = Math.round(rng(tick + 1) * 360)
    const a2 = Math.round(rng(tick + 2) * 360)
    const a3 = Math.round(rng(tick + 3) * 360)
    return { angle1: a1, angle2: a2, angle3: a3 }
  }, [tick])

  useEffect(() => {
    if (!containerRef.current) return
    containerRef.current.style.setProperty('--angle1', `${angle1}deg`)
    containerRef.current.style.setProperty('--angle2', `${angle2}deg`)
    containerRef.current.style.setProperty('--angle3', `${angle3}deg`)
  }, [angle1, angle2, angle3])

  return (
    <div ref={containerRef} className="maprunner relative overflow-hidden rounded-xl border border-neutral-800/70 bg-neutral-900/60 h-32 select-none">
      {/* Parallax road layers */}
      <div className="maprunner-layer layer-1" style={{ animationDuration: `${12 / speedMul}s` }} />
      <div className="maprunner-layer layer-2" style={{ animationDuration: `${9 / speedMul}s` }} />
      <div className="maprunner-layer layer-3" style={{ animationDuration: `${6 / speedMul}s` }} />

      {/* Center avatar */}
      <div className="absolute inset-0 grid place-items-center pointer-events-none">
        <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden>
          <defs>
            <radialGradient id="gFace" cx="50%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#fde68a" />
              <stop offset="100%" stopColor="#f59e0b" />
            </radialGradient>
          </defs>
          <circle cx="22" cy="16" r="8" fill="url(#gFace)" stroke="#1f2937" strokeWidth="1.5" />
          <circle cx="19" cy="15" r="1.2" fill="#111827" />
          <circle cx="25" cy="15" r="1.2" fill="#111827" />
          <path d="M18 19c2 2 6 2 8 0" stroke="#111827" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          <path d="M22 22 l-7 10 h14 z" fill="#374151" stroke="#1f2937" strokeWidth="1.5" />
        </svg>
      </div>
    </div>
  )
}


