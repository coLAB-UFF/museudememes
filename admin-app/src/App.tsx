import { HashRouter, Route, Routes } from 'react-router-dom'
import { Shell } from '@/components/Shell'
import { useAuth } from '@/lib/auth'
import { Dashboard } from '@/pages/Dashboard'
import { Login } from '@/pages/Login'

export default function App() {
  const { session } = useAuth()
  if (!session) return <Login />
  return (
    <HashRouter>
      <Shell>
        <Routes>
          <Route path="*" element={<Dashboard />} />
        </Routes>
      </Shell>
    </HashRouter>
  )
}
