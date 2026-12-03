import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Login from './pages/Login.jsx' // ou './pages/Login/Login.jsx' dependendo da sua pasta
import ComandasPage from './pages/ComandasPage.jsx'
import AdminPage from './pages/AdminPage.jsx'
import GerentePage from './pages/GerentePage.jsx'
import CozinhaPage from './pages/CozinhaPage.jsx' 
import CaixaPage from './pages/CaixaPage.jsx'
import { CONFIG, DESTINOS } from './services/authConfig.js'

const PERFIS_POR_ROTA = {
  comandas: ['administrador', 'gerente', 'operacional'],
  cozinha: ['administrador', 'operacional', 'cozinheiro'],
  admin: ['administrador'],
  gerente: ['administrador', 'gerente'],
  caixa: ['administrador', 'gerente', 'operacional']
}

function lerPerfilSessao() {
  try {
    const sessao = JSON.parse(sessionStorage.getItem(CONFIG.chaveSessao) || 'null')
    return typeof sessao?.perfil === 'string' ? sessao.perfil : null
  } catch {
    return null
  }
}

function RotaProtegida({ perfisPermitidos, children }) {
  const perfil = lerPerfilSessao()

  if (!perfil) return <Navigate to="/" replace />
  if (!perfisPermitidos.includes(perfil)) {
    return <Navigate to={DESTINOS[perfil]?.url || '/'} replace />
  }

  return children
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Rota inicial carrega a tela de Login */}
        <Route path="/" element={<Login />} />

        {/* Rotas dos perfis do SmartPrint */}
        <Route
          path="/comandas"
          element={<RotaProtegida perfisPermitidos={PERFIS_POR_ROTA.comandas}><ComandasPage /></RotaProtegida>}
        />
        <Route
          path="/cozinha"
          element={<RotaProtegida perfisPermitidos={PERFIS_POR_ROTA.cozinha}><CozinhaPage /></RotaProtegida>}
        />
        <Route
          path="/admin/painel"
          element={<RotaProtegida perfisPermitidos={PERFIS_POR_ROTA.admin}><AdminPage /></RotaProtegida>}
        />
        <Route
          path="/gerente/painel"
          element={<RotaProtegida perfisPermitidos={PERFIS_POR_ROTA.gerente}><GerentePage /></RotaProtegida>}
        />
        <Route
          path="/caixa"
          element={<RotaProtegida perfisPermitidos={PERFIS_POR_ROTA.caixa}><CaixaPage /></RotaProtegida>}
        />
        {/* Qualquer rota não encontrada redireciona para o Login */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App