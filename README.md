# MAX IMOB no Cloudflare

Cópia do site do repositório `maximob`, preparada para o Cloudflare Workers.

- `public/`: as páginas (início, `apresentacao/`, `prospeccao/`, `proposta/`) e as mídias. É aqui que se edita o site.
- `src/index.js`: faz os vídeos tocarem no iPhone e no Safari.
- `wrangler.jsonc`: configuração do Cloudflare. O nome `maximob` define o endereço gratuito `maximob.<conta>.workers.dev`.

Com o repositório conectado ao Cloudflare, cada envio para a branch `main` publica o site sozinho.

Para testar no computador: `npm install` e `npm run dev`.
