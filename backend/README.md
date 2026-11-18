# SmartPrint - Backend

API REST de comandas em Node.js + Express 5, com SQLite via Sequelize 6.

## Executar

```bash
cp .env.example .env     # ajuste se necessário
npm install
npm run dev              # http://localhost:3333
npm test                 # testes de integração (banco em memória)
```

O arquivo do banco é criado em `data/smartprint.sqlite` (fora do git). As tabelas são criadas na primeira execução (`sequelize.sync()`).

Na primeira inicialização, são cadastrados três usuários no banco (senhas armazenadas com hash):

| Perfil | Usuário | E-mail | Senha inicial |
| ------ | ------- | ------ | ------------- |
| Administrador | `admin` | `admin@smartprint.com` | `admin123` |
| Gerente | `gerente` | `gerente@smartprint.com` | `gerente123` |
| Operacional | `operacional` | `operacional@smartprint.com` | `oper123` |

O cadastro inicial é idempotente: não sobrescreve contas já existentes. O login é feito por `POST /api/auth/login` com `{ "usuario": "admin", "senha": "admin123" }`; pode-se informar usuário ou e-mail. A resposta inclui o nome e o perfil.

## Estrutura

```
src/
  config/       env.js, database.js (SQLite + WAL)
  models/       Comanda, ItemComanda e associações
  schemas/      validação das entradas
  services/     regras de negócio e transações
  controllers/  adaptação HTTP
  routes/       rotas Express
  utils/        HttpError
test/           testes com node:test
```

## Endpoints

| Método | Rota                                  | Corpo                                             | Resposta                       |
| ------ | ------------------------------------- | ------------------------------------------------- | ------------------------------ |
| GET    | `/api/health`                         | -                                                 | `{ status: "ok" }`             |
| POST   | `/api/auth/login`                     | `{ usuario, senha }`                           | `{ nome, perfil }`             |
| GET    | `/api/comandas?status=aberta`         | -                                                 | `Comanda[]`                    |
| POST   | `/api/comandas`                       | `{ mesa, cliente }`                               | 201 `Comanda`                  |
| POST   | `/api/comandas/:id/itens`             | `{ nome, quantidade, precoUnitario, observacao? }` | 201 `Comanda`                 |
| DELETE | `/api/comandas/:id/itens/:itemId`     | -                                                 | `Comanda`                      |
| POST   | `/api/comandas/:id/enviar-cozinha`    | -                                                 | `{ comanda, itensEnviados }`   |
| POST   | `/api/comandas/:id/encerrar`          | -                                                 | `Comanda` (status `encerrada`) |

Erros: `400` dados inválidos, `404` não encontrado, `409` conflito de estado (comanda encerrada, sem itens pendentes, sem itens para encerrar), `500` inesperado. Corpo: `{ "erro": "mensagem" }`.

O preço é guardado em centavos (inteiro) e devolvido em reais.

## SQLite na nuvem

O Sequelize 6 fala com SQLite por arquivo local (pacote `sqlite3`). Por isso a nuvem precisa entregar um **arquivo SQLite num disco persistente**, não um serviço remoto de banco:

| Opção | Como funciona | Observação |
| ----- | ------------- | ---------- |
| **Servidor local + Litestream** | A API roda num PC/Raspberry Pi do restaurante (mesma rede do ESP32). O Litestream replica o arquivo continuamente para um storage S3 (Cloudflare R2, Backblaze B2, AWS S3) | Combina com o projeto e é praticamente grátis. Requer WAL (já ativado) |
| **VPS/PaaS com disco persistente** | Fly.io (volume), Railway (volume), Render (persistent disk) ou VPS (Hetzner, DigitalOcean) rodando a API com o arquivo no disco | Instância única. Combine com Litestream para backup |
| **Turso (libSQL)** | SQLite gerenciado, com camada gratuita | Não encontrei suporte oficial do Sequelize a libSQL; exigiria trocar de ORM (Drizzle, Kysely) |
| **Cloudflare D1** | SQLite serverless acessado por bindings de Cloudflare Workers | Não funciona com Express/Sequelize em servidor comum |

Verifique preços e limites atuais nas páginas de cada provedor antes de decidir.
