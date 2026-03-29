import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'
import { db } from '../db'
import type { Expense, MonthlySummary, CategoryId } from '../types'
import { CATEGORIES } from '../types'
import { getCurrentYearMonth, getDaysInMonth } from '../lib/formatters'

interface ExpenseContextType {
  currentMonth: string
  setCurrentMonth: (ym: string) => void
  getExpensesByMonth: (yearMonth: string) => Promise<Expense[]>
  getExpenseById: (id: number) => Promise<Expense | undefined>
  getMonthlySummary: (yearMonth: string) => Promise<MonthlySummary>
  addExpense: (expense: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>) => Promise<number>
  updateExpense: (id: number, updates: Partial<Expense>) => Promise<void>
  deleteExpense: (id: number) => Promise<void>
  exportData: () => Promise<string>
  importData: (json: string) => Promise<void>
  clearAllData: () => Promise<void>
}

const ExpenseContext = createContext<ExpenseContextType | null>(null)

export function ExpenseProvider({ children }: { children: ReactNode }) {
  const [currentMonth, setCurrentMonth] = useState(getCurrentYearMonth())

  const getExpensesByMonth = useCallback(async (yearMonth: string): Promise<Expense[]> => {
    const startDate = `${yearMonth}-01`
    const [y, m] = yearMonth.split('-').map(Number)
    const endDate = `${yearMonth}-${String(new Date(y, m, 0).getDate()).padStart(2, '0')}`
    return db.expenses
      .where('date')
      .between(startDate, endDate, true, true)
      .reverse()
      .sortBy('date')
  }, [])

  const getExpenseById = useCallback(async (id: number) => {
    return db.expenses.get(id)
  }, [])

  const getMonthlySummary = useCallback(async (yearMonth: string): Promise<MonthlySummary> => {
    const expenses = await getExpensesByMonth(yearMonth)
    const totalSpent = expenses.reduce((sum, e) => sum + e.totalAmount, 0)

    const catMap = new Map<CategoryId, { amount: number; count: number }>()
    for (const cat of CATEGORIES) {
      catMap.set(cat.id, { amount: 0, count: 0 })
    }
    for (const e of expenses) {
      const entry = catMap.get(e.categoryId)!
      entry.amount += e.totalAmount
      entry.count += 1
    }
    const categoryBreakdown = Array.from(catMap.entries())
      .map(([categoryId, data]) => ({ categoryId, ...data }))
      .filter((c) => c.amount > 0)
      .sort((a, b) => b.amount - a.amount)

    const daysInMonth = getDaysInMonth(yearMonth)
    const dailyMap = new Map<string, number>()
    for (let d = 1; d <= daysInMonth; d++) {
      const date = `${yearMonth}-${String(d).padStart(2, '0')}`
      dailyMap.set(date, 0)
    }
    for (const e of expenses) {
      dailyMap.set(e.date, (dailyMap.get(e.date) ?? 0) + e.totalAmount)
    }
    const dailySpending = Array.from(dailyMap.entries())
      .map(([date, amount]) => ({ date, amount }))
      .sort((a, b) => a.date.localeCompare(b.date))

    return { yearMonth, totalSpent, categoryBreakdown, dailySpending }
  }, [getExpensesByMonth])

  const addExpense = useCallback(async (expense: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>) => {
    const now = new Date().toISOString()
    return db.expenses.add({
      ...expense,
      createdAt: now,
      updatedAt: now,
    } as Expense)
  }, [])

  const updateExpense = useCallback(async (id: number, updates: Partial<Expense>) => {
    await db.expenses.update(id, {
      ...updates,
      updatedAt: new Date().toISOString(),
    })
  }, [])

  const deleteExpense = useCallback(async (id: number) => {
    await db.expenses.delete(id)
  }, [])

  const exportData = useCallback(async () => {
    const all = await db.expenses.toArray()
    const exportable = all.map(({ receiptImageBlob, ...rest }) => rest)
    return JSON.stringify(exportable, null, 2)
  }, [])

  const importData = useCallback(async (json: string) => {
    const data = JSON.parse(json) as Expense[]
    await db.expenses.bulkAdd(data.map(({ id, ...rest }) => rest as Expense))
  }, [])

  const clearAllData = useCallback(async () => {
    await db.expenses.clear()
  }, [])

  return (
    <ExpenseContext.Provider
      value={{
        currentMonth,
        setCurrentMonth,
        getExpensesByMonth,
        getExpenseById,
        getMonthlySummary,
        addExpense,
        updateExpense,
        deleteExpense,
        exportData,
        importData,
        clearAllData,
      }}
    >
      {children}
    </ExpenseContext.Provider>
  )
}

export function useExpenses() {
  const ctx = useContext(ExpenseContext)
  if (!ctx) throw new Error('useExpenses must be used within ExpenseProvider')
  return ctx
}
