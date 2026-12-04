export function getPopularLabels(options = []) {
  const flat = Array.isArray(options[0]) ? options.flat() : options
  const seen = new Set()

  return flat
    .filter((opt) => opt && opt.popular)
    .sort((a, b) => (a.popularRank ?? 999) - (b.popularRank ?? 999))
    .reduce((acc, opt) => {
      const label = opt.popularLabel || opt.label
      if (label && !seen.has(label.toLowerCase())) {
        seen.add(label.toLowerCase())
        acc.push(label)
      }
      return acc
    }, [])
}

export default function PopularHint({ options = [], text, className = 'mb-4' }) {
  const labels = text ? [text] : getPopularLabels(options)
  if (!labels.length) return null

  return (
    <p className={`text-xs text-gray-400 tracking-wide pointer-events-none select-none ${className}`}>
      <span className="text-[#DA634B] font-semibold uppercase tracking-wider mr-1.5">
        Popular:
      </span>
      <span>{labels.join(', ')}</span>
    </p>
  )
}
