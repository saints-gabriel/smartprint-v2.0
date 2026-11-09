import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Login from './pages/Login.jsx' // ou './pages/Login/Login.jsx' dependendo da sua pasta
import ComandasPage from './pages/ComandasPage.jsx'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Rota inicial carrega a tela de Login */}
        <Route path="/" element={<Login />} />

        {/* Rotas dos perfis do SmartPrint */}
        <Route path="/comandas" element={<ComandasPage />} />
        <Route path="/admin/painel" element={<div>Painel do Administrador</div>} />
        <Route path="/gerente/painel" element={<div>Painel do Gerente</div>} />
        <Route path="/cozinha" element={<div>Painel da Cozinha</div>} />

        {/* Qualquer rota não encontrada redireciona para o Login */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App