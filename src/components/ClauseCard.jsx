import { useState } from 'react'

const TRAP_LABELS = {
  auto_renewal:           '⚠ Auto-Renewal Trap',
  hidden_fee:             '⚠ Hidden Fee',
  data_sharing:           '⚠ Data Sharing',
  one_sided_termination:  '⚠ One-Sided Termination',
  ip_overreach:           '⚠ IP Overreach',
  unilateral_modification:'⚠ Unilateral Modification',
}

function RiskBar({ score, level }) {
  const color = level === 'high' ? 'bg-red-500' : level === 'moderate' ? 'bg-amber-500' : 'bg-green-500'
  const textColor = level === 'high' ? 'text-red-600' : level === 'moderate' ? 'text-amber-600' : 'text-green-600'
  const bgColor = level === 'high' ? 'bg-red-100' : level === 'moderate' ? 'bg-amber-100' : 'bg-green-100'

  return (
    <div className="flex items-center gap-2 mt-1">
      <div className={`flex-1 h-1.5 rounded-full ${bgColor}`}>
        <div
          className={`h-full rounded-full ${color} transition-all duration-700`}
          style={{ width: `${score}%` }}
        />
      </div>
      <span className={`font-mono text-xs font-medium ${textColor}`}>{score}</span>
    </div>
  )
}

export default function ClauseCard({ clause, index, isActive, onClick }) {
  const [expanded, setExpanded] = useState(false)

  const { risk_level, risk_score, clause_type, plain_english, why_risky, negotiation_tip, exact_quote, trap_type } = clause

  const borderColor = risk_level === 'high'
    ? 'border-l-red-500'
    : risk_level === 'moderate'
    ? 'border-l-amber-400'
    : 'border-l-green-500'

  const pillColor = risk_level === 'high'
    ? 'bg-red-100 text-red-700'
    : risk_level === 'moderate'
    ? 'bg-amber-100 text-amber-700'
    : 'bg-green-100 text-green-700'

  const handleClick = () => {
    setExpanded(e => !e)
    onClick?.()
  }

  return (
    <div
      id={`clause-card-${index}`}
      onClick={handleClick}
      className={`
        border-l-4 ${borderColor} bg-white rounded-r-lg
        shadow-sm hover:shadow-md transition-all duration-200
        cursor-pointer animate-slide-up
        ${isActive ? 'ring-2 ring-army-500 ring-offset-1' : ''}
      `}
      style={{ animationDelay: `${index * 40}ms` }}
    >
      {/* Header */}
      <div className="px-4 py-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium font-body ${pillColor}`}>
                {clause_type}
              </span>
              {trap_type && trap_type !== 'null' && (
                <span className="text-xs px-2 py-0.5 rounded-full bg-army-900 text-white font-body">
                  {TRAP_LABELS[trap_type] || trap_type}
                </span>
              )}
            </div>
            <p className="mt-1.5 text-sm font-body text-army-900 leading-snug line-clamp-2">
              {plain_english}
            </p>
          </div>
          <span className="text-army-400 text-xs mt-1 flex-shrink-0 select-none">
            {expanded ? '▲' : '▼'}
          </span>
        </div>
        <RiskBar score={risk_score} level={risk_level} />
      </div>

      {/* Expanded body */}
      {expanded && (
        <div className="px-4 pb-4 border-t border-army-100 space-y-3 pt-3 animate-fade-in">
          {why_risky && (
            <div>
              <p className="text-xs font-semibold font-body text-army-500 uppercase tracking-wide mb-1">Why Risky</p>
              <p className="text-sm font-body text-army-800 leading-relaxed">{why_risky}</p>
            </div>
          )}
          {exact_quote && (
            <div>
              <p className="text-xs font-semibold font-body text-army-500 uppercase tracking-wide mb-1">Original Clause</p>
              <blockquote className="text-xs font-mono bg-army-50 border-l-2 border-army-300 pl-3 py-2 pr-2 text-army-700 rounded-r italic leading-relaxed">
                "{exact_quote.slice(0, 300)}{exact_quote.length > 300 ? '…' : ''}"
              </blockquote>
            </div>
          )}
          {negotiation_tip && (
            <div className="bg-army-50 rounded-lg p-3 border border-army-100">
              <p className="text-xs font-semibold font-body text-army-500 uppercase tracking-wide mb-1">💬 Negotiation Tip</p>
              <p className="text-sm font-body text-army-800 leading-relaxed">{negotiation_tip}</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
