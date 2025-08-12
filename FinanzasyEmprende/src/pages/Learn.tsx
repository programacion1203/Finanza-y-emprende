
import React, { useState, useEffect } from 'react'
import { BookOpen, Lightbulb, Search } from 'lucide-react'
import { useBusinessTips } from '../hooks/useBusinessTips'
import { useTheme } from '../contexts/ThemeContext'

const Learn: React.FC = () => {
  const { tips, loading } = useBusinessTips()
  const { isDark } = useTheme()
  const [currentTipIndex, setCurrentTipIndex] = useState(0)
  const [searchTerm, setSearchTerm] = useState('')

  // Business glossary terms
  const glossaryTerms = [
    {
      term: 'Flujo de Caja',
      definition: 'Movimiento de dinero que entra y sale de tu negocio durante un período específico.'
    },
    {
      term: 'Rentabilidad',
      definition: 'Porcentaje que indica cuánto dinero ganas en relación a tus ingresos totales.'
    },
    {
      term: 'Margen de Ganancia',
      definition: 'Diferencia entre el precio de venta y el costo de producción de un producto o servicio.'
    },
    {
      term: 'Capital de Trabajo',
      definition: 'Dinero disponible para las operaciones diarias de tu negocio.'
    },
    {
      term: 'ROI',
      definition: 'Retorno de Inversión. Mide la eficiencia de una inversión comparando la ganancia con el costo.'
    },
    {
      term: 'Punto de Equilibrio',
      definition: 'Momento en que los ingresos igualan a los gastos, sin ganancias ni pérdidas.'
    },
    {
      term: 'Escalabilidad',
      definition: 'Capacidad de un negocio para crecer sin aumentar proporcionalmente los costos.'
    },
    {
      term: 'Diversificación',
      definition: 'Estrategia de expandir productos o servicios para reducir riesgos empresariales.'
    }
  ]

  const filteredGlossary = glossaryTerms.filter(item =>
    item.term.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.definition.toLowerCase().includes(searchTerm.toLowerCase())
  )

  // Rotate tips every 8 seconds
  useEffect(() => {
    if (tips.length > 0) {
      const interval = setInterval(() => {
        setCurrentTipIndex((prev) => (prev + 1) % tips.length)
      }, 8000)

      return () => clearInterval(interval)
    }
  }, [tips.length])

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
      <div className="mb-4">
        <h1 className="text-xl font-bold">Aprende</h1>
        <p className="text-xs text-gray-500">Consejos y conocimientos empresariales</p>
      </div>

      {/* Rotating Tips Card */}
      {tips.length > 0 && (
        <div className={`relative p-4 rounded-2xl text-white shadow-lg bg-gradient-to-r from-indigo-500 to-purple-600 overflow-hidden`}>
          <div className="relative z-10">
            <div className="flex items-center space-x-2 mb-3">
              <Lightbulb size={20} />
              <h3 className="font-bold text-lg">Consejo del Momento</h3>
            </div>
            <h4 className="font-semibold mb-2">{tips[currentTipIndex]?.title}</h4>
            <p className="text-sm opacity-95 leading-relaxed mb-3">
              {tips[currentTipIndex]?.content}
            </p>
            <div className="flex items-center justify-between">
              <div className="flex space-x-1">
                {tips.map((_, index) => (
                  <div
                    key={index}
                    className={`w-2 h-2 rounded-full transition-all ${
                      index === currentTipIndex ? 'bg-white' : 'bg-white/40'
                    }`}
                  />
                ))}
              </div>
              <span className="text-xs bg-white/20 px-2 py-1 rounded-full">
                {tips[currentTipIndex]?.category}
              </span>
            </div>
          </div>
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16"></div>
        </div>
      )}

      {/* Glossary Section */}
      <div className={`rounded-2xl transition-colors ${
        isDark ? 'bg-gray-800' : 'bg-white'
      } shadow-sm`}>
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-2 mb-3">
            <BookOpen className="text-blue-600" size={20} />
            <h2 className="text-lg font-semibold">Glosario Empresarial</h2>
          </div>
          
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
            <input
              type="text"
              placeholder="Buscar términos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`w-full pl-10 pr-4 py-2 text-sm rounded-xl border transition-colors ${
                isDark 
                  ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                  : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-500'
              }`}
            />
          </div>
        </div>

        {/* Glossary Terms */}
        <div className="divide-y divide-gray-200 dark:divide-gray-700">
          {filteredGlossary.length === 0 ? (
            <div className="p-6 text-center">
              <p className="text-gray-500">No se encontraron términos</p>
            </div>
          ) : (
            filteredGlossary.map((item, index) => (
              <div key={index} className="p-4">
                <h3 className="font-semibold text-blue-600 mb-2">{item.term}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                  {item.definition}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

export default Learn
