import { createClient } from '@/lib/supabase/client'
import type { Profile } from '@/types'

/**
 * Fetch a single profile by user ID.
 */
export async function getProfile(userId: string): Promise<Profile | null> {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()

  if (error) throw error
  return data
}

/**
 * Fetch the current authenticated user's profile.
 */
export async function getMyProfile(): Promise<Profile | null> {
  const supabase = createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  try {
    // Check if profile exists using maybeSingle() to avoid throwing errors
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle()

    if (error) throw error

    const metadataName = user.user_metadata?.full_name || ''
    const metadataUsername = user.user_metadata?.username || ''
    const metadataAvatar = user.user_metadata?.avatar_url || null

    if (!profile) {
      // Profile does not exist, insert a new one using metadata from auth
      const defaultUsername = metadataUsername || user.email?.split('@')[0] || `user_${user.id.substring(0, 5)}`
      const defaultName = metadataName || 'Usuário'

      const { data: newProfile, error: insertError } = await supabase
        .from('profiles')
        .insert({
          id: user.id,
          full_name: defaultName,
          username: defaultUsername,
          avatar_url: metadataAvatar,
        })
        .select()
        .single()

      if (insertError) throw insertError
      return newProfile
    }

    // Profile exists but is missing name or username (and we have them in metadata)
    if ((!profile.full_name || !profile.username) && (metadataName || metadataUsername)) {
      const updates: Partial<Pick<Profile, 'full_name' | 'username'>> = {}
      if (!profile.full_name && metadataName) {
        updates.full_name = metadataName
      }
      if (!profile.username && metadataUsername) {
        updates.username = metadataUsername
      }

      if (Object.keys(updates).length > 0) {
        const { data: updatedProfile, error: updateError } = await supabase
          .from('profiles')
          .update(updates)
          .eq('id', user.id)
          .select()
          .single()

        if (updateError) {
          console.error('Failed to sync profile updates:', updateError)
          return profile // Fallback to current profile if update fails
        }
        return updatedProfile
      }
    }

    return profile
  } catch (error) {
    console.error('Error in getMyProfile:', error)
    // Fallback: try to fetch profile using standard getProfile if the above logic fails
    try {
      return await getProfile(user.id)
    } catch {
      return null
    }
  }
}

/**
 * Update profile fields for a given user.
 */
export async function updateProfile(
  userId: string,
  data: Partial<Pick<Profile, 'username' | 'full_name' | 'avatar_url'>>,
): Promise<Profile> {
  const supabase = createClient()

  const { data: updated, error } = await supabase
    .from('profiles')
    .update(data)
    .eq('id', userId)
    .select()
    .single()

  if (error) throw error
  return updated
}

/**
 * Fetch all profiles (the friend group).
 */
export async function getAllProfiles(): Promise<Profile[]> {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .order('full_name', { ascending: true })

  if (error) throw error
  return data ?? []
}

/**
 * Upload an avatar image to the 'avatars' bucket, then update the
 * user's profile with the new public URL.
 */
export async function uploadAvatar(
  userId: string,
  file: File,
): Promise<string> {
  const supabase = createClient()

  const fileExt = file.name.split('.').pop()
  const filePath = `${userId}/avatar.${fileExt}`

  // Upload (upsert so re-uploads overwrite)
  const { error: uploadError } = await supabase.storage
    .from('avatars')
    .upload(filePath, file, { upsert: true })

  if (uploadError) throw uploadError

  // Get the public URL
  const {
    data: { publicUrl },
  } = supabase.storage.from('avatars').getPublicUrl(filePath)

  // Update the profile row
  await updateProfile(userId, { avatar_url: publicUrl })

  return publicUrl
}

/**
 * Returns basic stats for a user: clothing count and schedule count.
 */
export async function getProfileStats(
  userId: string,
): Promise<{ clothesCount: number; schedulesCount: number }> {
  const supabase = createClient()

  const [clothesResult, schedulesResult] = await Promise.all([
    supabase
      .from('clothes')
      .select('id', { count: 'exact', head: true })
      .eq('owner_id', userId),
    supabase
      .from('outfits_schedule')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId),
  ])

  if (clothesResult.error) throw clothesResult.error
  if (schedulesResult.error) throw schedulesResult.error

  return {
    clothesCount: clothesResult.count ?? 0,
    schedulesCount: schedulesResult.count ?? 0,
  }
}
