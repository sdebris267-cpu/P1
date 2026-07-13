import { createBrowserSupabase } from '@/lib/supabase'

export type Role = 'teacher' | 'parent' | 'admin'

// Nepal mobile: 10 digits starting with 9 (97/98/99 prefixes).
const NEPAL_MOBILE_RE = /^9[7-9]\d{8}$/

export function isValidNepalMobile(phone: string): boolean {
  return NEPAL_MOBILE_RE.test(phone.replace(/\D/g, ''))
}

// Fake email envelope for Supabase Auth — NEVER surface this in the UI.
// The user's identity is the phone number in profiles.phone.
export function phoneToAuthEmail(phone: string): string {
  const digits = phone.replace(/\D/g, '')
  return `977${digits}@baalkatha.local`
}

export type SignUpInput = {
  phone: string
  password: string
  name: string
  role: Extract<Role, 'teacher' | 'parent'>
  schoolName?: string
  schoolCity?: string
}

export async function signInWithPhone(phone: string, password: string) {
  const supabase = createBrowserSupabase()
  const { data, error } = await supabase.auth.signInWithPassword({
    email: phoneToAuthEmail(phone),
    password,
  })
  if (error) throw error
  return data
}

export async function signUpWithPhone(input: SignUpInput) {
  const supabase = createBrowserSupabase()
  const email = phoneToAuthEmail(input.phone)

  const { data, error } = await supabase.auth.signUp({
    email,
    password: input.password,
    options: {
      data: {
        phone: input.phone,
        name: input.name,
        role: input.role,
      },
    },
  })
  if (error) throw error
  if (!data.session) {
    // Fake-email domain can't receive confirmation mail; project must
    // have "Confirm email" disabled for phone-mapped auth to work.
    throw new Error('EMAIL_CONFIRMATION_ENABLED')
  }

  if (input.role === 'teacher') {
    if (!input.schoolName) throw new Error('SCHOOL_NAME_REQUIRED')

    const { data: school, error: schoolErr } = await supabase
      .from('schools')
      .insert({
        name: input.schoolName,
        city: input.schoolCity ?? null,
        phone: input.phone,
      })
      .select('id')
      .single()
    if (schoolErr) throw schoolErr

    const { error: profErr } = await supabase
      .from('profiles')
      .update({ school_id: school.id })
      .eq('id', data.user!.id)
    if (profErr) throw profErr
  }

  return data
}

export async function signOut() {
  const supabase = createBrowserSupabase()
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}

export async function getCurrentUser() {
  const supabase = createBrowserSupabase()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  return user
}
