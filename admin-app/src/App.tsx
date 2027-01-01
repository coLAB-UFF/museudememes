import { HashRouter, Route, Routes } from 'react-router-dom'
import { Shell } from '@/components/Shell'
import { useAuth } from '@/lib/auth'
import { Acesso } from '@/pages/Acesso'
import { Dashboard } from '@/pages/Dashboard'
import { Login } from '@/pages/Login'
import { Respostas } from '@/pages/Respostas'

export default function App() {
  const { session } = useAuth()
  if (!session) return <Login />
  return (
    <HashRouter>
      <Shell>
        <Routes>
          <Route path="/acesso" element={<Acesso />} />
          <Route path="/respostas" element={<Respostas />} />
          <Route path="*" element={<Dashboard />} />
        </Routes>
      </Shell>
    </HashRouter>
  )
}
