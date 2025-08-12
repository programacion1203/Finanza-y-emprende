
import { useState, useEffect, useCallback } from 'react'
import { lumi } from '../lib/lumi'

export interface BusinessTip {
  _id: string
  title: string
  content: string
  category: string
  createdAt: string
}

export const useBusinessTips = () => {
  const [tips, setTips] = useState<BusinessTip[]>([])
  const [currentTipIndex, setCurrentTipIndex] = useState(0)
  const [loading, setLoading] = useState(false)

  const fetchTips = useCallback(async () => {
    setLoading(true)
    try {
      const { list } = await lumi.entities.business_tips.list()
      setTips(list || [])
    } catch (error) {
      console.error('Failed to fetch tips:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchTips()
  }, [fetchTips])

  useEffect(() => {
    if (tips.length === 0) return

    const interval = setInterval(() => {
      setCurrentTipIndex((prev) => (prev + 1) % tips.length)
    }, 8000)

    return () => clearInterval(interval)
  }, [tips.length])

  const currentTip = tips[currentTipIndex]

  return {
    tips,
    currentTip,
    currentTipIndex,
    loading,
    setCurrentTipIndex
  }
}
