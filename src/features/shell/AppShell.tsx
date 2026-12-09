import { Suspense } from 'react'
import { Outlet } from 'react-router-dom'
import { TabBar } from './TabBar'
import { PageFallback } from './PageFallback'

export function AppShell() {
  return (
    <div className="flex w-full flex-1 flex-col pb-[calc(72px+env(safe-area-inset-bottom))] md:pb-0">
      <Suspense fallback={<PageFallback />}>
        <Outlet />
      </Suspense>
      <TabBar />
    </div>
  )
}
