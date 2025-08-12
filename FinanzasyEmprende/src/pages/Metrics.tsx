
import React, { useState, useMemo } from 'react'
import { Download, BarChart3, PieChart, Calendar, TrendingUp } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { useTransactions } from '../hooks/useTransactions'
import { useTheme } from '../contexts/ThemeContext'
import { formatCurrency } from '../utils/dateUtils'
import { exportMetricsToExcel } from '../utils/excelExport'

const Metrics: React.FC = () => {
  const { transactions, loading } = useTransactions()
  const { isDark } = useTheme()
  const [timeFilter, setTimeFilter] = useState<'day' | 'month' | 'year'>('month')
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])

  const filteredData = useMemo(() => {
    let filteredTransactions = [...transactions]

    if (timeFilter === 'day') {
      const selected = new Date(selectedDate)
      filteredTransactions = transactions.filter(t => {
        const tDate = new Date(t.date)
        return tDate.toDateString() === selected.toDateString()
      })
    } else if (timeFilter === 'month') {
      const selected = new Date(selectedDate)
      filteredTransactions = transactions.filter(t => {
        const tDate = new Date(t.date)
        return tDate.getMonth() === selected.getMonth() && 
               tDate.getFullYear() === selected.getFullYear()
      })
    } else if (timeFilter === 'year') {
      const selected = new Date(selectedDate)
      filteredTransactions = transactions.filter(t => {
        const tDate = new Date(t.date)
        return tDate.getFullYear() === selected.getFullYear()
      })
    }

    const income = filteredTransactions.filter(t => t.type === 'income')
    const expenses = filteredTransactions.filter(t => t.type === 'expense')

    const totalIncome = income.reduce((sum, t) => sum + t.amount, 0)
    const totalExpenses = expenses.reduce((sum, t) => sum + t.amount, 0)
    const netProfit = totalIncome - totalExpenses
    const profitability = totalIncome > 0 ? ((netProfit / totalIncome) * 100) : 0

    // Income by category
    const incomeByCategory = income.reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount
      return acc
    }, {} as Record<string, number>)

    // Expenses by category
    const expensesByCategory = expenses.reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount
      return acc
    }, {} as Record<string, number>)

    // Monthly trend (last 6 months)
    const monthlyTrend = []
    for (let i = 5; i >= 0; i--) {
      const date = new Date()
      date.setMonth(date.getMonth() - i)
      const monthTransactions = transactions.filter(t => {
        const tDate = new Date(t.date)
        return tDate.getMonth() === date.getMonth() && 
               tDate.getFullYear() === date.getFullYear()
      })
      
      const monthIncome = monthTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0)
      
      const monthExpenses = monthTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0)

      const monthNetProfit = monthIncome - monthExpenses
      const monthProfitability = monthIncome > 0 ? ((monthNetProfit / monthIncome) * 100) : 0

      monthlyTrend.push({
        month: date.toLocaleDateString('es-ES', { month: 'short' }),
        ingresosBrutos: monthIncome,
        egresos: monthExpenses,
        gananciasnetas: monthNetProfit,
        rentabilidad: monthProfitability
      })
    }

    return {
      totalIncome,
      totalExpenses,
      netProfit,
      profitability,
      incomeByCategory,
      expensesByCategory,
      monthlyTrend,
      transactions: filteredTransactions
    }
  }, [transactions, timeFilter, selectedDate])

  const handleExport = () => {
    const chartData = filteredData.monthlyTrend.map(item => ({
      Mes: item.month,
      'Ingresos Brutos': item.ingresosBrutos,
      'Egresos': item.egresos,
      'Ganancias Netas': item.gananciasnetas,
      'Rentabilidad (%)': item.rentabilidad.toFixed(2)
    }))

    const summaryData = [{
      'Total Ingresos Brutos': filteredData.totalIncome,
      'Total Egresos': filteredData.totalExpenses,
      'Ganancias Netas': filteredData.netProfit,
      'Rentabilidad (%)': filteredData.profitability.toFixed(2)
    }]

    exportMetricsToExcel([...summaryData, ...chartData], `metrics-${timeFilter}`)
  }

  const getDateInputType = () => {
    switch (timeFilter) {
      case 'day': return 'date'
      case 'month': return 'month'
      case 'year': return 'number'
      default: return 'date'
    }
  }

  const getDateInputValue = () => {
    if (timeFilter === 'year') {
      return new Date(selectedDate).getFullYear().toString()
    }
    return selectedDate
  }

  const handleDateChange = (value: string) => {
    if (timeFilter === 'year') {
      setSelectedDate(`${value}-01-01`)
    } else {
      setSelectedDate(value)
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
    <div className="p-4 space-y-4 pb-20">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">Métricas</h1>
          <p className="text-xs text-gray-500">Análisis de tu negocio</p>
        </div>
        <button
          onClick={handleExport}
          className={`flex items-center space-x-2 px-3 py-2 text-sm rounded-xl transition-colors ${
            isDark 
              ? 'bg-gray-700 hover:bg-gray-600 text-white' 
              : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
          }`}
        >
          <Download size={14} />
          <span>Exportar</span>
        </button>
      </div>

      {/* Filters */}
      <div className={`p-4 rounded-2xl transition-colors ${
        isDark ? 'bg-gray-800' : 'bg-white'
      } shadow-sm`}>
        <div className="flex items-center space-x-3">
          <Calendar className="text-blue-600" size={18} />
          <div className="flex-1">
            <label className="block text-xs font-medium text-gray-500 mb-2">Período de análisis</label>
            <div className="flex space-x-2">
              <select
                value={timeFilter}
                onChange={(e) => setTimeFilter(e.target.value as 'day' | 'month' | 'year')}
                className={`px-3 py-2 text-sm rounded-xl border transition-colors ${
                  isDark 
                    ? 'bg-gray-700 border-gray-600 text-white' 
                    : 'bg-gray-50 border-gray-200 text-gray-900'
                }`}
              >
                <option value="day">Día</option>
                <option value="month">Mes</option>
                <option value="year">Año</option>
              </select>
              <input
                type={getDateInputType()}
                value={getDateInputValue()}
                onChange={(e) => handleDateChange(e.target.value)}
                min={timeFilter === 'year' ? '2020' : undefined}
                max={timeFilter === 'year' ? '2030' : undefined}
                className={`flex-1 px-3 py-2 text-sm rounded-xl border transition-colors ${
                  isDark 
                    ? 'bg-gray-700 border-gray-600 text-white' 
                    : 'bg-gray-50 border-gray-200 text-gray-900'
                }`}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-3">
        <div className={`p-3 rounded-xl transition-colors ${
          isDark ? 'bg-gray-800' : 'bg-white'
        } shadow-sm`}>
          <h3 className="text-xs font-medium text-gray-500 mb-1">Ingresos Brutos</h3>
          <p className="text-sm font-bold text-green-600 truncate">
            {formatCurrency(filteredData.totalIncome)}
          </p>
        </div>

        <div className={`p-3 rounded-xl transition-colors ${
          isDark ? 'bg-gray-800' : 'bg-white'
        } shadow-sm`}>
          <h3 className="text-xs font-medium text-gray-500 mb-1">Egresos</h3>
          <p className="text-sm font-bold text-red-600 truncate">
            {formatCurrency(filteredData.totalExpenses)}
          </p>
        </div>

        <div className={`p-3 rounded-xl transition-colors ${
          isDark ? 'bg-gray-800' : 'bg-white'
        } shadow-sm`}>
          <h3 className="text-xs font-medium text-gray-500 mb-1">Ganancias Netas</h3>
          <p className={`text-sm font-bold truncate ${
            filteredData.netProfit >= 0 ? 'text-blue-600' : 'text-red-600'
          }`}>
            {formatCurrency(filteredData.netProfit)}
          </p>
        </div>

        <div className={`p-3 rounded-xl transition-colors ${
          isDark ? 'bg-gray-800' : 'bg-white'
        } shadow-sm`}>
          <h3 className="text-xs font-medium text-gray-500 mb-1">Rentabilidad</h3>
          <p className={`text-sm font-bold truncate ${
            filteredData.profitability >= 0 ? 'text-purple-600' : 'text-red-600'
          }`}>
            {filteredData.profitability.toFixed(1)}%
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="space-y-4">
        {/* Line Chart for Monthly Trend */}
        <div className={`p-4 rounded-2xl transition-colors ${
          isDark ? 'bg-gray-800' : 'bg-white'
        } shadow-sm`}>
          <div className="flex items-center space-x-2 mb-4">
            <TrendingUp className="text-blue-600" size={18} />
            <h3 className="text-base font-semibold">Tendencia Mensual</h3>
          </div>
          
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={filteredData.monthlyTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#374151' : '#e5e7eb'} />
                <XAxis 
                  dataKey="month" 
                  stroke={isDark ? '#9ca3af' : '#6b7280'}
                  fontSize={12}
                />
                <YAxis 
                  stroke={isDark ? '#9ca3af' : '#6b7280'}
                  fontSize={12}
                  tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: isDark ? '#1f2937' : '#ffffff',
                    border: `1px solid ${isDark ? '#374151' : '#e5e7eb'}`,
                    borderRadius: '8px',
                    fontSize: '12px'
                  }}
                  formatter={(value: number, name: string) => [
                    formatCurrency(value),
                    name === 'ingresosBrutos' ? 'Ingresos Brutos' :
                    name === 'egresos' ? 'Egresos' :
                    name === 'gananciasnetas' ? 'Ganancias Netas' :
                    name === 'rentabilidad' ? 'Rentabilidad (%)' : name
                  ]}
                />
                <Line 
                  type="monotone" 
                  dataKey="ingresosBrutos" 
                  stroke="#10b981" 
                  strokeWidth={2}
                  dot={{ fill: '#10b981', strokeWidth: 2, r: 4 }}
                />
                <Line 
                  type="monotone" 
                  dataKey="egresos" 
                  stroke="#ef4444" 
                  strokeWidth={2}
                  dot={{ fill: '#ef4444', strokeWidth: 2, r: 4 }}
                />
                <Line 
                  type="monotone" 
                  dataKey="gananciasnetas" 
                  stroke="#3b82f6" 
                  strokeWidth={2}
                  dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
                />
                <Line 
                  type="monotone" 
                  dataKey="rentabilidad" 
                  stroke="#8b5cf6" 
                  strokeWidth={2}
                  dot={{ fill: '#8b5cf6', strokeWidth: 2, r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          
          {/* Legend */}
          <div className="flex flex-wrap justify-center gap-4 mt-4 text-xs">
            <div className="flex items-center space-x-1">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span>Ingresos Brutos</span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <span>Egresos</span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              <span>Ganancias Netas</span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
              <span>Rentabilidad (%)</span>
            </div>
          </div>
        </div>

        {/* Categories */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Income by Category */}
          <div className={`p-4 rounded-2xl transition-colors ${
            isDark ? 'bg-gray-800' : 'bg-white'
          } shadow-sm`}>
            <div className="flex items-center space-x-2 mb-4">
              <PieChart className="text-green-600" size={18} />
              <h3 className="text-base font-semibold">Ingresos por Categoría</h3>
            </div>
            
            <div className="space-y-3">
              {Object.entries(filteredData.incomeByCategory)
                .sort(([,a], [,b]) => b - a)
                .slice(0, 5)
                .map(([category, amount]) => {
                  const percentage = filteredData.totalIncome > 0 ? (amount / filteredData.totalIncome) * 100 : 0
                  return (
                    <div key={category} className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <span className="truncate">{category}</span>
                        <span className="font-medium text-green-600 text-xs">
                          {formatCurrency(amount)}
                        </span>
                      </div>
                      <div className="bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div 
                          className="bg-green-500 h-2 rounded-full transition-all"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
            </div>
          </div>

          {/* Expenses by Category */}
          <div className={`p-4 rounded-2xl transition-colors ${
            isDark ? 'bg-gray-800' : 'bg-white'
          } shadow-sm`}>
            <div className="flex items-center space-x-2 mb-4">
              <PieChart className="text-red-600" size={18} />
              <h3 className="text-base font-semibold">Egresos por Categoría</h3>
            </div>
            
            <div className="space-y-3">
              {Object.entries(filteredData.expensesByCategory)
                .sort(([,a], [,b]) => b - a)
                .slice(0, 5)
                .map(([category, amount]) => {
                  const percentage = filteredData.totalExpenses > 0 ? (amount / filteredData.totalExpenses) * 100 : 0
                  return (
                    <div key={category} className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <span className="truncate">{category}</span>
                        <span className="font-medium text-red-600 text-xs">
                          {formatCurrency(amount)}
                        </span>
                      </div>
                      <div className="bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div 
                          className="bg-red-500 h-2 rounded-full transition-all"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Metrics
