
export const formatDate = (date: string | Date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

export const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(amount)
}

export const getMonthName = (monthIndex: number) => {
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ]
  return months[monthIndex]
}

export const getCurrentMonth = () => {
  return new Date().getMonth()
}

export const getCurrentYear = () => {
  return new Date().getFullYear()
}

export const getMonthYear = (monthIndex: number, year: number) => {
  return `${getMonthName(monthIndex)} ${year}`
}

export const isDateInMonth = (date: string, month: number, year: number) => {
  const d = new Date(date)
  return d.getMonth() === month && d.getFullYear() === year
}

export const isDateInRange = (date: string, startDate: string, endDate: string) => {
  const d = new Date(date)
  const start = new Date(startDate)
  const end = new Date(endDate)
  return d >= start && d <= end
}
