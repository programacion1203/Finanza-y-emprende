
import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { ThemeProvider } from './contexts/ThemeContext'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Transactions from './pages/Transactions'
import Metrics from './pages/Metrics'
import Learn from './pages/Learn'
import Settings from './pages/Settings'

function App() {
  return (
    <ThemeProvider>
      <Router>
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
          <Toaster 
            position="top-center"
            toastOptions={{
              duration: 3000,
              style: { 
                background: '#363636', 
                color: '#fff',
                fontSize: '14px',
                borderRadius: '12px'
              },
              success: { 
                style: { background: '#10b981' } 
              },
              error: { 
                style: { background: '#ef4444' } 
              }
            }}
          />
          
          <Layout>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/transacciones" element={<Transactions />} />
              <Route path="/metricas" element={<Metrics />} />
              <Route path="/aprende" element={<Learn />} />
              <Route path="/configuracion" element={<Settings />} />
            </Routes>
          </Layout>
        </div>
      </Router>
    </ThemeProvider>
  )
}

export default App
