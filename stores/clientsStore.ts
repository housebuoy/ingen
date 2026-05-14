import { create } from 'zustand'
import { supabase } from '@/lib/supabase'

export interface ClientInvoice {
  status: string
  total: number
}

export interface Client {
  id: string
  name: string
  email: string | null
  phone: string | null
  country: string | null
  industry: string | null
  logo_url: string | null
  payment_terms: number
  created_at: string
  invoices: ClientInvoice[]
}

interface ClientsState {
  clients: Client[]
  isLoading: boolean
  error: string | null
  searchQuery: string
  activeFilter: string
  setSearchQuery: (query: string) => void
  setFilter: (filter: string) => void
  fetch: (userId: string) => Promise<void>
}

export const useClientsStore = create<ClientsState>((set) => ({
  clients: [],
  isLoading: false,
  error: null,
  searchQuery: '',
  activeFilter: 'All',

  setSearchQuery: (query) => set({ searchQuery: query }),
  setFilter: (filter) => set({ activeFilter: filter }),

  fetch: async (userId) => {
    set({ isLoading: true, error: null })
    const { data, error } = await supabase
      .from('clients')
      .select('id, name, email, phone, country, industry, logo_url, payment_terms, created_at, invoices(status, total)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (error) {
      set({ isLoading: false, error: error.message })
    } else {
      set({ clients: (data as Client[]) ?? [], isLoading: false })
    }
  },
}))
