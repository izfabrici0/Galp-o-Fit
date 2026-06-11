'use client'

import { useRef, useState } from 'react'
import Image from 'next/image'
import { motion, useSpring, useTransform } from 'motion/react'
import { Shirt, Trash2, Loader2 } from 'lucide-react'
import { useMousePosition } from '@/hooks/useMousePosition'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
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
import type { Clothing, Profile } from '@/types'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { getColorHex } from '@/utils/colors'
import { deleteClothing } from '@/services/clothes'
import { toast } from 'sonner'
import { ClothingBadges } from './ClothingBadges'

interface ClothingCardProps {
  clothing: Clothing
  profile?: Profile
  date?: string
  showUser?: boolean
  showDelete?: boolean
  onDelete?: (id: string) => void
  onClick?: () => void
}

/** Map category to gradient colors for the placeholder */
const categoryGradients: Record<string, string> = {
  Camiseta: 'from-rose-900/60 to-orange-900/40',
  Camisa: 'from-sky-900/60 to-blue-900/40',
  Polo: 'from-emerald-900/60 to-teal-900/40',
  Calça: 'from-indigo-900/60 to-slate-900/40',
  Bermuda: 'from-amber-900/60 to-yellow-900/40',
  Jaqueta: 'from-violet-900/60 to-purple-900/40',
  Blazer: 'from-zinc-800/60 to-neutral-900/40',
  Moletom: 'from-red-900/60 to-pink-900/40',
  Suéter: 'from-cyan-900/60 to-sky-900/40',
  Colete: 'from-stone-800/60 to-zinc-900/40',
  Tênis: 'from-lime-900/60 to-green-900/40',
  Sapato: 'from-amber-800/60 to-stone-900/40',
  Outro: 'from-graphite-light to-graphite',
}

