import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import Magnetic from './Magnetic'

const ease = 'ease-[cubic-bezier(.7,0,.2,1)]'

// Fill-from-bottom hover button with a rolling label.
export default function Button({ to, href, children, variant = 'solid', icon = true, className = '', ...rest }) {
  const base = 'group relative inline-flex items-center gap-3 overflow-hidden rounded-full px-6 py-3.5 text-sm font-semibold'
  const styles =
    variant === 'solid'
      ? 'bg-[var(--ink)] text-[var(--bg)]'
      : 'border border-[var(--line)] text-[var(--ink)]'
  const inner = (
    <>
      <span className={`absolute inset-0 translate-y-full rounded-full bg-accent transition-transform duration-500 ${ease} group-hover:translate-y-0`} />
      <span className="relative block h-5 overflow-hidden">
        <span className={`block transition-transform duration-500 ${ease} group-hover:-translate-y-full`}>{children}</span>
        <span className={`absolute left-0 top-full block text-white transition-transform duration-500 ${ease} group-hover:-translate-y-full`}>{children}</span>
      </span>
      {icon && (
        <span className="relative grid h-6 w-6 place-items-center rounded-full bg-accent text-white transition-colors duration-500 group-hover:bg-white group-hover:text-accent">
          <ArrowUpRight size={14} className="transition-transform duration-500 group-hover:rotate-45" />
        </span>
      )}
    </>
  )
  const cls = `${base} ${styles} ${className}`
  return (
    <Magnetic strength={0.25}>
      {to ? (
        <Link to={to} className={cls} {...rest}>{inner}</Link>
      ) : href ? (
        <a href={href} className={cls} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" {...rest}>{inner}</a>
      ) : (
        <button className={cls} {...rest}>{inner}</button>
      )}
    </Magnetic>
  )
}
