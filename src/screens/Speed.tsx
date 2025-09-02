export default function Speed() {
  return (
    <div className="space-y-3" data-tour="speed-card">
      <h1 className="text-xl font-semibold">Speed Challenge</h1>
      <div className="rounded-xl border border-neutral-800/80 bg-neutral-900/70 p-4">
        <p className="text-white/70 text-sm">Unlocked when all letters are mastered.</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button disabled className="rounded-lg border border-neutral-800 bg-neutral-900 text-white/50 py-2" data-tour="speed-30">30s</button>
          <button disabled className="rounded-lg border border-neutral-800 bg-neutral-900 text-white/50 py-2" data-tour="speed-60">60s</button>
        </div>
        <p className="mt-3 text-xs text-white/50">Timed rapid-fire coming soon.</p>
      </div>
    </div>
  )
}
