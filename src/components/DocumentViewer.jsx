import { useRef } from 'react'

function fuzzyFind(text, quote) {
  if (!quote || !text) return -1

  // Normalize helper — collapses spaces, standardizes quotes
  const norm = s => s
    .replace(/\s+/g, ' ')
    .replace(/[""]/g, '"')
    .replace(/['']/g, "'")
    .trim()

  const normText = norm(text)
  const normQuote = norm(quote)

  // 1. Exact match on normalized
  let idx = normText.indexOf(normQuote)
  if (idx !== -1) return idx

  // 2. Try decreasing prefix lengths
  for (let len = Math.min(normQuote.length, 120); len >= 20; len -= 8) {
    const slice = normQuote.slice(0, len)
    idx = normText.indexOf(slice)
    if (idx !== -1) return idx
  }

  // 3. Try middle chunk
  const mid = normQuote.slice(15, 80).trim()
  if (mid.length > 15) {
    idx = normText.indexOf(mid)
    if (idx !== -1) return idx
  }

  // 4. Try individual words run — find 5 consecutive words
  const words = normQuote.split(' ').filter(w => w.length > 3)
  for (let i = 0; i <= words.length - 5; i++) {
    const chunk = words.slice(i, i + 5).join(' ')
    idx = normText.indexOf(chunk)
    if (idx !== -1) return idx
  }

  return -1
}

export default function DocumentViewer({ text, clauses, activeClause, onClauseClick, glossaryTerms }) {
  const containerRef = useRef(null)

  if (!text) return null

  // Map clauses to positions in text
  const mapped = []
  clauses.forEach((clause, i) => {
    const pos = fuzzyFind(text, clause.exact_quote)
    if (pos !== -1 && clause.exact_quote) {
      mapped.push({ start: pos, end: pos + clause.exact_quote.length, index: i, clause })
    }
  })
  mapped.sort((a, b) => a.start - b.start)

  // Build segments
  const segments = []
  let pos = 0
  for (const seg of mapped) {
    if (seg.start < pos) continue
    if (seg.start > pos) segments.push({ type: 'text', content: text.slice(pos, seg.start) })
    segments.push({ type: 'clause', content: text.slice(seg.start, seg.end), index: seg.index, clause: seg.clause })
    pos = seg.end
  }
  if (pos < text.length) segments.push({ type: 'text', content: text.slice(pos) })

  const handleClick = (index) => {
    onClauseClick?.(index)
    const card = document.getElementById(`clause-card-${index}`)
    card?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  const highlightClass = (level, index) => {
    const base = level === 'high'
      ? 'clause-highlight clause-high'
      : level === 'moderate'
      ? 'clause-highlight clause-moderate'
      : 'clause-highlight clause-low'
    return activeClause === index ? base + ' active' : base
  }

  return (
    <div
      ref={containerRef}
      className="h-full overflow-y-auto p-12 text-sm font-body text-army-900 leading-relaxed whitespace-pre-wrap break-words text-justify"
    >
      {segments.map((seg, i) => {
        if (seg.type === 'text') return <span key={i}>{seg.content}</span>
        return (
          <span
            key={i}
            id={`clause-highlight-${seg.index}`}
            className={highlightClass(seg.clause.risk_level, seg.index)}
            onClick={() => handleClick(seg.index)}
            title={seg.clause.plain_english}
          >
            {seg.content}
          </span>
        )
      })}
    </div>
  )
}
