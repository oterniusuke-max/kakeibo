import { useState, useRef } from 'react'
import { useExpenses } from '../context/ExpenseContext'

export default function Settings() {
  const { exportData, importData, clearAllData } = useExpenses()
  const [showClearConfirm, setShowClearConfirm] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const showMessage = (msg: string) => {
    setMessage(msg)
    setTimeout(() => setMessage(null), 3000)
  }

  const handleExport = async () => {
    const json = await exportData()
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `kakeibo-backup-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
    showMessage('エクスポートしました')
  }

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const text = await file.text()
      await importData(text)
      showMessage('インポートしました')
    } catch {
      showMessage('インポートに失敗しました')
    }
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleClear = async () => {
    await clearAllData()
    setShowClearConfirm(false)
    showMessage('全データを削除しました')
  }

  return (
    <div className="px-4 py-4">
      <h1 className="text-xl font-bold text-slate-800 mb-6">設定</h1>

      {message && (
        <div className="mb-4 px-4 py-2.5 bg-green-50 text-green-700 rounded-lg text-sm font-medium">
          {message}
        </div>
      )}

      <section className="mb-8">
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3">
          データ管理
        </h2>
        <div className="space-y-3">
          <button
            onClick={handleExport}
            className="w-full flex items-center gap-3 px-4 py-3 bg-surface rounded-xl hover:bg-slate-50 active:bg-slate-100 transition-colors"
          >
            <span className="text-xl">📤</span>
            <div className="text-left">
              <div className="font-medium text-slate-800">データをエクスポート</div>
              <div className="text-xs text-slate-500">JSON形式でダウンロード</div>
            </div>
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-full flex items-center gap-3 px-4 py-3 bg-surface rounded-xl hover:bg-slate-50 active:bg-slate-100 transition-colors"
          >
            <span className="text-xl">📥</span>
            <div className="text-left">
              <div className="font-medium text-slate-800">データをインポート</div>
              <div className="text-xs text-slate-500">JSONファイルから復元</div>
            </div>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleImport}
            className="hidden"
          />

          <button
            onClick={() => setShowClearConfirm(true)}
            className="w-full flex items-center gap-3 px-4 py-3 bg-surface rounded-xl hover:bg-red-50 active:bg-red-100 transition-colors"
          >
            <span className="text-xl">🗑️</span>
            <div className="text-left">
              <div className="font-medium text-red-600">全データを削除</div>
              <div className="text-xs text-slate-500">すべての記録を消去します</div>
            </div>
          </button>
        </div>
      </section>

      <section>
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3">
          このアプリについて
        </h2>
        <div className="bg-surface rounded-xl px-4 py-3">
          <p className="text-sm text-slate-600">
            家計簿 - レシート撮影で簡単家計管理
          </p>
          <p className="text-xs text-slate-400 mt-1">
            データはすべてブラウザ内に保存されます。サーバーには送信されません。
          </p>
        </div>
      </section>

      {showClearConfirm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm">
            <h2 className="text-lg font-bold text-slate-800 mb-2">本当に削除しますか？</h2>
            <p className="text-sm text-slate-500 mb-4">
              すべての支出データが完全に削除されます。この操作は元に戻せません。
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowClearConfirm(false)}
                className="flex-1 py-2.5 border border-slate-300 rounded-xl text-slate-600 font-medium"
              >
                キャンセル
              </button>
              <button
                onClick={handleClear}
                className="flex-1 py-2.5 bg-red-500 text-white rounded-xl font-medium"
              >
                全削除する
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
