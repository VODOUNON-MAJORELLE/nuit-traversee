export default function PhotoLoading() {
  return (
    <div role="status" aria-live="polite" className="fixed inset-0 z-40 flex flex-col items-center justify-center gap-4 bg-bordeaux-950/85 backdrop-blur-sm">
      <div className="h-12 w-12 animate-spin rounded-full border-4 border-gold-400/25 border-t-gold-300" />
      <p className="font-title text-sm font-semibold tracking-wider text-gold-300">CHARGEMENT DE TA PHOTO…</p>
    </div>
  )
}