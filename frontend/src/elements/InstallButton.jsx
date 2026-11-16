import { useState } from 'react'
import { usePWAInstall } from '../hooks/usePWAInstall.js'
import './pwa.css'

export default function InstallButton({ className = '', children = 'Instalar app' }) {
  const { podeInstalar, mostrarDicaIOS, instalar } = usePWAInstall()
  const [dica, setDica] = useState(false)

  if (!podeInstalar && !mostrarDicaIOS) return null

  return (
    <>
      <button
        type="button"
        className={`pwa-btn ${className}`.trim()}
        onClick={() => (podeInstalar ? instalar() : setDica(true))}
      >
        {children}
      </button>

      {dica && (
        <div className="pwa-dica" role="dialog" aria-modal="true" aria-label="Como instalar no iPhone ou iPad">
          <div className="pwa-dica-card">
            <h2>Instalar no iPhone/iPad</h2>
            <ol>
              <li>Toque em <strong>Compartilhar</strong> (quadrado com seta para cima).</li>
              <li>Escolha <strong>Adicionar à Tela de Início</strong>.</li>
              <li>Toque em <strong>Adicionar</strong>.</li>
            </ol>
            <button type="button" className="pwa-btn" onClick={() => setDica(false)}>Entendi</button>
          </div>
        </div>
      )}
    </>
  )
}