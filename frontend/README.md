# Portfólio pessoal

Portfólio responsivo feito com React, Vite e CSS, com tema claro/escuro,
filtros de projetos e formulário de contacto que prepara uma mensagem no
cliente de email.

## Executar localmente

```bash
npm install
npm run dev
```

Para validar ou criar a versão de produção:

```bash
npm run lint
npm run build
```

As builds de produção usam `https://arturback.viroslabs.com/api/v1` por padrão.
Se o deployment definir `VITE_API_URL`, use a URL do backend acima ou outro
endpoint público; endereços de loopback são ignorados na build de produção.

## Personalizar

- Atualiza nome, descrição e ligações sociais em `src/components/Hero.jsx`.
- Altera email, telefone e localização em `src/components/Contact.jsx`.
- Edita projetos, categorias, tecnologias e ligações em
  `src/components/projectsData.js`. Quando um URL está vazio (`null`), o
  cartão indica que a demo ou o código ainda não estão publicados.
- Ajusta o resumo e a experiência profissional em `src/App.jsx`.

O formulário valida os campos no browser e abre uma nova mensagem no cliente
de email do visitante; não envia dados para um servidor.
