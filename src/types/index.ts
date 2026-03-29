export type CategoryId =
  | 'food'
  | 'daily'
  | 'transport'
  | 'utilities'
  | 'medical'
  | 'entertainment'
  | 'clothing'
  | 'education'
  | 'other'

export interface Category {
  id: CategoryId
  label: string
  icon: string
  color: string
}

export interface ExpenseItem {
  name: string
  price: number
  quantity: number
}

export interface Expense {
  id?: number
  storeName: string
  date: string
  totalAmount: number
  categoryId: CategoryId
  items: ExpenseItem[]
  memo: string
  receiptImageBlob?: Blob
  ocrRawText?: string
  createdAt: string
  updatedAt: string
}

export interface MonthlySummary {
  yearMonth: string
  totalSpent: number
  categoryBreakdown: {
    categoryId: CategoryId
    amount: number
    count: number
  }[]
  dailySpending: {
    date: string
    amount: number
  }[]
}

export interface OcrResult {
  rawText: string
  confidence: number
}

export interface ParsedReceipt {
  storeName: string | null
  date: string | null
  totalAmount: number | null
  items: ExpenseItem[]
  suggestedCategory: CategoryId
}

export const CATEGORIES: Category[] = [
  { id: 'food', label: '食費', icon: '🍚', color: '#ef4444' },
  { id: 'daily', label: '日用品', icon: '🧹', color: '#f97316' },
  { id: 'transport', label: '交通費', icon: '🚃', color: '#3b82f6' },
  { id: 'utilities', label: '光熱費', icon: '💡', color: '#eab308' },
  { id: 'medical', label: '医療費', icon: '🏥', color: '#ec4899' },
  { id: 'entertainment', label: '娯楽', icon: '🎮', color: '#8b5cf6' },
  { id: 'clothing', label: '衣類', icon: '👕', color: '#14b8a6' },
  { id: 'education', label: '教育', icon: '📚', color: '#06b6d4' },
  { id: 'other', label: 'その他', icon: '📦', color: '#6b7280' },
]

export function getCategoryById(id: CategoryId): Category {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[CATEGORIES.length - 1]
}
