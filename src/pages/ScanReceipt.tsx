import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import CameraCapture from '../components/CameraCapture'
import OcrProgressModal from '../components/OcrProgressModal'
import ExpenseForm, { type ExpenseFormData } from '../components/ExpenseForm'
import { preprocessReceiptImage } from '../lib/imageUtils'
import { recognizeReceipt, terminateOcrWorker } from '../lib/ocr'
import { parseReceiptText } from '../lib/receiptParser'
import { useExpenses } from '../context/ExpenseContext'
import type { ParsedReceipt } from '../types'

type Step = 'capture' | 'processing' | 'confirm'

export default function ScanReceipt() {
  const navigate = useNavigate()
  const { addExpense } = useExpenses()

  const [step, setStep] = useState<Step>('capture')
  const [progress, setProgress] = useState(0)
  const [progressStatus, setProgressStatus] = useState('')
  const [parsed, setParsed] = useState<ParsedReceipt | null>(null)
  const [rawText, setRawText] = useState('')
  const [receiptBlob, setReceiptBlob] = useState<Blob | null>(null)
  const [confidence, setConfidence] = useState(0)

  const handleCapture = useCallback(async (file: File) => {
    setStep('processing')
    setProgress(0)

    try {
      const processedImage = await preprocessReceiptImage(file)
      setReceiptBlob(processedImage)

      const result = await recognizeReceipt(processedImage, (p, s) => {
        setProgress(p)
        setProgressStatus(s)
      })

      setRawText(result.rawText)
      setConfidence(result.confidence)
      const parsed = parseReceiptText(result.rawText)
      setParsed(parsed)
      setStep('confirm')
    } catch (err) {
      console.error('OCR failed:', err)
      alert('レシートの読み取りに失敗しました。もう一度お試しください。')
      setStep('capture')
    }
  }, [])

  const handleCancel = useCallback(async () => {
    await terminateOcrWorker()
    setStep('capture')
  }, [])

  const handleSave = async (data: ExpenseFormData) => {
    await addExpense({
      ...data,
      receiptImageBlob: receiptBlob ?? undefined,
      ocrRawText: rawText,
    })
    navigate('/expenses')
  }

  const handleRetry = () => {
    setParsed(null)
    setRawText('')
    setReceiptBlob(null)
    setStep('capture')
  }

  return (
    <div className="px-4 py-4">
      <h1 className="text-xl font-bold text-slate-800 mb-4">レシートスキャン</h1>

      {step === 'capture' && <CameraCapture onCapture={handleCapture} />}

      <OcrProgressModal
        isOpen={step === 'processing'}
        progress={progress}
        status={progressStatus}
        onCancel={handleCancel}
      />

      {step === 'confirm' && parsed && (
        <div>
          {/* Confidence indicator */}
          <div className="mb-4 flex items-center gap-2">
            <div
              className={`w-3 h-3 rounded-full ${
                confidence >= 70
                  ? 'bg-green-500'
                  : confidence >= 50
                    ? 'bg-yellow-500'
                    : 'bg-red-500'
              }`}
            />
            <span className="text-sm text-slate-500">
              読み取り精度: {Math.round(confidence)}%
              {confidence < 50 && ' - 内容をよく確認してください'}
            </span>
          </div>

          <ExpenseForm
            initialData={{
              storeName: parsed.storeName ?? '',
              date: parsed.date ?? new Date().toISOString().split('T')[0],
              totalAmount: parsed.totalAmount ?? 0,
              categoryId: parsed.suggestedCategory,
              items: parsed.items,
              memo: '',
            }}
            onSave={handleSave}
            onCancel={handleRetry}
            submitLabel="保存する"
          />

          {rawText && (
            <details className="mt-4">
              <summary className="text-sm text-slate-500 cursor-pointer">OCR生テキスト</summary>
              <pre className="mt-2 p-3 bg-slate-50 rounded-lg text-xs text-slate-600 whitespace-pre-wrap overflow-auto max-h-48">
                {rawText}
              </pre>
            </details>
          )}
        </div>
      )}
    </div>
  )
}
