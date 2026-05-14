import { create } from 'zustand'
import { supabase } from '@/lib/supabase'

interface OnboardingState {
  businessType: string
  businessName: string
  industry: string
  country: string
  currency: string
  invoiceNumbering: 'simple' | 'prefixed'
  chargeTax: boolean
  autoDescriptions: boolean
  smartReminders: boolean
  logoUri: string | null
  setField: <K extends keyof Omit<OnboardingState, 'setField' | 'saveProfile' | 'reset'>>(
    key: K,
    value: OnboardingState[K]
  ) => void
  saveProfile: (userId: string) => Promise<{ error: string | null }>
  reset: () => void
}

const defaults = {
  businessType: 'freelancer',
  businessName: '',
  industry: '',
  country: 'United States',
  currency: 'USD ($)',
  invoiceNumbering: 'simple' as const,
  chargeTax: false,
  autoDescriptions: true,
  smartReminders: true,
  logoUri: null as string | null,
}

export const useOnboardingStore = create<OnboardingState>((set, get) => ({
  ...defaults,

  setField: (key, value) => set({ [key]: value } as any),

  saveProfile: async (userId) => {
    const s = get()
    const { error } = await supabase.from('profiles').upsert({
      id: userId,
      business_type: s.businessType,
      business_name: s.businessName,
      industry: s.industry,
      country: s.country,
      currency: s.currency,
      invoice_numbering: s.invoiceNumbering,
      charge_tax: s.chargeTax,
      auto_descriptions: s.autoDescriptions,
      smart_reminders: s.smartReminders,
      logo_url: s.logoUri,
      onboarding_completed: true,
      updated_at: new Date().toISOString(),
    })
    return { error: error?.message ?? null }
  },

  reset: () => set(defaults),
}))
