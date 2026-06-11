'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { motion } from 'motion/react'
import {
  House,
  Shirt,
  CalendarDays,
  User,
  Sparkles,
  LogOut,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import * as authService from '@/services/auth'
import type { Profile } from '@/types'

interface SidebarProps {
  profile: Profile
}

const navLinks = [
  { href: '/home', label: 'Home', icon: House },
  { href: '/wardrobe', label: 'Guarda-Roupa', icon: Shirt },
  { href: '/schedule', label: 'Agenda', icon: CalendarDays },
  { href: '/profile', label: 'Perfil', icon: User },
]

export function Sidebar({ profile }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()

  const handleLogout = async () => {
    await authService.signOut()
    router.push('/')
  }

  const getInitials = (name: string | null | undefined) => {
    return (name ?? '?')
      .split(' ')
      .map((n) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase()
  }

  return (
    <aside className="glass fixed left-0 top-0 z-40 hidden h-screen w-[240px] flex-col border-r border-glass-border lg:flex">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-6">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-electric-blue/10">
          <Sparkles className="h-5 w-5 text-electric-blue" />
        </div>
        <span className="text-lg font-bold text-ice-white">Galpão Fit</span>
      </div>

      {/* Navigation */}
      <nav className="flex flex-1 flex-col gap-1 px-3 py-4">
        {navLinks.map((link) => {
          const isActive = pathname === link.href
          const Icon = link.icon

          return (
            <Link key={link.href} href={link.href}>
              <motion.div
                className={cn(
                  'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-electric-blue/10 text-electric-blue'
                    : 'text-ice-muted hover:bg-graphite-light hover:text-ice-white',
                )}
                whileHover={{ x: 4 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: 'spring', stiffness: 400, damping: 25 }}
              >
                {/* Active indicator */}
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-electric-blue"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}

                <Icon className="h-[18px] w-[18px]" />
                <span>{link.label}</span>
              </motion.div>
            </Link>
          )
        })}
      </nav>

      <div className="mt-auto border-t border-glass-border p-4">
        <div className="mb-3 flex items-center gap-3 rounded-xl px-2 py-2">
          <Avatar className="h-8 w-8">
            <AvatarImage src={profile.avatar_url ?? undefined} />
            <AvatarFallback className="bg-graphite-light text-xs text-ice-muted">
              {getInitials(profile.full_name)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 overflow-hidden">
            <p className="truncate text-sm font-medium text-ice-white">
              {profile.full_name}
            </p>
            <p className="truncate text-xs text-ice-muted">
              @{profile.username}
            </p>
          </div>
        </div>

        <motion.button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ice-muted transition-colors hover:bg-graphite-light hover:text-red-400"
          whileHover={{ x: 4 }}
          whileTap={{ scale: 0.98 }}
        >
          <LogOut className="h-[18px] w-[18px]" />
          <span>Sair</span>
        </motion.button>
      </div>
    </aside>
  )
}
