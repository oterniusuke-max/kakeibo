import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts'
import { useExpenses } from '../context/ExpenseContext'
import MonthPicker from '../components/MonthPicker'
import type { MonthlySummary } from '../types'
import { getCategoryById } from '../types'
import { formatYen, formatYearMonth } from '../lib/formatters'

export default function Dashboard() {
  const { currentMonth, setCurrentMonth, getMonthlySummary } = useExpenses()
  const navigate = useNavigate()
  const [summary, setSummary] = useState<MonthlySummary | null>(null)

  const load = useCallback(async () => {
    const data = await getMonthlySummary(currentMonth)
    setSummary(data)
  }, [currentMonth, getMonthlySummary])

  useEffect(() => {
    load()
  }, [load])

  const pieData = summary?.categoryBreakdown.map((c) => ({
    name: getCategoryById(c.categoryId).label,
    value: c.amount,
    color: getCategoryById(c.categoryId).color,
  })) ?? []

  const barData = summary?.dailySpending.map((d) => ({
    day: parseInt(d.date.split('-')[2]),
    amount: d.amount,
  })) ?? []

  return (
    <div className="px-4 py-2">
      <MonthPicker value={currentMonth} onChange={setCurrentMonth} />

      {/* Total */}
      <div className="bg-surface rounded-2xl p-5 mb-4 text-center shadow-sm">
        <p className="text-sm text-slate-500 mb-1">{formatYearMonth(currentMonth)}の支出</p>
        <p className="text-3xl font-bold text-slate-800">
          {formatYen(summary?.totalSpent ?? 0)}
        </p>
      </div>

      {summary && summary.totalSpent > 0 ? (
        <>
          {/* Pie Chart */}
          <div className="bg-surface rounded-2xl p-4 mb-4 shadow-sm">
            <h2 className="text-sm font-semibold text-slate-700 mb-3">カテゴリ別</h2>
            <div className="flex items-center gap-2">
              <div className="w-36 h-36 shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={30}
                      outerRadius={60}
                      dataKey="value"
                      strokeWidth={2}
                      stroke="#fff"
                    >
                      {pieData.map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex-1 space-y-1.5 overflow-hidden">
                {summary.categoryBreakdown.map((c) => {
                  const cat = getCategoryById(c.categoryId)
                  const pct = Math.round((c.amount / summary.totalSpent) * 100)
                  return (
                    <div key={c.categoryId} className="flex items-center gap-2 text-sm">
                      <span>{cat.icon}</span>
                      <span className="text-slate-600 truncate flex-1">{cat.label}</span>
                      <span className="text-slate-400 text-xs">{pct}%</span>
                      <span className="font-medium text-slate-800 w-20 text-right">{formatYen(c.amount)}</span>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Bar Chart */}
          <div className="bg-surface rounded-2xl p-4 mb-4 shadow-sm">
            <h2 className="text-sm font-semibold text-slate-700 mb-3">日別支出</h2>
            <div className="h-40">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData}>
                  <XAxis
                    dataKey="day"
                    tick={{ fontSize: 10, fill: '#94a3b8' }}
                    axisLine={false}
                    tickLine={false}
                    interval="preserveStartEnd"
                  />
                  <YAxis hide />
                  <Tooltip
                    formatter={(value) => [formatYen(Number(value)), '支出']}
                    labelFormatter={(day) => `${parseInt(currentMonth.split('-')[1])}/${day}`}
                    contentStyle={{ borderRadius: '8px', fontSize: '12px' }}
                  />
                  <Bar dataKey="amount" fill="#3b82f6" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      ) : (
        <div className="text-center py-12">
          <p className="text-4xl mb-3">📊</p>
          <p className="text-slate-400 mb-4">まだデータがありません</p>
          <div className="flex gap-3 justify-center">
            <button
              onClick={() => navigate('/scan')}
              className="px-5 py-2.5 bg-primary text-white rounded-xl text-sm font-medium"
            >
              レシートをスキャン
            </button>
            <button
              onClick={() => navigate('/manual')}
              className="px-5 py-2.5 border border-slate-300 text-slate-600 rounded-xl text-sm font-medium"
            >
              手入力
            </button>
          </div>
        </div>
      )}

      {/* FAB */}
      <div className="fixed bottom-20 right-4 flex flex-col gap-2 z-40">
        <button
          onClick={() => navigate('/manual')}
          className="w-12 h-12 bg-slate-600 text-white rounded-full shadow-lg flex items-center justify-center text-xl hover:bg-slate-700 active:bg-slate-800 transition-colors"
          title="手入力"
        >
          ✏️
        </button>
        <button
          onClick={() => navigate('/scan')}
          className="w-14 h-14 bg-primary text-white rounded-full shadow-lg flex items-center justify-center text-2xl hover:bg-primary-dark active:bg-primary-dark transition-colors"
          title="スキャン"
        >
          📷
        </button>
      </div>
    </div>
  )
}
