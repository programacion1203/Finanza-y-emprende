
import React, { useState, useMemo } from 'react'
import { 
  Plus, 
  Download, 
  Edit, 
  Trash2, 
  Calendar,
  TrendingDown
} from 'lucide-react'
import { useTransactions } from '../hooks/useTransactions'
import { useTheme } from '../contexts/ThemeContext'
import { formatCurrency, formatDate } from '../utils/dateUtils'
import { exportTransactionsToExcel } from '../utils/excelExport'
import TransactionForm from '../components/TransactionForm'
import DateFilter from '../components/DateFilter'

const Expenses: React.FC = () => {
  const { transactions, createTransaction, updateTransaction, deleteTransaction, loading } = useTransactions()
  const { isDark } = useTheme()
  const [showForm, setShowForm] = useState(false)
  const [editingTransaction, setEditingTransaction] = useState<any>(null)
  const [dateFilter, setDateFilter] = useState({ start: '', end: '' })

  const expenseTransactions = useMemo(() => {
    let filtered = transactions.filter(t => t.type === 'expense')
    
    if (dateFilter.start && dateFilter.end) {
      filtered = filtered.filter(t => {
        const date = new Date(t.date)
        const start = new Date(dateFilter.start)
        const end = new Date(dateFilter.end)
        return date >= start && date <= end
      })
    }
    
    return filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  }, [transactions, dateFilter])

  const totalExpenses = useMemo(() => {
    return expenseTransactions.reduce((sum, t) => sum + t.amount, 0)
  }, [expenseTransactions])

  const handleExport = () => {
    exportTransactionsToExcel(expenseTransactions, 'expense-transactions')
  }

  const handleEdit = (transaction: any) => {
    setEditingTransaction(transaction)
    setShowForm(true)
  }

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this expense entry?')) {
      await deleteTransaction(id)
    }
  }

  const handleFormSubmit = async (data: any) => {
    try {
      if (editingTransaction) {
        await updateTransaction(editingTransaction._id, { ...data, type: 'expense' })
      } else {
        await createTransaction({ ...data, type: 'expense' })
      }
      setShowForm(false)
      setEditingTransaction(null)
    } catch (error) {
      // Error handling is done in the hook
    }
  }

  const expenseCategories = [
    'Rent', 'Marketing', 'Tools', 'Travel', 'Utilities', 
    'Supplies', 'Insurance', 'Legal', 'Accounting', 'Other'
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div>
      </div>
    )
  }

  return (
    <div className="p-4 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Expense Management</h1>
          <p className="text-gray-500">Track and control your business expenses</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="bg-red-600 hover:bg-red-700 text-white p-3 rounded-full transition-colors shadow-lg"
        >
          <Plus size={20} />
        </button>
      </div>

      {/* Summary Card */}
      <div className={`p-6 rounded-xl transition-colors ${
        isDark ? 'bg-gray-800' : 'bg-white'
      } shadow-sm`}>
        <div className="flex items-center space-x-4">
          <div className="p-3 bg-red-100 dark:bg-red-900/30 rounded-lg">
            <TrendingDown className="text-red-600" size={24} />
          </div>
          <div>
            <p className="text-gray-500 text-sm">Total Expenses</p>
            <p className="text-2xl font-bold text-red-600">
              {formatCurrency(totalExpenses)}
            </p>
            <p className="text-gray-500 text-sm">
              {expenseTransactions.length} transactions
            </p>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center space-x-3">
        <DateFilter
          value={dateFilter}
          onChange={setDateFilter}
          isDark={isDark}
        />
        
        <button
          onClick={handleExport}
          className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
            isDark 
              ? 'bg-gray-700 hover:bg-gray-600 text-white' 
              : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
          }`}
        >
          <Download size={16} />
          <span>Export</span>
        </button>
      </div>

      {/* Transactions List */}
      <div className={`rounded-xl transition-colors ${
        isDark ? 'bg-gray-800' : 'bg-white'
      } shadow-sm`}>
        {expenseTransactions.length === 0 ? (
          <div className="p-8 text-center">
            <TrendingDown className="mx-auto text-gray-400 mb-3" size={48} />
            <h3 className="text-lg font-medium text-gray-500 mb-2">No Expense Records</h3>
            <p className="text-gray-400 mb-4">Start tracking your business expenses</p>
            <button
              onClick={() => setShowForm(true)}
              className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg transition-colors"
            >
              Add First Expense
            </button>
          </div>
        ) : (
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {expenseTransactions.map((transaction) => (
              <div key={transaction._id} className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-medium">{transaction.description}</h3>
                      <p className="text-lg font-bold text-red-600">
                        {formatCurrency(transaction.amount)}
                      </p>
                    </div>
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <span className="flex items-center space-x-1">
                        <Calendar size={14} />
                        <span>{formatDate(transaction.date)}</span>
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        isDark ? 'bg-gray-700' : 'bg-gray-100'
                      }`}>
                        {transaction.category}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2 ml-4">
                    <button
                      onClick={() => handleEdit(transaction)}
                      className={`p-2 rounded-lg transition-colors ${
                        isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100'
                      }`}
                    >
                      <Edit size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(transaction._id)}
                      className={`p-2 rounded-lg transition-colors ${
                        isDark ? 'hover:bg-red-900/30' : 'hover:bg-red-50'
                      } text-red-600`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Transaction Form Modal */}
      {showForm && (
        <TransactionForm
          type="expense"
          categories={expenseCategories}
          initialData={editingTransaction}
          onSubmit={handleFormSubmit}
          onCancel={() => {
            setShowForm(false)
            setEditingTransaction(null)
          }}
          isDark={isDark}
        />
      )}
    </div>
  )
}

export default Expenses
