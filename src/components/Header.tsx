export default function Header() {
  return (
    <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-col items-center gap-2 px-4 pt-5">
      <img
        src="/assets/logo-icc-ivoire.png"
        alt="Impact Centre Chrétien Calavi"
        className="h-16 w-auto drop-shadow-[0_0_24px_rgba(243,191,79,0.35)]"
      />
    </header>
  )
}
