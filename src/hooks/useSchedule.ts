'use client'

import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import * as scheduleService from '@/services/schedule'
import type { ScheduleWithDetails } from '@/types'

export function useSchedule() {
  const [schedules, setSchedules] = useState<ScheduleWithDetails[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchUpcoming = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await scheduleService.getUpcomingSchedules()
      setSchedules(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar agenda')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchUpcoming()
  }, [fetchUpcoming])

  const fetchByDate = useCallback(async (date: string) => {
    setLoading(true)
    setError(null)
    try {
      const data = await scheduleService.getSchedulesByDate(date)
      setSchedules(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar agenda')
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchByUser = useCallback(async (userId: string) => {
    setLoading(true)
    setError(null)
    try {
      const data = await scheduleService.getSchedulesByUser(userId)
      setSchedules(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar agenda')
    } finally {
      setLoading(false)
    }
  }, [])

  const addSchedule = useCallback(
    async (userId: string, clothingId: string, workDate: string) => {
      const supabase = createClient()
      const created = await scheduleService.addSchedule(userId, clothingId, workDate)

      // Refetch to get joined data
      const { data } = await supabase
        .from('outfits_schedule')
        .select('*, profiles(*), clothes(*)')
        .eq('id', created.id)
        .single()

      if (data) {
        setSchedules((prev) => {
          const merged = [...prev, data as ScheduleWithDetails]
          merged.sort(
            (a, b) =>
              new Date(a.work_date).getTime() - new Date(b.work_date).getTime(),
          )
          return merged
        })
      }

      return created
    },
    [],
  )

  const removeSchedule = useCallback(async (id: string) => {
    await scheduleService.removeSchedule(id)
    setSchedules((prev) => prev.filter((s) => s.id !== id))
  }, [])

  const groupedByDate = schedules.reduce<Record<string, ScheduleWithDetails[]>>(
    (acc, schedule) => {
      const date = schedule.work_date
      if (!acc[date]) acc[date] = []
      acc[date].push(schedule)
      return acc
    },
    {},
  )

  return {
    schedules,
    groupedByDate,
    loading,
    error,
    fetchUpcoming,
    fetchByDate,
    fetchByUser,
    addSchedule,
    removeSchedule,
    refresh: fetchUpcoming,
  }
}
