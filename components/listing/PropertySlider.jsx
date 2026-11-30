'use client'

import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import PropertyCard from './PropertyCard'

// Phone view of the Find Property results: one card at a time in a swipeable
// row, with the next card peeking in from the right so it is obvious there is
// more. A count ("1 of 9") with small round arrows, and dots under the cards,
// keep track of where you are.
// From tablet up the page keeps its normal grid instead.
const MAX_DOTS = 10

export default function PropertySlider({ items, total }) {
  const track = useRef(null)
  const [index, setIndex] = useState(0)

  // which card is in view, from the scroll position
  useEffect(() => {
    const el = track.current
    if (!el) return
    const onScroll = () => {
      const first = el.firstElementChild
      if (!first) return
      const step = first.getBoundingClientRect().width + parseFloat(getComputedStyle(el).columnGap || 0)
      const i = Math.round(el.scrollLeft / step)
      setIndex(Math.max(0, Math.min(items.length - 1, i)))
    }
    onScroll()
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [items.length])

  // back to the first card whenever the results change
  useEffect(() => {
    track.current?.scrollTo({ left: 0 })
    setIndex(0)
  }, [items])

  const go = (i) => {
    const el = track.current
    const card = el?.children[Math.max(0, Math.min(items.length - 1, i))]
    if (!el || !card) return
    el.scrollTo({ left: card.offsetLeft - el.firstElementChild.offsetLeft, behavior: 'smooth' })
  }

  const atStart = index === 0
  const atEnd = index >= items.length - 1

  return (
    <div>
      {/* count, position and small round arrows */}
      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="min-w-0 text-[20px] font-bold leading-tight text-navy-900">
          {total} {total === 1 ? 'property' : 'properties'}
        </p>
        {items.length > 1 && (
          <div className="flex shrink-0 items-center gap-2">
            <span className="mr-1 text-[14px] tabular-nums text-slate-500">
              {index + 1} of {items.length}
            </span>
            <button
              type="button"
              onClick={() => go(index - 1)}
              disabled={atStart}
              aria-label="Previous property"
              className="grid h-10 w-10 place-items-center rounded-full border border-slate-200 bg-white text-navy-900 shadow-sm transition active:scale-95 disabled:opacity-35"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              disabled={atEnd}
              aria-label="Next property"
              className="grid h-10 w-10 place-items-center rounded-full bg-brand-800 text-white shadow-[0_8px_18px_-8px_rgba(11,63,128,0.8)] transition active:scale-95 disabled:opacity-35"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        )}
      </div>

      {/* the cards; the next one peeks in on the right */}
      <div
        ref={track}
        role="region"
        aria-roledescription="carousel"
        aria-label="Properties"
        className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-4 px-4 pb-5 pt-1"
      >
        {items.map((p, i) => (
          <div
            key={p.id || i}
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${items.length}`}
            className="flex w-[84%] max-w-[360px] shrink-0 snap-start"
          >
            <PropertyCard {...p} className="w-full" />
          </div>
        ))}
      </div>

      {/* dots (a progress bar when there are many results) */}
      {items.length > 1 &&
        (items.length <= MAX_DOTS ? (
          <div className="flex justify-center gap-1.5">
            {items.map((p, i) => (
              <button
                key={p.id || i}
                type="button"
                onClick={() => go(i)}
                aria-label={`Show property ${i + 1}`}
                aria-current={i === index}
                className="grid h-6 place-items-center"
              >
                <span
                  className={`block h-2 rounded-full transition-all duration-300 ${
                    i === index ? 'w-6 bg-brand-800' : 'w-2 bg-slate-300'
                  }`}
                />
              </button>
            ))}
          </div>
        ) : (
          <div className="mx-auto h-1.5 w-40 overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-brand-800 transition-all duration-300"
              style={{ width: `${((index + 1) / items.length) * 100}%` }}
            />
          </div>
        ))}
    </div>
  )
}
