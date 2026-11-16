import { useEffect } from 'react'
import { useRegisterSW } from 'virtual:pwa-register/react'
import './pwa.css'

const UMA_HORA = 60 * 60 * 1000

export default function UpdatePrompt() {
  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker
  } = useRegisterSW({
    onRegisteredSW(_url, registro) {
      if (!registro) return
      setInterval(() => {
        if (navigator.onLine) registro.update()
      }, UMA_HORA)
    },
    onRegisterError(erro) {
      console.error('Falha ao registrar o Service Worker:', erro)
    }
  })

  useEffect(() => {
    if (!offlineReady) return
    const t = setTimeout(() => setOfflineReady(false), 6000)
    return () => clearTimeout(t)
  }, [offlineReady, setOfflineReady])

  if (!needRefresh && !offlineReady) return null

  return (
    <div className="pwa-banner" role="status" aria-live="polite">
      {needRefresh ? (
        <>
          <p><strong>Nova versão disponível.</strong> Atualize para usar as novidades.</p>
          <div className="pwa-acoes">
            <button type="button" className="pwa-btn" onClick={() => updateServiceWorker(true)}>Atualizar</button>
            <button type="button" className="pwa-btn pwa-btn-sec" onClick={() => setNeedRefresh(false)}>Depois</button>
          </div>
        </>
      ) : (
        <>
          <p><strong>Pronto para uso offline.</strong> O app já funciona sem internet.</p>
          <div className="pwa-acoes">
            <button type="button" className="pwa-btn pwa-btn-sec" onClick={() => setOfflineReady(false)}>OK</button>
          </div>
        </>
      )}
    </div>
  )
}