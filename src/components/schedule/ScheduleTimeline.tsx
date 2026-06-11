'use client'

import { useState } from 'react'
import Image from 'next/image'
import { motion } from 'motion/react'
import { Shirt, Calendar, Trash2, Loader2 } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { cn } from '@/lib/utils'
import type { ScheduleWithDetails } from '@/types'
import { format, parseISO, isToday, isFuture, isWednesday } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { removeSchedule } from '@/services/schedule'
import { toast } from 'sonner'

interface ScheduleTimelineProps {
  groupedSchedules: Record<string, ScheduleWithDetails[]>
  onDelete?: () => void
}

export function ScheduleTimeline({ groupedSchedules, onDelete }: ScheduleTimelineProps) {
  const dates = Object.keys(groupedSchedules).sort()
  const [confirmDelete, setConfirmDelete] = useState<ScheduleWithDetails | null>(null)
  const [deleting, setDeleting] = useState(false)

  if (dates.length === 0) {
    return (
      <motion.div
        className="flex flex-col items-center justify-center py-16"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-graphite-light">
          <Calendar className="h-8 w-8 text-ice-muted/40" />
        </div>
        <p className="text-sm text-ice-muted">Nenhum agendamento encontrado</p>
      </motion.div>
    )
  }

  const getInitials = (name: string | null | undefined) =>
    (name ?? '?')
      .split(' ')
      .map((n) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase()

  const handleDelete = async () => {
    if (!confirmDelete) return
    setDeleting(true)
    try {
      await removeSchedule(confirmDelete.id)
      toast.success('Agendamento excluído.')
      onDelete?.()
    } catch {
      toast.error('Erro ao excluir agendamento.')
    } finally {
      setDeleting(false)
      setConfirmDelete(null)
    }
  }

  return (
    <>
      <div className="relative pl-8">
        {/* Vertical line */}
        <div className="absolute left-3 top-0 h-full w-px bg-gradient-to-b from-electric-blue/30 via-glass-border to-transparent" />

        {dates.map((dateStr, dateIndex) => {
          const date = parseISO(dateStr)
          const isCurrentDay = isToday(date)
          const isFutureDay = isFuture(date)
          const isWed = isWednesday(date)
          const schedules = groupedSchedules[dateStr]

          return (
            <motion.div
              key={dateStr}
              className="relative mb-10 last:mb-0"
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ delay: dateIndex * 0.1, duration: 0.4 }}
              viewport={{ once: true, margin: '-50px' }}
            >
              {/* Node dot */}
              <div className="absolute -left-8 top-0 flex items-center justify-center">
                <div
                  className={cn(
                    'relative z-10 flex h-6 w-6 items-center justify-center rounded-full border-2',
                    isCurrentDay
                      ? 'border-electric-blue bg-electric-blue shadow-[0_0_12px_rgba(59,130,246,0.5)]'
                      : isFutureDay
                        ? 'border-electric-blue/40 bg-graphite'
                        : 'border-glass-border bg-graphite-light',
                  )}
                >
                  {isCurrentDay && (
                    <div className="h-2 w-2 rounded-full bg-white" />
                  )}
                </div>
              </div>

              {/* Date header */}
              <div className="mb-4 flex items-center gap-3">
                <h3
                  className={cn(
                    'text-sm font-semibold capitalize',
                    isCurrentDay
                      ? 'text-electric-blue'
                      : isFutureDay
                        ? 'text-ice-white'
                        : 'text-ice-muted',
                  )}
                >
                  {isCurrentDay
                    ? 'Hoje'
                    : format(date, "EEEE, dd 'de' MMMM", { locale: ptBR })}
                </h3>
                {isWed && (
                  <span className="rounded-full bg-electric-blue/10 px-2 py-0.5 text-[10px] font-medium text-electric-blue">
                    Dia fixo
                  </span>
                )}
              </div>

              {/* Schedule cards */}
              <div className="space-y-3">
                {schedules.map((schedule, scheduleIndex) => {
                  const clothingData = Array.isArray(schedule.clothes) ? schedule.clothes[0] : schedule.clothes;
                  const profileData = Array.isArray(schedule.profiles) ? schedule.profiles[0] : schedule.profiles;
                  
                  return (
                  <motion.div
                    key={schedule.id}
                    className={cn(
                      'group/item relative flex items-center gap-4 rounded-xl border border-glass-border p-3 transition-colors hover:border-glass-border-hover',
                      isCurrentDay ? 'bg-graphite-light' : 'bg-graphite',
                      !isFutureDay && !isCurrentDay && 'opacity-60',
                    )}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ delay: scheduleIndex * 0.05 }}
                    viewport={{ once: true }}
                  >
                    {/* Clothing image */}
                    <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg">
                      {clothingData?.image_url ? (
                        <Image
                          src={clothingData.image_url}
                          alt={clothingData.name}
                          fill
                          className="object-cover transition-transform duration-300 group-hover/item:scale-110"
                          sizes="64px"
                          unoptimized={clothingData.image_url.startsWith('http') && !clothingData.image_url.includes('supabase')}
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-graphite-lighter">
                          <Shirt className="h-6 w-6 text-ice-muted/30" />
                        </div>
                      )}
                    </div>

                    {/* Info */}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-ice-white">
                        {clothingData?.name}
                      </p>
                      <div className="mt-1 flex items-center gap-2">
                        <span className="rounded-full bg-white/5 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-ice-muted/60">
                          {clothingData?.category}
                        </span>
                        {clothingData?.brand && (
                          <span className="text-xs text-ice-muted">
                            {clothingData.brand}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* User avatar */}
                    <div className="flex flex-shrink-0 items-center gap-2">
                      <Avatar className="h-7 w-7">
                        <AvatarImage
                          src={profileData?.avatar_url ?? undefined}
                        />
                        <AvatarFallback className="bg-graphite-lighter text-[10px] text-ice-muted">
                          {getInitials(profileData?.full_name)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="hidden text-xs text-ice-muted sm:block">
                        {(profileData?.full_name ?? 'Usuário').split(' ')[0]}
                      </span>
                    </div>

                    {/* Delete button */}
                    <button
                      className="flex-shrink-0 flex h-7 w-7 items-center justify-center rounded-full text-ice-muted/30 opacity-0 transition-all duration-200 group-hover/item:opacity-100 hover:bg-red-500/10 hover:text-red-400"
                      onClick={() => setConfirmDelete(schedule)}
                      title="Excluir agendamento"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </motion.div>
                )})}
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Delete confirmation */}
      <AlertDialog open={!!confirmDelete} onOpenChange={(open) => !open && setConfirmDelete(null)}>
        <AlertDialogContent className="bg-graphite border-glass-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-ice-white">
              Excluir agendamento?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-ice-muted">
              {confirmDelete && (() => {
                const cData = Array.isArray(confirmDelete.clothes) ? confirmDelete.clothes[0] : confirmDelete.clothes;
                return (
                  <>
                    Remover &quot;{cData?.name}&quot; do dia{' '}
                    {format(parseISO(confirmDelete.work_date), "dd 'de' MMMM", { locale: ptBR })}?
                  </>
                );
              })()}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-glass-border bg-graphite-light text-ice-muted hover:text-ice-white">
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className="bg-red-500 text-white hover:bg-red-600"
            >
              {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Excluir'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
