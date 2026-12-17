import { createBrowserRouter, RouterProvider } from 'react-router'
import { AppShell, PlainLayout, Root } from '@/components/layout/shells'
import AdminLayout from '@/routes/admin/AdminLayout'
import Beranda from '@/routes/Beranda'
import { RequireAdmin, RequireAuth, RequireProfile } from '@/routes/guards'
import Latihan from '@/routes/Latihan'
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
  Foto,
  FotoSesi,
  HapusData,
  LatihJenis,
  NotFound,
  Pengaturan,
  Privasi,
  RouteError,
  Tangga,
} from '@/routes/placeholders'
import Profil from '@/routes/Profil'

// Routes from docs/TECH-PLAN.md §4.
const router = createBrowserRouter([
  {
    element: <Root />,
    errorElement: <RouteError />,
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
              { path: 'latihan/:chapterId', element: <Latihan /> },
              { path: 'latih/:mistakeTypeId', element: <LatihJenis /> },
              { path: 'foto/:sessionId', element: <FotoSesi /> },
              { path: 'tangga/:setId', element: <Tangga /> },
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
