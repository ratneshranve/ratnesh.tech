import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Check, Copy, Mail, MapPin, Send } from 'lucide-react'
import { Github, Linkedin } from '../components/BrandIcons'
import { profile, services } from '../data/profile'
import PageHeader from '../components/PageHeader'
import Magnetic from '../components/Magnetic'
import { spotlightMove } from '../hooks/useSpotlight'
import { canRender3D, useStage } from '../hooks/useStage'
import Guard from '../components/Guard'

const LetterScene = lazy(() => import('../three/LetterScene'))

const topics = [...services.map((s) => s.title), 'Full-time role', 'Something else']

function Field({ label, as = 'input', ...rest }) {
  const Tag = as
  return (
    <label className="group relative block">
      <Tag
        {...rest}
        placeholder=" "
        className="peer w-full resize-none border-b border-[var(--line)] bg-transparent pb-3 pt-7 text-lg outline-none transition-colors focus:border-accent"
      />
      <span className="pointer-events-none absolute left-0 top-7 text-lg text-[var(--muted)] transition-all duration-300 peer-focus:top-0 peer-focus:text-xs peer-focus:text-accent peer-[:not(:placeholder-shown)]:top-0 peer-[:not(:placeholder-shown)]:text-xs">
        {label}
      </span>
      <span className="absolute bottom-0 left-0 h-px w-0 bg-accent transition-all duration-500 peer-focus:w-full" />
    </label>
  )
}

