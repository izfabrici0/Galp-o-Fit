'use client'

import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import * as clothesService from '@/services/clothes'
import type { Clothing, ClothingCategory } from '@/types'

export function useClothes(ownerId?: string) {
  const [clothes, setClothes] = useState<Clothing[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filter, setFilter] = useState<ClothingCategory | null>(null)

  const fetchClothes = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      let data: Clothing[]
      if (ownerId) {
        data = await clothesService.getClothes(ownerId)
      } else {
        data = await clothesService.getMyClothes()
      }
      setClothes(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar roupas')
    } finally {
      setLoading(false)
    }
  }, [ownerId])

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user || ownerId) {
        fetchClothes()
      } else {
        setLoading(false)
      }
    })
  }, [fetchClothes, ownerId])

  const filteredClothes = filter
    ? clothes.filter((c) => c.category === filter)
    : clothes

  const addClothing = useCallback(
    async (data: Omit<Clothing, 'id' | 'created_at'>) => {
      const inserted = await clothesService.addClothing(data)
      setClothes((prev) => [inserted, ...prev])
      return inserted
    },
    [],
  )

  const updateClothing = useCallback(
    async (id: string, data: Partial<Clothing>) => {
      const updated = await clothesService.updateClothing(id, data)
      setClothes((prev) => prev.map((c) => (c.id === id ? updated : c)))
      return updated
    },
    [],
  )

  const deleteClothing = useCallback(async (id: string) => {
    await clothesService.deleteClothing(id)
    setClothes((prev) => prev.filter((c) => c.id !== id))
  }, [])

  return {
    clothes: filteredClothes,
    allClothes: clothes,
    loading,
    error,
    filter,
    setFilter,
    addClothing,
    updateClothing,
    deleteClothing,
    refresh: fetchClothes,
  }
}
