import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

const steps = [
  {
    k: 'Understand',
    t: 'I start with the business, not the code — the workflow, the users, what “done” really means for the client.',
    cmd: ['# requirements.md', '- roles: admin, vendor, customer, delivery', '- flows: order → assign → deliver → payout', '- integrations: payments, maps, push'],
  },
  {
    k: 'Build',
    t: 'React frontend and a Node/Express API on MongoDB — reusable components, clean routes, role-based access.',
    cmd: ['$ npm create vite@latest client', '$ npm i express mongoose jsonwebtoken', '✓ GET  /api/orders      200', '✓ POST /api/auth/login  200'],
  },
  {
    k: 'Integrate',
    t: 'Wire up the services real products need: payments, maps & location, media storage, push notifications, OTP.',
    cmd: ['→ razorpay.orders.create()', '→ maps: delivery zone check', '→ fcm: push sent to device', '✓ media moved to VPS storage'],
  },
  {
    k: 'Deploy & maintain',
    t: 'Linux VPS, Nginx reverse proxy, PM2, domains — then I stay on it: fixes, updates and production support.',
    cmd: ['$ git pull origin main', '$ npm run build', '$ pm2 reload api', '$ sudo nginx -t && systemctl reload nginx', '✓ live'],
  },
]

function Terminal({ lines }) {
  const [shown, setShown] = useState([])
  useEffect(() => {
    setShown([])
    let i = 0
    const id = setInterval(() => {
      i++
      setShown(lines.slice(0, i))
      if (i >= lines.length) clearInterval(id)
    }, 380)
    return () => clearInterval(id)
  }, [lines])
  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0d0d12] text-[#e7e3dc] shadow-2xl">
      <div className="flex items-center gap-1.5 border-b border-white/10 px-4 py-3">
        <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" /><span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" /><span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        <span className="mono ml-3 text-[11px] text-white/40">ratnesh@vps:~/app</span>
      </div>
      <div className="mono min-h-[220px] space-y-2 p-5 text-[13px] leading-relaxed">
        {shown.map((l, i) => (
          <p key={i} className={l.startsWith('✓') ? 'text-emerald-400' : l.startsWith('#') ? 'text-[#ff8a65]' : l.startsWith('→') ? 'text-sky-300' : ''}>{l}</p>
        ))}
        <span className="caret inline-block h-4 w-2 translate-y-0.5 bg-[#ff6a3d]" />
      </div>
    </div>
  )
}

// Pinned split layout: steps on the left activate one by one as you scroll,
// the terminal on the right types out what that step looks like.
export default function Process() {
  const ref = useRef(null)
  const [active, setActive] = useState(0)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.pr-step').forEach((el, i) => {
        ScrollTrigger.create({ trigger: el, start: 'top 55%', end: 'bottom 55%', onToggle: (s) => s.isActive && setActive(i) })
      })
    }, ref)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={ref} className="container-x py-24 md:py-32" data-buddy="This is how I ship a project 🚀">
      <p className="eyebrow">How I work</p>
      <h2 className="mt-4 max-w-3xl text-4xl font-bold tracking-tight md:text-6xl">
        From brief to <span className="serif font-normal italic text-accent">live server</span>.
      </h2>

      <div className="mt-16 grid gap-10 lg:grid-cols-2 lg:gap-20">
        <div>
          {steps.map((s, i) => (
            <div key={s.k} className={`pr-step border-t border-[var(--line)] py-10 transition-opacity duration-500 lg:py-16 ${active === i ? 'opacity-100' : 'lg:opacity-30'}`}>
              <div className="flex items-baseline gap-5">
                <span className={`mono text-sm transition-colors ${active === i ? 'text-accent' : 'text-[var(--muted)]'}`}>0{i + 1}</span>
                <h3 className="text-3xl font-bold tracking-tight md:text-5xl">{s.k}</h3>
              </div>
              <p className="mt-4 max-w-md pl-10 text-[var(--muted)]">{s.t}</p>
              <div className="mt-6 lg:hidden"><Terminal lines={s.cmd} /></div>
            </div>
          ))}
        </div>
        <div className="hidden lg:block">
          <div className="sticky top-[22vh]">
            <Terminal lines={steps[active].cmd} />
            <div className="mt-6 flex gap-2">
              {steps.map((_, i) => <span key={i} className={`h-1 flex-1 rounded-full transition-colors duration-500 ${i <= active ? 'bg-accent' : 'bg-[var(--line)]'}`} />)}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
