'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion } from 'motion/react'
import { House, Shirt, CalendarDays, User } from 'lucide-react'
import { cn } from '@/lib/utils'

const tabs = [
  { href: '/home', label: 'Home', icon: House },
  { href: '/wardrobe', label: 'Guarda-Roupa', icon: Shirt },
  { href: '/schedule', label: 'Agenda', icon: CalendarDays },
  { href: '/profile', label: 'Perfil', icon: User },
]

export function MobileNav() {
  const pathname = usePathname()

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 lg:hidden">
      {/* Gradient border top */}
      <div className="h-px bg-gradient-to-r from-transparent via-electric-blue/30 to-transparent" />
      
      <div className="glass-heavy">
        <div className="flex items-center justify-around px-2 pb-[env(safe-area-inset-bottom,8px)] pt-2">
          {tabs.map((tab) => {
            const isActive = pathname === tab.href
            const Icon = tab.icon

            return (
              <Link
                key={tab.href}
                href={tab.href}
                className="relative flex flex-1 flex-col items-center gap-1 py-1"
              >
                <motion.div
                  className={cn(
                    'flex flex-col items-center gap-1',
                    isActive ? 'text-electric-blue' : 'text-ice-muted',
                  )}
                  animate={isActive ? { scale: 1 } : { scale: 0.9 }}
                  whileTap={{ scale: 0.85 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                >
                  <div className="relative">
                    <Icon className="h-5 w-5" />
                    {isActive && (
                      <motion.div
                        layoutId="mobile-tab-glow"
                        className="absolute -inset-2 rounded-full bg-electric-blue/10"
                        transition={{
                          type: 'spring',
                          stiffness: 400,
                          damping: 30,
                        }}
                      />
                    )}
                  </div>
                  <span className="text-[10px] font-medium">{tab.label}</span>
                </motion.div>
              </Link>
            )
          })}
        </div>
      </div>
    </nav>
  )
}
