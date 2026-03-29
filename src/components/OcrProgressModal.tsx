interface OcrProgressModalProps {
  isOpen: boolean
  progress: number
  status: string
  onCancel: () => void
}

export default function OcrProgressModal({ isOpen, progress, status, onCancel }: OcrProgressModalProps) {
  if (!isOpen) return null

  const pct = Math.round(progress * 100)

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-sm text-center">
        {/* Spinner */}
        <div className="w-16 h-16 mx-auto mb-4 relative">
          <svg className="animate-spin w-16 h-16" viewBox="0 0 64 64">
            <circle
              cx="32"
              cy="32"
              r="28"
              fill="none"
              stroke="#e2e8f0"
              strokeWidth="4"
            />
            <circle
              cx="32"
              cy="32"
              r="28"
              fill="none"
              stroke="#2563eb"
              strokeWidth="4"
              strokeDasharray={`${pct * 1.76} 176`}
              strokeLinecap="round"
              transform="rotate(-90 32 32)"
              className="transition-all duration-300"
            />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-primary">
            {pct}%
          </span>
        </div>

        <p className="text-slate-700 font-medium mb-1">{status}</p>
        <p className="text-xs text-slate-400 mb-4">
          {progress < 0.5
            ? '初回は言語データのダウンロードに少し時間がかかります'
            : 'もう少しお待ちください'}
        </p>

        {/* Progress bar */}
        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden mb-4">
          <div
            className="h-full bg-primary rounded-full transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>

        <button
          onClick={onCancel}
          className="text-sm text-slate-400 hover:text-slate-600"
        >
          キャンセル
        </button>
      </div>
    </div>
  )
}
