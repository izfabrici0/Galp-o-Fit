import { createClient } from '@/lib/supabase/client'

/**
 * Sign up a new user, then create their profile row.
 */
export async function signUp(
  email: string,
  password: string,
  fullName: string,
  username: string,
) {
  const supabase = createClient()

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
        username,
      },
    },
  })

  if (error) return { data: null, error }

  // The profile row is created automatically by the Supabase trigger
  // `on_auth_user_created`, which reads `full_name` and `username`
  // from `raw_user_meta_data` (passed via options.data above).
  // No manual insert needed — it would violate RLS.

  return { data, error: null }
}

/**
 * Sign in with email and password.
 */
export async function signIn(email: string, password: string) {
  const supabase = createClient()
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  return { data, error }
}

/**
 * Sign out the current user.
 */
export async function signOut() {
  const supabase = createClient()
  const { error } = await supabase.auth.signOut()
  return { error }
}

/**
 * Get the current session (includes tokens).
 */
export async function getSession() {
  const supabase = createClient()
  const { data, error } = await supabase.auth.getSession()
  if (error) return null
  return data.session
}

/**
 * Get the currently authenticated user.
 */
export async function getUser() {
  const supabase = createClient()
  const { data, error } = await supabase.auth.getUser()
  if (error) return null
  return data.user
}

/**
 * Subscribe to auth state changes.
 * Returns the subscription object for cleanup.
 */
export function onAuthStateChange(
  callback: (event: string, session: unknown) => void,
) {
  const supabase = createClient()
  const { data } = supabase.auth.onAuthStateChange(callback)
  return data.subscription
}
