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
import {
  AdminAntrean,
  AdminLaporan,
  AdminSoal,
  AdminSoalBaru,
  AuthCallback,
  BukuKesalahan,
  HapusData,
  LatihJenis,
  NotFound,
  Pengaturan,
  Privasi,
  RouteError,
} from '@/routes/placeholders'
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
                  { path: 'buku-kesalahan', element: <BukuKesalahan /> },
                  { path: 'profil', element: <Profil /> },
                  { path: 'pengaturan', element: <Pengaturan /> },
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
              { path: 'latih/:mistakeTypeId', element: <LatihJenis /> },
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
                      { index: true, element: <AdminAntrean /> },
                      { path: 'soal/baru', element: <AdminSoalBaru /> },
                      { path: 'soal/:id', element: <AdminSoal /> },
                      { path: 'laporan', element: <AdminLaporan /> },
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
