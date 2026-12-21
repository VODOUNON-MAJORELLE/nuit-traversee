import { TriangleAlert, X } from 'lucide-react'

type Props = { message: string; onClose: () => void }

export default function ErrorBanner({ message, onClose }: Props) {
  return (
    <div
      role="alert"
      className="mx-auto mt-4 flex w-[calc(100%-2rem)] max-w-xl items-start gap-3 rounded-xl border border-gold-400/50 bg-bordeaux-950/85 px-4 py-3 text-left text-sm text-ivory"
    >
      <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0 text-gold-400" />
      <p className="flex-1">{message}</p>
      <button type="button" onClick={onClose} aria-label="Fermer le message" className="shrink-0 rounded p-1 text-ivory/70 hover:text-ivory">
        <X className="h-4 w-4" />
      </button>
    </div>
  )
}