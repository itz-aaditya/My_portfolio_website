import { Star } from 'lucide-react'

export default function StarRatingInput({ value = 5, onChange, label }) {
  return (
    <div>
      {label && <label className="mb-1.5 block text-sm font-medium text-foreground">{label}</label>}
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            aria-label={`${n} star${n === 1 ? '' : 's'}`}
            className="p-0.5"
          >
            <Star
              className={`h-6 w-6 transition ${
                n <= value ? 'fill-accent text-accent' : 'text-border'
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  )
}
