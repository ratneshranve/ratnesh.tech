import { useEffect, useRef } from 'react'
import gsap from 'gsap'

// Splits text into words and slides each up from a mask when it scrolls into view.
// Wrap a word in *asterisks* to render it in italic serif accent.
export default function SplitReveal({ text, as: Tag = 'h2', className = '', delay = 0, stagger = 0.05, immediate = false }) {
  const ref = useRef(null)
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ref.current.querySelectorAll('.word'),
        { yPercent: 115, rotate: 5 },
        {
          yPercent: 0,
          rotate: 0,
          duration: 1.2,
          ease: 'expo.out',
          stagger,
          delay,
          scrollTrigger: immediate ? undefined : { trigger: ref.current, start: 'top 88%' },
        }
      )
    }, ref)
    return () => ctx.revert()
  }, [text, delay, stagger, immediate])

  return (
    <Tag ref={ref} className={className} aria-label={text.replaceAll('*', '')}>
      {text.split(' ').map((w, i) => {
        const [, em, end] = w.match(/^\*(.+)\*(\W*)$/) || []
        return (
          <span key={i} aria-hidden className="-mx-[0.1em] inline-block overflow-hidden px-[0.1em] pb-[0.14em] align-bottom">
            <span className={`word ${em ? 'serif italic text-accent' : ''}`}>{em || w}</span>
            {end && <span className="word">{end}</span>}
            {' '}
          </span>
        )
      })}
    </Tag>
  )
}
