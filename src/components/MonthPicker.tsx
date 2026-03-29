import { formatYearMonth, shiftMonth } from '../lib/formatters'

interface MonthPickerProps {
  value: string
  onChange: (ym: string) => void
}

export default function MonthPicker({ value, onChange }: MonthPickerProps) {
  return (
    <div className="flex items-center justify-center gap-4 py-3">
      <button
        onClick={() => onChange(shiftMonth(value, -1))}
        className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-slate-100 active:bg-slate-200 transition-colors"
        aria-label="前の月"
      >
        <svg className="w-5 h-5 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
      </button>

      <span className="text-lg font-semibold text-slate-800 min-w-[8rem] text-center">
        {formatYearMonth(value)}
      </span>

      <button
        onClick={() => onChange(shiftMonth(value, 1))}
        className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-slate-100 active:bg-slate-200 transition-colors"
        aria-label="次の月"
      >
        <svg className="w-5 h-5 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </div>
  )
}
