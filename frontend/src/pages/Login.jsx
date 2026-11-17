import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './Login.css'
import { CONFIG, DESTINOS, autenticar } from '../services/authConfig.js'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function lerUsuarioLembrado() {
  try { return localStorage.getItem(CONFIG.chaveUsuario) || '' } catch { return '' }
}

export default function Login() {
  const navigate = useNavigate()

  const [usuario, setUsuario] = useState(lerUsuarioLembrado)
  const [senha, setSenha] = useState('')
  const [lembrar, setLembrar] = useState(() => !!lerUsuarioLembrado())
  const [verSenha, setVerSenha] = useState(false)
  const [caps, setCaps] = useState(false)
  const [erros, setErros] = useState({})
  const [alerta, setAlerta] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const [bloqueioAte, setBloqueioAte] = useState(0)
  const [resto, setResto] = useState(0)

  const usuarioRef = useRef(null)
  const senhaRef = useRef(null)
  const falhas = useRef(0)
  const timerRedirect = useRef(null)

  /* limpa o timer de redirecionamento se a página for desmontada */
  useEffect(() => () => clearTimeout(timerRedirect.current), [])

  /* contagem regressiva do bloqueio (só UX: o bloqueio de verdade deve ser no backend) */
  useEffect(() => {
    if (!bloqueioAte) return
    const tick = () => {
      const r = Math.ceil((bloqueioAte - Date.now()) / 1000)
      if (r <= 0) {
        setBloqueioAte(0); setResto(0); falhas.current = 0
        return false
      }
      setResto(r)
      return true
    }
    tick()
    const id = setInterval(() => { if (!tick()) clearInterval(id) }, 1000)
    return () => clearInterval(id)
  }, [bloqueioAte])

  const bloqueado = resto > 0
  const alertaAtual = bloqueado
    ? { titulo: 'Muitas tentativas.', texto: `Tente novamente em ${resto} segundos.`, tipo: 'info', key: 'bloqueio' }
    : alerta

  function validar() {
    const novos = {}
    const u = usuario.trim()
    if (!u) novos.usuario = 'Informe seu usuário ou e-mail.'
    else if (u.includes('@') && !EMAIL_RE.test(u)) novos.usuario = 'Esse e-mail parece incompleto.'
    if (!senha) novos.senha = 'Informe sua senha.'
    setErros(novos)
    setAlerta(null)
    if (novos.usuario) usuarioRef.current?.focus()
    else if (novos.senha) senhaRef.current?.focus()
    return Object.keys(novos).length === 0
  }

  async function aoEnviar(e) {
    e.preventDefault()
    if (bloqueado || enviando || !validar()) return

    setEnviando(true)
    try {
      const sessao = await autenticar(usuario, senha)

      /* lembrar usuário (nunca a senha) */
      try {
        if (lembrar) localStorage.setItem(CONFIG.chaveUsuario, usuario.trim())
        else localStorage.removeItem(CONFIG.chaveUsuario)
      } catch { /* storage indisponível */ }

      /* guarda a sessão para as outras páginas lerem (nome, perfil, token) */
      try {
        sessionStorage.setItem(CONFIG.chaveSessao, JSON.stringify({
          nome: sessao.nome, perfil: sessao.perfil, token: sessao.token
        }))
      } catch { /* storage indisponível */ }

      /* redirecionamento por perfil — o destino vem SEMPRE da tabela DESTINOS (nunca de parâmetro da URL) */
      const destino = DESTINOS[sessao.perfil] || DESTINOS.padrao
      setAlerta({
        titulo: `Bem-vindo, ${sessao.nome.split(' ')[0]}!`,
        texto: `Entrando como ${destino.rotulo}…`,
        tipo: 'ok', key: Date.now()
      })
      timerRedirect.current = setTimeout(() => {
        if (destino.url.startsWith('/')) navigate(destino.url)   // rota do React Router
        else window.location.assign(destino.url)                 // URL completa
      }, CONFIG.atrasoRedirecionamentoMs)
    } catch (err) {
      setEnviando(false)
      if (err.codigo === 'REDE') {
        setAlerta({ titulo: 'Sem conexão com o servidor.', texto: 'Verifique a rede e tente de novo.', tipo: 'erro', key: Date.now() })
        return
      }
      falhas.current += 1
      setErros({ usuario: ' ', senha: ' ' })   // marca os dois campos sem repetir mensagem
      setSenha('')
      senhaRef.current?.focus()
      const restam = CONFIG.tentativasMax - falhas.current
      setAlerta({
        titulo: 'Usuário ou senha incorretos.',
        texto: restam > 0 && restam <= 2 ? `Restam ${restam} tentativa(s).` : 'Confira os dados e tente de novo.',
        tipo: 'erro', key: Date.now()
      })
      if (falhas.current >= CONFIG.tentativasMax) setBloqueioAte(Date.now() + CONFIG.bloqueioSeg * 1000)
    }
  }

  function limpaErro(campo) {
    setErros(prev => (prev[campo] ? { ...prev, [campo]: undefined } : prev))
  }

  return (
    <div className="lg">
      <header className="page-head">
        <a className="brand" href="/"><span className="brand-mark" aria-hidden="true" />SmartPrint</a>
      </header>

      <main>
        <div className="card">
          <section className="aside" aria-label="Sobre o acesso">
            <div>
              <h1>Acesso da equipe</h1>
              <p className="lead">Entre para abrir comandas, acompanhar pedidos e imprimir direto no balcão.</p>
            </div>
            <div className="perfis">
              <span className="perfis-titulo">Perfis de acesso</span>
              <ul>
                <li><b>Administrador</b> gestão completa do sistema</li>
                <li><b>Gerente</b> comandas, equipe e relatórios</li>
                <li><b>Operacional</b> abrir e fechar comandas</li>
              </ul>
            </div>
          </section>

          <section className="form-side">
            <h2>Entrar</h2>
            <p className="hint">Use o usuário ou e-mail cadastrado pelo seu gerente.</p>

            {alertaAtual && (
              <div
                key={alertaAtual.key}
                className={`alerta${alertaAtual.tipo === 'ok' ? ' ok' : ''}${alertaAtual.tipo === 'erro' ? ' tremer' : ''}`}
                role="alert"
              >
                <strong>{alertaAtual.titulo}</strong> {alertaAtual.texto}
              </div>
            )}

            <form onSubmit={aoEnviar} noValidate>
              <div className="campo">
                <label htmlFor="usuario">Usuário ou e-mail</label>
                <input
                  ref={usuarioRef}
                  id="usuario" name="usuario" type="text"
                  autoComplete="username" autoCapitalize="none" spellCheck={false}
                  value={usuario}
                  onChange={e => { setUsuario(e.target.value); limpaErro('usuario') }}
                  aria-invalid={erros.usuario ? 'true' : undefined}
                  aria-describedby="e-usuario"
                />
                <div className="erro" id="e-usuario">{erros.usuario?.trim()}</div>
              </div>

              <div className="campo">
                <label htmlFor="senha">Senha</label>
                <div className="senha-wrap">
                  <input
                    ref={senhaRef}
                    id="senha" name="senha" type={verSenha ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={senha}
                    onChange={e => { setSenha(e.target.value); limpaErro('senha') }}
                    onKeyDown={e => setCaps(e.getModifierState('CapsLock'))}
                    onKeyUp={e => setCaps(e.getModifierState('CapsLock'))}
                    onBlur={() => setCaps(false)}
                    aria-invalid={erros.senha ? 'true' : undefined}
                    aria-describedby="e-senha aviso-caps"
                  />
                  <button
                    type="button" className="ver"
                    aria-pressed={verSenha} aria-controls="senha"
                    onClick={() => { setVerSenha(v => !v); senhaRef.current?.focus() }}
                  >
                    {verSenha ? 'Ocultar' : 'Mostrar'}
                  </button>
                </div>
                {caps && <div className="aviso" id="aviso-caps">Caps Lock está ligado.</div>}
                <div className="erro" id="e-senha">{erros.senha?.trim()}</div>
              </div>

              <div className="linha">
                <label className="check">
                  <input type="checkbox" checked={lembrar} onChange={e => setLembrar(e.target.checked)} />
                  Lembrar meu usuário
                </label>
                
                <a
                  href="#"
                  onClick={e => {
                    e.preventDefault()
                    setAlerta({ titulo: 'Esqueceu a senha?', texto: 'Peça ao seu gerente para redefinir o acesso.', tipo: 'info', key: Date.now() })
                  }}
                >
                  Esqueci a senha
                </a>
              </div>

              <button className="btn" type="submit" disabled={enviando || bloqueado}>
                {bloqueado ? `Aguarde ${resto}s` : enviando ? 'Entrando…' : 'Entrar'}
              </button>
            </form>
          </section>
        </div>
      </main>

      <footer className="page-foot">SmartPrint · sistema de comandas</footer>
    </div>
  )
}