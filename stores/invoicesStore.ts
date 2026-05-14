import { create } from 'zustand'
import { supabase } from '@/lib/supabase'

export type InvoiceStatus = 'draft' | 'sent' | 'viewed' | 'paid' | 'overdue' | 'cancelled'

export interface Invoice {
  id: string
  invoice_number: string
  status: InvoiceStatus
  issue_date: string | null
  due_date: string | null
  paid_at: string | null
  currency: string
  subtotal: number
  tax_amount: number
  discount: number
  total: number
  notes: string | null
  client_id: string | null
  clients: { name: string } | null
}

interface InvoicesState {
  invoices: Invoice[]
  isLoading: boolean
  error: string | null
  activeFilter: string
  searchQuery: string
  setFilter: (filter: string) => void
  setSearchQuery: (query: string) => void
  fetch: (userId: string) => Promise<void>
}

export const useInvoicesStore = create<InvoicesState>((set) => ({
  invoices: [],
  isLoading: false,
  error: null,
  activeFilter: 'All',
  searchQuery: '',

  setFilter: (filter) => set({ activeFilter: filter }),
  setSearchQuery: (query) => set({ searchQuery: query }),

  fetch: async (userId) => {
    set({ isLoading: true, error: null })
    const { data, error } = await supabase
      .from('invoices')
      .select('id, invoice_number, status, issue_date, due_date, paid_at, currency, subtotal, tax_amount, discount, total, notes, client_id, clients(name)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (error) {
      set({ isLoading: false, error: error.message })
    } else {
      set({ invoices: (data as Invoice[]) ?? [], isLoading: false })
    }
  },
}))
