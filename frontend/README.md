# SmartPrint - Front-end

App web de comandas (React + Vite + Tailwind). Roda no navegador, sem instalação no cliente.

## Executar

```bash
bun install      # ou npm install
bun run dev
```

Copie `.env.example` para `.env` para configurar as URLs.

| Variável         | Padrão                   | Uso                                                        |
| ---------------- | ------------------------ | ---------------------------------------------------------- |
| `VITE_API_URL`   | (vazio)                  | Backend de comandas (ex.: `http://localhost:3333`). |
| `VITE_LOGIN_API_URL` | `http://localhost:3333/api/auth/login` | Endpoint de autenticação. |
| `VITE_ESP32_URL` | `http://smartprint.local` | ESP32 (status, conexão e impressão)                        |

## Estrutura

```
src/
  pages/                 telas conectadas às rotas
  App.jsx                configuração das rotas
  config.js              URLs e constantes (taxa de serviço)
  hooks/                 useComandas, useStatusImpressora
  services/
    comandas.js          escolhe o adaptador (HTTP ou local)
    comandasHttp.js      adaptador do backend
    comandasLocal.js     adaptador localStorage (sem backend)
    impressora.js        chamadas HTTP ao ESP32
  utils/                 formatação e cálculo de totais
  elements/              componentes de tela
```

Trocar `localStorage` pelo backend não exige mudança nos componentes: basta definir `VITE_API_URL`.

## Rotas

| Caminho      | Tela |
| ------------ | ---- |
| `/`          | Landing page (a implementar) |
| `/comandas`  | Comandas |
| `/admin`     | Administração (a implementar) |
| `/cozinha`   | Cozinha (a implementar) |

## Modelo de dados

```json
{
  "id": "uuid",
  "mesa": "12",
  "cliente": "Maria",
  "status": "aberta | encerrada",
  "abertaEm": "2026-10-26T15:30:00.000Z",
  "encerradaEm": null,
  "itens": [
    {
      "id": "uuid",
      "nome": "Suco natural",
      "quantidade": 2,
      "precoUnitario": 9.9,
      "observacao": "Morango",
      "enviadoCozinha": false
    }
  ]
}
```

O subtotal, a taxa de serviço e o total são calculados no front-end (`utils/comanda.js`). O backend deve recalculá-los ao validar.

## Contrato do backend (`VITE_API_URL`)

Todas as rotas ficam sob `/api` (ex.: `GET {VITE_API_URL}/api/comandas`). Erros respondem com status HTTP 4xx/5xx e `{ "erro": "..." }`. A implementação está em `../backend`.

| Método | Rota                                 | Corpo                                          | Resposta                          |
| ------ | ------------------------------------ | ---------------------------------------------- | --------------------------------- |
| GET    | `/comandas?status=aberta`            | -                                              | `Comanda[]`                       |
| POST   | `/comandas`                          | `{ mesa, cliente }`                            | `Comanda`                         |
| POST   | `/comandas/:id/itens`                | `{ nome, quantidade, precoUnitario, observacao }` | `Comanda` atualizada           |
| DELETE | `/comandas/:id/itens/:itemId`        | -                                              | `Comanda` atualizada              |
| POST   | `/comandas/:id/enviar-cozinha`       | -                                              | `{ comanda, itensEnviados }`      |
| POST   | `/comandas/:id/encerrar`             | -                                              | `Comanda` (status `encerrada`)    |

`enviar-cozinha` marca os itens pendentes como enviados e devolve quais foram (base do cupom da cozinha).

## Contrato do ESP32 (`VITE_ESP32_URL`)

| Método | Rota       | Corpo                                  | Resposta                        |
| ------ | ---------- | -------------------------------------- | ------------------------------- |
| GET    | `/status`  | -                                      | `{ "impressora": true/false }`  |
| POST   | `/connect` | -                                      | 200 quando a impressora conecta |
| POST   | `/print`   | bytes ESC/POS (`application/octet-stream`) | 200 quando repassado         |

O ESP32 precisa enviar os cabeçalhos CORS (`Access-Control-Allow-Origin`, `Access-Control-Allow-Methods`, `Access-Control-Allow-Headers`) e responder ao `OPTIONS`.
