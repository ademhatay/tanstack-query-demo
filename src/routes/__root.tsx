import { Outlet, createRootRouteWithContext, Link } from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { TanStackDevtools } from '@tanstack/react-devtools'
import { Suspense } from 'react'

import TanStackQueryDevtools from '../integrations/tanstack-query/devtools'
import { DevicesSidebar } from '../components/DevicesSidebar'

import type { QueryClient } from '@tanstack/react-query'

interface MyRouterContext {
  queryClient: QueryClient
}

export const Route = createRootRouteWithContext<MyRouterContext>()({
  component: RootLayout,
})

function RootLayout() {
  return (
    <div className="app-container">
      {/* Navigation Header */}
      {/* Navigation Header */}
      <nav className="sticky  px-10 top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center gap-4">
          <div className="mr-4 flex items-center gap-2 font-semibold">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <i className="ph ph-device-mobile-camera text-xl"></i>
            </div>
            <span className="hidden md:inline-block text-lg tracking-tight">TanStack Query Demo</span>
          </div>

          <div className="flex items-center gap-4 text-sm font-medium text-muted-foreground">
            <Link
              to="/"
              className="flex items-center gap-2 transition-colors hover:text-foreground/80 data-[status=active]:text-foreground data-[status=active]:font-bold"
            >
              <i className="ph ph-house text-lg"></i>
              <span className="hidden sm:inline">Ana Sayfa</span>
            </Link>
            <Link
              to="/devices-paginated"
              className="flex items-center gap-2 transition-colors hover:text-foreground/80 data-[status=active]:text-foreground data-[status=active]:font-bold"
            >
              <i className="ph ph-list-numbers text-lg"></i>
              <span className="hidden sm:inline">Sayfalama</span>
            </Link>
            <Link
              to="/devices-infinite"
              className="flex items-center gap-2 transition-colors hover:text-foreground/80 data-[status=active]:text-foreground data-[status=active]:font-bold"
            >
              <i className="ph ph-rows text-lg"></i>
              <span className="hidden sm:inline">Sonsuz Scroll</span>
            </Link>
            <Link
              to="/devices-advanced"
              className="flex items-center gap-2 transition-colors hover:text-foreground/80 data-[status=active]:text-foreground data-[status=active]:font-bold"
            >
              <i className="ph ph-gear text-lg"></i>
              <span className="hidden sm:inline">Gelişmiş</span>
            </Link>
          </div>
        </div>
      </nav>

      {/* Main Content with Sidebar */}
      <div className="main-wrapper">
        <Suspense fallback={<aside className="device-sidebar loading">Yükleniyor...</aside>}>
          <DevicesSidebar />
        </Suspense>
        <main className="main-content">
          <Outlet />
        </main>
      </div>

      {/* DevTools */}
      <TanStackDevtools
        config={{
          position: 'bottom-right',
        }}
        plugins={[
          {
            name: 'Tanstack Router',
            render: <TanStackRouterDevtoolsPanel />,
          },
          TanStackQueryDevtools,
        ]}
      />
    </div>
  )
}
