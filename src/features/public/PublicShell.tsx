import { Suspense } from 'react'
import { Outlet } from 'react-router-dom'
import { TabBar, type Tab } from '../shell/TabBar'
import { ChartIcon, CoinsIcon } from '../shell/icons'
import { PageFallback } from '../shell/PageFallback'

const PUBLIC_TABS: Tab[] = [
  { to: '/', label: 'Colección', Icon: CoinsIcon },
  { to: '/stats', label: 'Estadísticas', Icon: ChartIcon },
]

export function PublicShell() {
  return (
    <div className="flex w-full flex-1 flex-col pb-[calc(72px+env(safe-area-inset-bottom))] md:pb-0">
      <Suspense fallback={<PageFallback />}>
        <Outlet />
      </Suspense>
      <TabBar tabs={PUBLIC_TABS} add={false} />
    </div>
  )
}
