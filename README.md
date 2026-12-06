# Lavanda — Todo List

Aplicação web para organizar tarefas por categoria. Resolve o problema de ter pendências espalhadas: o usuário cadastra tarefas com título, descrição, categoria e data de vencimento, marca como concluídas, filtra por status e categoria e vê num painel quantas estão pendentes, concluídas e atrasadas.

O projeto é uma stack completa em containers (nginx, front, back, banco e monitoramento), com ambientes de desenvolvimento e produção, pipeline de CI/CD no GitHub Actions e imagens publicadas no GHCR.

## Sumário

1. [Equipe](#1-equipe)
2. [Endereços](#2-endereços)
3. [Arquitetura](#3-arquitetura)
4. [Tecnologias e versões](#4-tecnologias-e-versões)
5. [Pré-requisitos](#5-pré-requisitos)
6. [Como rodar em desenvolvimento](#6-como-rodar-em-desenvolvimento)
7. [Variáveis de ambiente](#7-variáveis-de-ambiente)
8. [Como rodar em produção](#8-como-rodar-em-produção)
9. [Pipeline de CI/CD](#9-pipeline-de-cicd)
10. [Testes](#10-testes)
11. [Deploy](#11-deploy)
12. [Monitoramento](#12-monitoramento)
13. [Decisões técnicas](#13-decisões-técnicas)
14. [Problemas encontrados](#14-problemas-encontrados)
15. [Custos e limpeza](#15-custos-e-limpeza)
16. [Contribuição de cada integrante](#16-contribuição-de-cada-integrante)

---

## 1. Equipe

O grupo tem duas pessoas.

| Integrante | Camada sob responsabilidade |
|---|---|
| Catarina Silva (`Catarina-YU`) | Front-end (Next.js) |
| Rubens Lira (`Rubens-Lira`) | Back-end (API Node.js e modelo de dados) |

Rubens Lira e Catarina Silva ficaram responsáveis por toda a infraestrutura (Dockerfiles, Compose, nginx, pipeline, monitoramento e deploy).

## 2. Endereços

| Recurso | Endereço |
|---|---|
| Aplicação (HTTPS) | `https://aso-project.duckdns.org` |
| Painel de monitoramento (Grafana, exige login) | `https://aso-project.duckdns.org/grafana/` |
| Healthcheck da API | `https://aso-project.duckdns.org/api/health` |
| Repositório | <https://github.com/Catarina-YU/Final_Project-ASO> |

Em desenvolvimento: aplicação em <http://localhost:8080> e Grafana em <http://localhost:8080/grafana/>.

## 3. Arquitetura

O nginx é a **única porta pública**. Os demais serviços só conversam pela rede interna do Compose. O banco fica numa rede separada, sem acesso de fora.

```mermaid
flowchart LR
    user([Usuário]) -->|HTTP e HTTPS| nginx

    subgraph edge[Rede edge]
        nginx -->|"/"| front[front<br/>Next.js]
        nginx -->|"/api/"| back[back<br/>Express]
        nginx -->|"/grafana/"| grafana[Grafana]
        prometheus[Prometheus] -->|"back:9464"| back
        prometheus --> exporter[nginx-exporter]
        exporter -->|"nginx:8081/stub_status"| nginx
        grafana --> prometheus
        certbot[certbot<br/>Let's Encrypt] -.->|"certificado e desafio ACME"| nginx
    end

    subgraph data[Rede data interna]
        back --> db[(PostgreSQL)]
    end
```

| Serviço | Função |
|---|---|
| `nginx` | Proxy reverso e única porta pública. Roteia `/` para o front, `/api/` para o back (removendo o prefixo `/api`) e `/grafana/` para o Grafana. Expõe `/stub_status` só na rede interna. |
| `front` | Interface em Next.js (dashboard, tarefas e categorias). O navegador chama a API em `/api`, mesma origem, sem CORS. |
| `back` | API REST (`/task`, `/type`, `/api/health`). Também serve métricas Prometheus numa porta interna (9464), fora do nginx. |
| `db` | PostgreSQL com volume nomeado para persistência. Só alcançável pelo back. |
| `prometheus` | Coleta métricas do back, do nginx (via exporter) e de si mesmo. |
| `nginx-exporter` | Converte o `stub_status` do nginx para o formato do Prometheus. |
| `grafana` | Painéis. Datasource e dashboard já vêm provisionados. Exige login. |
| `certbot` (só produção) | Emite o certificado Let's Encrypt (desafio HTTP-01 por webroot) e tenta renová-lo a cada 12 horas. Roda com o mesmo usuário (UID 101) do nginx. |
| `seed` (só dev) | Insere dados de exemplo no banco e termina. |

## 4. Tecnologias e versões

| Camada | Tecnologia | Versão |
|---|---|---|
| Front | Next.js (App Router) | 16.5.0 |
| Front | React | 19.3.1 |
| Front | Tailwind CSS | 4.3.3 |
| Front | TypeScript | 5.x |
| Back | Express | 5.3.x |
| Back | Sequelize (+ sequelize-typescript) | 6.37.x |
| Back | TypeScript | 7.0.x |
| Back | prom-client | 15.1.x |
| Back | pnpm | 11.20.0 |
| Runtime (imagens de front e back) | Node.js `node:24.23.0-alpine3.24` | 24.23.0 |
| Banco | `postgres:17.12-alpine3.24` | 17.12 |
| Proxy | `nginxinc/nginx-unprivileged:1.31.7-alpine3.24` | 1.31.7 |
| Monitoramento | `prom/prometheus` | v3.16.0 |
| Monitoramento | `grafana/grafana` | 12.4.16 |
| Monitoramento | `nginx/nginx-prometheus-exporter` | 1.5.4 |
| HTTPS | `certbot/certbot` (Let's Encrypt) | v5.10.0 |
| Orquestração | Docker Compose | v2 |
| CI/CD | GitHub Actions + GHCR | — |

Nenhuma imagem usa a tag `latest` como base.

## 5. Pré-requisitos

- **Git**.
- **Docker** com **Compose v2** (`docker compose version`). No Windows: Docker Desktop com **WSL2** habilitado.
- Opcionais, para rodar o smoke test fora do Docker: `bash`, `curl` e `jq`.
- Opcional, para rodar lint e build do front fora do Docker: Node.js 24.

## 6. Como rodar em desenvolvimento

1. Clone o repositório:
   ```bash
   git clone https://github.com/Catarina-YU/Final_Project-ASO.git
   cd Final_Project-ASO
   ```
2. Crie o `.env` a partir do exemplo:
   ```bash
   cp .env.example .env
   ```
   No PowerShell: `Copy-Item .env.example .env`.
3. Abra o `.env` e preencha **`DB_PASSWORD`** e **`GRAFANA_ADMIN_PASSWORD`** com senhas suas. O resto pode ficar como está. Se alguma porta já estiver em uso na sua máquina, troque o valor correspondente no `.env`.
4. Suba tudo:
   ```bash
   docker compose up --build -d
   ```
5. Aguarde os serviços ficarem saudáveis (na primeira vez o Grafana leva cerca de 30 segundos):
   ```bash
   docker compose ps
   ```
   Você deve ver `db`, `back`, `front`, `nginx`, `prometheus` e `grafana` como `healthy`, e `seed` como `Exited (0)`.
6. Acesse:

   | O quê | Onde |
   |---|---|
   | Aplicação | <http://localhost:8080> |
   | Healthcheck da API | <http://localhost:8080/api/health> (responde `{"status":"ok"}`) |
   | Grafana | <http://localhost:8080/grafana/> (usuário e senha do `.env`) |
   | Prometheus (debug) | <http://localhost:9090> |

   A aplicação já abre com 4 tarefas e 3 categorias de exemplo (uma delas atrasada), criadas pelo serviço `seed`.

**Desenvolvimento ao vivo:** o código de `backend/src` e `frontend/` é montado por volume. Editar um arquivo atualiza o serviço sem reconstruir a imagem (o back reinicia sozinho e o front recarrega).

**Comandos úteis**

```bash
docker compose logs -f back      # logs de um serviço
docker compose down              # para tudo, mantém os dados
docker compose down -v           # para tudo e apaga os volumes (banco e Grafana)
```

> Se você alterar `package.json` do front, recrie o volume de dependências: `docker compose down -v && docker compose up --build -d`.

## 7. Variáveis de ambiente

Crie o `.env` na raiz com `cp .env.example .env`. O `.env` **não vai para o Git** (está no `.gitignore`); só o `.env.example`, sem valores reais, é versionado.

| Variável | Função | Exemplo |
|---|---|---|
| `DB_NAME` | Nome do banco | `aso` |
| `DB_USER` | Usuário do banco | `aso` |
| `DB_PASSWORD` | Senha do banco. **Obrigatória.** | *(defina a sua)* |
| `GRAFANA_ADMIN_USER` | Usuário administrador do Grafana | `admin` |
| `GRAFANA_ADMIN_PASSWORD` | Senha do Grafana. **Obrigatória.** | *(defina a sua)* |
| `GRAFANA_ROOT_URL` | URL pública do Grafana. Em dev pode ficar vazia. Em produção é **obrigatória**. | `https://seu-dominio/grafana/` |
| `DOMAIN` | Domínio público, sem `https://`. Só produção; ativa o modo HTTPS quando há certificado. | `meuapp.duckdns.org` |
| `LETSENCRYPT_EMAIL` | E-mail para avisos de expiração do certificado. Só produção. | `voce@exemplo.com` |
| `LETSENCRYPT_STAGING` | `1` usa o ambiente de testes da Let's Encrypt (certificado não confiável, sem limite de tentativas). | `0` |
| `LETSENCRYPT_FORCE` | `1` força nova emissão (ex.: trocar o certificado de teste pelo real). | `0` |
| `GHCR_OWNER` | Dono do repositório no GitHub, em minúsculas (prefixo das imagens). Só produção. | `catarina-yu` |
| `IMAGE_TAG` | Tag das imagens a usar. Só produção. | `latest` ou o sha do commit |
| `NGINX_PORT` | Porta local do nginx (dev) | `8080` |
| `API_DEBUG_PORT` | Porta local de depuração da API (dev) | `3000` |
| `FRONT_DEBUG_PORT` | Porta local de depuração do front (dev) | `3001` |
| `DB_DEBUG_PORT` | Porta local de depuração do banco (dev) | `5432` |
| `PROMETHEUS_DEBUG_PORT` | Porta local de depuração do Prometheus (dev) | `9090` |

As portas de depuração só abrem em `127.0.0.1`.

## 8. Como rodar em produção

O arquivo é o `compose.prod.yaml`. Diferenças em relação ao desenvolvimento:

| | Desenvolvimento (`compose.yaml`) | Produção (`compose.prod.yaml`) |
|---|---|---|
| Imagens | Construídas localmente (`build`) | Baixadas do GHCR (sem `build`) |
| Código | Montado por volume | Embutido na imagem |
| Portas | Nginx e depuração, só em `127.0.0.1` | **Só o nginx** (80, que redireciona, e 443 com HTTPS) |
| HTTPS | Não (HTTP em `localhost`) | Sim, com certificado Let's Encrypt |
| Banco | Porta de depuração aberta localmente | Sem porta; rede interna isolada |
| Dados de exemplo | Sim (`seed`) | Não |
| Reinício | Manual | `restart: unless-stopped` |

No servidor, com o `.env` preenchido (incluindo `GHCR_OWNER`, `IMAGE_TAG`, `GRAFANA_ROOT_URL`, `DOMAIN` e `LETSENCRYPT_EMAIL`):

```bash
docker compose -f compose.prod.yaml pull
docker compose -f compose.prod.yaml up -d --wait
```

**Primeira instalação: emitir o certificado HTTPS** (uma única vez, com o domínio já apontando para o IP do servidor e as portas 80 e 443 abertas). Sem certificado, o nginx sobe em HTTP e já serve o desafio da Let's Encrypt; depois da emissão ele passa a servir HTTPS e redireciona HTTP para HTTPS.

```bash
# 1) (recomendado) teste primeiro no ambiente de testes: coloque LETSENCRYPT_STAGING=1 no .env
docker compose -f compose.prod.yaml run --rm certbot issue
# 2) quando funcionar, volte LETSENCRYPT_STAGING=0 e LETSENCRYPT_FORCE=1 e emita o certificado real
docker compose -f compose.prod.yaml run --rm certbot issue
# 3) reinicie o nginx para ele passar ao modo HTTPS
docker compose -f compose.prod.yaml restart nginx
```

Depois disso volte `LETSENCRYPT_FORCE=0`. A renovação é automática: o serviço `certbot` tenta a cada 12 horas (só renova perto do vencimento) e o nginx recarrega o certificado a cada 6 horas.

Se as imagens estiverem privadas no GHCR, faça login antes: `echo <TOKEN> | docker login ghcr.io -u <USUARIO> --password-stdin` (token com permissão `read:packages`).

## 9. Pipeline de CI/CD

Arquivo: [`.github/workflows/ci-cd.yml`](.github/workflows/ci-cd.yml). Dispara em **push na `main`** e em **pull requests**. Se qualquer etapa falhar, as seguintes não rodam.

| Etapa | O que faz | Quando |
|---|---|---|
| Testes do back | Sobe um Postgres descartável, compila o TypeScript e roda os testes de integração da API. | Sempre |
| Lint e build do front | `npm ci`, `npm run lint` e `npm run build`. | Sempre |
| Build e push | Constrói as 6 imagens (`aso-backend`, `aso-frontend`, `aso-nginx`, `aso-prometheus`, `aso-grafana`, `aso-certbot`) e publica no GHCR com a tag do commit (sha). Na `main` publica também `latest`. | Depois das duas etapas acima |
| Teste de integração | Sobe a stack de produção (`compose.prod.yaml`) com as imagens recém-publicadas e roda o `scripts/smoke-test.sh`: `/api/health`, gravação e leitura de categoria e tarefa no banco pela API, front, Grafana exigindo login e `/api/metrics` não público. Confere também que o Prometheus coleta os 3 alvos e testa o nginx em **modo HTTPS** com um certificado autoassinado gerado no job (redirecionamento 301 de HTTP para HTTPS, API por HTTPS e cabeçalho HSTS). | Depois do build e push |
| Deploy | Entra por SSH na VM, envia o `compose.prod.yaml`, faz `pull` e `up -d --wait` com a tag do commit. | Só em push na `main` e com a variável `DEPLOY_ENABLED=true` |
| Teste pós-deploy | Roda o mesmo `smoke-test.sh` na URL pública e confere que HTTP redireciona para HTTPS. | Depois do deploy |

Os segredos ficam somente em *GitHub Secrets*; nenhum valor sensível está no repositório.

## 10. Testes

**Testes do back** (6 testes de integração da API contra um Postgres real: health, ciclo completo de categorias e de tarefas, gravação do vencimento, erros 400 e 404). Com a stack de desenvolvimento no ar:

```bash
docker compose run --rm -v "$(pwd)/backend/tests:/app/tests" back \
  node --import tsx --test "tests/**/*.test.ts"
```

No PowerShell, troque `$(pwd)` por `${PWD}`. Resultado esperado: `pass 6`, `fail 0`.

**Front:**

```bash
cd frontend && npm ci && npm run lint && npm run build
```

**Smoke test** (o mesmo da pipeline; precisa de `bash`, `curl` e `jq`):

```bash
bash scripts/smoke-test.sh http://localhost:8080
```

Ele grava e lê dados pela API e remove o que criou ao final. Termina com código diferente de zero se qualquer verificação falhar.

## 11. Deploy

**Onde está hospedado:** AWS EC2, região Ohio (`us-east-2`), instância `t3.small` (2 vCPU, 2 GiB), Ubuntu Server 26.04 LTS, disco gp3 de 20 GiB e IP elástico `16.58.166.59`. Domínio: `aso-project.duckdns.org` (DuckDNS). Primeiro deploy em 06/12/2026.

**Modelo adotado:** VM Linux com Docker. O workflow entra por SSH e executa `docker compose pull` e `up -d`.

**Configuração do servidor** (feita com o script [`scripts/setup-vm.sh`](scripts/setup-vm.sh); o deploy usa uma chave SSH própria, separada da chave de administração da VM):

- [x] Usuário comum com `sudo` e login **somente por chave SSH**.
- [x] Em `/etc/ssh/sshd_config.d/99-aso.conf`: `PermitRootLogin no` e `PasswordAuthentication no`.
- [x] Firewall liberando **apenas as portas 22, 80 e 443**.
- [x] Docker e Compose v2 instalados; o usuário do deploy no grupo `docker`.
- [x] Pasta `~/aso` com um `.env` próprio (mesmo formato do `.env.example`) e permissão `600`.
- [x] Domínio ou subdomínio apontando para o IP fixo da VM.

**HTTPS e certificado:** o certificado é da Let's Encrypt, emitido pelo serviço `certbot` pelo desafio HTTP-01 (webroot compartilhado com o nginx). Os arquivos ficam no volume Docker `letsencrypt` (`/etc/letsencrypt`), e os do desafio no volume `certbot-www`. O nginx escolhe o modo ao iniciar: com certificado para `DOMAIN`, escuta em HTTPS (443) com TLS 1.2 e 1.3, HTTP/2 e HSTS, e responde `301` para `https://DOMAIN` em qualquer requisição HTTP (exceto o desafio ACME); sem certificado, serve só HTTP (necessário na primeira emissão). Os passos da emissão estão na seção 8. A renovação é automática (certbot a cada 12 h, recarga do nginx a cada 6 h).

**Emissão:** em 06/12/2026, primeiro no ambiente de testes (`LETSENCRYPT_STAGING=1`) e depois o certificado real, válido até 06/03/2027. Resultado de `curl -I http://aso-project.duckdns.org`: `HTTP/1.1 301 Moved Permanently` com `Location: https://aso-project.duckdns.org/`.

**Configuração no GitHub** (somente os nomes):

| Tipo | Nome | Para quê |
|---|---|---|
| Secret | `DEPLOY_HOST` | Endereço da VM |
| Secret | `DEPLOY_USER` | Usuário do SSH |
| Secret | `DEPLOY_SSH_KEY` | Chave privada do deploy |
| Variable | `PUBLIC_URL` | URL pública usada no teste pós-deploy |
| Variable | `DEPLOY_ENABLED` | `true` liga o deploy e o teste pós-deploy |

O login no GHCR dentro da VM usa o token temporário do próprio job (`GITHUB_TOKEN`), então não há token de pacote guardado.

Em **Settings > Actions > General**, as permissões do workflow precisam estar em *Read and write* para a publicação das imagens.

## 12. Monitoramento

**O que é coletado**

- **API (back):** requisições por rota, método e status, duração (histograma, usado para a latência p95), memória do processo e atraso do event loop.
- **Nginx:** conexões ativas, lendo, escrevendo e ociosas, e total de requisições.
- **Disponibilidade:** o estado `up` de cada alvo.

**Como acessar**

- **Grafana:** `/grafana/` (em dev, <http://localhost:8080/grafana/>). Usuário e senha vêm do `.env`; não há acesso anônimo nem cadastro. Abra o dashboard **ASO – Visão geral**, com 12 painéis.
- **Prometheus:** não é exposto em produção. Para consultar, rode no servidor:
  ```bash
  docker compose -f compose.prod.yaml exec prometheus wget -qO- http://127.0.0.1:9090/api/v1/targets
  ```
  Em desenvolvimento, abra <http://localhost:9090/targets>; os alvos `back`, `nginx` e `prometheus` devem estar **UP**.
- **Métricas do back:** ficam numa porta interna (9464) que não é publicada nem passa pelo nginx; `/api/metrics` responde 404.

## 13. Decisões técnicas

- **Nginx como única porta pública e rota `/api` na mesma origem.** A API não envia cabeçalhos CORS; servir front e API pela mesma origem elimina o problema e deixa uma só porta exposta.
- **Imagens `alpine` com versão exata e usuário comum.** Imagens pequenas, reproduzíveis e sem root. O nginx usa `nginx-unprivileged`.
- **Build em múltiplos estágios.** Back sem pnpm e sem dependências de desenvolvimento na imagem final; front com saída `standalone` do Next.js.
- **Um `Dockerfile` com alvos `dev` e produção.** Mesma base nos dois ambientes; em dev o código vem por volume.
- **Rede `data` interna para o banco.** Só o back o alcança, e ele não tem saída para a internet.
- **Nginx resolve `front` e `back` por nome a cada requisição.** Assim, recriar só um serviço num deploy não deixa o nginx com IP antigo.
- **TLS terminado no próprio nginx, com Let's Encrypt e desafio HTTP-01.** Certificado gratuito, válido e renovável sem expor porta extra nem depender de DNS de provedor. O certbot roda com o mesmo UID (101) do nginx, então as chaves ficam legíveis pelo nginx sem relaxar permissões e sem executar nada como root.
- **Dois modos no nginx (HTTP e HTTPS) escolhidos na subida.** Resolve o ovo e a galinha da primeira emissão (o nginx precisa estar no ar para o desafio, mas só tem certificado depois) e mantém a mesma imagem em dev, CI e produção.
- **Métricas do back em porta separada.** Garante que não saiam pelo nginx, sem depender de regra de bloqueio.
- **Integração testada com as imagens que vão para produção.** A pipeline publica e depois sobe exatamente essas imagens; o deploy reutiliza a mesma tag.
- **Prometheus e Grafana em imagens próprias com configuração embutida.** Em produção não há `build` nem arquivos para copiar para o servidor.

**O que faríamos diferente**

- Usar *migrations* em vez de `sequelize.sync()` na subida da API (que também causou uma corrida nos testes).
- Banco gerenciado ou backups agendados do volume do Postgres.
- Adicionar `cAdvisor` e `postgres_exporter` ao monitoramento e alertas no Grafana.
- Guardar segredos em um gerenciador de segredos em vez de um `.env` na VM.
- Fixar as imagens por *digest* e adicionar varredura de vulnerabilidades na pipeline.

## 14. Problemas encontrados

1. **O navegador bloqueava as chamadas do front à API (CORS).** A API não envia `Access-Control-Allow-Origin`. Solução: o front passou a chamar `/api` na mesma origem; em dev um *rewrite* do Next encaminhava, e na stack o nginx faz esse papel.
2. **Erros 404 ao concluir e editar tarefas.** Os verbos HTTP do back (`PUT` e `PATCH`) não batiam com os que o front usava. Descobrimos lendo as rotas registradas no container e alinhamos o front; depois o back foi padronizado em `PATCH`.
3. **A data de vencimento nunca era salva.** O controller lia `duedate` (minúsculo) do corpo, mas o campo do modelo é `dueDate`, então o Sequelize ignorava o valor. Corrigido no back.
4. **O front não atualizava ao editar arquivos dentro do Docker no Windows.** O volume montado não avisa o Next sobre mudanças. Solução: ligar a verificação periódica de arquivos (`watchOptions.pollIntervalMs`) apenas no container de desenvolvimento, por variável de ambiente.
5. **Os testes do back falhavam no CI com `duplicate key value violates unique constraint "pg_type_typname_nsp_index"`.** O teste e a própria API criavam as tabelas ao mesmo tempo num banco vazio. Não aparecia localmente porque o banco já tinha as tabelas. Solução: o teste passou a só esperar as tabelas existirem. Reproduzimos o erro com um Postgres novo antes de corrigir.
6. **Risco de o nginx ficar apontando para o IP antigo de um serviço recriado.** O nginx resolve nomes só na inicialização. Solução: resolver pelo DNS do Docker a cada requisição.
7. **A pipeline não aparecia na aba Actions logo após o primeiro push.** Foi preciso conferir as permissões em *Settings > Actions* e disparar uma nova execução.
8. **O DuckDNS apontou o domínio para o IP errado.** Ao criar o subdomínio, o serviço preencheu sozinho o IP da máquina de quem cadastrou, e não o da VM. Solução: trocar manualmente pelo IP elástico e confirmar com `nslookup` antes de emitir o certificado.
9. **`sudo` pedia senha ao usuário de deploy.** O usuário foi criado sem senha (login só por chave), então comandos administrativos remotos falhavam com "A terminal is required". Solução: o deploy só usa Docker (grupo `docker`, sem `sudo`), e a administração é feita pelo usuário padrão da AMI, que tem `sudo` sem senha.
10. **O primeiro Teste pós-deploy falhou de propósito.** Ele exige HTTPS, mas o certificado só pode ser emitido depois que os containers sobem. Solução: deploy em HTTP, emissão do certificado de teste e depois do real, e nova execução do job, que passou.

## 15. Custos e limpeza

**O que consome recursos** (em um provedor de nuvem com VM): a instância em execução, o IPv4 público (a AWS cobra por hora, mesmo associado a uma instância), o disco da VM e seus *snapshots*, e a transferência de dados. O GHCR e o GitHub Actions têm cotas gratuitas generosas para repositórios públicos.

**Custos deste projeto:** instância `t3.small` a cerca de US$ 0,02 por hora (uns US$ 15 por mês), mais o IPv4 e o disco. A conta AWS está no plano gratuito, com créditos de US$ 100 a US$ 120 válidos por 6 meses, e nesse plano não há cobrança além dos créditos. O domínio no DuckDNS e o certificado da Let's Encrypt são gratuitos. Parar a instância quando não for usada reduz o gasto.

**Alerta de gasto:** foi criado um orçamento mensal de US$ 5,00 no AWS Budgets, com aviso por e-mail. Em outro provedor, confira as condições gratuitas e os créditos vigentes e configure um alerta equivalente antes de criar recursos.

**Como desligar tudo ao final da avaliação**

1. Na VM, parar os containers e apagar os dados:
   ```bash
   docker compose -f compose.prod.yaml down -v
   ```
2. No provedor: encerrar/excluir a instância, liberar o IP fixo, excluir discos e *snapshots* que sobrarem e remover regras de firewall e pares de chaves criados para o projeto.
3. Remover o registro de DNS do domínio ou subdomínio.
4. No GitHub: apagar os *secrets* e as *variables* de deploy e, se quiser, os pacotes do GHCR.
5. Conferir no painel de cobrança do provedor que não há recursos ativos.

Nunca versione chaves, tokens ou o `.env`.

## 16. Contribuição de cada integrante

| Integrante | Contribuição |
|---|---|
| Catarina Silva | **Front-end:** dashboard com resumo, gerenciamento de tarefas (CRUD, conclusão, filtros e pesquisa) e de categorias, camada de serviços e hooks para a API, tratamento de erros e estados de carregamento, tema responsivo. **Infraestrutura:** Dockerfiles (front e nginx) e ajustes no do back, `compose.yaml` e `compose.prod.yaml`, nginx como proxy reverso, seed de dados de exemplo, rota `/api/health`, testes de integração do back e smoke test, pipeline no GitHub Actions, Prometheus e Grafana (métricas no back, dashboard) e documentação. |
| Rubens-Lira | **Back-end:** API REST em Node.js, TypeScript, Express e Sequelize (rotas `/task` e `/type`), modelos e criação das tabelas no PostgreSQL, Dockerfile original do back e a inclusão do back no repositório. **Infraestrutura**, pipeline, monitoramento, deploy e documentação, em conjunto com a Catarina. |

Os commits do repositório (`git shortlog -sn`) registram a autoria do código. A infraestrutura foi construída e configurada em conjunto.
