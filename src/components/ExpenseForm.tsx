import { useState } from 'react'
import { CATEGORIES, type CategoryId, type ExpenseItem } from '../types'
import { getToday } from '../lib/formatters'

export interface ExpenseFormData {
  storeName: string
  date: string
  totalAmount: number
  categoryId: CategoryId
  items: ExpenseItem[]
  memo: string
}

interface ExpenseFormProps {
  initialData?: Partial<ExpenseFormData>
  onSave: (data: ExpenseFormData) => void
  onCancel?: () => void
  submitLabel?: string
}

export default function ExpenseForm({
  initialData,
  onSave,
  onCancel,
  submitLabel = '保存する',
}: ExpenseFormProps) {
  const [storeName, setStoreName] = useState(initialData?.storeName ?? '')
  const [date, setDate] = useState(initialData?.date ?? getToday())
  const [totalAmount, setTotalAmount] = useState(initialData?.totalAmount ?? 0)
  const [categoryId, setCategoryId] = useState<CategoryId>(initialData?.categoryId ?? 'food')
  const [items, setItems] = useState<ExpenseItem[]>(initialData?.items ?? [])
  const [memo, setMemo] = useState(initialData?.memo ?? '')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (totalAmount <= 0) return
    onSave({ storeName, date, totalAmount, categoryId, items, memo })
  }

  const addItem = () => {
    setItems([...items, { name: '', price: 0, quantity: 1 }])
  }

  const updateItem = (index: number, field: keyof ExpenseItem, value: string | number) => {
    const updated = [...items]
    updated[index] = { ...updated[index], [field]: value }
    setItems(updated)
  }

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index))
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">店名</label>
        <input
          type="text"
          value={storeName}
          onChange={(e) => setStoreName(e.target.value)}
          placeholder="例: イオン、セブンイレブン"
          className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-base focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">日付</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-base focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">合計金額</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">¥</span>
            <input
              type="number"
              value={totalAmount || ''}
              onChange={(e) => setTotalAmount(parseInt(e.target.value) || 0)}
              placeholder="0"
              className="w-full pl-7 pr-3 py-2.5 border border-slate-300 rounded-lg text-base focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-2">カテゴリ</label>
        <div className="grid grid-cols-3 gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategoryId(cat.id)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                categoryId === cat.id
                  ? 'ring-2 ring-offset-1 shadow-sm'
                  : 'bg-slate-50 hover:bg-slate-100'
              }`}
              style={
                categoryId === cat.id
                  ? { backgroundColor: cat.color + '20', color: cat.color, outlineColor: cat.color }
                  : undefined
              }
            >
              <span>{cat.icon}</span>
              <span>{cat.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="block text-sm font-medium text-slate-700">明細（任意）</label>
          <button
            type="button"
            onClick={addItem}
            className="text-sm text-primary hover:text-primary-dark"
          >
            + 追加
          </button>
        </div>
        {items.map((item, i) => (
          <div key={i} className="flex items-center gap-2 mb-2">
            <input
              type="text"
              value={item.name}
              onChange={(e) => updateItem(i, 'name', e.target.value)}
              placeholder="品名"
              className="flex-1 px-2 py-1.5 border border-slate-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
            <div className="relative w-24">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 text-sm">¥</span>
              <input
                type="number"
                value={item.price || ''}
                onChange={(e) => updateItem(i, 'price', parseInt(e.target.value) || 0)}
                className="w-full pl-5 pr-2 py-1.5 border border-slate-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>
            <button
              type="button"
              onClick={() => removeItem(i)}
              className="text-slate-400 hover:text-red-500 p-1"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        ))}
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">メモ（任意）</label>
        <textarea
          value={memo}
          onChange={(e) => setMemo(e.target.value)}
          rows={2}
          placeholder="自由にメモ"
          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-base resize-none focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
        />
      </div>

      <div className="flex gap-3 pt-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 py-3 border border-slate-300 rounded-xl text-slate-600 font-medium hover:bg-slate-50 active:bg-slate-100 transition-colors"
          >
            キャンセル
          </button>
        )}
        <button
          type="submit"
          className="flex-1 py-3 bg-primary text-white rounded-xl font-medium hover:bg-primary-dark active:bg-primary-dark transition-colors disabled:opacity-50"
          disabled={totalAmount <= 0}
        >
          {submitLabel}
        </button>
      </div>
    </form>
  )
}
