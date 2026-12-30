import { createBrowserRouter, RouterProvider } from 'react-router'
import type { ComponentType } from 'react'
import { AppShell, PlainLayout, Root } from '@/components/layout/shells'
import { LoadingState } from '@/components/patterns/states'
import Beranda from '@/routes/Beranda'
import { RequireAdmin, RequireAuth, RequireProfile } from '@/routes/guards'
import Masuk from '@/routes/Masuk'
import { AuthCallback, NotFound, RouteError } from '@/routes/placeholders'

/** Route code loads on first visit; only Masuk and Beranda ship in the first download (TECH-PLAN §9). */
const page = (load: () => Promise<{ default: ComponentType }>) => () =>
  load().then((m) => ({ Component: m.default }))

// Routes from docs/TECH-PLAN.md §4.
const router = createBrowserRouter([
  {
    element: <Root />,
    errorElement: <RouteError />,
    hydrateFallbackElement: <LoadingState />,
    children: [
      { path: 'masuk', element: <Masuk /> },
      {
        element: <PlainLayout />,
        children: [
          { path: 'auth/callback', element: <AuthCallback /> },
          { path: 'privasi', lazy: page(() => import('@/routes/Privasi')) },
          {
            path: 'hapus-data',
            lazy: page(() => import('@/routes/HapusData')),
          },
          { path: '*', element: <NotFound /> },
        ],
      },
      {
        element: <RequireAuth />,
        children: [
          {
            element: <PlainLayout />,
            children: [
              { path: 'mulai', lazy: page(() => import('@/routes/Mulai')) },
            ],
          },
          {
            element: <RequireProfile />,
            children: [
              {
                element: <AppShell />,
                children: [
                  { index: true, element: <Beranda /> },
                  {
                    path: 'mapel/:slug',
                    lazy: page(() => import('@/routes/Mapel')),
                  },
                  { path: 'foto', lazy: page(() => import('@/routes/Foto')) },
                  // Lazy: the filters bring the select menu.
                  {
                    path: 'buku-kesalahan',
                    lazy: () =>
                      import('@/routes/BukuKesalahan').then((m) => ({
                        Component: m.default,
                      })),
                  },
                  {
                    path: 'profil',
                    lazy: page(() => import('@/routes/Profil')),
                  },
                  // Lazy: the delete dialog stays out of the first download.
                  {
                    path: 'pengaturan',
                    lazy: () =>
                      import('@/routes/Pengaturan').then((m) => ({
                        Component: m.default,
                      })),
                  },
                ],
              },
              // Lazy: the answer checker (mathjs) stays out of the first download.
              {
                path: 'latihan/:chapterId',
                lazy: () =>
                  import('@/routes/Latihan').then((m) => ({
                    Component: m.default,
                  })),
              },
              {
                path: 'materi/:chapterId',
                lazy: page(() => import('@/routes/Materi')),
              },
              {
                path: 'tanya/:chapterId',
                lazy: page(() => import('@/routes/Tanya')),
              },
              {
                path: 'dandani',
                lazy: page(() => import('@/routes/Dandani')),
              },
              {
                path: 'panduan',
                lazy: page(() => import('@/routes/Panduan')),
              },
              {
                path: 'halaman',
                lazy: page(() => import('@/routes/Halaman')),
              },
              {
                path: 'ulangan',
                lazy: () =>
                  import('@/routes/Ulangan').then((m) => ({
                    Component: m.default,
                  })),
              },
              {
                path: 'ujian',
                lazy: () =>
                  import('@/routes/Ujian').then((m) => ({
                    Component: m.default,
                  })),
              },
              {
                path: 'latih/:mistakeTypeId',
                lazy: () =>
                  import('@/routes/LatihJenis').then((m) => ({
                    Component: m.default,
                  })),
              },
              // Lazy too: both use the answer checker.
              {
                path: 'foto/:sessionId',
                lazy: () =>
                  import('@/routes/FotoSesi').then((m) => ({
                    Component: m.default,
                  })),
              },
              {
                path: 'tangga/:setId',
                lazy: () =>
                  import('@/routes/Tangga').then((m) => ({
                    Component: m.default,
                  })),
              },
              {
                path: 'admin',
                element: <RequireAdmin />,
                children: [
                  {
                    lazy: page(() => import('@/routes/admin/AdminLayout')),
                    children: [
                      {
                        index: true,
                        lazy: () =>
                          import('@/routes/admin/AdminAntrean').then((m) => ({
                            Component: m.default,
                          })),
                      },
                      // Lazy: the item form previews with the ItemPlayer and checker.
                      {
                        path: 'soal/baru',
                        lazy: () =>
                          import('@/routes/admin/AdminSoal').then((m) => ({
                            Component: m.AdminSoalBaru,
                          })),
                      },
                      {
                        path: 'soal/:id',
                        lazy: () =>
                          import('@/routes/admin/AdminSoal').then((m) => ({
                            Component: m.default,
                          })),
                      },
                      {
                        path: 'laporan',
                        lazy: () =>
                          import('@/routes/admin/AdminLaporan').then((m) => ({
                            Component: m.default,
                          })),
                      },
                      {
                        path: 'cadangan',
                        lazy: page(
                          () => import('@/routes/admin/AdminCadangan'),
                        ),
                      },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}
