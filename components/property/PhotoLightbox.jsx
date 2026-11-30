'use client'

import { useEffect, useState, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { Grid2x2, Image as ImageIcon, X, ChevronLeft, ChevronRight } from 'lucide-react'

// Renders the "View all N photos" trigger and a fullscreen gallery overlay.
export default function PhotoLightbox({ images = [], count, trigger }) {
  const photos = images.filter(Boolean)
  const [open, setOpen] = useState(false)
  const [idx, setIdx] = useState(0)

  const prev = useCallback(() => setIdx((i) => (i - 1 + photos.length) % photos.length), [photos.length])
  const next = useCallback(() => setIdx((i) => (i + 1) % photos.length), [photos.length])

  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false)
      if (e.key === 'ArrowLeft') prev()
      if (e.key === 'ArrowRight') next()
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, prev, next])

  if (photos.length === 0) return null

  return (
    <>
{trigger === 'chip' ? (
        <button
          type="button"
          onClick={() => { setIdx(0); setOpen(true) }}
          className="relative inline-flex min-w-[112px] items-center gap-1.5 border border-white bg-white px-2.5 py-1.5 text-[12px] font-bold text-brand-800 shadow-sm transition hover:bg-slate-50 sm:min-w-0 sm:gap-2 sm:px-4 sm:py-2.5 sm:text-[15px]"
        >
          <ImageIcon className="h-4 w-4 sm:h-[18px] sm:w-[18px]" /> Photos
          {/* count badge sits on the chip's corner, as in the design */}
          <span className="absolute -right-2 -top-2 grid h-5 min-w-5 place-items-center rounded-full bg-brand-800 px-1 text-[11px] font-bold text-white">
            {count || photos.length}
          </span>
        </button>
      ) : (
        <button
          type="button"
          onClick={() => { setIdx(0); setOpen(true) }}
          className="absolute inset-0 flex items-end justify-center bg-gradient-to-t from-black/55 to-transparent p-3"
        >
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-black/55 px-3 py-1.5 text-[12.5px] font-semibold text-white backdrop-blur-sm">
            <Grid2x2 className="h-4 w-4" /> View all {count || photos.length} photos
          </span>
        </button>
      )}

      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className="fixed inset-0 z-[120] flex flex-col bg-black/95" onClick={() => setOpen(false)}>
            <div className="flex shrink-0 items-center justify-between px-5 py-4 text-white">
              <span className="text-[14px] font-semibold">
                {idx + 1} / {photos.length}
              </span>
              <button onClick={() => setOpen(false)} aria-label="Close" className="grid h-10 w-10 place-items-center rounded-full hover:bg-white/10">
                <X className="h-6 w-6" />
              </button>
            </div>

            {/* the photo takes whatever height is left between the top bar and the
                thumbnails, so nothing is pushed off the bottom on short screens */}
            <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 pb-4 sm:pb-6" onClick={(e) => e.stopPropagation()}>
              <button onClick={prev} aria-label="Previous" className="absolute left-3 z-10 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20">
                <ChevronLeft className="h-6 w-6" />
              </button>
              <img src={photos[idx]} alt={`Photo ${idx + 1}`} className="h-full w-full object-contain" />
              <button onClick={next} aria-label="Next" className="absolute right-3 z-10 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20">
                <ChevronRight className="h-6 w-6" />
              </button>
            </div>

            <div className="flex shrink-0 gap-2 overflow-x-auto px-5 pb-5" onClick={(e) => e.stopPropagation()}>
              {photos.map((p, i) => (
                <button
                  key={i}
                  onClick={() => setIdx(i)}
                  className={`h-14 w-20 shrink-0 overflow-hidden rounded-lg ring-2 transition ${i === idx ? 'ring-white' : 'ring-transparent opacity-60'}`}
                >
                  <img src={p} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          </div>,
          document.body,
        )}
    </>
  )
}
