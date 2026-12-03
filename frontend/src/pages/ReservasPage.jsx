import { useMemo, useState } from 'react'
import axios from 'axios'
import { API_URL } from '../config.js'

const MAX_PESSOAS = 12
const DIAS_ADIANTE = 60
const DIAS_FECHADO = [1]
const TURNOS = [
  { nome: 'Almoço', inicio: '11:30', fim: '14:30' },
  { nome: 'Jantar', inicio: '18:30', fim: '22:30' },
]
const AREAS = ['Salão', 'Varanda', 'Sem preferência']
const ALFABETO_CODIGO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const campoClass = 'w-full rounded-lg border-2 border-[#2b2218] bg-[#f7f1e9] px-3.5 py-3 text-[#2b2218] outline-none transition focus:border-[#C44E20] focus:ring-4 focus:ring-[#C44E20]/20 aria-[invalid=true]:border-[#8f3518]'
const labelClass = 'mb-1.5 block text-sm font-bold text-[#2b2218]'

function dataLocal(data) {
  const ano = data.getFullYear()
  const mes = String(data.getMonth() + 1).padStart(2, '0')
  const dia = String(data.getDate()).padStart(2, '0')
  return `${ano}-${mes}-${dia}`
}

function gerarCodigo() {
  const valores = crypto.getRandomValues(new Uint8Array(4))
  return `R-${Array.from(valores, (valor) => ALFABETO_CODIGO[valor % ALFABETO_CODIGO.length]).join('')}`
}

function formatarTelefone(valor) {
  const numeros = valor.replace(/\D/g, '').slice(0, 11)
  if (numeros.length > 10) return `(${numeros.slice(0, 2)}) ${numeros.slice(2, 7)}-${numeros.slice(7)}`
  if (numeros.length > 6) return `(${numeros.slice(0, 2)}) ${numeros.slice(2, 6)}-${numeros.slice(6)}`
  if (numeros.length > 2) return `(${numeros.slice(0, 2)}) ${numeros.slice(2)}`
  return numeros
}

