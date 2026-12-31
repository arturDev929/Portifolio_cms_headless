# Portfólio CMS Headless

Portfólio pessoal com uma aplicação pública em React/Vite e um CMS headless
feito com Express e MySQL. O painel permite gerir projetos, artigos,
experiências e outros conteúdos sem editar o código do frontend.

## Funcionalidades

- Portfólio responsivo com projetos, artigos, competências e experiências.
- Painel administrativo em `/admin`, protegido por autenticação.
- **Editor de informações do site no admin:** nome, marca, cargo, textos do Hero
  e do “Sobre” (PT/EN), contactos, redes sociais, rodapé e SEO, sem tocar em código.
- Skeleton loaders, barra de progresso de scroll, botão “voltar ao topo”,
  scrollspy no menu e animações de entrada ao fazer scroll.
- Upload de imagens de capa JPG, PNG, GIF e WebP (até 5 MB), além de URLs.
- API REST com endpoints públicos e endpoints administrativos.

> A funcionalidade de informações do site usa a migration
> `backend/src/migrations/002_site_settings.sql`. Em bases já existentes,
> execute `npm --prefix backend run migrate` (ou aplique o ficheiro `002`).

## Estrutura do repositório

- `frontend/` — aplicação React/Vite e painel CMS.
- `backend/` — API Express, migrations e acesso à base de dados MySQL.
- `docker-compose.yml` — serviços locais de MySQL, Redis e API.
- `backend/README.md` e `frontend/README.md` — instruções específicas de cada aplicação.

## Executar localmente

Requisitos: Node.js 22 ou superior, npm e Docker com o plugin Compose.

1. Crie o ficheiro de ambiente da raiz a partir do exemplo:

   ```powershell
   Copy-Item .env.example .env
   ```

   Substitua todos os valores `replace-with-*` por valores próprios. As senhas
   de MySQL e do administrador devem ter pelo menos 16 caracteres; `JWT_SECRET`
   e `VIEW_HASH_SALT` devem ter pelo menos 32. Não partilhe nem faça commit do
   ficheiro `.env`.

2. Inicie o MySQL, Redis e a API:

   ```powershell
   docker compose up --build
   ```

   O Compose executa as migrations e os dados iniciais ao iniciar a API.

3. Noutro terminal, configure e inicie o frontend:

   ```powershell
   Copy-Item frontend\.env.example frontend\.env
   npm --prefix frontend install
   npm --prefix frontend run dev
   ```

Abra `http://localhost:5173` para o portfólio ou `http://localhost:5173/admin`
para o painel. A API local fica em `http://127.0.0.1:4000/api/v1`; a verificação
de saúde está em `/health`.

Para parar os serviços sem apagar os volumes de dados, use `docker compose down`.
Os dados do MySQL, Redis e imagens enviadas ficam em volumes. O comando
`docker compose down -v` também os remove.

## Verificações

```powershell
npm --prefix frontend run lint
npm --prefix frontend run build
npm --prefix backend test
```

## Deploy

- **Frontend (Vercel):** configure `frontend/` como Root Directory. A aplicação
  usa `https://arturback.viroslabs.com/api/v1` por padrão em produção. Se definir
  `VITE_API_URL`, use uma URL pública da API; valores `localhost` não são usados
  na build de produção.
- **Backend (Render):** configure `backend/` como Root Directory, use `npm ci`
  como Build Command e `npm start` como Start Command. Antes do primeiro deploy,
  execute `npm run migrate` e `npm run seed` contra a base de produção. Defina as
  variáveis obrigatórias conforme [`backend/.env.example`](./backend/.env.example)
  e configure o Health Check Path como `/api/v1/health`.
- **Base de dados:** o backend usa MySQL; o Render Postgres não é compatível sem
  migrar o driver e as migrations.
- **Imagens:** no Render, anexe um Persistent Disk montado em `/var/data` e
  defina `UPLOAD_DIR=/var/data/uploads`. Sem armazenamento persistente, as
  imagens enviadas podem desaparecer quando o serviço for recriado.
- **Frontend e CORS:** a origem do frontend deve estar configurada no backend;
  o código permite os domínios de produção atuais e as origens locais.

Consulte os guias do [frontend](./frontend/README.md) e do
[backend](./backend/README.md) para mais detalhes.
