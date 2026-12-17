import { createBrowserRouter, RouterProvider } from 'react-router'
import ComingSoon from '@/routes/ComingSoon'

const router = createBrowserRouter([{ path: '*', element: <ComingSoon /> }])

export default function App() {
  return <RouterProvider router={router} />
}
