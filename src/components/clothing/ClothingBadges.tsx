import { Sun, Snowflake, Cloud, Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ClothingBadgesProps {
  style?: string | null
  formality?: number | null
  season?: string | null
  className?: string
}

export function ClothingBadges({ style, formality, season, className }: ClothingBadgesProps) {
  const getSeasonIcon = () => {
    switch (season) {
      case 'Verão':
        return <Sun className="h-3 w-3 text-amber-500" />
      case 'Inverno':
        return <Snowflake className="h-3 w-3 text-cyan-400" />
      default:
        return <Cloud className="h-3 w-3 text-ice-muted" />
    }
  }

  return (
    <div className={cn('flex flex-wrap gap-1.5', className)}>
      {style && (
        <div className="flex items-center rounded-full border border-glass-border bg-graphite-light/80 px-2 py-0.5 text-[10px] font-medium text-ice-white backdrop-blur-md">
          <Sparkles className="mr-1 h-3 w-3 text-electric-glow" />
          {style}
        </div>
      )}

      {season && (
        <div className="flex items-center rounded-full border border-glass-border bg-graphite-light/80 px-2 py-0.5 text-[10px] font-medium text-ice-white backdrop-blur-md">
          {getSeasonIcon()}
          <span className="ml-1">{season}</span>
        </div>
      )}

      {formality !== undefined && formality !== null && (
        <div className="flex items-center rounded-full border border-glass-border bg-graphite-light/80 px-2 py-0.5 text-[10px] font-medium text-ice-white backdrop-blur-md">
          <div className="mr-1.5 flex h-1.5 w-10 overflow-hidden rounded-full bg-graphite">
            <div
              className="h-full bg-gradient-to-r from-electric-dim to-electric-glow"
              style={{ width: `${(formality / 10) * 100}%` }}
            />
          </div>
          <span className="text-ice-muted/80">{formality}</span>
        </div>
      )}
    </div>
  )
}
