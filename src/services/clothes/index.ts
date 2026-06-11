import { createClient } from '@/lib/supabase/client'
import type { Clothing } from '@/types'

/**
 * Fetch clothes, optionally filtered by owner.
 */
export async function getClothes(ownerId?: string): Promise<Clothing[]> {
  const supabase = createClient()

  let query = supabase
    .from('clothes')
    .select('*')
    .order('created_at', { ascending: false })

  if (ownerId) {
    query = query.eq('owner_id', ownerId)
  }

  const { data, error } = await query

  if (error) throw error
  return data ?? []
}

/**
 * Fetch a single clothing item by ID.
 */
export async function getClothingById(id: string): Promise<Clothing | null> {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('clothes')
    .select('*')
    .eq('id', id)
    .single()

  if (error) throw error
  return data
}

/**
 * Insert a new clothing item.
 */
export async function addClothing(
  data: Omit<Clothing, 'id' | 'created_at'>,
): Promise<Clothing> {
  const supabase = createClient()

  const { data: inserted, error } = await supabase
    .from('clothes')
    .insert(data)
    .select()
    .single()

  if (error) throw error
  return inserted
}

/**
 * Update an existing clothing item.
 */
export async function updateClothing(
  id: string,
  data: Partial<Clothing>,
): Promise<Clothing> {
  const supabase = createClient()

  const { data: updated, error } = await supabase
    .from('clothes')
    .update(data)
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return updated
}

/**
 * Delete a clothing item by ID.
 */
export async function deleteClothing(id: string): Promise<void> {
  const supabase = createClient()

  const { error } = await supabase.from('clothes').delete().eq('id', id)

  if (error) throw error
}

/**
 * Upload a clothing image to the 'clothes-images' bucket.
 * Returns the public URL of the uploaded file.
 */
export async function uploadClothingImage(file: File): Promise<string> {
  const supabase = createClient()

  const fileExt = file.name.split('.').pop()
  const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`
  const filePath = `uploads/${fileName}`

  const { error: uploadError } = await supabase.storage
    .from('clothes-images')
    .upload(filePath, file)

  if (uploadError) throw uploadError

  const {
    data: { publicUrl },
  } = supabase.storage.from('clothes-images').getPublicUrl(filePath)

  return publicUrl
}

/**
 * Fetch the current authenticated user's clothes.
 */
export async function getMyClothes(): Promise<Clothing[]> {
  const supabase = createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return []
  return getClothes(user.id)
}
