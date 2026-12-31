# Portfolio CMS API

API Express/MySQL para gerir projetos, artigos, categorias, tags, experiências,
competências e as informações globais do site (textos do Hero, Sobre, contactos,
redes sociais, rodapé e SEO).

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
ficheiros são guardados em `backend/uploads` por padrão. Para guardar as imagens
no Tigris, configura `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`,
`AWS_ENDPOINT_URL_S3`, `AWS_REGION` e `BUCKET_NAME`. Opcionalmente, define
`OBJECT_STORAGE_PUBLIC_URL` para reconhecer URLs existentes num domínio público
próprio. As imagens são servidas pela API usando as credenciais S3, portanto o
bucket pode permanecer privado. Por padrão, os ficheiros são enviados para a
pasta `arturportifolio/`.

## API pública

- `GET /api/v1/projects`
- `GET /api/v1/projects/:slug`
- `GET /api/v1/articles`
- `GET /api/v1/articles/:slug`
- `GET /api/v1/experiences`
- `GET /api/v1/skills`
- `GET /api/v1/categories`
- `GET /api/v1/tags`
- `GET /api/v1/settings` — informações globais do site (com valores por defeito mesmo antes da primeira gravação)
- `POST /api/v1/pages/:slug/views`
- `GET /api/v1/health`
- `GET /api/v1/uploads/:filename`
- `GET /api/v1/sitemap.xml`
- `GET /api/v1/robots.txt`

## SEO

O backend expõe `GET /api/v1/sitemap.xml` e `GET /api/v1/robots.txt`, gerados a
partir dos projetos e artigos publicados. O script `npm --prefix backend run
seo` regenera os ficheiros estáticos `frontend/public/sitemap.xml` e
`frontend/public/robots.txt`.

## Informações do site

O painel em `/admin` → **Informações do site** guarda um único documento JSON na
tabela `site_settings` (migration `002_site_settings.sql`). Os campos de texto
bilingues usam o formato `{ "pt": "...", "en": "..." }`; o backend aplica uma
lista branca de campos e faz merge com os valores por defeito em
`src/settings-store.js`. Depois de gravar, a cache pública de `settings` é
invalidada de imediato.

Se a migration `002` ainda não tiver sido aplicada, a leitura pública e a do
admin devolvem os valores por defeito, mas a gravação responde `503` com a
indicação para executar `npm run migrate`.

## Administração

Autentique em `POST /api/v1/auth/login` com email e password configurados em
`.env`. Todas as rotas abaixo exigem `Authorization: Bearer <token>`:

- `GET/POST/PUT/DELETE /api/v1/admin/projects/:id`
- `GET/POST/PUT/DELETE /api/v1/admin/articles/:id`
- `GET/POST/PUT/DELETE /api/v1/admin/categories/:id`
- `GET/POST/PUT/DELETE /api/v1/admin/tags/:id`
- `GET/POST/PUT/DELETE /api/v1/admin/experiences/:id`
- `GET/POST/PUT/DELETE /api/v1/admin/skills/:id`
- `GET/PUT /api/v1/admin/settings` — obtém ou atualiza as informações globais do site

A versão administrativa usa offsets com `page` e `limit`.
