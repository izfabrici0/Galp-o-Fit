'use client'

import { useState, useEffect } from 'react'
import { Sparkles, Loader2 } from 'lucide-react'
import { motion, AnimatePresence } from 'motion/react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { OutfitMannequin } from './OutfitMannequin'
import type { Clothing, OutfitBySlots, ScheduleWithDetails } from '@/types'
import { toast } from 'sonner'
import { format } from 'date-fns'

interface SuggestOutfitButtonProps {
  userClothes: Clothing[]
  othersSchedules: ScheduleWithDetails[]
  onAccept: (outfit: OutfitBySlots) => void
  date?: Date
}

export function SuggestOutfitButton({ userClothes, othersSchedules, onAccept, date }: SuggestOutfitButtonProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [suggestion, setSuggestion] = useState<{ outfit: OutfitBySlots; reason: string } | null>(null)
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(null)

  useEffect(() => {
    if (typeof window !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setCoords({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          })
        },
        (error) => {
          console.warn('Geolocation permission not granted. Defaulting to São Paulo.', error)
        }
      )
    }
  }, [])

  const handleSuggest = async () => {
    if (userClothes.length === 0) {
      toast.error('Você não tem roupas no guarda-roupa.')
      return
    }

    setOpen(true)
    setLoading(true)
    
    try {
      const res = await fetch('/api/suggest-outfit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          userClothes, 
          othersSchedules,
          date: date ? format(date, 'yyyy-MM-dd') : undefined,
          coords
        })
      })
      
      const data = await res.json()
      if (data.suggestion) {
        setSuggestion(data.suggestion)
      } else {
        toast.error('Não foi possível gerar uma sugestão.')
        setOpen(false)
      }
    } catch (error) {
      console.error(error)
      toast.error('Erro ao gerar sugestão.')
      setOpen(false)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Button
        onClick={handleSuggest}
        className="gap-2 bg-electric-blue/10 text-electric-blue border border-electric-blue/20 shadow-[0_0_15px_rgba(59,130,246,0.15)] hover:bg-electric-blue/20 hover:text-electric-blue"
      >
        <Sparkles className="h-4 w-4" />
        Sugerir combinação com IA
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="glass max-h-[90vh] overflow-y-auto border-glass-border bg-graphite sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-electric-blue">
              <Sparkles className="h-5 w-5" />
              Sugestão Inteligente
            </DialogTitle>
            <DialogDescription className="text-ice-muted">
              Nossa IA analisou seu guarda-roupa e o estilo do grupo para hoje.
            </DialogDescription>
          </DialogHeader>

          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center py-12"
              >
                <div className="relative">
                  <div className="absolute inset-0 animate-ping rounded-full bg-electric-blue/20" />
                  <Loader2 className="relative h-8 w-8 animate-spin text-electric-blue" />
                </div>
                <p className="mt-6 text-sm text-ice-muted">Processando combinações e estilo...</p>
              </motion.div>
            ) : suggestion ? (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="rounded-xl border border-electric-blue/20 bg-electric-blue/5 p-4 text-sm text-electric-blue/90 shadow-premium">
                  <p className="font-medium italic leading-relaxed">
                    "{suggestion.reason}"
                  </p>
                </div>

                <OutfitMannequin 
                  outfit={suggestion.outfit} 
                  showUser={false}
                  className="bg-graphite-light shadow-none"
                />

                <Button
                  onClick={() => {
                    onAccept(suggestion.outfit)
                    setOpen(false)
                    toast.success('Combinação aplicada! Selecione as peças e confirme o visual.')
                  }}
                  className="w-full bg-electric-blue text-white shadow-[0_0_20px_rgba(59,130,246,0.3)] hover:bg-electric-dim hover:shadow-[0_0_30px_rgba(59,130,246,0.5)]"
                >
                  Usar este look
                </Button>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </DialogContent>
      </Dialog>
    </>
  )
}
