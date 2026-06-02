import { create } from 'zustand'
import { z } from 'zod'

export const locationContactSchema = z.object({
  phone: z.string()
    .min(1, { message: 'Phone number is required' })
    .max(15, { message: 'Phone number cannot exceed 15 digits' })
    .regex(/^\d+$/, { message: 'Phone number must contain only numbers (no symbols or spaces)' }),
  email: z.string()
    .min(1, { message: 'Email is required' })
    .regex(/^[^A-Z]+$/, { message: 'Capital letters are not allowed in email' })
    .email({ message: 'Invalid email format' }),
})

export interface LocationValidationState {
  phone: string
  email: string
  errors: { phone?: string; email?: string }
  setPhone: (phone: string) => void
  setEmail: (email: string) => void
  validate: () => boolean
  clearErrors: () => void
}

export const useLocationValidationStore = create<LocationValidationState>((set, get) => ({
  phone: '',
  email: '',
  errors: {},
  setPhone: (phone) => set({ phone, errors: { ...get().errors, phone: undefined } }),
  setEmail: (email) => set({ email, errors: { ...get().errors, email: undefined } }),
  clearErrors: () => set({ errors: {} }),
  validate: () => {
    const result = locationContactSchema.safeParse({
      phone: get().phone,
      email: get().email,
    })
    
    if (result.success) {
      set({ errors: {} })
      return true
    } else {
      const fieldErrors: { phone?: string; email?: string } = {}
      result.error.issues.forEach((issue) => {
        const path = issue.path[0] as 'phone' | 'email'
        if (!fieldErrors[path]) {
          fieldErrors[path] = issue.message
        }
      })
      set({ errors: fieldErrors })
      return false
    }
  },
}))
