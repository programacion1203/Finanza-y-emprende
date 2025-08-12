
import React, { useState, useMemo, useEffect } from 'react'
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  AlertTriangle,
  Calendar,
  ArrowRight,
  Percent,
  Info,
  X
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useTransactions } from '../hooks/useTransactions'
import { useTheme } from '../contexts/ThemeContext'
import { formatCurrency, formatDate, getMonthName, getCurrentMonth, getCurrentYear, isDateInMonth } from '../utils/dateUtils'

const Dashboard: React.FC = () => {
  const { transactions, loading } = useTransactions()
  const { isDark } = useTheme()
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth())
  const [selectedYear, setSelectedYear] = useState(getCurrentYear())
  const [currentMotivationIndex, setCurrentMotivationIndex] = useState(0)
  const [showMetricDetail, setShowMetricDetail] = useState<string | null>(null)

  const motivationalMessages = [
    {
      type: 'motivation',
      title: '💪 ¡Sigue adelante!',
      message: 'Cada día es una oportunidad para hacer crecer tu negocio. ¡Tu perseverancia será recompensada!',
      color: 'from-green-500 to-emerald-600'
    },
    {
      type: 'motivation',
      title: '🚀 ¡No procrastines!',
      message: 'El momento perfecto no existe. Actúa ahora y convierte tus ideas en realidad.',
      color: 'from-blue-500 to-cyan-600'
    },
    {
      type: 'motivation',
      title: '🎯 ¡Mantén el enfoque!',
      message: 'Los grandes logros requieren dedicación constante. Cada pequeño paso cuenta.',
      color: 'from-purple-500 to-pink-600'
    },
    {
      type: 'motivation',
      title: '⚡ ¡Sé valiente!',
      message: 'Los riesgos calculados abren puertas a oportunidades extraordinarias.',
      color: 'from-orange-500 to-red-600'
    },
    {
      type: 'motivation',
      title: '🌟 ¡Compromiso total!',
      message: 'Tu compromiso con la excelencia es lo que te diferencia de la competencia.',
      color: 'from-indigo-500 to-purple-600'
    }
  ]

  const monthlyData = useMemo(() => {
    const monthTransactions = transactions.filter(t => 
      isDateInMonth(t.date, selectedMonth, selectedYear)
    )

    const income = monthTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0)

    const expenses = monthTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0)

    const netProfit = income - expenses
    const profitability = income > 0 ? ((netProfit / income) * 100) : 0

    return {
      income,
      expenses,
      netProfit,
      profitability,
      transactions: monthTransactions
    }
  }, [transactions, selectedMonth, selectedYear])

  const recentTransactions = useMemo(() => {
    return transactions
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 3)
  }, [transactions])

  // Check for warning conditions
  const hasHighExpenses = monthlyData.expenses > monthlyData.income * 0.8
  const hasLoss = monthlyData.netProfit < 0

  // Add warning messages if needed
  const allMessages = useMemo(() => {
    const messages = [...motivationalMessages]
    
    if (hasLoss) {
      messages.unshift({
        type: 'warning',
        title: '⚠️ ¡Atención requerida!',
        message: `Tus gastos superan los ingresos por ${formatCurrency(Math.abs(monthlyData.netProfit))}. Revisa tus estrategias.`,
        color: 'from-red-500 to-red-600'
      })
    } else if (hasHighExpenses) {
      messages.unshift({
        type: 'warning',
        title: '🔍 ¡Revisa tus gastos!',
        message: 'Tus gastos están muy altos este mes. Considera optimizar para mejorar tu rentabilidad.',
        color: 'from-yellow-500 to-orange-600'
      })
    }
    
    return messages
  }, [hasLoss, hasHighExpenses, monthlyData.netProfit])

  // Rotate messages every 8 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentMotivationIndex((prev) => (prev + 1) % allMessages.length)
    }, 8000)

    return () => clearInterval(interval)
  }, [allMessages.length])

  const months = Array.from({ length: 12 }, (_, i) => ({
    value: i,
    label: getMonthName(i)
  }))

  const metricDetails = {
    income: {
      title: 'Ingresos Brutos',
      description: 'Suma total de todos los ingresos registrados en el período seleccionado.',
      calculation: `Se calculan sumando todas las transacciones de tipo "ingreso" del ${getMonthName(selectedMonth)} ${selectedYear}.`
    },
    expenses: {
      title: 'Egresos Totales',
      description: 'Suma total de todos los gastos y egresos registrados en el período seleccionado.',
      calculation: `Se calculan sumando todas las transacciones de tipo "egreso" del ${getMonthName(selectedMonth)} ${selectedYear}.`
    },
    netProfit: {
      title: 'Ganancias Netas',
      description: 'Diferencia entre los ingresos totales y los egresos totales.',
      calculation: `Ganancias Netas = Ingresos (${formatCurrency(monthlyData.income)}) - Egresos (${formatCurrency(monthlyData.expenses)})`
    },
    profitability: {
      title: 'Rentabilidad',
      description: 'Porcentaje que representa la ganancia neta respecto a los ingresos totales.',
      calculation: `Rentabilidad = (Ganancias Netas / Ingresos Totales) × 100 = ${monthlyData.profitability.toFixed(1)}%`
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="mb-4">
        <h1 className="text-2xl font-bold">Panel de Control</h1>
        <p className="text-sm text-gray-500">Resumen de tu negocio</p>
      </div>

      {/* Motivational/Warning Card */}
      <div className={`relative p-4 rounded-2xl text-white shadow-lg bg-gradient-to-r ${allMessages[currentMotivationIndex]?.color} overflow-hidden`}>
        <div className="relative z-10">
          <h3 className="font-bold text-lg mb-2">
            {allMessages[currentMotivationIndex]?.title}
          </h3>
          <p className="text-sm opacity-95 leading-relaxed">
            {allMessages[currentMotivationIndex]?.message}
          </p>
          <div className="flex items-center justify-between mt-3">
            <div className="flex space-x-1">
              {allMessages.map((_, index) => (
                <div
                  key={index}
                  className={`w-2 h-2 rounded-full transition-all ${
                    index === currentMotivationIndex ? 'bg-white' : 'bg-white/40'
                  }`}
                />
              ))}
            </div>
            {(hasLoss || hasHighExpenses) && (
              <Link 
                to="/aprende"
                className="text-xs bg-white/20 px-3 py-1 rounded-full hover:bg-white/30 transition-colors"
              >
                Ver consejos
              </Link>
            )}
          </div>
        </div>
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16"></div>
      </div>

      {/* Month Filter */}
      <div className={`p-4 rounded-2xl transition-colors ${
        isDark ? 'bg-gray-800' : 'bg-white'
      } shadow-sm`}>
        <div className="flex items-center space-x-3">
          <Calendar className="text-blue-600" size={18} />
          <div className="flex-1">
            <label className="block text-xs font-medium text-gray-500 mb-2">Período</label>
            <div className="flex space-x-2">
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(Number(e.target.value))}
                className={`flex-1 px-3 py-2 text-sm rounded-xl border transition-colors ${
                  isDark 
                    ? 'bg-gray-700 border-gray-600 text-white' 
                    : 'bg-gray-50 border-gray-200 text-gray-900'
                }`}
              >
                {months.map(month => (
                  <option key={month.value} value={month.value}>
                    {month.label}
                  </option>
                ))}
              </select>
              <input
                type="number"
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
                min="2020"
                max="2030"
                className={`w-20 px-3 py-2 text-sm rounded-xl border transition-colors ${
                  isDark 
                    ? 'bg-gray-700 border-gray-600 text-white' 
                    : 'bg-gray-50 border-gray-200 text-gray-900'
                }`}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Financial Metrics */}
      <div className="grid grid-cols-2 gap-3">
        {/* Gross Income */}
        <button
          onClick={() => setShowMetricDetail('income')}
          className={`p-4 rounded-2xl transition-all hover:scale-105 ${
            isDark ? 'bg-gray-800 hover:bg-gray-750' : 'bg-white hover:bg-gray-50'
          } shadow-sm text-left`}
        >
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-xl">
              <TrendingUp className="text-green-600" size={20} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-gray-500 mb-1">Ingresos Brutos</p>
              <p className="text-lg font-bold text-green-600 truncate">
                {formatCurrency(monthlyData.income)}
              </p>
            </div>
          </div>
        </button>

        {/* Total Expenses */}
        <button
          onClick={() => setShowMetricDetail('expenses')}
          className={`p-4 rounded-2xl transition-all hover:scale-105 ${
            isDark ? 'bg-gray-800 hover:bg-gray-750' : 'bg-white hover:bg-gray-50'
          } shadow-sm text-left`}
        >
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-xl">
              <TrendingDown className="text-red-600" size={20} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-gray-500 mb-1">Egresos</p>
              <p className="text-lg font-bold text-red-600 truncate">
                {formatCurrency(monthlyData.expenses)}
              </p>
            </div>
          </div>
        </button>

        {/* Net Profit */}
        <button
          onClick={() => setShowMetricDetail('netProfit')}
          className={`p-4 rounded-2xl transition-all hover:scale-105 ${
            isDark ? 'bg-gray-800 hover:bg-gray-750' : 'bg-white hover:bg-gray-50'
          } shadow-sm text-left`}
        >
          <div className="flex items-center space-x-3">
            <div className={`p-2 rounded-xl ${
              monthlyData.netProfit >= 0 
                ? 'bg-blue-100 dark:bg-blue-900/30' 
                : 'bg-red-100 dark:bg-red-900/30'
            }`}>
              <DollarSign className={`${
                monthlyData.netProfit >= 0 ? 'text-blue-600' : 'text-red-600'
              }`} size={20} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-gray-500 mb-1">Ganancias Netas</p>
              <p className={`text-lg font-bold truncate ${
                monthlyData.netProfit >= 0 ? 'text-blue-600' : 'text-red-600'
              }`}>
                {formatCurrency(monthlyData.netProfit)}
              </p>
            </div>
          </div>
        </button>

        {/* Profitability */}
        <button
          onClick={() => setShowMetricDetail('profitability')}
          className={`p-4 rounded-2xl transition-all hover:scale-105 ${
            isDark ? 'bg-gray-800 hover:bg-gray-750' : 'bg-white hover:bg-gray-50'
          } shadow-sm text-left`}
        >
          <div className="flex items-center space-x-3">
            <div className={`p-2 rounded-xl ${
              monthlyData.profitability >= 10 
                ? 'bg-purple-100 dark:bg-purple-900/30' 
                : monthlyData.profitability >= 0
                  ? 'bg-yellow-100 dark:bg-yellow-900/30'
                  : 'bg-red-100 dark:bg-red-900/30'
            }`}>
              <Percent className={`${
                monthlyData.profitability >= 10 
                  ? 'text-purple-600' 
                  : monthlyData.profitability >= 0
                    ? 'text-yellow-600'
                    : 'text-red-600'
              }`} size={20} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-gray-500 mb-1">Rentabilidad</p>
              <p className={`text-lg font-bold truncate ${
                monthlyData.profitability >= 10 
                  ? 'text-purple-600' 
                  : monthlyData.profitability >= 0
                    ? 'text-yellow-600'
                    : 'text-red-600'
              }`}>
                {monthlyData.profitability.toFixed(1)}%
              </p>
            </div>
          </div>
        </button>
      </div>

      {/* Recent Transactions */}
      <div className={`rounded-2xl transition-colors ${
        isDark ? 'bg-gray-800' : 'bg-white'
      } shadow-sm`}>
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Transacciones Recientes</h2>
            <Link 
              to="/transacciones"
              className="text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              Ver todas
            </Link>
          </div>
        </div>
        
        {recentTransactions.length === 0 ? (
          <div className="p-6 text-center">
            <p className="text-gray-500 mb-2">No hay transacciones registradas</p>
            <Link 
              to="/transacciones"
              className="inline-block text-blue-600 hover:text-blue-700 text-sm"
            >
              Agregar primera transacción
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {recentTransactions.map((transaction) => (
              <div key={transaction._id} className="p-3">
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-sm truncate">{transaction.description}</h3>
                    <p className="text-xs text-gray-500">
                      {formatDate(transaction.date)} • {transaction.category}
                    </p>
                  </div>
                  <p className={`font-bold text-sm ml-2 ${
                    transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Metric Detail Modal */}
      {showMetricDetail && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className={`max-w-md w-full rounded-2xl p-6 ${
            isDark ? 'bg-gray-800' : 'bg-white'
          }`}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <Info className="text-blue-600" size={20} />
                <h3 className="text-lg font-semibold">
                  {metricDetails[showMetricDetail]?.title}
                </h3>
              </div>
              <button
                onClick={() => setShowMetricDetail(null)}
                className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="space-y-3">
              <p className="text-sm text-gray-600 dark:text-gray-300">
                {metricDetails[showMetricDetail]?.description}
              </p>
              <div className={`p-3 rounded-xl ${
                isDark ? 'bg-gray-700' : 'bg-gray-50'
              }`}>
                <p className="text-sm font-medium mb-1">Cálculo:</p>
                <p className="text-xs text-gray-600 dark:text-gray-300">
                  {metricDetails[showMetricDetail]?.calculation}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Dashboard