function formatarData(valor) {
  if (!valor) return ''
  const [ano, mes, dia] = valor.split('-').map(Number)
  return new Date(ano, mes - 1, dia).toLocaleDateString('pt-BR', {
    weekday: 'short',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

function obterHorarios(data) {
  if (!data) return []
  const selecionada = new Date(`${data}T00:00:00`)
  if (DIAS_FECHADO.includes(selecionada.getDay())) return []

  const agora = new Date()
  const ehHoje = data === dataLocal(agora)
  const limite = ehHoje ? agora.getHours() * 60 + agora.getMinutes() + 60 : 0

  return TURNOS.map((turno) => {
    const [horaInicio, minutoInicio] = turno.inicio.split(':').map(Number)
    const [horaFim, minutoFim] = turno.fim.split(':').map(Number)
    const inicio = horaInicio * 60 + minutoInicio
    const fim = horaFim * 60 + minutoFim
    const horarios = []
    for (let minuto = inicio; minuto <= fim; minuto += 30) {
      if (minuto >= limite) {
        horarios.push(`${String(Math.floor(minuto / 60)).padStart(2, '0')}:${String(minuto % 60).padStart(2, '0')}`)
      }
    }
    return { ...turno, horarios }
  }).filter((turno) => turno.horarios.length > 0)
}

export default function ReservasPage() {
  const hoje = dataLocal(new Date())
  const limiteData = new Date()
  limiteData.setDate(limiteData.getDate() + DIAS_ADIANTE)
  const dataMaxima = dataLocal(limiteData)
  const [formulario, setFormulario] = useState({
    nome: '',
    telefone: '',
    data: '',
    hora: '',
    pessoas: 2,
    area: AREAS[0],
    obs: '',
  })
  const [erros, setErros] = useState({})
  const [enviando, setEnviando] = useState(false)
  const [alerta, setAlerta] = useState(null)
  const [reserva, setReserva] = useState(null)
  const turnos = useMemo(() => obterHorarios(formulario.data), [formulario.data])
  const horarios = turnos.flatMap((turno) => turno.horarios)

  function atualizar(campo, valor) {
    setFormulario((atual) => ({
      ...atual,
      [campo]: valor,
      ...(campo === 'data' ? { hora: '' } : {}),
    }))
    setErros((atuais) => ({ ...atuais, [campo]: '' }))
    setAlerta(null)
  }

  function validar() {
    const novosErros = {}
    const agora = new Date()
    if (formulario.nome.trim().length < 2) novosErros.nome = 'Informe seu nome completo.'
    const telefone = formulario.telefone.replace(/\D/g, '')
    if (telefone.length < 10 || telefone.length > 11) novosErros.telefone = 'Informe um telefone com DDD.'
    if (!formulario.data) novosErros.data = 'Escolha uma data.'
    else {
      const escolhida = new Date(`${formulario.data}T00:00:00`)
      const limite = new Date(`${dataMaxima}T23:59:59`)
      if (formulario.data < hoje || escolhida > limite) novosErros.data = 'Escolha uma data nos próximos 60 dias.'
      else if (DIAS_FECHADO.includes(escolhida.getDay())) novosErros.data = 'Não abrimos às segundas-feiras.'
    }
    if (!formulario.hora || !horarios.includes(formulario.hora)) novosErros.hora = 'Escolha um horário disponível.'
    if (!Number.isInteger(formulario.pessoas) || formulario.pessoas < 1 || formulario.pessoas > MAX_PESSOAS) {
      novosErros.pessoas = `Escolha de 1 a ${MAX_PESSOAS} pessoas.`
    }
    if (formulario.data === hoje && formulario.hora) {
      const [hora, minuto] = formulario.hora.split(':').map(Number)
      const minutosReserva = hora * 60 + minuto
      const minutosAgora = agora.getHours() * 60 + agora.getMinutes() + 60
      if (minutosReserva < minutosAgora) novosErros.hora = 'Escolha um horário com pelo menos 1 hora de antecedência.'
    }
    setErros(novosErros)
    return Object.keys(novosErros).length === 0
  }

  async function enviar(evento) {
    evento.preventDefault()
    if (enviando || reserva || !validar()) return

    setEnviando(true)
    setAlerta(null)
    try {
      const resposta = await axios.post(`${API_URL}/api/reservas`, {
        codigo: gerarCodigo(),
        nome: formulario.nome.trim(),
        telefone: formulario.telefone.trim(),
        data: formulario.data,
        hora: formulario.hora,
        pessoas: formulario.pessoas,
        area: formulario.area,
        obs: formulario.obs.trim(),
      })
      setReserva(resposta.data)
      setAlerta({ tipo: 'ok', mensagem: `Reserva confirmada, ${resposta.data.nome.split(' ')[0]}! Guarde seu código.` })
    } catch (erro) {
      setAlerta({
        tipo: 'erro',
        mensagem: erro.response?.data?.erro || 'Não foi possível enviar sua reserva. Verifique a conexão e tente novamente.',
      })
    } finally {
      setEnviando(false)
    }
  }

  function novaReserva() {
    setFormulario({ nome: '', telefone: '', data: '', hora: '', pessoas: 2, area: AREAS[0], obs: '' })
    setErros({})
    setAlerta(null)
    setReserva(null)
  }

  return (
    <div className="min-h-screen bg-[#B5BA94] font-['DM_Sans',system-ui,sans-serif] text-[#2b2218]">
      <title>Reservas · Casa Modelo</title>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@500;700;800&family=DM+Sans:wght@400;500;700&family=Courier+Prime:wght@700&display=swap" rel="stylesheet" />
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <a className="flex items-center gap-2.5 font-['Bricolage_Grotesque',system-ui,sans-serif] text-2xl font-extrabold no-underline" href="/">
          <span className="size-4 rounded bg-[#C44E20]" aria-hidden="true" />
          SmartPrint
        </a>
        <a className="text-sm font-bold underline decoration-[#C44E20] decoration-2 underline-offset-4" href="#reservar">
          Fazer reserva
        </a>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-10 pt-2 sm:px-8 sm:pt-5">
        <div className="grid overflow-hidden rounded-2xl shadow-[0_26px_50px_-28px_rgba(43,34,24,.6)] lg:grid-cols-[.8fr_1.2fr]">
          <aside className="flex flex-col justify-between gap-10 bg-[#C44E20] p-7 text-white sm:p-10 lg:p-12">
            <div>
              <p className="mb-4 font-['Courier_Prime',monospace] text-sm font-bold uppercase tracking-[.12em] text-[#E0C7A9]">Casa Modelo · reservas</p>
              <h1 className="font-['Bricolage_Grotesque',system-ui,sans-serif] text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl">
                Sua mesa, reservada em poucos passos.
              </h1>
              <p className="mt-5 text-lg leading-relaxed text-white/90">
                Escolha quando vem, quantas pessoas e seu ambiente preferido. A confirmação aparece assim que a reserva for registrada.
              </p>
            </div>
            <div>
              <h2 className="mb-3 font-['Courier_Prime',monospace] text-sm font-bold uppercase tracking-wider text-[#E0C7A9]">Horários de atendimento</h2>
              <ul className="divide-y divide-dashed divide-[#E0C7A9]/60 border-y-2 border-dashed border-[#E0C7A9]/60">
                <li className="flex justify-between gap-3 py-3"><b>Terça a domingo</b><span>11:30–14:30</span></li>
                <li className="flex justify-between gap-3 py-3"><b>Terça a domingo</b><span>18:30–22:30</span></li>
                <li className="flex justify-between gap-3 py-3"><b>Segunda-feira</b><span>Fechado</span></li>
              </ul>
              <div className="mt-6 rounded-lg border border-white/30 bg-black/10 p-4 text-sm leading-relaxed">
                Reservas para grupos de 1 a {MAX_PESSOAS} pessoas, com pelo menos 1 hora de antecedência e até 60 dias antes.
              </div>
            </div>
          </aside>

          <section id="reservar" className="bg-[#E0C7A9] p-6 sm:p-9 lg:p-10">
            <h2 className="font-['Bricolage_Grotesque',system-ui,sans-serif] text-3xl font-bold">Nova reserva</h2>
            <p className="mb-6 mt-1 text-[#58493a]">Os campos marcados com * são obrigatórios.</p>

            {alerta && (
              <div className={`mb-5 rounded-lg border-2 bg-[#f7f1e9] px-4 py-3 font-medium ${alerta.tipo === 'ok' ? 'border-[#596044] text-[#3d4828]' : 'border-[#8f3518] text-[#67280f]'}`} role={alerta.tipo === 'ok' ? 'status' : 'alert'}>
                {alerta.mensagem}
              </div>
            )}

            <form className="space-y-5" onSubmit={enviar} noValidate>
              <fieldset disabled={Boolean(reserva)} className="space-y-5 border-0 p-0 disabled:opacity-65">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className={labelClass} htmlFor="reserva-nome">Nome *</label>
                    <input className={campoClass} id="reserva-nome" autoComplete="name" maxLength={120} value={formulario.nome} onChange={(evento) => atualizar('nome', evento.target.value)} aria-invalid={Boolean(erros.nome)} aria-describedby="erro-nome" />
                    {erros.nome && <p className="mt-1 text-sm font-bold text-[#8f3518]" id="erro-nome">{erros.nome}</p>}
                  </div>
                  <div>
                    <label className={labelClass} htmlFor="reserva-telefone">Telefone / WhatsApp *</label>
                    <input className={campoClass} id="reserva-telefone" type="tel" inputMode="tel" autoComplete="tel" placeholder="(47) 99999-9999" value={formulario.telefone} onChange={(evento) => atualizar('telefone', formatarTelefone(evento.target.value))} aria-invalid={Boolean(erros.telefone)} aria-describedby="erro-telefone" />
                    {erros.telefone && <p className="mt-1 text-sm font-bold text-[#8f3518]" id="erro-telefone">{erros.telefone}</p>}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className={labelClass} htmlFor="reserva-data">Data *</label>
                    <input className={campoClass} id="reserva-data" type="date" min={hoje} max={dataMaxima} value={formulario.data} onChange={(evento) => atualizar('data', evento.target.value)} aria-invalid={Boolean(erros.data)} aria-describedby="erro-data" />
                    {erros.data && <p className="mt-1 text-sm font-bold text-[#8f3518]" id="erro-data">{erros.data}</p>}
                  </div>
                  <fieldset>
                    <legend className={labelClass}>Pessoas *</legend>
                    <div className="inline-flex h-[50px] overflow-hidden rounded-lg border-2 border-[#2b2218] bg-[#f7f1e9]">
                      <button className="w-12 bg-[#B5BA94] text-2xl font-bold hover:bg-[#C44E20] hover:text-white" type="button" aria-label="Remover uma pessoa" onClick={() => atualizar('pessoas', Math.max(1, formulario.pessoas - 1))}>−</button>
                      <output className="grid min-w-16 place-items-center font-bold" aria-live="polite">{formulario.pessoas}</output>
                      <button className="w-12 bg-[#B5BA94] text-2xl font-bold hover:bg-[#C44E20] hover:text-white" type="button" aria-label="Adicionar uma pessoa" onClick={() => atualizar('pessoas', Math.min(MAX_PESSOAS, formulario.pessoas + 1))}>+</button>
                    </div>
                    {erros.pessoas && <p className="mt-1 text-sm font-bold text-[#8f3518]">{erros.pessoas}</p>}
                  </fieldset>
                </div>

                <fieldset>
                  <legend className={labelClass}>Horário *</legend>
                  {!formulario.data ? (
                    <p className="text-sm text-[#58493a]">Escolha a data para ver os horários.</p>
                  ) : turnos.length === 0 ? (
                    <p className="text-sm text-[#8f3518]">Estamos fechados nesse dia ou não há mais horários disponíveis.</p>
                  ) : (
                    <div className="space-y-3">
                      {turnos.map((turno) => (
                        <div key={turno.nome}>
                          <p className="mb-1.5 text-sm font-medium text-[#58493a]">{turno.nome}</p>
                          <div className="flex flex-wrap gap-2">
                            {turno.horarios.map((hora) => (
                              <label key={hora} className={`cursor-pointer rounded-lg border-2 px-3 py-1.5 text-sm font-bold transition focus-within:ring-4 focus-within:ring-[#2b2218]/20 ${formulario.hora === hora ? 'border-[#C44E20] bg-[#C44E20] text-white' : 'border-[#bda98f] bg-[#f7f1e9] hover:border-[#C44E20]'}`}>
                                <input className="sr-only" type="radio" name="reserva-hora" value={hora} checked={formulario.hora === hora} onChange={() => atualizar('hora', hora)} />
                                {hora}
                              </label>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  {erros.hora && <p className="mt-1 text-sm font-bold text-[#8f3518]" role="alert">{erros.hora}</p>}
                </fieldset>

                <fieldset>
                  <legend className={labelClass}>Ambiente</legend>
                  <div className="flex flex-wrap gap-2">
                    {AREAS.map((area) => (
                      <label key={area} className={`cursor-pointer rounded-lg border-2 px-3.5 py-2 text-sm font-medium transition focus-within:ring-4 focus-within:ring-[#2b2218]/20 ${formulario.area === area ? 'border-[#C44E20] bg-[#C44E20] text-white' : 'border-[#bda98f] bg-[#f7f1e9] hover:border-[#C44E20]'}`}>
                        <input className="sr-only" type="radio" name="reserva-area" value={area} checked={formulario.area === area} onChange={() => atualizar('area', area)} />
                        {area}
                      </label>
                    ))}
                  </div>
                </fieldset>

                <div>
                  <label className={labelClass} htmlFor="reserva-obs">Observações</label>
                  <textarea className={`${campoClass} min-h-20 resize-y`} id="reserva-obs" maxLength={500} placeholder="Algum detalhe que devemos saber?" value={formulario.obs} onChange={(evento) => atualizar('obs', evento.target.value)} />
                </div>
              </fieldset>

              {reserva ? (
                <div className="space-y-3">
                  <button className="w-full rounded-lg border-2 border-[#2b2218] px-5 py-3 font-bold transition hover:bg-[#2b2218] hover:text-[#E0C7A9]" type="button" onClick={() => window.print()}>Salvar comprovante</button>
                  <button className="w-full rounded-lg px-5 py-3 font-bold text-[#2b2218] underline underline-offset-4" type="button" onClick={novaReserva}>Fazer outra reserva</button>
                </div>
              ) : (
                <button className="w-full rounded-lg border-2 border-[#C44E20] bg-[#C44E20] px-5 py-3.5 text-lg font-bold text-white transition hover:border-[#743317] hover:bg-[#743317] disabled:cursor-wait disabled:opacity-60" type="submit" disabled={enviando}>
                  {enviando ? 'Enviando…' : 'Confirmar reserva'}
                </button>
              )}
            </form>

            <aside className="mt-7 rounded-xl border-2 border-dashed border-[#bda98f] bg-[#f7f1e9] p-5 font-['Courier_Prime',monospace] text-sm" aria-label="Comprovante da reserva" aria-live="polite">
              <h3 className="text-center text-lg font-bold tracking-wide">CASA MODELO</h3>
              <p className="mb-3 text-center text-xs text-[#76634e]">COMPROVANTE DE RESERVA</p>
              <div className="space-y-1 border-y-2 border-dashed border-[#d1baa0] py-3">
                <p className="flex justify-between gap-3"><span>Nome</span><b className="text-right">{reserva?.nome || formulario.nome.trim() || '—'}</b></p>
                <p className="flex justify-between gap-3"><span>Data</span><b className="text-right">{formatarData(reserva?.data || formulario.data) || '—'}</b></p>
                <p className="flex justify-between gap-3"><span>Horário</span><b>{reserva?.hora || formulario.hora || '—'}</b></p>
                <p className="flex justify-between gap-3"><span>Pessoas</span><b>{reserva?.pessoas || formulario.pessoas}</b></p>
                <p className="flex justify-between gap-3"><span>Ambiente</span><b>{reserva?.area || formulario.area}</b></p>
                {Boolean(reserva?.obs || formulario.obs.trim()) && <p className="flex justify-between gap-3"><span>Obs.</span><b className="max-w-[65%] text-right">{reserva?.obs || formulario.obs.trim()}</b></p>}
              </div>
              <p className="mt-3 text-center text-2xl font-bold tracking-[.16em]">{reserva?.codigo || 'R-····'}</p>
              <p className="mt-1 text-center text-xs font-bold tracking-wider text-[#76634e]">{reserva ? 'RESERVA CONFIRMADA' : 'AGUARDANDO CONFIRMAÇÃO'}</p>
            </aside>
          </section>
        </div>
      </main>
      <footer className="pb-7 text-center text-sm text-[#2b2218]">SmartPrint · sistema de reservas</footer>
    </div>
  )
}
