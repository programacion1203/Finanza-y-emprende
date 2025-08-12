
import React from 'react'
import { Calendar, X } from 'lucide-react'

interface DateFilterProps {
  value: { start: string; end: string }
  onChange: (value: { start: string; end: string }) => void
  isDark: boolean
}

const DateFilter: React.FC<DateFilterProps> = ({ value, onChange, isDark }) => {
  const clearFilter = () => {
    onChange({ start: '', end: '' })
  }

  return (
    <div className="flex items-center space-x-2">
      <Calendar className="text-gray-400" size={16} />
      <input
        type="date"
        value={value.start}
        onChange={(e) => onChange({ ...value, start: e.target.value })}
        className={`px-3 py-2 text-sm rounded-xl border transition-colors ${
          isDark 
            ? 'bg-gray-700 border-gray-600 text-white' 
            : 'bg-gray-50 border-gray-200 text-gray-900'
        }`}
        placeholder="Desde"
      />
      <span className="text-gray-400 text-sm">a</span>
      <input
        type="date"
        value={value.end}
        onChange={(e) => onChange({ ...value, end: e.target.value })}
        className={`px-3 py-2 text-sm rounded-xl border transition-colors ${
          isDark 
            ? 'bg-gray-700 border-gray-600 text-white' 
            : 'bg-gray-50 border-gray-200 text-gray-900'
        }`}
        placeholder="Hasta"
      />
      {(value.start || value.end) && (
        <button
          onClick={clearFilter}
          className={`p-2 rounded-xl transition-colors ${
            isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100'
          }`}
        >
          <X size={14} />
        </button>
      )}
    </div>
  )
}

export default DateFilter
