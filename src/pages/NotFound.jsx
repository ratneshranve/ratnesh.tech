import Button from '../components/Button'

export default function NotFound() {
  return (
    <section className="container-x flex min-h-[80vh] flex-col items-center justify-center pt-24 text-center">
      <p className="text-[34vw] font-extrabold leading-none tracking-[-0.06em] md:text-[18vw]">
        4<span className="serif inline-block animate-bounce font-normal italic text-accent">0</span>4
      </p>
      <p className="mt-4 text-lg text-[var(--muted)]">This page took a wrong turn. Even PM2 couldn’t restart it.</p>
      <div className="mt-8"><Button to="/">Back home</Button></div>
    </section>
  )
}
