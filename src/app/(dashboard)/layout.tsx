'use client'

import * as React from 'react'
import { Sidebar } from '@/components/shared/Sidebar'
import { Navbar } from '@/components/shared/Navbar'
import { MobileNav } from '@/components/shared/MobileNav'
import { motion } from 'framer-motion'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [mobileNavOpen, setMobileNavOpen] = React.useState(false)

  return (
    <div className="flex min-h-screen w-full bg-background/50">
      {/* Desktop Sidebar */}
      <Sidebar />

      {/* Mobile Drawer Nav */}
      <MobileNav isOpen={mobileNavOpen} onClose={() => setMobileNavOpen(false)} />

      {/* Main Workspace Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar onMenuClick={() => setMobileNavOpen(true)} />
        
        {/* Main Content Area with Page Transitions */}
        <motion.main
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          className="flex-1 p-4 md:p-6 overflow-y-auto w-full max-w-7xl mx-auto"
        >
          {children}
        </motion.main>
      </div>
    </div>
  )
}
