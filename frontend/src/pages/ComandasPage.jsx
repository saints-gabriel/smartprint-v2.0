import { useState } from 'react'
import { Header } from '../elements/Header.jsx'
import { NovaComanda } from '../elements/NovaComanda.jsx'
import { ComandaEditor } from '../elements/ComandaEditor.jsx'
import { ComandasAbertas } from '../elements/ComandasAbertas.jsx'
import { useComandas } from '../hooks/useComandas.js'
import {BotaoLogout} from "../elements/BotaoLogout.jsx";
import '../App.css'

function ComandasPage() {
  const {
    comandas,
    carregando,
    erro,
    limparErro,
    abrirComanda,
    adicionarItem,
    removerItem,
    enviarCozinha,
    encerrarConta,
  } = useComandas()
  const [selecionadaId, setSelecionadaId] = useState(null)

  const selecionada = comandas.find((comanda) => comanda.id === selecionadaId)

  const abrir = async (dados) => {
    const nova = await abrirComanda(dados)
    if (nova) setSelecionadaId(nova.id)
    return nova
  }

  return (
    <main className="justify-self-center p-[5%] bg-blue-600 w-screen h-fit font-[Blinker]">
      <div className="flex items-center justify-between gap-4">
      <Header />
      <BotaoLogout />
      </div>
      {erro && (
        <div role="alert" className="mt-5 flex items-center justify-between rounded-sm bg-red-100 p-3 text-red-500">
          <p>{erro}</p>
          <button type="button" onClick={limparErro} className="rounded px-2 py-1 hover:bg-red-100">
            Fechar
          </button>
        </div>
      )}
      <div className="flex gap-5">
        {selecionada ? (
          <ComandaEditor
            comanda={selecionada}
            onAdicionarItem={adicionarItem}
            onRemoverItem={removerItem}
            onEnviarCozinha={enviarCozinha}
            onEncerrarConta={async (id) => {
              const encerrada = await encerrarConta(id)
              if (encerrada) setSelecionadaId(null)
            }}
          />
        ) : (
          <NovaComanda onAbrirComanda={abrir} />
        )}
        <ComandasAbertas
          comandas={comandas}
          carregando={carregando}
          selecionadaId={selecionadaId}
          onSelecionar={setSelecionadaId}
          onNova={() => setSelecionadaId(null)}
        />
      </div>
    </main>
  )
}

export default ComandasPage
