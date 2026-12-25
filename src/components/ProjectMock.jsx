// Product mockup: admin panel in a browser plus the app on a phone.
// The screens are illustrations; swap the files in public/images/work for real
// screenshots (phone 540x1170, admin 1200x800) and every page picks them up.
export default function ProjectMock({ project, className = '' }) {
  const [a, b] = project.hue
  return (
    <div className={`relative h-full w-full overflow-hidden ${className}`} style={{ background: `radial-gradient(120% 90% at 100% 0%, ${a}40, transparent 55%), radial-gradient(90% 80% at 0% 100%, ${b}38, transparent 60%), var(--bg-2)` }}>
      <div className="mock-browser absolute left-[7%] top-1/2 w-[72%] -translate-y-1/2 overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface)] shadow-lg">
        <div className="flex items-center gap-1.5 px-3 py-2">
          <span className="h-2 w-2 rounded-full bg-[#ff5f57]" /><span className="h-2 w-2 rounded-full bg-[#febc2e]" /><span className="h-2 w-2 rounded-full bg-[#28c840]" />
        </div>
        <img src={`/images/work/${project.slug}-admin.webp`} alt="" width="1200" height="800" loading="lazy" decoding="async" className="block h-auto w-full" draggable={false} />
      </div>
      <div className="mock-phone absolute bottom-[7%] right-[7%] h-[80%] overflow-hidden rounded-[8%/4%] border-4 border-[#0b0b0f] bg-[#0b0b0f] shadow-lg" style={{ aspectRatio: '540 / 1170' }}>
        <img src={`/images/work/${project.slug}-phone.webp`} alt="" width="540" height="1170" loading="lazy" decoding="async" className="block h-full w-full rounded-[6%/3%] object-cover" draggable={false} />
      </div>
    </div>
  )
}
