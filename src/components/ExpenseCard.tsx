import type { Expense } from '../types'
import { formatYen, formatDate } from '../lib/formatters'
import CategoryBadge from './CategoryBadge'

interface ExpenseCardProps {
  expense: Expense
  onClick: () => void
}

export default function ExpenseCard({ expense, onClick }: ExpenseCardProps) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-3 px-4 py-3 bg-surface rounded-xl hover:bg-slate-50 active:bg-slate-100 transition-colors text-left"
    >
      <div className="text-sm text-slate-400 w-10 shrink-0">
        {formatDate(expense.date)}
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-medium text-slate-800 truncate">
          {expense.storeName || '(店名なし)'}
        </div>
        <CategoryBadge categoryId={expense.categoryId} />
      </div>
      <div className="text-base font-semibold text-slate-800 shrink-0">
        {formatYen(expense.totalAmount)}
      </div>
    </button>
  )
}
