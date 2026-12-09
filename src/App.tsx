import { Suspense, lazy } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider } from './features/auth/AuthProvider'
import { RequireAuth } from './features/auth/RequireAuth'
import { AppShell } from './features/shell/AppShell'
import { PageFallback } from './features/shell/PageFallback'
import { PublicShell } from './features/public/PublicShell'
import { StatsShell } from './features/stats/StatsShell'

const LoginPage = lazy(() =>
  import('./features/auth/LoginPage').then((m) => ({ default: m.LoginPage })),
)
const PublicCollectionPage = lazy(() =>
  import('./features/public/PublicCollectionPage').then((m) => ({
    default: m.PublicCollectionPage,
  })),
)
const StatsPage = lazy(() =>
  import('./features/stats/StatsPage').then((m) => ({ default: m.StatsPage })),
)
const CollectionPage = lazy(() =>
  import('./features/collection/CollectionPage').then((m) => ({ default: m.CollectionPage })),
)
const CountriesPage = lazy(() =>
  import('./features/countries/CountriesPage').then((m) => ({ default: m.CountriesPage })),
)
const CatalogSearchPage = lazy(() =>
  import('./features/catalog/CatalogSearchPage').then((m) => ({
    default: m.CatalogSearchPage,
  })),
)
const MetaPage = lazy(() =>
  import('./features/metas/MetaPage').then((m) => ({ default: m.MetaPage })),
)
const AddCoinPage = lazy(() =>
  import('./features/add-coin/AddCoinPage').then((m) => ({ default: m.AddCoinPage })),
)

const queryClient = new QueryClient()

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <Suspense fallback={<PageFallback />}>
            <Routes>
              <Route path="/login" element={<LoginPage />} />

              <Route element={<PublicShell />}>
                <Route path="/" element={<PublicCollectionPage />} />
              </Route>

              <Route element={<StatsShell />}>
                <Route path="/stats" element={<StatsPage />} />
              </Route>

              <Route
                element={
                  <RequireAuth>
                    <AppShell />
                  </RequireAuth>
                }
              >
                <Route path="/coleccion" element={<CollectionPage />} />
                <Route path="/paises" element={<CountriesPage />} />
                <Route path="/buscar" element={<CatalogSearchPage />} />
                <Route path="/metas/:slug" element={<MetaPage />} />
              </Route>

              <Route
                path="/agregar"
                element={
                  <RequireAuth>
                    <AddCoinPage />
                  </RequireAuth>
                }
              />
            </Routes>
          </Suspense>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  )
}
