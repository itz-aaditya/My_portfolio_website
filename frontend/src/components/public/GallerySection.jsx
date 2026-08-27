import { useEffect, useMemo, useState } from 'react'
import { Images, X } from 'lucide-react'
import Reveal from './Reveal'
import SectionHeading from './SectionHeading'

export default function GallerySection({ gallery }) {
  const categories = useMemo(
    () => ['all', ...new Set((gallery || []).map((g) => g.category).filter(Boolean))],
    [gallery]
  )
  const [active, setActive] = useState('all')
  const [lightbox, setLightbox] = useState(null)

  useEffect(() => {
    if (!lightbox) return
    const onKey = (e) => e.key === 'Escape' && setLightbox(null)
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [lightbox])

  const filtered =
    active === 'all' ? gallery || [] : (gallery || []).filter((g) => g.category === active)

  return (
    <section id="gallery" className="relative scroll-mt-20 border-t border-border/80 px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-7xl">
        <Reveal className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading eyebrow="Portfolio" title="Gallery" />

          {categories.length > 2 && (
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActive(cat)}
                  className={`font-mono rounded-full px-4 py-1.5 text-sm font-medium capitalize transition ${
                    active === cat
                      ? 'bg-accent text-background'
                      : 'bg-border text-muted hover:bg-border'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </Reveal>

        {!gallery?.length ? (
          <Reveal delay={100} className="mx-auto mt-12 flex max-w-md flex-col items-center gap-3 rounded-2xl border border-dashed border-border py-14 text-muted">
            <Images className="h-8 w-8" />
            <p className="text-sm">Portfolio images will appear here once uploaded.</p>
          </Reveal>
        ) : (
          <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {filtered.map((item, i) => (
              <Reveal key={item._id} delay={(i % 8) * 60}>
                <button
                  type="button"
                  onClick={() => setLightbox(item)}
                  className="group relative aspect-square w-full overflow-hidden rounded-xl border border-border"
                >
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/85 via-black/0 to-transparent p-3 opacity-0 transition group-hover:opacity-100">
                    <p className="text-left text-sm font-medium text-foreground">{item.title}</p>
                  </div>
                </button>
              </Reveal>
            ))}
          </div>
        )}
      </div>

      {lightbox && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-6 backdrop-blur-sm"
          onClick={() => setLightbox(null)}
        >
          <button
            type="button"
            onClick={() => setLightbox(null)}
            className="absolute right-6 top-6 rounded-full bg-white/10 p-2 text-foreground hover:bg-white/20"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
          <figure className="max-h-[85vh] max-w-3xl" onClick={(e) => e.stopPropagation()}>
            <img
              src={lightbox.imageUrl}
              alt={lightbox.title}
              className="max-h-[75vh] w-full rounded-xl object-contain"
            />
            <figcaption className="mt-4 text-center text-sm text-foreground">
              {lightbox.title}
            </figcaption>
          </figure>
        </div>
      )}
    </section>
  )
}
