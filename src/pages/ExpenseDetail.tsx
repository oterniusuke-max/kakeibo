import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useExpenses } from '../context/ExpenseContext'
import ExpenseForm, { type ExpenseFormData } from '../components/ExpenseForm'
import type { Expense } from '../types'

export default function ExpenseDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { getExpenseById, updateExpense, deleteExpense } = useExpenses()
  const [expense, setExpense] = useState<Expense | null>(null)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  useEffect(() => {
    if (id) {
      getExpenseById(parseInt(id)).then((e) => setExpense(e ?? null))
    }
  }, [id, getExpenseById])

  if (!expense) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-400">
        読み込み中...
      </div>
    )
  }

  const handleSave = async (data: ExpenseFormData) => {
    await updateExpense(expense.id!, data)
    navigate('/expenses')
  }

  const handleDelete = async () => {
    await deleteExpense(expense.id!)
    navigate('/expenses')
  }

  return (
    <div className="px-4 py-4">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold text-slate-800">支出の編集</h1>
        <button
          onClick={() => setShowDeleteConfirm(true)}
          className="text-sm text-red-500 hover:text-red-700"
        >
          削除
        </button>
      </div>

      {expense.receiptImageBlob && (
        <div className="mb-4">
          <img
            src={URL.createObjectURL(expense.receiptImageBlob)}
            alt="レシート"
            className="w-full max-h-48 object-contain rounded-lg border border-slate-200"
          />
        </div>
      )}

      <ExpenseForm
        initialData={expense}
        onSave={handleSave}
        onCancel={() => navigate(-1)}
        submitLabel="更新する"
      />

      {expense.ocrRawText && (
        <details className="mt-4">
          <summary className="text-sm text-slate-500 cursor-pointer">OCR生テキスト</summary>
          <pre className="mt-2 p-3 bg-slate-50 rounded-lg text-xs text-slate-600 whitespace-pre-wrap overflow-auto max-h-48">
            {expense.ocrRawText}
          </pre>
        </details>
      )}

      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm">
            <h2 className="text-lg font-bold text-slate-800 mb-2">削除しますか？</h2>
            <p className="text-sm text-slate-500 mb-4">この操作は元に戻せません。</p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 py-2.5 border border-slate-300 rounded-xl text-slate-600 font-medium"
              >
                キャンセル
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 py-2.5 bg-red-500 text-white rounded-xl font-medium"
              >
                削除する
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
