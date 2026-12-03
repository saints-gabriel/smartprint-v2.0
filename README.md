# Smartprint

Alunos: Gabriel Martins, Jhulian, Julia, Polyana e Yasmin

## Rotas da aplicação

## Frontend

| Caminho | Acesso |
| --- | --- |
| `/` | Login |
| `/reservas` | Reservas de clientes |
| `/comandas` | Administrador, gerente e operacional |
| `/cozinha` | Administrador, operacional e cozinheiro |
| `/gerente/painel` | Administrador e gerente |
| `/caixa` | Administrador, gerente e operacional |
| Demais caminhos | Redirecionam para `/` |

## Backend

| Método | Endpoint |
| --- | --- |
| `GET` | `/api/health` |
| `POST` | `/api/auth/login` |
| `GET` | `/api/comandas?status={status}` |
| `POST` | `/api/comandas` |
| `POST` | `/api/comandas/:id/itens` |
| `DELETE` | `/api/comandas/:id/itens/:itemId` |
| `POST` | `/api/comandas/:id/enviar-cozinha` |
| `POST` | `/api/comandas/:id/encerrar` |
| `PATCH` | `/api/comandas/:id/itens/:itemId/preparo` |
| `GET` | `/api/reservas` |
| `POST` | `/api/reservas` |
