import { createWorker, type Worker } from 'tesseract.js'
import type { OcrResult } from '../types'

let workerInstance: Worker | null = null

export type OcrProgressCallback = (progress: number, status: string) => void

export async function recognizeReceipt(
  imageBlob: Blob,
  onProgress?: OcrProgressCallback,
): Promise<OcrResult> {
  if (!workerInstance) {
    onProgress?.(0, 'OCRモデルを読み込み中...')
    workerInstance = await createWorker('jpn', 1, {
      logger: (m) => {
        if (m.status === 'recognizing text') {
          onProgress?.(m.progress, 'レシートを解析中...')
        } else if (m.status === 'loading language traineddata') {
          onProgress?.(m.progress * 0.5, 'OCRモデルを読み込み中...')
        }
      },
    })
  }

  onProgress?.(0, 'レシートを解析中...')
  const result = await workerInstance.recognize(imageBlob)
  onProgress?.(1, '完了')

  return {
    rawText: result.data.text,
    confidence: result.data.confidence,
  }
}

export async function terminateOcrWorker(): Promise<void> {
  if (workerInstance) {
    await workerInstance.terminate()
    workerInstance = null
  }
}
