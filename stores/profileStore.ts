import { create } from 'zustand'
import { supabase } from '@/lib/supabase'

export interface Profile {
  id: string
  full_name: string | null
  business_name: string | null
  email: string | null
  phone: string | null
  country: string | null
  currency: string | null
  industry: string | null
  invoice_numbering: string | null
  charge_tax: boolean
  auto_descriptions: boolean
  smart_reminders: boolean
  logo_url: string | null
}

interface ProfileState {
  profile: Profile | null
  fetch: (userId: string) => Promise<void>
  clear: () => void
}

export const useProfileStore = create<ProfileState>((set) => ({
  profile: null,

  fetch: async (userId) => {
    const { data } = await supabase
      .from('profiles')
      .select('id, full_name, business_name, email, phone, country, currency, industry, invoice_numbering, charge_tax, auto_descriptions, smart_reminders, logo_url')
      .eq('id', userId)
      .single()
    if (data) set({ profile: data as Profile })
  },

  clear: () => set({ profile: null }),
}))
