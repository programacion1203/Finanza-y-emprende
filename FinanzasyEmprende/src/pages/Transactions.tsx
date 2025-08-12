
import React, { useState, useMemo } from 'react'
import { 
  Plus, 
  Download, 
  Edit, 
  Trash2, 
  Calendar,
  TrendingUp,
  TrendingDown,
  Filter,
  Eye
} from 'lucide-react'
import { useTransactions } from '../hooks/useTransactions'
import { useTheme } from '../contexts/ThemeContext'
import { formatCurrency, formatDate } from '../utils/dateUtils'
import { exportTransactionsToExcel } from '../utils/excelExport'
import TransactionForm from '../components/TransactionForm'

const Transactions: React.FC = () => {
  const { transactions, createTransaction, updateTransaction, deleteTransaction, loading } = useTransactions()
  const { isDark } = useTheme()
  const [activeTab, setActiveTab] = useState<'income' | 'expense'>('income')
  const [showForm, setShowForm] = useState(false)
  const [editingTransaction, setEditingTransaction] = useState<any>(null)
  const [selectedDate, setSelectedDate] = useState('')
  const [showAllHistory, setShowAllHistory] = useState(false)

  const filteredTransactions = useMemo(() => {
    let filtered = transactions.filter(t => t.type === activeTab)
    
    if (selectedDate) {
      filtered = filtered.filter(t => {
        const transactionDate = new Date(t.date).toISOString().split('T')[0]
        return transactionDate === selectedDate
      })
    }
    
    return filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  }, [transactions, activeTab, selectedDate])

  const displayedTransactions = useMemo(() => {
    if (showAllHistory || !selectedDate) {
      return filteredTransactions
    }
    return filteredTransactions.slice(0, 2)
  }, [filteredTransactions, showAllHistory, selectedDate])

  const totalAmount = useMemo(() => {
    return filteredTransactions.reduce((sum, t) => sum + t.amount, 0)
  }, [filteredTransactions])

  const handleExport = () => {
    exportTransactionsToExcel(filteredTransactions, `${activeTab}-transactions`)
  }

  const handleEdit = (transaction: any) => {
    setEditingTransaction(transaction)
    setShowForm(true)
  }

  const handleDelete = async (id: string) => {
    if (confirm('¿Estás seguro de que quieres eliminar esta transacción?')) {
      await deleteTransaction(id)
    }
  }

  const handleFormSubmit = async (data: any) => {
    try {
      if (editingTransaction) {
        await updateTransaction(editingTransaction._id, { ...data, type: activeTab })
      } else {
        await createTransaction({ ...data, type: activeTab })
      }
      setShowForm(false)
      setEditingTransaction(null)
    } catch (error) {
      // Error handling is done in the hook
    }
  }

  const incomeCategories = [
    'Ventas', 'Consultoría', 'Servicios', 'Productos', 'Inversiones', 
    'Regalías', 'Asociaciones', 'Subvenciones', 'Otros'
  ]

  const expenseCategories = [
    'Alquiler', 'Marketing', 'Herramientas', 'Viajes', 'Servicios', 
    'Suministros', 'Seguros', 'Legal', 'Contabilidad', 'Otros'
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="p-4 space-y-3 pb-20">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">Transacciones</h1>
          <p className="text-xs text-gray-500">Gestiona tus ingresos y egresos</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className={`p-2.5 rounded-xl text-white transition-all shadow-lg hover:scale-105 ${
            activeTab === 'income' 
              ? 'bg-gradient-to-r from-green-500 to-green-600' 
              : 'bg-gradient-to-r from-red-500 to-red-600'
          }`}
        >
          <Plus size={18} />
        </button>
      </div>

      {/* Main Card */}
      <div className={`rounded-xl transition-colors ${
        isDark ? 'bg-gray-800' : 'bg-white'
      } shadow-sm overflow-hidden`}>
        
        {/* Tabs */}
        <div className="flex">
          <button
            onClick={() => setActiveTab('income')}
            className={`flex-1 flex items-center justify-center space-x-2 py-3 px-4 transition-all ${
              activeTab === 'income'
                ? isDark
                  ? 'bg-green-900/30 text-green-400 border-b-2 border-green-400'
                  : 'bg-green-50 text-green-600 border-b-2 border-green-600'
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700'
            }`}
          >
            <TrendingUp size={16} />
            <span className="font-medium text-sm">Ingresos</span>
          </button>
          <button
            onClick={() => setActiveTab('expense')}
            className={`flex-1 flex items-center justify-center space-x-2 py-3 px-4 transition-all ${
              activeTab === 'expense'
                ? isDark
                  ? 'bg-red-900/30 text-red-400 border-b-2 border-red-400'
                  : 'bg-red-50 text-red-600 border-b-2 border-red-600'
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700'
            }`}
          >
            <TrendingDown size={16} />
            <span className="font-medium text-sm">Egresos</span>
          </button>
        </div>

        {/* Summary */}
        <div className="p-3 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-3">
            <div className={`p-2.5 rounded-xl ${
              activeTab === 'income' 
                ? 'bg-green-100 dark:bg-green-900/30' 
                : 'bg-red-100 dark:bg-red-900/30'
            }`}>
              {activeTab === 'income' ? (
                <TrendingUp className="text-green-600" size={18} />
              ) : (
                <TrendingDown className="text-red-600" size={18} />
              )}
            </div>
            <div className="flex-1">
              <p className="text-xs text-gray-500 mb-1">
                Total {activeTab === 'income' ? 'Ingresos' : 'Egresos'}
              </p>
              <p className={`text-lg font-bold ${
                activeTab === 'income' ? 'text-green-600' : 'text-red-600'
              }`}>
                {formatCurrency(totalAmount)}
              </p>
              <p className="text-xs text-gray-500">
                {filteredTransactions.length} transacciones
              </p>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="p-3 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-2 flex-1">
              <Filter className="text-gray-400" size={14} />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => {
                  setSelectedDate(e.target.value)
                  setShowAllHistory(false)
                }}
                className={`flex-1 px-2 py-1.5 text-xs rounded-lg border transition-colors ${
                  isDark 
                    ? 'bg-gray-700 border-gray-600 text-white' 
                    : 'bg-gray-50 border-gray-200 text-gray-900'
                }`}
              />
              {selectedDate && (
                <button
                  onClick={() => {
                    setSelectedDate('')
                    setShowAllHistory(false)
                  }}
                  className="text-xs text-gray-500 hover:text-gray-700 px-2"
                >
                  Limpiar
                </button>
              )}
            </div>
            
            <button
              onClick={handleExport}
              className={`flex items-center space-x-1 px-2 py-1.5 text-xs rounded-lg transition-colors ${
                isDark 
                  ? 'bg-gray-700 hover:bg-gray-600 text-white' 
                  : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
              }`}
            >
              <Download size={12} />
              <span>Exportar</span>
            </button>
          </div>
        </div>

        {/* Transactions List */}
        {filteredTransactions.length === 0 ? (
          <div className="p-6 text-center">
            {activeTab === 'income' ? (
              <TrendingUp className="mx-auto text-gray-400 mb-3" size={32} />
            ) : (
              <TrendingDown className="mx-auto text-gray-400 mb-3" size={32} />
            )}
            <h3 className="text-sm font-medium text-gray-500 mb-2">
              {selectedDate ? 'No hay transacciones en esta fecha' : `No hay ${activeTab === 'income' ? 'ingresos' : 'egresos'} registrados`}
            </h3>
            <p className="text-xs text-gray-400 mb-3">
              {selectedDate ? 'Intenta con otra fecha' : `Comienza a registrar tus ${activeTab === 'income' ? 'ingresos' : 'egresos'} empresariales`}
            </p>
            <button
              onClick={() => setShowForm(true)}
              className={`px-3 py-1.5 text-xs rounded-lg text-white transition-colors ${
                activeTab === 'income' 
                  ? 'bg-green-600 hover:bg-green-700' 
                  : 'bg-red-600 hover:bg-red-700'
              }`}
            >
              Agregar {activeTab === 'income' ? 'ingreso' : 'egreso'}
            </button>
          </div>
        ) : (
          <>
            <div className="divide-y divide-gray-200 dark:divide-gray-700">
              {displayedTransactions.map((transaction) => (
                <div key={transaction._id} className="p-3">
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="font-medium text-sm truncate pr-2">{transaction.description}</h3>
                        <p className={`text-sm font-bold ${
                          activeTab === 'income' ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {formatCurrency(transaction.amount)}
                        </p>
                      </div>
                      <div className="flex items-center space-x-3 text-xs text-gray-500">
                        <span className="flex items-center space-x-1">
                          <Calendar size={10} />
                          <span>{formatDate(transaction.date)}</span>
                        </span>
                        <span className={`px-2 py-0.5 rounded-full text-xs ${
                          isDark ? 'bg-gray-700' : 'bg-gray-100'
                        }`}>
                          {transaction.category}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-1 ml-2">
                      <button
                        onClick={() => handleEdit(transaction)}
                        className={`p-1.5 rounded-lg transition-colors ${
                          isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100'
                        }`}
                      >
                        <Edit size={12} />
                      </button>
                      <button
                        onClick={() => handleDelete(transaction._id)}
                        className={`p-1.5 rounded-lg transition-colors ${
                          isDark ? 'hover:bg-red-900/30' : 'hover:bg-red-50'
                        } text-red-600`}
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Show All History Button */}
            {selectedDate && !showAllHistory && filteredTransactions.length > 2 && (
              <div className="p-3 border-t border-gray-200 dark:border-gray-700">
                <button
                  onClick={() => setShowAllHistory(true)}
                  className={`w-full flex items-center justify-center space-x-2 py-2 text-sm rounded-lg transition-colors ${
                    isDark 
                      ? 'bg-gray-700 hover:bg-gray-600 text-gray-300' 
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                  }`}
                >
                  <Eye size={14} />
                  <span>Ver todo el histórico del día filtrado ({filteredTransactions.length - 2} más)</span>
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Transaction Form Modal */}
      {showForm && (
        <TransactionForm
          type={activeTab}
          categories={activeTab === 'income' ? incomeCategories : expenseCategories}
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

export default Transactions
