import { useNavigate } from 'react-router-dom'
import { useExpenses } from '../context/ExpenseContext'
import ExpenseForm, { type ExpenseFormData } from '../components/ExpenseForm'

export default function ManualEntry() {
  const { addExpense } = useExpenses()
  const navigate = useNavigate()

  const handleSave = async (data: ExpenseFormData) => {
    await addExpense(data)
    navigate('/expenses')
  }

  return (
    <div className="px-4 py-4">
      <h1 className="text-xl font-bold text-slate-800 mb-4">手入力</h1>
      <ExpenseForm onSave={handleSave} onCancel={() => navigate(-1)} />
    </div>
  )
}