// The letter that fills in as you type. ctl is shared with LetterScene.
function LetterStage({ ctl, stage }) {
  const { mount, active } = useStage(stage)
  useEffect(() => {
    const c = ctl.current
    const move = (e) => {
      if (e.pointerType !== 'mouse') return
      c.nx = (e.clientX / innerWidth) * 2 - 1
      c.ny = (e.clientY / innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [ctl])
  return (
    <div ref={stage} aria-hidden className="relative h-[460px] overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--bg-2)] md:h-[520px]">
      {mount && <Suspense fallback={null}><LetterScene ctl={ctl} active={active} /></Suspense>}
    </div>
  )
}

export default function Contact() {
  const [ok] = useState(canRender3D)
  const stage = useRef(null)
  const ctl = useRef({ text: '', name: '', dirty: true, send: false, nx: 0, ny: 0, done: null })
  const [status, setStatus] = useState('')
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])
  const [picked, setPicked] = useState([])
  const [copied, setCopied] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', message: '' })

  const toggle = (t) => setPicked((p) => (p.includes(t) ? p.filter((x) => x !== t) : [...p, t]))
  const copy = async () => {
    try { await navigator.clipboard.writeText(profile.email); setCopied(true); setTimeout(() => setCopied(false), 1800) } catch (e) {}
  }

  // No backend: opens the visitor's mail app with everything pre-filled.
  const submit = (e) => {
    e.preventDefault()
    if (status === 'flying') return
    const subject = `Project enquiry from ${form.name}${picked.length ? ` — ${picked.join(', ')}` : ''}`
    const body = `Hi Ratnesh,\n\n${form.message}\n\nInterested in: ${picked.join(', ') || '—'}\n\n${form.name}\n${form.email}`
    const url = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    let opened = false
    const open = () => {
      if (opened) return
      opened = true
      clearTimeout(timer.current)
      setStatus('open')
      window.location.href = url
    }
    if (!ok || !stage.current) return open()
    // let the letter fly first; the timer makes sure the mail app opens regardless
    setStatus('flying')
    const r = stage.current.getBoundingClientRect()
    if (r.top < 0 || r.bottom > innerHeight) stage.current.scrollIntoView({ behavior: 'smooth', block: 'center' })
    Object.assign(ctl.current, { send: true, done: open })
    timer.current = setTimeout(open, 4200)
  }
  const edit = useCallback((patch) => {
    setForm((f) => {
      const next = { ...f, ...patch }
      Object.assign(ctl.current, { text: next.message, name: next.name, dirty: true })
      return next
    })
    setStatus((s) => (s === 'open' ? '' : s))
  }, [])

  return (
    <>
      <PageHeader eyebrow="Contact" title="Let’s build something *together*." text="Freelance project, a role on your team, or a bug that won’t go away — tell me about it. I usually reply within a day." />

      <section className="container-x grid gap-16 pb-28 lg:grid-cols-[1.3fr_1fr]" data-buddy="I read every message — say hi! 👋">
        <form onSubmit={submit} className="space-y-10">
          <div>
            <p className="mono mb-4 text-xs uppercase tracking-widest text-[var(--muted)]">I’m interested in…</p>
            <div className="flex flex-wrap gap-2">
              {topics.map((t) => {
                const on = picked.includes(t)
                return (
                  <motion.button
                    type="button"
                    key={t}
                    whileTap={{ scale: 0.92 }}
                    onClick={() => toggle(t)}
                    className={`flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium transition-colors duration-300 ${on ? 'border-accent bg-accent text-white' : 'border-[var(--line)] hover:border-[var(--ink)]'}`}
                  >
                    {on && <Check size={14} />} {t}
                  </motion.button>
                )
              })}
            </div>
          </div>
          <div className="grid gap-8 sm:grid-cols-2">
            <Field label="Your name" required value={form.name} onChange={(e) => edit({ name: e.target.value })} />
            <Field label="Email" type="email" required value={form.email} onChange={(e) => edit({ email: e.target.value })} />
          </div>
          <Field as="textarea" rows={5} label="Tell me about your project" required value={form.message} onChange={(e) => edit({ message: e.target.value })} />
          <Magnetic strength={0.2}>
            <button type="submit" className="group relative inline-flex items-center gap-3 overflow-hidden rounded-full bg-[var(--ink)] px-8 py-4 font-semibold text-[var(--bg)]">
              <span className="absolute inset-0 translate-y-full rounded-full bg-accent transition-transform duration-500 ease-[cubic-bezier(.7,0,.2,1)] group-hover:translate-y-0" />
              <span className="relative group-hover:text-white">Send message</span>
              <Send size={16} className="relative transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-white" />
            </button>
          </Magnetic>
          <p role="status" className="min-h-10 max-w-md text-sm text-[var(--muted)]">
            {status === 'flying' && 'Opening your mail app…'}
            {status === 'open' && <>Your message is ready in your mail app. Press send there. Nothing opened? Write to <a className="u-link text-[var(--ink)]" href={`mailto:${profile.email}`}>{profile.email}</a>.</>}
          </p>
        </form>

        <aside className="space-y-4">
          {ok && <Guard><LetterStage ctl={ctl} stage={stage} /></Guard>}
          <div onMouseMove={spotlightMove} className="spot rounded-3xl p-7">
            <Mail className="text-accent" />
            <p className="mt-5 text-sm text-[var(--muted)]">Email</p>
            <div className="mt-1 flex items-center justify-between gap-3">
              <a href={`mailto:${profile.email}`} className="u-link break-all text-lg font-semibold">{profile.email}</a>
              <button onClick={copy} aria-label="Copy email" data-cursor={copied ? 'Copied' : 'Copy'} className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[var(--line)] transition-colors hover:bg-accent hover:text-white">
                {copied ? <Check size={16} /> : <Copy size={16} />}
              </button>
            </div>
          </div>
          {[
            { icon: Linkedin, l: 'LinkedIn', v: '/in/ratnesh-ranve', href: profile.links.linkedin },
            { icon: Github, l: 'GitHub', v: '@ratneshranve', href: profile.links.github },
          ].map(({ icon: Icon, l, v, href }) => (
            <a key={l} href={href} target="_blank" rel="noreferrer" onMouseMove={spotlightMove} className="spot group flex items-center justify-between rounded-3xl p-7">
              <div className="flex items-center gap-4">
                <Icon className="text-accent" />
                <div><p className="text-sm text-[var(--muted)]">{l}</p><p className="font-semibold">{v}</p></div>
              </div>
              <span className="text-2xl transition-transform duration-500 group-hover:rotate-45">↗</span>
            </a>
          ))}
          <div className="flex items-center gap-3 rounded-3xl border border-[var(--line)] p-7">
            <MapPin className="text-accent" />
            <div><p className="text-sm text-[var(--muted)]">Based in</p><p className="font-semibold">{profile.location} · works remotely worldwide</p></div>
          </div>
        </aside>
      </section>
    </>
  )
}
