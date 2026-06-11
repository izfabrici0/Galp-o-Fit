import { createClient } from '@/lib/supabase/client'
import type { ScheduleWithDetails, OutfitSchedule } from '@/types'

/**
 * Fetch all schedules for a specific date, with joined profile + clothing data.
 */
export async function getSchedulesByDate(
  date: string,
): Promise<ScheduleWithDetails[]> {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('outfits_schedule')
    .select('*, profiles(*), clothes(*)')
    .eq('work_date', date)
    .order('created_at', { ascending: false })

  if (error) throw error
  return (data as ScheduleWithDetails[]) ?? []
}

/**
 * Fetch all schedules for a specific user.
 */
export async function getSchedulesByUser(
  userId: string,
): Promise<ScheduleWithDetails[]> {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('outfits_schedule')
    .select('*, profiles(*), clothes(*)')
    .eq('user_id', userId)
    .order('work_date', { ascending: false })

  if (error) throw error
  return (data as ScheduleWithDetails[]) ?? []
}

/**
 * Fetch upcoming schedules (work_date >= today) ordered by date ascending.
 * Includes joined profile and clothing data.
 */
export async function getUpcomingSchedules(
  limit?: number,
): Promise<ScheduleWithDetails[]> {
  const supabase = createClient()

  const today = new Date().toISOString().split('T')[0]

  let query = supabase
    .from('outfits_schedule')
    .select('*, profiles(*), clothes(*)')
    .gte('work_date', today)
    .order('work_date', { ascending: true })

  if (limit) {
    query = query.limit(limit)
  }

  const { data, error } = await query

  if (error) throw error
  return (data as ScheduleWithDetails[]) ?? []
}

/**
 * Insert a new schedule entry.
 */
export async function addSchedule(
  userId: string,
  clothingId: string,
  workDate: string,
): Promise<OutfitSchedule> {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('outfits_schedule')
    .insert({
      user_id: userId,
      clothing_id: clothingId,
      work_date: workDate,
    })
    .select()
    .single()

  if (error) throw error
  return data
}

/**
 * Delete a schedule entry by ID.
 */
export async function removeSchedule(id: string): Promise<void> {
  const supabase = createClient()

  const { error } = await supabase
    .from('outfits_schedule')
    .delete()
    .eq('id', id)

  if (error) throw error
}

/**
 * Fetch upcoming schedules grouped by date.
 * Returns a map where keys are date strings and values are arrays of schedules.
 */
export async function getSchedulesGroupedByDate(): Promise<
  Record<string, ScheduleWithDetails[]>
> {
  const schedules = await getUpcomingSchedules()

  const grouped: Record<string, ScheduleWithDetails[]> = {}

  for (const schedule of schedules) {
    const date = schedule.work_date
    if (!grouped[date]) {
      grouped[date] = []
    }
    grouped[date].push(schedule)
  }

  return grouped
}

/**
 * Fetch the current user's upcoming schedules.
 */
export async function getMyUpcomingSchedules(): Promise<
  ScheduleWithDetails[]
> {
  const supabase = createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return []

  const today = new Date().toISOString().split('T')[0]

  const { data, error } = await supabase
    .from('outfits_schedule')
    .select('*, profiles(*), clothes(*)')
    .eq('user_id', user.id)
    .gte('work_date', today)
    .order('work_date', { ascending: true })

  if (error) throw error
  return (data as ScheduleWithDetails[]) ?? []
}
