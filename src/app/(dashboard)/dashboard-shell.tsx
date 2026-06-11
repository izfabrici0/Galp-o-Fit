'use client'

import { Sidebar } from '@/components/layout/Sidebar'
import { MobileNav } from '@/components/layout/MobileNav'
import type { Profile } from '@/types'

interface DashboardShellProps {
  children: React.ReactNode
  profile: Profile
}

export function DashboardShell({ children, profile }: DashboardShellProps) {
  return (
    <div className="relative min-h-screen bg-deep-black">
      {/* Desktop Sidebar */}
      <Sidebar profile={profile} />

      {/* Main content area */}
      <main className="min-h-screen pb-20 lg:ml-[240px] lg:pb-0">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </div>
      </main>

      {/* Mobile Navigation */}
      <MobileNav />
    </div>
  )
}
