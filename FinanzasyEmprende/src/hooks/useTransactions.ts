
import { useState, useEffect, useCallback } from 'react'
import { lumi } from '../lib/lumi'
import toast from 'react-hot-toast'

export interface Transaction {
  _id: string
  type: 'income' | 'expense'
  amount: number
  description: string
  category: string
  date: string
  createdAt: string
  updatedAt: string
}

export const useTransactions = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(false)

  const fetchTransactions = useCallback(async () => {
    setLoading(true)
    try {
      const { list } = await lumi.entities.transactions.list()
      setTransactions(list || [])
    } catch (error) {
      console.error('Failed to fetch transactions:', error)
      toast.error('Failed to load transactions')
    } finally {
      setLoading(false)
    }
  }, [])

  const createTransaction = async (data: Omit<Transaction, '_id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const now = new Date().toISOString()
      const transactionData = {
        ...data,
        amount: Number(data.amount),
        createdAt: now,
        updatedAt: now
      }

      await lumi.entities.transactions.create(transactionData)
      await fetchTransactions()
      toast.success(`${data.type === 'income' ? 'Income' : 'Expense'} added successfully`)
    } catch (error) {
      console.error('Failed to create transaction:', error)
      toast.error('Failed to add transaction')
      throw error
    }
  }

  const updateTransaction = async (id: string, updates: Partial<Transaction>) => {
    if (typeof id !== 'string') {
      throw new Error('Transaction ID must be a string')
    }

    try {
      const updateData = {
        ...updates,
        updatedAt: new Date().toISOString()
      }

      if (updates.amount) {
        updateData.amount = Number(updates.amount)
      }

      await lumi.entities.transactions.update(id, updateData)
      await fetchTransactions()
      toast.success('Transaction updated successfully')
    } catch (error) {
      console.error('Failed to update transaction:', error)
      toast.error('Failed to update transaction')
      throw error
    }
  }

  const deleteTransaction = async (id: string) => {
    if (typeof id !== 'string') {
      throw new Error('Transaction ID must be a string')
    }

    try {
      await lumi.entities.transactions.delete(id)
      await fetchTransactions()
      toast.success('Transaction deleted successfully')
    } catch (error) {
      console.error('Failed to delete transaction:', error)
      toast.error('Failed to delete transaction')
      throw error
    }
  }

  useEffect(() => {
    fetchTransactions()
  }, [fetchTransactions])

  return {
    transactions,
    loading,
    fetchTransactions,
    createTransaction,
    updateTransaction,
    deleteTransaction
  }
}
