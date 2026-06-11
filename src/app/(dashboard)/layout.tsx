import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { DashboardShell } from './dashboard-shell'
import type { Profile } from '@/types'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Fetch profile on the server using maybeSingle to avoid throwing errors
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle()

  let activeProfile = profile

  // If the profile does not exist in the database, create it using auth metadata
  if (!activeProfile) {
    const defaultUsername = user.user_metadata?.username || user.email?.split('@')[0] || `user_${user.id.substring(0, 5)}`
    const defaultName = user.user_metadata?.full_name || 'Usuário'
    
    const { data: newProfile } = await supabase
      .from('profiles')
      .insert({
        id: user.id,
        full_name: defaultName,
        username: defaultUsername,
        avatar_url: user.user_metadata?.avatar_url || null,
      })
      .select()
      .maybeSingle()

    if (newProfile) {
      activeProfile = newProfile
    }
  } else if (!activeProfile.full_name || !activeProfile.username) {
    // If it exists but is missing fields, sync them from metadata
    const updates: Partial<Pick<Profile, 'full_name' | 'username'>> = {}
    if (!activeProfile.full_name && user.user_metadata?.full_name) {
      updates.full_name = user.user_metadata.full_name
    }
    if (!activeProfile.username && user.user_metadata?.username) {
      updates.username = user.user_metadata.username
    }

    if (Object.keys(updates).length > 0) {
      const { data: updatedProfile } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', user.id)
        .select()
        .maybeSingle()

      if (updatedProfile) {
        activeProfile = updatedProfile
      }
    }
  }

  // Ensure all profile fields are populated
  const safeProfile: Profile = {
    id: user.id,
    username: activeProfile?.username ?? user.user_metadata?.username ?? user.email?.split('@')[0] ?? 'user',
    full_name: activeProfile?.full_name ?? user.user_metadata?.full_name ?? 'Usuário',
    avatar_url: activeProfile?.avatar_url ?? null,
    created_at: activeProfile?.created_at ?? new Date().toISOString(),
  }

  return <DashboardShell profile={safeProfile}>{children}</DashboardShell>
}
