'use client'

import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import * as profileService from '@/services/profile'
import type { Profile } from '@/types'

export function useProfile() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchProfile = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await profileService.getMyProfile()
      setProfile(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar perfil')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        fetchProfile()
      } else {
        setLoading(false)
      }
    })
  }, [fetchProfile])

  const refreshProfile = useCallback(() => {
    return fetchProfile()
  }, [fetchProfile])

  return { profile, loading, error, refreshProfile }
}
