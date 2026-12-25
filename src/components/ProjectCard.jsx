import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import ProjectMock from './ProjectMock'

const statusColor = {
  live: 'bg-emerald-500',
  delivered: 'bg-sky-500',
  ongoing: 'bg-amber-500',
  academic: 'bg-violet-500',
  hold: 'bg-zinc-500',
  planning: 'bg-zinc-500',
}

export function StatusPill({ project }) {
  return (
    <span className="glass inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-semibold">
      <span className={`h-1.5 w-1.5 rounded-full ${statusColor[project.status]}`} />
      {project.statusLabel}
    </span>
  )
}

export default function ProjectCard({ project, index, className = '' }) {
  return (
    <Link to={`/work/${project.slug}`} data-cursor="Open" className={`group block ${className}`}>
      <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-[var(--line)]">
        <div className="h-full w-full transition-transform duration-[1.2s] ease-[cubic-bezier(.2,.8,.2,1)] group-hover:scale-[1.06]">
          <ProjectMock project={project} />
        </div>
        <div className="absolute left-4 top-4"><StatusPill project={project} /></div>
        <div className="absolute inset-x-0 bottom-0 flex translate-y-full items-center justify-between bg-gradient-to-t from-black/70 to-transparent p-5 text-white transition-transform duration-500 ease-[cubic-bezier(.7,0,.2,1)] group-hover:translate-y-0">
          <span className="text-sm font-medium">View case study</span>
          <span className="grid h-10 w-10 place-items-center rounded-full bg-accent"><ArrowUpRight size={18} /></span>
        </div>
      </div>
      <div className="mt-5 flex items-start justify-between gap-4">
        <div>
          <h3 className="text-2xl font-bold tracking-tight transition-colors group-hover:text-accent">
            {project.name}
            {project.alias && <span className="serif ml-2 text-lg font-normal italic text-[var(--muted)]">/ {project.alias}</span>}
          </h3>
          <p className="mt-1 text-sm text-[var(--muted)]">{project.domain}</p>
        </div>
        {index != null && <span className="mono text-xs text-[var(--muted)]">{String(index + 1).padStart(2, '0')}</span>}
      </div>
    </Link>
  )
}
