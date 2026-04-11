import { useEffect, useState } from 'react'

export default function RiskGauge({ score = 0, size = 72 }) {
  const [animated, setAnimated] = useState(0)

  useEffect(() => {
    const timer = setTimeout(() => setAnimated(score), 100)
    return () => clearTimeout(timer)
  }, [score])

  const r = (size / 2) - 8
  const circ = 2 * Math.PI * r
  const offset = circ - (animated / 100) * circ

  const color = score >= 70
    ? '#dc2626'
    : score >= 40
    ? '#d97706'
    : '#16a34a'

  const label = score >= 70 ? 'High Risk' : score >= 40 ? 'Moderate' : 'Low Risk'

  return (
    <div className="flex flex-col items-center gap-1">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {/* Track */}
        <circle
          cx={size / 2} cy={size / 2} r={r}
          fill="none"
          stroke="#e6ebe0"
          strokeWidth="6"
        />
        {/* Progress */}
        <circle
          cx={size / 2} cy={size / 2} r={r}
          fill="none"
          stroke={color}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: 'stroke-dashoffset 1s ease-out' }}
        />
        {/* Score text */}
        <text
          x={size / 2} y={size / 2 + 1}
          textAnchor="middle" dominantBaseline="middle"
          fontSize="15" fontWeight="700"
          fill={color}
          fontFamily="'JetBrains Mono', monospace"
        >
          {score}
        </text>
      </svg>
      <span className="text-xs font-body font-medium" style={{ color }}>{label}</span>
    </div>
  )
}
