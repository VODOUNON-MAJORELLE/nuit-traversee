import GoldRain from '../animations/GoldRain'

export default function Background() {
  return (
    <>
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 0%, var(--color-bordeaux-700) 0%, var(--color-bordeaux-900) 45%, var(--color-bordeaux-950) 100%)',
        }}
      />
      <GoldRain />
    </>
  )
}