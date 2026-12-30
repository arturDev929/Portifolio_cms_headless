# Portfolio CMS API

API Express/MySQL para gerir projetos, artigos, categorias, tags, experiências e competências.

## Desenvolvimento

1. Copie `backend/.env.example` para `backend/.env`.
2. Configure MySQL e, opcionalmente, Redis.
3. Execute:

```bash
npm --prefix backend run migrate
npm --prefix backend run seed
npm --prefix backend run dev
```

Com Docker:

```bash
docker compose up --build
```

## Imagens de capa

O painel aceita URLs ou uploads JPG, PNG, GIF e WebP até 5 MB. Localmente, os
ficheiros são guardados em `backend/uploads` por padrão. Em produção no Render,
anexa um Persistent Disk montado em `/var/data` ao serviço da API e define
`UPLOAD_DIR=/var/data/uploads`; sem disco persistente, os ficheiros podem ser
perdidos quando o serviço é recriado.

## API pública

- `GET /api/v1/projects`
- `GET /api/v1/projects/:slug`
- `GET /api/v1/articles`
- `GET /api/v1/articles/:slug`
- `GET /api/v1/experiences`
- `GET /api/v1/skills`
- `GET /api/v1/categories`
- `GET /api/v1/tags`
- `POST /api/v1/pages/:slug/views`
- `GET /api/v1/health`
- `GET /api/v1/uploads/:filename`

## Administração

Autentique em `POST /api/v1/auth/login` com email e password configurados em
`.env`. Todas as rotas abaixo exigem `Authorization: Bearer <token>`:

- `GET/POST/PUT/DELETE /api/v1/admin/projects/:id`
- `GET/POST/PUT/DELETE /api/v1/admin/articles/:id`
- `GET/POST/PUT/DELETE /api/v1/admin/categories/:id`
- `GET/POST/PUT/DELETE /api/v1/admin/tags/:id`
- `GET/POST/PUT/DELETE /api/v1/admin/experiences/:id`
- `GET/POST/PUT/DELETE /api/v1/admin/skills/:id`

A versão administrativa usa offsets com `page` e `limit`.