export function ClothingCard({
  clothing,
  profile,
  date,
  showUser = false,
  showDelete = false,
  onDelete,
  onClick,
}: ClothingCardProps) {
  const cardRef = useRef<HTMLDivElement>(null)
  const { x, y } = useMousePosition(cardRef)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const rotateX = useSpring(useTransform(y, [-1, 1], [5, -5]), {
    stiffness: 200,
    damping: 30,
  })
  const rotateY = useSpring(useTransform(x, [-1, 1], [-5, 5]), {
    stiffness: 200,
    damping: 30,
  })

  const getInitials = (name: string | null | undefined) =>
    (name ?? '?')
      .split(' ')
      .map((n) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase()

  const resolvedColor = clothing.color?.startsWith('#')
    ? clothing.color
    : getColorHex(clothing.color ?? '')

  const gradientClass =
    categoryGradients[clothing.category] ?? categoryGradients.Outro

  const handleDelete = async () => {
    setDeleting(true)
    try {
      if (onDelete) {
        await onDelete(clothing.id)
      } else {
        await deleteClothing(clothing.id)
        toast.success(`"${clothing.name}" excluída do guarda-roupa.`)
      }
    } catch {
      toast.error('Erro ao excluir a peça.')
    } finally {
      setDeleting(false)
      setConfirmOpen(false)
    }
  }

  return (
    <>
      <div ref={cardRef} className="perspective-1000 group">
        <motion.div
          className={cn(
            'relative cursor-pointer overflow-hidden rounded-2xl border border-glass-border bg-graphite shadow-premium transition-shadow duration-300',
            'hover:border-glass-border-hover hover:shadow-elevated',
          )}
          style={{
            rotateX,
            rotateY,
            transformStyle: 'preserve-3d',
          }}
          whileHover={{ y: -8 }}
          whileTap={{ scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          onClick={onClick}
        >
          {/* Image section */}
          <div className="relative aspect-[3/4] min-h-[200px] w-full overflow-hidden">
            {clothing.image_url ? (
              <motion.div
                className="h-full w-full"
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
              >
                <Image
                  src={clothing.image_url}
                  alt={clothing.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  unoptimized={clothing.image_url.startsWith('http') && !clothing.image_url.includes('supabase')}
                />
              </motion.div>
            ) : (
              <div
                className={cn(
                  'flex h-full w-full items-center justify-center bg-gradient-to-br',
                  gradientClass,
                )}
              >
                <Shirt className="h-16 w-16 text-white/[0.08]" />
              </div>
            )}

            {/* Gradient overlay */}
            <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-graphite via-graphite/80 to-transparent" />

            {/* Category badge */}
            <div className="absolute left-3 top-3">
              <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white/70 backdrop-blur-md border border-white/10">
                {clothing.category}
              </span>
            </div>

            {/* Date badge */}
            {date && (
              <div className="absolute right-3 top-3">
                <Badge
                  variant="secondary"
                  className="border-electric-blue/20 bg-electric-blue/10 text-xs text-electric-blue backdrop-blur-md"
                >
                  {format(parseISO(date), "dd MMM", { locale: ptBR })}
                </Badge>
              </div>
            )}

            {/* Delete button — visible on hover on desktop, always visible on mobile */}
            {showDelete && (
              <button
                className="absolute right-3 top-3 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-red-500/80 text-white opacity-100 md:opacity-0 md:group-hover:opacity-100 shadow-lg backdrop-blur-sm transition-all duration-200 hover:bg-red-500 hover:scale-110 active:scale-95"
                onClick={(e) => {
                  e.stopPropagation()
                  setConfirmOpen(true)
                }}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}

            {/* Light reflection */}
            <motion.div
              className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              style={{
                background: useTransform(
                  [x, y],
                  ([mx, my]) => {
                    const gx = ((mx as number) + 1) * 50
                    const gy = ((my as number) + 1) * 50
                    return `radial-gradient(circle at ${gx}% ${gy}%, rgba(255,255,255,0.08) 0%, transparent 50%)`
                  }
                ),
              }}
            />
          </div>

          {/* Info section */}
          <div className="relative px-4 pb-4 pt-2">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <h3 className="truncate text-sm font-semibold text-ice-white">
                  {clothing.name}
                </h3>
                {clothing.brand && (
                  <p className="mt-0.5 truncate text-xs text-ice-muted">
                    {clothing.brand}
                  </p>
                )}
                <ClothingBadges
                  style={clothing.style}
                  formality={clothing.formality}
                  season={clothing.season}
                  className="mt-2"
                />
              </div>
              {resolvedColor && (
                <div
                  className="mt-1 h-4 w-4 flex-shrink-0 rounded-full border border-white/10 shadow-sm"
                  style={{ backgroundColor: resolvedColor }}
                  title={clothing.color ?? ''}
                />
              )}
            </div>

            {showUser && profile && (
              <div className="mt-3 flex items-center gap-2 border-t border-glass-border pt-3">
                <Avatar className="h-6 w-6">
                  <AvatarImage src={profile.avatar_url ?? undefined} />
                  <AvatarFallback className="bg-graphite-lighter text-[10px] text-ice-muted">
                    {getInitials(profile.full_name)}
                  </AvatarFallback>
                </Avatar>
                <span className="truncate text-xs text-ice-muted">
                  {profile.full_name ?? 'Usuário'}
                </span>
              </div>
            )}
          </div>

          {/* Hover border glow */}
          <div className="pointer-events-none absolute inset-0 rounded-2xl border border-transparent transition-all duration-300 group-hover:border-electric-blue/20 group-hover:shadow-[inset_0_0_20px_rgba(59,130,246,0.05)]" />
        </motion.div>
      </div>

      {/* Delete confirmation dialog */}
      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent className="bg-graphite border-glass-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-ice-white">
              Excluir &quot;{clothing.name}&quot;?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-ice-muted">
              Essa ação não pode ser desfeita. A peça será removida permanentemente do seu guarda-roupa.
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
