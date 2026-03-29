import type { ExpenseItem, ParsedReceipt } from '../types'
import { classifyExpense } from './classifier'

export function parseReceiptText(rawText: string): ParsedReceipt {
  const lines = rawText.split('\n').map((l) => l.trim()).filter(Boolean)

  const storeName = extractStoreName(lines)
  const date = extractDate(lines)
  const totalAmount = extractTotal(lines)
  const items = extractItems(lines)
  const suggestedCategory = classifyExpense(storeName, items, rawText)

  return { storeName, date, totalAmount, items, suggestedCategory }
}

function extractStoreName(lines: string[]): string | null {
  // Store name is usually in the first few lines, before numbers appear
  for (let i = 0; i < Math.min(lines.length, 4); i++) {
    const line = lines[i]
    // Skip lines that are mostly numbers or very short
    if (line.length < 2) continue
    if (/^\d[\d\s\-\/\.]*$/.test(line)) continue
    if (/^(tel|tel\.|電話|〒|\d{3}-?\d{4})/.test(line.toLowerCase())) continue
    // Return the first reasonable text line as store name
    return line.replace(/[　\s]+/g, ' ').trim()
  }
  return null
}

function extractDate(lines: string[]): string | null {
  for (const line of lines) {
    // 2026年3月29日 or 2026年03月29日
    let m = line.match(/(\d{4})年\s*(\d{1,2})月\s*(\d{1,2})日/)
    if (m) return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`

    // 2026/03/29 or 26/03/29
    m = line.match(/(\d{2,4})[\/\-\.](\d{1,2})[\/\-\.](\d{1,2})/)
    if (m) {
      const year = m[1].length === 2 ? '20' + m[1] : m[1]
      return `${year}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`
    }

    // Reiwa era: R8.03.29 or 令和8年3月29日
    m = line.match(/[RＲ令和]\s*(\d{1,2})[\.\/年](\d{1,2})[\.\/月](\d{1,2})/)
    if (m) {
      const year = 2018 + parseInt(m[1])
      return `${year}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`
    }
  }
  return null
}

function extractTotal(lines: string[]): number | null {
  const reversed = [...lines].reverse()

  // First pass: look for explicit total keywords
  for (const line of reversed) {
    const m = line.match(
      /(合計|お買上|税込合計|お支払|お会計|総計|請求)[^\d]*[¥￥]?\s*([\d,，]+)/,
    )
    if (m) {
      const amount = parseInt(m[2].replace(/[,，]/g, ''), 10)
      if (amount > 0) return amount
    }
  }

  // Second pass: look for 計 followed by numbers
  for (const line of reversed) {
    const m = line.match(/計[^\d]*[¥￥]?\s*([\d,，]+)/)
    if (m) {
      const amount = parseInt(m[1].replace(/[,，]/g, ''), 10)
      if (amount > 0) return amount
    }
  }

  return null
}

function extractItems(lines: string[]): ExpenseItem[] {
  const items: ExpenseItem[] = []
  for (const line of lines) {
    // Pattern: item name followed by price
    const m = line.match(/^(.+?)\s+[¥￥]?\s*([\d,，]+)\s*[円]?\s*$/)
    if (m) {
      const name = m[1].trim()
      const price = parseInt(m[2].replace(/[,，]/g, ''), 10)
      // Skip total/subtotal/tax lines
      if (
        price > 0 &&
        !name.match(/(合計|小計|税|釣|預|割引|値引|クーポン|ポイント|お支払|お釣|お会計)/)
      ) {
        items.push({ name, price, quantity: 1 })
      }
    }
  }
  return items
}
