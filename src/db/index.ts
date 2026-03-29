import Dexie, { type Table } from 'dexie'
import type { Expense } from '../types'

export class KakeiboDB extends Dexie {
  expenses!: Table<Expense, number>

  constructor() {
    super('kakeibo')
    this.version(1).stores({
      expenses: '++id, date, categoryId, storeName, createdAt',
    })
  }
}

export const db = new KakeiboDB()
