import SplitReveal from './SplitReveal'

export default function PageHeader({ eyebrow, title, text, children }) {
  return (
    <section className="relative overflow-hidden pb-16 pt-36 md:pb-24 md:pt-44">
      <div className="grid-bg pointer-events-none absolute inset-0" />
      <div className="blob pointer-events-none absolute -right-32 -top-20 h-[360px] w-[360px] rounded-full bg-accent/20" />
      <div className="container-x relative">
        <p className="eyebrow">{eyebrow}</p>
        <SplitReveal as="h1" text={title} immediate delay={0.5} className="mt-6 max-w-5xl text-5xl font-extrabold leading-[0.95] tracking-[-0.04em] sm:text-7xl md:text-8xl" />
        {text && <p className="mt-8 max-w-xl text-lg text-[var(--muted)]">{text}</p>}
        {children}
      </div>
    </section>
  )
}
