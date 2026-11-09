import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import ComandasPage from './pages/ComandasPage.jsx'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={null} />
        <Route path="/comandas" element={<ComandasPage />} />
        <Route path="/admin" element={null} />
        <Route path="/cozinha" element={null} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
