import { HashRouter, Routes, Route } from 'react-router-dom'
import { ExpenseProvider } from './context/ExpenseContext'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import ScanReceipt from './pages/ScanReceipt'
import ExpenseList from './pages/ExpenseList'
import ExpenseDetail from './pages/ExpenseDetail'
import ManualEntry from './pages/ManualEntry'
import Settings from './pages/Settings'

export default function App() {
  return (
    <ExpenseProvider>
      <HashRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/scan" element={<ScanReceipt />} />
            <Route path="/expenses" element={<ExpenseList />} />
            <Route path="/expenses/:id" element={<ExpenseDetail />} />
            <Route path="/manual" element={<ManualEntry />} />
            <Route path="/settings" element={<Settings />} />
          </Route>
        </Routes>
      </HashRouter>
    </ExpenseProvider>
  )
}
