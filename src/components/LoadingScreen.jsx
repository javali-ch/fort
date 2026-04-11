export default function LoadingScreen({ status }) {
  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center gap-8">
      {/* Logo */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-army-500 rounded-xl flex items-center justify-center">
          <span className="font-display font-bold text-white text-lg">F</span>
        </div>
        <span className="font-display font-bold text-army-900 text-2xl">FORT</span>
      </div>

      {/* Spinner */}
      <div className="relative w-20 h-20">
        <svg className="w-20 h-20 animate-spin" viewBox="0 0 80 80">
          <circle cx="40" cy="40" r="32" fill="none" stroke="#e6ebe0" strokeWidth="6" />
          <circle
            cx="40" cy="40" r="32"
            fill="none"
            stroke="#4b6b35"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray="50 150"
            transform="rotate(-90 40 40)"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <svg className="w-8 h-8 text-army-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
      </div>

      {/* Status */}
      <div className="text-center">
        <p className="font-body text-army-800 font-medium">{status || 'Processing document…'}</p>
        <div className="flex items-center justify-center gap-1.5 mt-3">
          <span className="pulse-dot" />
          <span className="pulse-dot" />
          <span className="pulse-dot" />
        </div>
      </div>

      <p className="text-xs font-body text-army-300 text-center max-w-xs">
        Your document is processed entirely in your browser.<br />Nothing is stored or sent to any server.
      </p>
    </div>
  )
}
