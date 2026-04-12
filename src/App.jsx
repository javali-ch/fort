import { useState, useCallback } from 'react'
import UploadScreen from './components/UploadScreen'
import LoadingScreen from './components/LoadingScreen'
import DocumentViewer from './components/DocumentViewer'
import ClauseCard from './components/ClauseCard'
import RiskGauge from './components/RiskGauge'
import { extractText } from './utils/extractor'
import { analyzeDocument } from './utils/ai'
import { generateReport } from './utils/pdf-report'

export default function App() {
  const [screen, setScreen] = useState('upload') // upload | loading | workspace
  const [loadStatus, setLoadStatus] = useState('')
  const [fileName, setFileName] = useState('')
  const [extractedText, setExtractedText] = useState('')
  const [analysis, setAnalysis] = useState(null)
  const [activeClause, setActiveClause] = useState(null)
  const [error, setError] = useState('')
  const [downloading, setDownloading] = useState(false)

  const handleAnalyze = useCallback(async (file, language) => {
    setFileName(file.name)
    setScreen('loading')
    setError('')
    try {
      setLoadStatus('Extracting document text…')
      const text = await extractText(file, setLoadStatus)
      setExtractedText(text)

      setLoadStatus('Analyzing clauses with AI…')
      const result = await analyzeDocument(text, language)
      setAnalysis(result)
      setScreen('workspace')
    } catch (e) {
      setError(e.message || 'Something went wrong.')
      setScreen('upload')
    }
  }, [])

  const handleClauseClick = (index) => {
    setActiveClause(index)
    const highlight = document.getElementById(`clause-highlight-${index}`)
    highlight?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  const handleDownload = async () => {
    setDownloading(true)
    try {
      await generateReport(analysis, fileName)
    } finally {
      setDownloading(false)
    }
  }

  const handleReset = () => {
    setScreen('upload')
    setAnalysis(null)
    setExtractedText('')
    setActiveClause(null)
    setFileName('')
    setError('')
  }

  // ── Upload / Loading screens ──────────────────────────────────────────────
  if (screen === 'upload') {
    return (
      <div>
        <UploadScreen onAnalyze={handleAnalyze} />
        {error && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-red-600 text-white text-sm font-body px-5 py-3 rounded-xl shadow-lg max-w-sm text-center">
            {error}
          </div>
        )}
      </div>
    )
  }

  if (screen === 'loading') {
    return <LoadingScreen status={loadStatus} />
  }

  // ── Workspace ─────────────────────────────────────────────────────────────
  const { clauses = [], overall_score, document_type, top_findings = [], missing_clauses = [], complex_terms = [] } = analysis || {}
  const highCount = clauses.filter(c => c.risk_level === 'high').length
  const modCount  = clauses.filter(c => c.risk_level === 'moderate').length
  const lowCount  = clauses.filter(c => c.risk_level === 'low').length

  return (
    <div className="h-screen flex flex-col bg-white overflow-hidden">
      {/* Top Bar */}
      <header className="flex-shrink-0 border-b border-army-100 bg-white px-4 py-3 flex items-center gap-4">
        {/* Logo */}
        <button onClick={handleReset} className="flex items-center gap-2 flex-shrink-0">
          <div className="w-7 h-7 bg-army-500 rounded-lg flex items-center justify-center">
            <span className="font-display font-bold text-white text-xs">F</span>
          </div>
          <span className="font-display text-xl font-bold text-army-900 hidden sm:block">FORT</span>
        </button>

        <div className="h-5 border-l border-army-200" />

        {/* Doc info */}
        <div className="flex-1 min-w-0">
          <p className="text-xs font-body font-medium text-army-900 truncate">{fileName}</p>
          <p className="text-xs font-body text-army-400">{document_type}</p>
        </div>

        {/* Stats */}
        <div className="hidden md:flex items-center gap-3 text-xs font-body">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-red-500 inline-block" />
            <span className="text-army-600">{highCount} High</span>
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" />
            <span className="text-army-600">{modCount} Moderate</span>
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-green-500 inline-block" />
            <span className="text-army-600">{lowCount} Low</span>
          </span>
        </div>

        {/* Gauge */}
        <div className="flex-shrink-0">
          <RiskGauge score={overall_score} size={54} />
        </div>

        {/* Download */}
        <button
          onClick={handleDownload}
          disabled={downloading}
          className="flex-shrink-0 flex items-center gap-1 bg-white hover:bg-army-100 text-army-600 text-xs font-body font-semibold px-3 py-2 rounded-lg transition-all disabled:opacity-60"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3M3 17V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
          </svg>
          {downloading ? 'Generating…' : 'PDF Report'}
        </button>

        <button onClick={handleReset} className="p-2 rounded-lg text-army-600 hover:bg-army-100 text-xs font-semibold font-body flex-shrink-0 px-2">
          Open New Document
        </button>
      </header>

      {/* Split Panels */}
      <div className="flex-1 flex overflow-hidden">
        {/* LEFT — Document */}
        <div className="w-1/2 flex flex-col border-r border-army-100">
          {/* Panel header */}
          <div className="flex-shrink-0 px-4 py-2.5 border-b border-army-100 flex items-center justify-between bg-army-50">
            <span className="text-xs font-body font-semibold text-army-700 uppercase tracking-wide">Original Document</span>
            {/* Legend */}
            <div className="flex items-center gap-3 text-xs font-body text-army-500">
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-red-200 border-l-2 border-red-500 inline-block" />Risky</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-amber-100 border-l-2 border-amber-400 inline-block" />Review</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-green-100 border-l-2 border-green-500 inline-block" />Safe</span>
            </div>
          </div>
          <DocumentViewer
            text={extractedText}
            clauses={clauses}
            activeClause={activeClause}
            onClauseClick={handleClauseClick}
            glossaryTerms={complex_terms}
          />
        </div>

        {/* RIGHT — Analysis */}
        <div className="w-1/2 flex flex-col p-8">
          {/* Summary strip */}
          {top_findings.length > 0 && (
            <div className="flex-shrink-0 bg-army-500 border-b border-army-100 px-4 py-3">
              <p className="text-md font-body font-semibold text-semibold text-army-100 uppercase tracking-wide mb-1.5">Key Findings</p>
              <ul className="space-y-1">
                {top_findings.map((f, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm font-body text-army-100">
                    <span className="w-4 h-4 bg-army-500 text-white rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0 mt-0.5">{i + 1}</span>
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Clause count */}
          <div className="flex-shrink-0 px-4 py-2 border-b border-army-100">
            <p className="text-xs font-body text-army-500">
              <span className="font-semibold text-army-700">{clauses.length}</span> clauses detected · Click any clause to expand
            </p>
          </div>

          {/* Clause cards */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {clauses.map((clause, i) => (
              <ClauseCard
                key={i}
                clause={clause}
                index={i}
                isActive={activeClause === i}
                onClick={() => handleClauseClick(i)}
              />
            ))}

            {/* Missing clauses */}
            {missing_clauses.length > 0 && (
              <div className="border border-army-200 rounded-xl p-4 mt-2">
                <p className="text-xs font-body font-semibold text-army-700 mb-2">⚠ Missing Standard Clauses</p>
                <div className="flex flex-wrap gap-1.5">
                  {missing_clauses.map((m, i) => (
                    <span key={i} className="bg-army-100 text-army-700 text-xs font-body px-2 py-0.5 rounded-full">{m}</span>
                  ))}
                </div>
              </div>
            )}

            {/* Glossary */}
            {complex_terms.length > 0 && (
              <div className="border border-army-200 rounded-xl p-4 mt-2">
                <p className="text-xs font-body font-semibold text-army-700 mb-2">📖 Glossary</p>
                <div className="space-y-2">
                  {complex_terms.map((t, i) => (
                    <div key={i}>
                      <span className="text-xs font-mono font-medium text-army-900">{t.term}</span>
                      <span className="text-xs font-body text-army-500"> — {t.definition}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
