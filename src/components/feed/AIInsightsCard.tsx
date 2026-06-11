'use client'

import { useEffect, useState } from 'react'
import { Sparkles, Loader2 } from 'lucide-react'
import { motion } from 'motion/react'
import { cn } from '@/lib/utils'
import type { ScheduleWithDetails } from '@/types'

interface AIInsightsCardProps {
  date: string
  schedules: ScheduleWithDetails[]
  className?: string
}

export function AIInsightsCard({ date, schedules, className }: AIInsightsCardProps) {
  const [insights, setInsights] = useState<string[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchInsights() {
      if (schedules.length < 2) {
        setLoading(false)
        return
      }

      try {
        const res = await fetch('/api/insights', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ date, schedules })
        })
        const data = await res.json()
        if (data.insights) {
          setInsights(data.insights)
        }
      } catch (err) {
        console.error('Failed to fetch insights', err)
      } finally {
        setLoading(false)
      }
    }
    fetchInsights()
  }, [date, schedules])

  if (schedules.length < 2) return null
  if (!loading && insights.length === 0) return null

  return (
    <div className={cn("rounded-2xl border border-electric-blue/20 bg-electric-blue/5 p-4 shadow-premium backdrop-blur-md", className)}>
      <div className="mb-3 flex items-center gap-2 text-electric-blue">
        <Sparkles className="h-4 w-4" />
        <h4 className="text-[10px] font-bold uppercase tracking-wider">Análise de IA do Grupo</h4>
      </div>
      
      {loading ? (
        <div className="flex items-center gap-2 text-xs text-electric-blue/60">
          <Loader2 className="h-3 w-3 animate-spin" />
          Gerando insights...
        </div>
      ) : (
        <ul className="space-y-2">
          {insights.map((insight, i) => (
            <motion.li 
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.2 }}
              className="flex items-start gap-2 text-xs font-medium text-electric-blue/90"
            >
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-electric-glow shadow-[0_0_8px_rgba(96,165,250,0.8)]" />
              <span className="leading-relaxed">{insight}</span>
            </motion.li>
          ))}
        </ul>
      )}
    </div>
  )
}
