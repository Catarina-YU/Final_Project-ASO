# ASO API



API backend em Node.js, TypeScript, Express e Sequelize com PostgreSQL.



## Pré-requisitos



### Execução local

- Node.js 24.x

- pnpm 11.x (via corepack enable)

- PostgreSQL 17 (ou compatível) em execução



### Execução com Docker

- Docker e Docker Compose (v2+)



---



## Comandos — Localmente (pnpm)



### Instalar dependências

pnpm install



### Desenvolvimento (nodemon + tsx)

pnpm dev



### Build (tsc para ./dist)

pnpm build



### Produção (node em ./dist)

pnpm start



---



## Comandos — Docker Compose



### Subir PostgreSQL e API (com build)

docker compose up --build -d



### Ver status dos containers

docker compose ps



### Acompanhar logs da API

docker compose logs -f api



### Acompanhar logs do PostgreSQL

docker compose logs -f db



### Parar e remover containers

docker compose down



### Parar, remover containers e apagar volume de dados (pgdata)

docker compose down -v