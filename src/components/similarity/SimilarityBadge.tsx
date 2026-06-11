import { AlertTriangle, Info, ShieldCheck } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { SimilarityResult } from '@/services/similarity'

interface SimilarityBadgeProps {
  result: SimilarityResult
  className?: string
}

export function SimilarityBadge({ result, className }: SimilarityBadgeProps) {
  const { score, level, reasons } = result

  let icon = <ShieldCheck className="mr-1.5 h-3 w-3" />
  let colorClass = 'bg-green-500/10 text-green-500 border-green-500/20'

  if (level === 'alta') {
    icon = <AlertTriangle className="mr-1.5 h-3 w-3" />
    colorClass = 'bg-red-500/10 text-red-500 border-red-500/20'
  } else if (level === 'moderada') {
    icon = <Info className="mr-1.5 h-3 w-3" />
    colorClass = 'bg-amber-500/10 text-amber-500 border-amber-500/20'
  }

  return (
    <div className={cn('group relative flex items-center', className)}>
      <div
        className={cn(
          'flex cursor-help items-center rounded-full border px-2 py-0.5 text-[10px] font-medium backdrop-blur-sm transition-all duration-300',
          colorClass,
          level === 'alta' && 'shadow-[0_0_15px_rgba(239,68,68,0.2)]'
        )}
      >
        {icon}
        <span>{score}% Similar</span>
      </div>

      {/* Tooltip on hover */}
      <div className="pointer-events-none absolute bottom-full left-1/2 mb-2 w-max -translate-x-1/2 opacity-0 transition-opacity duration-200 group-hover:opacity-100 z-50">
        <div className="rounded-lg border border-glass-border bg-graphite p-2 text-xs shadow-elevated">
          <p className="mb-1 font-semibold text-ice-white">Por que tão parecido?</p>
          <ul className="list-inside list-disc text-[10px] text-ice-muted">
            {reasons.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
