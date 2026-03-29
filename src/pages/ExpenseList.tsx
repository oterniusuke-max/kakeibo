import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useExpenses } from '../context/ExpenseContext'
import MonthPicker from '../components/MonthPicker'
import ExpenseCard from '../components/ExpenseCard'
import { CATEGORIES, type CategoryId, type Expense } from '../types'
import { formatYen } from '../lib/formatters'

export default function ExpenseList() {
  const { currentMonth, setCurrentMonth, getExpensesByMonth } = useExpenses()
  const navigate = useNavigate()
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [filterCategory, setFilterCategory] = useState<CategoryId | null>(null)

  const load = useCallback(async () => {
    const data = await getExpensesByMonth(currentMonth)
    setExpenses(data)
  }, [currentMonth, getExpensesByMonth])

  useEffect(() => {
    load()
  }, [load])

  const filtered = filterCategory
    ? expenses.filter((e) => e.categoryId === filterCategory)
    : expenses

  const total = filtered.reduce((sum, e) => sum + e.totalAmount, 0)

  return (
    <div className="px-4 py-2">
      <MonthPicker value={currentMonth} onChange={setCurrentMonth} />

      <div className="flex gap-2 overflow-x-auto pb-2 mb-3 -mx-4 px-4 scrollbar-hide">
        <button
          onClick={() => setFilterCategory(null)}
          className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
            filterCategory === null
              ? 'bg-primary text-white'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          すべて
        </button>
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setFilterCategory(filterCategory === cat.id ? null : cat.id)}
            className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              filterCategory === cat.id
                ? 'text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
            style={filterCategory === cat.id ? { backgroundColor: cat.color } : undefined}
          >
            {cat.icon} {cat.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-4xl mb-3">📝</p>
          <p className="text-slate-400">データがありません</p>
          <button
            onClick={() => navigate('/scan')}
            className="mt-4 px-6 py-2.5 bg-primary text-white rounded-xl text-sm font-medium"
          >
            レシートをスキャン
          </button>
        </div>
      ) : (
        <>
          <div className="space-y-2 mb-4">
            {filtered.map((expense) => (
              <ExpenseCard
                key={expense.id}
                expense={expense}
                onClick={() => navigate(`/expenses/${expense.id}`)}
              />
            ))}
          </div>
          <div className="text-center py-3 text-sm text-slate-500">
            {filtered.length}件 ・ 合計 <span className="font-semibold text-slate-800">{formatYen(total)}</span>
          </div>
        </>
      )}
    </div>
  )
}
