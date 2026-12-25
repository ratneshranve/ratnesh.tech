import { about, stats, skills } from '../data/profile'
import ScrubText from '../components/ScrubText'
import Counter from '../components/Counter'
import Marquee from '../components/Marquee'
import Button from '../components/Button'
import GrainWords from '../components/GrainWords'

const tech = Object.values(skills).flat()

export default function Intro() {
  return (
    <>
      {/* tech strip */}
      <section className="relative -rotate-2 border-y border-[var(--line)] bg-[var(--ink)] py-5 text-[var(--bg)]">
        <Marquee
          items={tech}
          speed={45}
          render={(t) => (
            <span className="flex items-center gap-12 text-2xl font-bold tracking-tight md:text-4xl">
              {t}
              <span className="serif text-3xl italic text-accent md:text-5xl">✦</span>
            </span>
          )}
        />
      </section>

      <GrainWords />

      <section className="container-x py-28 md:py-40" data-buddy="Hi! I'm Ratnesh 👋 Scroll on — I'll show you around.">
        <div className="grid gap-12 lg:grid-cols-[220px_1fr]">
          <p className="eyebrow h-fit">About me</p>
          <div>
            <ScrubText text={about.intro} className="text-3xl font-semibold leading-[1.2] tracking-tight md:text-5xl" />
            <div className="mt-10"><Button to="/about" variant="ghost">More about me</Button></div>
          </div>
        </div>

        <div className="mt-20 grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--line)] md:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="group relative bg-[var(--bg)] p-6 transition-colors duration-500 hover:bg-[var(--bg-2)] md:p-8">
              <p className="text-5xl font-extrabold tracking-tight md:text-6xl">
                <Counter value={s.value} decimals={s.decimals || 0} suffix={s.suffix} plain={s.plain} />
              </p>
              <p className="mt-3 text-sm text-[var(--muted)]">{s.label}</p>
              <span className="absolute bottom-0 left-0 h-[2px] w-0 bg-accent transition-all duration-700 group-hover:w-full" />
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
