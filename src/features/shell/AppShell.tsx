import { Suspense } from 'react'
import { Outlet } from 'react-router-dom'
import { TabBar } from './TabBar'
import { PageFallback } from './PageFallback'
import { tabbedShell } from '../../ui/classes'

export function AppShell() {
  return (
    <div className={tabbedShell}>
      <Suspense fallback={<PageFallback />}>
        <Outlet />
      </Suspense>
      <TabBar />
    </div>
  )
}
