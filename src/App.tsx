import { createBrowserRouter, RouterProvider } from 'react-router'
import { AppShell, PlainLayout, Root } from '@/components/layout/shells'
import { LoadingState } from '@/components/patterns/states'
import AdminLayout from '@/routes/admin/AdminLayout'
import Beranda from '@/routes/Beranda'
import Foto from '@/routes/Foto'
import { RequireAdmin, RequireAuth, RequireProfile } from '@/routes/guards'
import Mapel from '@/routes/Mapel'
import Masuk from '@/routes/Masuk'
import Mulai from '@/routes/Mulai'
import HapusData from '@/routes/HapusData'
import { AuthCallback, NotFound, RouteError } from '@/routes/placeholders'
import Privasi from '@/routes/Privasi'
import Profil from '@/routes/Profil'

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
          { path: 'privasi', element: <Privasi /> },
          { path: 'hapus-data', element: <HapusData /> },
          { path: '*', element: <NotFound /> },
        ],
      },
      {
        element: <RequireAuth />,
        children: [
          {
            element: <PlainLayout />,
            children: [{ path: 'mulai', element: <Mulai /> }],
          },
          {
            element: <RequireProfile />,
            children: [
              {
                element: <AppShell />,
                children: [
                  { index: true, element: <Beranda /> },
                  { path: 'mapel/:slug', element: <Mapel /> },
                  { path: 'foto', element: <Foto /> },
                  // Lazy: the filters bring the select menu.
                  {
                    path: 'buku-kesalahan',
                    lazy: () =>
                      import('@/routes/BukuKesalahan').then((m) => ({
                        Component: m.default,
                      })),
                  },
                  { path: 'profil', element: <Profil /> },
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
                    element: <AdminLayout />,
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
