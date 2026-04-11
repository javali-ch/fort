import { useState, useRef } from 'react'

const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'te', label: 'తెలుగు' },
  { code: 'ta', label: 'தமிழ்' },
  { code: 'kn', label: 'ಕನ್ನಡ' },
]

const ACCEPTED = '.pdf,.doc,.docx,.jpg,.jpeg,.png'
const EXT_ALLOWED = ['pdf', 'doc', 'docx', 'jpg', 'jpeg', 'png']

function formatBytes(b) {
  if (b < 1024) return `${b} B`
  if (b < 1048576) return `${(b / 1024).toFixed(1)} KB`
  return `${(b / 1048576).toFixed(1)} MB`
}

export default function UploadScreen({ onAnalyze }) {
  const [file, setFile] = useState(null)
  const [language, setLanguage] = useState('en')
  const [dragOver, setDragOver] = useState(false)
  const [error, setError] = useState('')
  const inputRef = useRef(null)

  const validate = (f) => {
    const ext = f.name.split('.').pop().toLowerCase()
    if (!EXT_ALLOWED.includes(ext)) {
      setError(`Unsupported file type: .${ext}. Please upload PDF, DOCX, or an image.`)
      return false
    }
    setError('')
    return true
  }

  const handleFile = (f) => {
    if (f && validate(f)) setFile(f)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    handleFile(e.dataTransfer.files[0])
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Nav */}
      <nav className="border-b border-army-100 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-army-500 rounded-lg flex items-center justify-center">
            <span className="font-display font-bold text-white text-sm">F</span>
          </div>
          <span className="font-display font-bold text-army-900 text-lg">FORT</span>
        </div>
        <span className="text-xs text-army-400 font-body hidden sm:block">A Legal Document Risk Analyzer</span>
      </nav>

      <main className="flex-1 flex flex-col items-center justify-center px-6 py-12">
        <div className="w-full max-w-lg">
          {/* Hero */}
          <div className="text-center mb-10">
            <h1 className="font-display text-5xl font-bold text-army-900 leading-tight mb-3">
              Know what<br />you <span className="text-army-500">sign.</span>
            </h1>
            <p className="text-army-600 font-body">
              Upload any legal document. Understand every clause instantly.
            </p>
          </div>

          {/* Drop Zone */}
          <div
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-200
              ${dragOver ? 'border-army-500 bg-army-50 scale-[1.01]' : file ? 'border-army-500 bg-army-50' : 'border-army-200 hover:border-army-400 hover:bg-army-50'}`}
          >
            <input ref={inputRef} type="file" accept={ACCEPTED} className="hidden" onChange={e => handleFile(e.target.files[0])} />
            {file ? (
              <div className="flex flex-col items-center gap-2 animate-fade-in">
                <div className="w-12 h-12 bg-army-500 rounded-full flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <p className="font-body font-semibold text-army-900 text-sm">{file.name}</p>
                <div className="flex items-center gap-2 text-xs text-army-500">
                  <span className="bg-army-100 px-2 py-0.5 rounded font-mono">{file.name.split('.').pop().toUpperCase()}</span>
                  <span>{formatBytes(file.size)}</span>
                </div>
                <p className="text-xs text-army-400">Click to change file</p>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3">
                <div className="w-14 h-14 border-2 border-army-200 rounded-2xl flex items-center justify-center">
                  <svg className="w-7 h-7 text-army-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <div>
                  <p className="font-body font-semibold text-army-800">Drop your document here</p>
                  <p className="text-xs text-army-400 mt-0.5">PDF · DOCX · JPG · PNG · Click to browse</p>
                </div>
              </div>
            )}
          </div>

          {error && <p className="mt-3 text-sm text-red-600 font-body text-center">{error}</p>}

          {/* Language Selector */}
          <div className="mt-5">
            <p className="text-xs font-body font-medium text-army-500 mb-2 text-center">Choose your analysis language</p>
            <div className="flex gap-2 flex-wrap justify-center">
              {LANGUAGES.map(l => (
                <button
                  key={l.code}
                  onClick={() => setLanguage(l.code)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-body transition-all duration-150
                    ${language === l.code ? 'bg-army-500 text-white' : 'bg-army-50 text-army-700 hover:bg-army-100'}`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          {/* Analyze Button */}
          {file && (
            <button
              onClick={() => onAnalyze(file, language)}
              className="mt-6 w-full bg-army-500 hover:bg-army-600 text-white font-body font-semibold py-3.5 rounded-xl transition-all duration-200 animate-fade-in shadow-sm hover:shadow-md"
            >
              Analyze Document →
            </button>
          )}

          {/* Features 
          <div className="mt-12 grid grid-cols-3 gap-4 text-center">
            {[
              { icon: '🔒', label: 'Private', sub: 'Never stored' },
              { icon: '⚡', label: 'Instant', sub: 'AI-powered' },
              { icon: '🌐', label: '5 Languages', sub: 'India-first' },
            ].map(f => (
              <div key={f.label} className="flex flex-col items-center gap-1">
                <span className="text-2xl">{f.icon}</span>
                <p className="text-xs font-body font-semibold text-army-800">{f.label}</p>
                <p className="text-xs font-body text-army-400">{f.sub}</p>
              </div>
            ))}
          </div>*/}
        </div>
      </main>

      <footer className="text-center py-4 text-xs font-body text-army-300">
        FORT · CodeQuest 2026 · Javali Chilumula · VNR VJIET
      </footer>
    </div>
  )
}
