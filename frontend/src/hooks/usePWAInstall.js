import { useCallback, useSyncExternalStore } from 'react'

const jaInstalado = () =>
  typeof window !== 'undefined' &&
  (window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true)

const ehIOS = () =>
  typeof navigator !== 'undefined' &&
  (/iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) 

let estado = { evento: null, instalado: jaInstalado() }
const ouvintes = new Set()

function atualizar(parcial) {
  estado = { ...estado, ...parcial } 
  ouvintes.forEach(fn => fn())
}

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault()             
    atualizar({ evento: e })
  })
  window.addEventListener('appinstalled', () => atualizar({ evento: null, instalado: true }))
  window.matchMedia('(display-mode: standalone)').addEventListener('change', () =>
    atualizar({ instalado: jaInstalado() })
  )
}

const assinar = fn => { ouvintes.add(fn); return () => ouvintes.delete(fn) }
const lerEstado = () => estado

export function usePWAInstall() {
  const { evento, instalado } = useSyncExternalStore(assinar, lerEstado, lerEstado)

  const instalar = useCallback(async () => {
    if (!estado.evento) return null
    estado.evento.prompt()
    const { outcome } = await estado.evento.userChoice   
    atualizar({ evento: null })                          
    return outcome
  }, [])

  return {
    podeInstalar: !!evento && !instalado,                     
    mostrarDicaIOS: ehIOS() && !instalado && !evento,       
    instalado,
    instalar
  }
}