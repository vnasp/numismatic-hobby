import { Suspense } from 'react'
import { Outlet } from 'react-router-dom'
import { TabBar, type Tab } from '../shell/TabBar'
import { ChartIcon, CoinsIcon } from '../shell/icons'
import { PageFallback } from '../shell/PageFallback'
import { tabbedShell } from '../../ui/classes'

const PUBLIC_TABS: Tab[] = [
  { to: '/', label: 'Colección', Icon: CoinsIcon },
  { to: '/stats', label: 'Estadísticas', Icon: ChartIcon },
]

export function PublicShell() {
  return (
    <div className={tabbedShell}>
      <Suspense fallback={<PageFallback />}>
        <Outlet />
      </Suspense>
      <TabBar tabs={PUBLIC_TABS} add={false} />
    </div>
  )
}
