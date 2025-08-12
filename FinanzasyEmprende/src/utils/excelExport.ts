
import * as XLSX from 'xlsx'
import { Transaction } from '../hooks/useTransactions'

export const exportTransactionsToExcel = (transactions: Transaction[], filename: string = 'transactions') => {
  const data = transactions.map(transaction => ({
    Fecha: new Date(transaction.date).toLocaleDateString('es-ES'),
    Tipo: transaction.type === 'income' ? 'Ingreso' : 'Egreso',
    Categoría: transaction.category,
    Descripción: transaction.description,
    Monto: transaction.amount
  }))

  const worksheet = XLSX.utils.json_to_sheet(data)
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Transacciones')

  XLSX.writeFile(workbook, `${filename}.xlsx`)
}

export const exportMetricsToExcel = (data: any[], filename: string = 'metrics') => {
  // Create multiple sheets for comprehensive export
  const workbook = XLSX.utils.book_new()
  
  // Summary sheet
  const summaryData = data.slice(0, 1) // First item is summary
  const summaryWorksheet = XLSX.utils.json_to_sheet(summaryData)
  XLSX.utils.book_append_sheet(workbook, summaryWorksheet, 'Resumen')
  
  // Chart data sheet
  const chartData = data.slice(1) // Rest is chart data
  if (chartData.length > 0) {
    const chartWorksheet = XLSX.utils.json_to_sheet(chartData)
    XLSX.utils.book_append_sheet(workbook, chartWorksheet, 'Tendencia Mensual')
  }

  XLSX.writeFile(workbook, `${filename}.xlsx`)
}
