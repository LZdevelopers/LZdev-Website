# SEO e produção — lzdev.com.br

Auditoria técnica de 20/10/2026: o que foi encontrado, o que mudou no código, o
que depende de painel (Vercel, Cloudflare, Google) e como verificar cada coisa.

> **Resumo em uma linha:** o código estava bem encaminhado (prerender, sitemap
> gerado, 404 real, JSON-LD honesto). O problema mais grave **não estava no
> código**: na Vercel, `lzdev.com.br` redirecionava para `www.lzdev.com.br`, ao
> contrário do que o canonical, o sitemap e o robots declaram (seção 4).
>
> **Situação em 21/10/2026:** as alterações estão em produção (`main` =
> `d105618`) e o domínio foi corrigido no painel — `lzdev.com.br` responde 200
> e `www` redireciona para ele com 308. `npm run check:prod`: **0 erros**.

---

## 1. Onde cada coisa é administrada

| O quê | Onde | Quem altera |
|---|---|---|
| DNS (`A` do domínio raiz, `CNAME` do www, e-mail) | **Cloudflare** — nameservers `riya.ns.cloudflare.com` / `rommy.ns.cloudflare.com` | painel Cloudflare |
| Hospedagem, certificado TLS, HTTP→HTTPS, **qual host é o principal** (www ou raiz) | **Vercel** → Project → Settings → **Domains** | painel Vercel |
| Cabeçalhos de segurança, cache, barra final, `/index.html` | `vercel.json` (neste repositório) | código |
| Title, description, canonical, sitemap, robots, manifest | `src/data/seo.js` → `npm run seo` | código |
| Dados estruturados (JSON-LD) | `src/components/layout/StructuredData.jsx` (lê `site.js` e `seo.js`) | código |
| Indexação, sitemap enviado, relatórios | **Google Search Console** | painel Google |

Estado verificado em 20/10/2026 (somente leitura):

- DNS na Cloudflare **sem proxy** (nuvem cinza): o domínio raiz resolve direto para
  os IPs da Vercel (`216.198.79.65`, `64.29.17.65`) e o `www` é `CNAME` para
  `*.vercel-dns-017.com`. Correto — **não ative o proxy laranja**: ele coloca uma
  segunda CDN na frente da Vercel e atrapalha a emissão e a renovação do
  certificado.
- TLS válido nos dois hosts (Let's Encrypt, emitido pela Vercel, vence em
  30/11/2026 e é renovado automaticamente).
- HTTP → HTTPS com 308 permanente nos dois hosts (feito pela Vercel).
- HSTS `max-age=63072000` (padrão da Vercel, sem `includeSubDomains`).

---

## 2. Diagnóstico inicial

| # | Prioridade | Problema | Causa | Solução | Onde |
|---|---|---|---|---|---|
| 1 | **CRÍTICA** | `https://lzdev.com.br/` responde **308 → `https://www.lzdev.com.br/`**. Canonical, `og:url`, sitemap, `Sitemap:` do robots e JSON-LD apontam para `lzdev.com.br` — o Google recebe como "canônica" uma URL que redireciona para outra, e o sitemap lista uma URL de redirecionamento. É o candidato mais provável a atrasar a indexação. | Configuração de domínios da Vercel (o padrão sugerido por ela é raiz → www) | Inverter no painel (seção 4) | **Painel Vercel** |
| 2 | ALTA | LCP preso ao JavaScript: o título do Hero começava com `opacity: 0` e só aparecia depois de baixar ~100 kB de JS, hidratar 215 kB de HTML e o IntersectionObserver disparar. | Scroll reveal global aplicado também à primeira dobra | Entrada do Hero em animação CSS, independente do JS | código |
| 3 | ALTA | 2,1 MB de PNG nas três capturas de projeto (uma delas com 1,37 MB) para molduras de ~560 px. | Capturas de tela cheia publicadas sem redução | WebP em 640/960/1280 px com `<picture>` + `srcset`; PNG como reserva | código |
| 4 | MÉDIA | Nenhum cabeçalho de segurança além do HSTS; assets com hash no nome servidos com `max-age=0`. | Projeto sem `vercel.json` | `vercel.json` com CSP, nosniff, Referrer-Policy, frame, COOP, Permissions-Policy e cache imutável em `/assets` | código |
| 5 | MÉDIA | Logo do JSON-LD era a estrela **branca sobre transparente** — invisível no fundo branco em que o Google mostra logos. | Reuso do arquivo da navbar | Logo do schema → `icon-512.png` (placa preta) | código |
| 6 | MÉDIA | O `npm run check` não validava links internos por caminho (`/servicos`, `/projetos`…) — só âncoras `#`. A lista de rotas estava duplicada à mão em dois arquivos. | Mudança de âncora para caminho no commit `5e11318` | `ROUTES` como fonte única; check valida links, cópias e ids | código |
| 7 | MÉDIA (dev) | 3 vulnerabilidades conhecidas em ferramentas de build (vite, source-map-js, nanoid). Nenhuma chega ao navegador. | Versões de patch antigas no lockfile | `npm audit fix` sem `--force` (só patch) | código |
| 8 | BAIXA | `/favicon.ico` respondia 404 (pedido por navegadores, leitores de RSS, robôs). | Arquivo inexistente | `favicon.ico` gerado com os favicons 16/32/48 | código |
| 9 | BAIXA | `/projetos/` e `/projetos`, `/index.html` e `/` respondiam 200 — URLs duplicadas (o canonical já resolvia). | Comportamento padrão da Vercel | `trailingSlash: false` e redirect de `/index.html` | código |
| 10 | BAIXA | Nenhuma frase do conteúdo dizia o que é a LZdev (o nome só aparecia no logo, no rodapé e no e-mail). | Copy | Subtítulo do Hero começa com "A LZdev cria…" | código |
| 11 | BAIXA | `lastmod` do sitemap parado em 18/08 apesar de mudanças de conteúdo em setembro. | Campo manual sem lembrete | Data atualizada + aviso automático no check | código |
| 12 | BAIXA | `404.html` oferecia "Serviços e preços" — o site não publica preço. | Texto antigo | "Serviços" | código |

**O que já estava correto e foi mantido:** prerender (HTML completo para quem não
executa JS), `robots.txt` liberando CSS/JS, sitemap gerado a partir de
`src/data/seo.js`, 404 com status real e `noindex`, um único `<h1>` e hierarquia
de headings sem saltos, `alt` em todas as imagens, `width`/`height` declarados
(CLS ≈ 0), JSON-LD sem avaliações falsas, sem preço nem prazo publicados,
formulário com `label`, `aria-invalid` e `aria-describedby`, skip link, foco
visível, menu com trap de foco e `Esc`, `prefers-reduced-motion` respeitado.
Contraste dos tokens de texto: todos ≥ 4,5:1 nas superfícies em que aparecem.

---

## 3. Alterações realizadas

### Código e configuração

| Arquivo | O que mudou |
|---|---|
| `vercel.json` (novo) | Cabeçalhos: `Content-Security-Policy` (script inline liberado por hash), `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Cross-Origin-Opener-Policy`, `Permissions-Policy`; `Cache-Control: max-age=31536000, immutable` em `/assets/*` e 1 semana em fontes/imagens; `trailingSlash: false`; `/index.html` → `/`. **Sem regra de domínio** (ver seção 4). |
| `index.html` | Script inline da classe `js` em uma linha só — o hash da CSP precisa ser igual no Windows (CRLF) e na Vercel (LF). |
| `src/styles/hero.css` | Entrada do Hero por `@keyframes` (mesmo fade, mesmos atrasos), sem esperar o JavaScript. |
| `src/components/sections/Projects.jsx` | `<picture>` com WebP responsivo; PNG como reserva. |
| `scripts/optimize-images.mjs` (novo) · `npm run images` | Gera os WebP com o Chrome/Edge local (sem dependência nova) e escreve `src/data/images.json`. |
| `src/data/images.json` (novo) · `public/projetos/*-{640,960,1280}.webp` (novos) | Saída do script acima. |
| `src/components/layout/StructuredData.jsx` | Logo da organização → `icon-512.png`; `alternateName` em `Organization` e `WebSite`. |
| `src/data/seo.js` | `alternateName: ['LZ Dev']`; `lastmod` 2026-10-21; documentação do problema de domínio. |
| `src/data/site.js` | Subtítulo do Hero nomeia a marca (mesmo número de linhas, medido de 360 a 1440 px). |
| `src/lib/anchors.js` | `ROUTES` exportado — fonte única das rotas. |
| `scripts/prerender.mjs` | Cópias de rota geradas a partir de `ROUTES`. |
| `scripts/generate-icons.mjs` | Gera também `public/favicon.ico` (os demais ícones saíram idênticos byte a byte). |
| `public/404.html` | "Serviços e preços" → "Serviços". |
| `scripts/check-seo.mjs` | Novas verificações (abaixo). Roda no fim do `npm run build`. |
| `scripts/check-prod.mjs` (novo) · `npm run check:prod` | Testes HTTP do site publicado (abaixo). |
| `package.json` / `package-lock.json` | Scripts `check:prod` e `images`; `build` termina no check; vite 7.3.7, source-map-js 1.2.2, nanoid 3.3.20 (patch). |

### 21/10/2026 — seção "Nossos números" removida

Os quatro indicadores (30+ projetos, 20+ clientes, 10+ tecnologias, 100% de
satisfação) não tinham comprovação e saíram da página, sem substituto.

- Saíram `Stats.jsx`, `Counter.jsx`, `useCountUp.js`, os dados `stats`, o
  utilitário `text-gradient` e o token `--color-info` — todos exclusivos da seção.
- A rota `/numeros` saiu de `ROUTES` e passou a redirecionar com 308 para `/`
  (`vercel.json`): o endereço estava no rodapé de todas as páginas de um site já
  indexado, e `/` é o mesmo destino que o canonical dela sempre declarou.
- No rodapé, "Tecnologias" ocupou o lugar do atalho: continuam oito, um por
  seção, na ordem da página.
- A regra "estatística não confirmada" do `npm run check` deixou de avisar e
  passou a **reprovar o build**, como preço e prazo.

### Verificações automáticas

`npm run check` (local, sem rede — e agora **parte do `npm run build`**: um erro
reprova o deploy na Vercel e o site no ar continua na versão anterior):

- todo link interno (`/servicos`, `/projetos`…) cai numa rota de `ROUTES` ou num arquivo publicado; cada rota tem seu `id` na página e sua cópia em `dist/`, com canonical para a raiz;
- canonical da home é ela mesma; `og:url` = canonical; `url` de `Organization`/`WebSite`/`WebPage` = canonical; `@id` no domínio;
- nenhum `noindex` acidental;
- sitemap: declaração XML, namespace, `<url>` fechados, URLs absolutas no domínio, sem âncora nem parâmetro, sem duplicata, sem rota de seção, cada URL publicada, **autocanônica** e indexável, `lastmod` em formato W3C e nunca no futuro;
- robots: `User-agent: *`, `Sitemap:` canônico, sem `Disallow: /`, sem bloqueio de CSS/JS/`assets`;
- `srcset` apontando para arquivos que existem; `favicon.ico`, logo do JSON-LD e `og:image` publicados;
- **hash da CSP** do `vercel.json` confere com o script inline do build (e avisa se ele tiver quebra de linha);
- nenhum redirect do `vercel.json` cai sobre uma rota de `ROUTES` (a seção ficaria inalcançável);
- preço, prazo ou número de vitrine sem comprovação ("30+", "100% de …") no texto da página reprovam o build;
- aviso se `src/data/site.js` mudou depois do `lastmod` (só onde há `.git`; no build da Vercel é pulado);
- **favicon pelos requisitos do Google** (`scripts/lib/favicon.mjs`): cada `<link rel="icon">` / `apple-touch-icon` do `<head>` publicado aponta para uma imagem de verdade (não HTML), quadrada, com `sizes` correto; `favicon.ico` é ICO válido; aviso se nenhum passar de 48×48.

`npm run check:prod` (rede, só leitura — GET/HEAD):

- domínio canônico responde 200 sem redirecionar; `http://`, `www` e caminhos convergem para ele com 301/308, sem loop; número de saltos;
- certificado TLS dos dois hosts (validade e dias até vencer);
- robots e sitemap publicados; cada URL do sitemap responde 200, sem `X-Robots-Tag: noindex`, com canonical correto e conteúdo pré-renderizado; sem conteúdo misto `http://`;
- rotas de seção 200; `/projetos/`, `/index.html` e as rotas aposentadas do `vercel.json` (`/numeros`) redirecionando; endereço inexistente com **404 real** (sem soft 404);
- cabeçalhos de segurança, compressão, cache imutável nos assets;
- todos os recursos e links internos da home (favicon, ícones, fontes, imagens, `srcset`, `og:image`, rotas) respondendo 200;
- favicon do jeito que o Google busca: a home com o user-agent do Googlebot, cada ícone declarado com o do Googlebot-Image — 200, `image/*`, imagem válida e quadrada;
- **portfólio**: cada link externo da seção `#projetos` da página **publicada** (os botões "Abrir o site no ar" que o visitante vê) abre com 200 e HTML, seguindo redirecionamento. Em 21/10/2026 a produção tinha três, todos quebrados (Kimori 404, Brasil Time sem DNS, Tio Preto 404); o branch tem um, o Global Time. O segredo de bypass do preview nunca é enviado a esses domínios.

---

## 4. Configuração necessária na Vercel — domínio principal

**Objetivo:** `https://lzdev.com.br/` responde 200 e `www.lzdev.com.br` redireciona
para ele com 308.

> **Feito em 21/10/2026.** Conferido em produção: as 4 variantes (`http`/`https` ×
> raiz/`www`) com `/`, rotas, `/numeros`, `/index.html`, `favicon.ico`, sitemap,
> robots e query string terminam em `https://lzdev.com.br/…`, só com 308, sem
> loop. `http://www.lzdev.com.br/…` leva 2 saltos (a Vercel primeiro passa o
> próprio `www` para HTTPS, depois aplica o redirect de domínio) — o
> `check:prod` registra isso como aviso; não há configuração no código que o
> encurte, e o Google segue a cadeia normalmente. **Não repita os passos abaixo**:
> eles ficam como registro de como a configuração foi feita.

Vercel → projeto do site → **Settings → Domains**. **A ordem importa:**

1. **Primeiro** edite `lzdev.com.br`: remova o redirecionamento e conecte-o ao
   ambiente **Production**. (Por alguns segundos os dois hosts respondem 200 —
   inofensivo, o canonical cobre.)
2. **Depois** edite `www.lzdev.com.br`: **Redirect to** `lzdev.com.br`, status
   **308 Permanent Redirect**.

Fazer na ordem inversa cria, por um instante, raiz → www e www → raiz: loop.

- **DNS: nada muda.** Os registros da Cloudflare já apontam os dois hosts para a Vercel.
- **Não** crie esse redirecionamento no `vercel.json`: enquanto o painel
  redireciona raiz → www, uma regra www → raiz no código seria loop infinito. O
  `npm run check` avisa se alguém adicionar redirect por host ali.
- Confirme com `npm run check:prod`: o erro "`https://lzdev.com.br/` REDIRECIONA"
  desaparece, e as cinco linhas "hoje (consequência do erro de domínio)" passam a
  ser verificações normais.

**Alternativa** (se preferirem manter o www como principal): troque `SITE_URL` em
`src/data/seo.js` para `https://www.lzdev.com.br`, rode `npm run build` e publique.
Funciona sem tocar no painel, mas contraria o domínio definido pela LZdev e usado
no e-mail (`suporte@lzdev.com.br`). Recomendação: corrigir o painel.

Opcional, depois: o endereço `*.vercel.app` do projeto também serve o site. O
canonical já consolida tudo em `lzdev.com.br`, então não é urgente.

---

## 5. Comandos

```bash
npm run build          # seo + vite + prerender + check (falha se houver ERRO)
npm run check          # só o check local, sobre o dist/ existente
npm run check:prod     # testes HTTP da produção (precisa de rede)
npm run check:prod -- https://<deploy>.vercel.app   # o mesmo, num preview
                       # (protegido? VERCEL_AUTOMATION_BYPASS_SECRET — seção 6)
npm run seo            # reescreve <head>, robots.txt, sitemap.xml e manifest
npm run images         # regenera os WebP das capturas (precisa de Chrome ou Edge;
                       # CHROME_PATH=... se estiver em outro lugar)
npm run icons          # regenera ícones e favicon.ico a partir de brand/logo.png
```

**Validar o sitemap:**

1. `npm run build` — o check estrutural roda no fim.
2. Validação contra o XSD oficial (opcional), no PowerShell:
   ```powershell
   Invoke-WebRequest https://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd -OutFile $env:TEMP\sitemap.xsd
   $s = New-Object System.Xml.XmlReaderSettings; $s.ValidationType = 'Schema'
   [void]$s.Schemas.Add('http://www.sitemaps.org/schemas/sitemap/0.9', "$env:TEMP\sitemap.xsd")
   $s.add_ValidationEventHandler({ param($x, $e) Write-Host "ERRO: $($e.Message)" })
   $r = [System.Xml.XmlReader]::Create("$PWD\dist\sitemap.xml", $s); while ($r.Read()) {}; $r.Close(); 'fim'
   ```
   Só `fim` na saída = válido. (Use `Write-Host` no handler: com `Write-Output`
   as mensagens se perdem e um sitemap inválido parece válido.)
3. Depois do deploy: `curl -sI https://lzdev.com.br/sitemap.xml` → `200` e
   `Content-Type: application/xml`.

**Ao mudar conteúdo:** atualize `lastmod` em `pages` (`src/data/seo.js`) com a data
da mudança de texto. Nova captura de projeto: coloque o PNG em `public/projetos`,
registre em `projects.items` e rode `npm run images`.

**Ao mudar o script inline do `index.html`:** o build falha e mostra o hash novo
— troque-o em `script-src` no `vercel.json`. Mantenha o script em uma linha.

---

## 6. Publicar com segurança

As alterações estão commitadas no branch `seo-producao`, que ainda não foi
enviado ao GitHub.

1. Branch e commits: `seo-producao` (feito).
2. `git push -u origin seo-producao` → a Vercel cria um **preview** (o push é o que publica o preview).
   A URL aparece no painel (Deployments) e no status do commit no GitHub.
3. Rode `npm run check:prod -- <url-do-preview>`. Esperado: 0 erros. Se o preview
   estiver protegido (401/403), o check para no primeiro teste e avisa. Para
   testar assim mesmo: Vercel → Settings → Deployment Protection → **Protection
   Bypass for Automation** → copie o segredo e rode, no PowerShell,
   `$env:VERCEL_AUTOMATION_BYPASS_SECRET='<segredo>'; npm run check:prod -- <url-do-preview>`.
   O valor nunca é impresso nem enviado à produção. Não o cole em arquivo do
   repositório.
4. Abra o preview no navegador → DevTools → Console: **nenhuma** mensagem
   "Refused to … Content Security Policy". (A barra de ferramentas da Vercel que
   aparece só em previews pode ser bloqueada pela CSP — não afeta produção.)
5. Merge em `main` → deploy de produção.
6. `npm run check:prod` → só o erro de domínio deve restar.
7. Faça a troca de domínio (seção 4) → `npm run check:prod` → **0 erros**.

Os passos 1 a 7 foram cumpridos em 21/10/2026 (o preview, protegido por login
da Vercel, não foi testado por conteúdo: o `check:prod` passou a reconhecer a
proteção, e a validação foi feita direto na produção, logo após o deploy).
8. Se algo der errado: Vercel → Deployments → deploy anterior → **Instant
   Rollback**. O `vercel.json` vai junto com o deploy, então o rollback também
   desfaz os cabeçalhos.

Testes manuais rápidos depois do deploy:

```bash
curl -sI http://lzdev.com.br/            # 308 → https://lzdev.com.br/
curl -sI https://www.lzdev.com.br/faq    # 308 → https://lzdev.com.br/faq (após a seção 4)
curl -sI https://lzdev.com.br/           # 200 + content-security-policy, x-frame-options…
curl -sI https://lzdev.com.br/nao-existe # 404
curl -s  https://lzdev.com.br/robots.txt
```

E, no navegador: [Rich Results Test](https://search.google.com/test/rich-results)
com `https://lzdev.com.br/` (dados estruturados sem erro),
[PageSpeed Insights](https://pagespeed.web.dev/) (laboratório agora; dados de campo
só aparecem quando houver tráfego suficiente).

---

## 7. Google Search Console

**Propriedade certa.** A verificação foi feita por DNS, então a propriedade é do
tipo **Domínio** (`lzdev.com.br`) — ela cobre `http`/`https`, `www`/raiz e os
subdomínios dos projetos. Use essa. Se existir também uma propriedade de
**prefixo de URL**, ela precisa ser exatamente `https://lzdev.com.br/` (com o
domínio da seção 4); uma de `https://www.lzdev.com.br/` só mostra o host que vai
passar a redirecionar. `googleSiteVerification` em `src/data/seo.js` continua
`null` de propósito: com a verificação por DNS, a tag HTML é desnecessária.

**Ordem recomendada depois do deploy e da seção 4:**

1. **Inspeção de URL** → `https://lzdev.com.br/` (sempre a canônica, com a barra) →
   **Testar URL publicado**. Esperado: "O URL está disponível para o Google",
   canonical declarado `https://lzdev.com.br/`, sem redirecionamento, HTML
   renderizado com o conteúdo.
2. Como houve mudança relevante (domínio corrigido + conteúdo), **Solicitar
   indexação uma vez**. Repetir o pedido não acelera nada; volte a pedir só
   quando o conteúdo da página mudar de verdade.
3. **Sitemaps** → `https://lzdev.com.br/sitemap.xml` já está enviado. Confira
   "Status: Processado/Sucesso" e "URLs descobertos: 1". Reenviar é opcional
   (o Google relê o sitemap sozinho a partir do robots.txt).
4. **Indexação → Páginas**: acompanhe semanalmente. Status esperados, e normais:
   - `/servicos`, `/projetos`, `/faq`… → **"Página alternativa com tag canônica
     adequada"** (são atalhos para seções da mesma página);
   - `https://www.lzdev.com.br/…` e `/numeros` (seção removida em 21/10/2026)
     → **"Página com redirecionamento"**;
   - endereços aleatórios → **"Não encontrado (404)"**.
5. **Inspeção da home**: "Canônica declarada pelo usuário" e "Canônica selecionada
   pelo Google" devem ser iguais (`https://lzdev.com.br/`). Antes da seção 4,
   essa divergência era esperada.
6. **Configurações → Estatísticas de rastreamento**: respostas 200/404/308
   coerentes, sem picos de 5xx ou de "erro de DNS".

**Diagnóstico rápido:**

| Status no Search Console | O que significa | O que fazer |
|---|---|---|
| "O URL não está no Google" / "URL desconhecido" | Ainda não rastreado | Normal nos primeiros dias; conferir sitemap e robots, pedir indexação uma vez |
| "Detectada, mas não indexada no momento" | O Google sabe que existe, ainda não rastreou | Esperar; links externos para o site ajudam (seção 8) |
| "Rastreada, mas não indexada no momento" | Rastreou e decidiu não indexar por ora | Comum em domínio novo; reforçar conteúdo e links; não pedir indexação repetidas vezes |
| "Página com redirecionamento" na URL canônica | Painel da Vercel invertido | Seção 4 |
| "Cópia, o Google escolheu uma canônica diferente" | Sinais conflitantes de canonical | Rodar `npm run check:prod`; conferir domínio |
| "Bloqueada pelo robots.txt" / "Excluída pela tag noindex" | Bloqueio acidental | O check reprova o build nesses casos; conferir o deploy publicado |
| "Soft 404" | Página de erro com 200 | Não configurar reescrita de SPA; `check:prod` testa isso |

Não existe forma legítima de automatizar a indexação ou "forçar" o Google — nada
aqui tenta isso.

### Favicon no resultado de pesquisa

Documentação oficial (o endereço antigo `…/appearance/favicon` hoje dá 404):
<https://developers.google.com/search/docs/appearance/favicon-in-search>.

O que ela exige, e onde o site está (verificado em 21/10/2026):

| Requisito do Google | Situação |
|---|---|
| `<link rel="icon">` (ou `apple-touch-icon`) no `<head>` da **home** | ✓ 4 `icon` (16, 32, 48, 180) + 1 `apple-touch-icon` (180) |
| Quadrado, ≥ 8×8, recomendado **maior que 48×48** | ✓ todos quadrados; o de 180×180 atende à recomendação |
| Formato aceito (BMP, GIF, ICO, PNG, JPEG, PPM, TIFF) | ✓ PNG; `favicon.ico` (16/32/48) publicado em 21/10/2026 |
| Googlebot rastreia a home, Googlebot-Image rastreia o arquivo | ✓ 200 para os dois user-agents, sem `robots.txt`, cookie ou `X-Robots-Tag` no caminho |
| URL estável | ✓ os mesmos caminhos desde 11/08/2026 (commit `5951a28`) |
| **Um favicon por nome de host**, tirado da home daquele host | ✓ desde 21/10/2026: `lzdev.com.br` (o canonical) responde 200; antes, 308 para `www` |

O último item era a hipótese mais provável — **nunca confirmada** — para o ícone
não aparecer: o Google procura o favicon na home do host que mostra no
resultado, e a home de `lzdev.com.br` era um redirecionamento para outro host.
Corrigido em 21/10/2026. Agora: pedir a indexação da home uma vez e esperar —
a própria documentação fala em "vários dias a várias semanas" e diz que o
favicon **não tem garantia** de aparecer, mesmo com tudo certo.

Para confirmar qual host o Google mostra, pesquise `site:lzdev.com.br` no Google
e veja o endereço sob o título, ou use a Inspeção de URL com as duas versões.

---

## 8. Pendências que dependem de pessoas

| Pendência | Quem / onde | Impacto |
|---|---|---|
| Inspecionar `https://lzdev.com.br/` e pedir indexação **uma vez** — o deploy e a troca de domínio (feitos em 21/10/2026) eram os pré-requisitos | Search Console | Inicia o rastreamento correto e o novo processamento do favicon |
| (Opcional) Perfis **oficiais** da LZdev (Instagram, LinkedIn, GitHub da empresa). Quando existirem, entram em `contact.socials` e podem virar `sameAs` no JSON-LD da organização. Perfis pessoais não entram ali. | LZdev | Ajuda o Google a ligar o nome "LZdev" a esta empresa |
| Links para `https://lzdev.com.br/` a partir do que a LZdev controla: rodapé "Desenvolvido por LZdev" nos sites publicados (o Global Time já tem "por LZdev"), portfólios e GitHub do Enzo e do Luis | LZdev | O principal sinal externo de descoberta e de marca |
| (Opcional) Fotos reais e aprovadas do time (`team.members[].photo`; vazio mostra as iniciais) | LZdev | Confiança; nada de SEO técnico |
| Kimori e Tio Preto: as aplicações respondem "Application not found" (Cloudflare). Saíram do portfólio em 21/10/2026; se voltarem ao ar, entram de novo em `projects.items` | LZdev / hospedagem das aplicações | Portfólio |
| (Opcional) Perfil da Empresa no Google — só se a LZdev cumprir os requisitos (exige endereço verificável, mesmo que oculto) | LZdev | Painel de marca na busca |
| (Opcional) `includeSubDomains` no HSTS — só depois de confirmar que **todos** os subdomínios respondem em HTTPS | Vercel | Segurança |

---

## 9. Limitações — o que o código não resolve

- **Não há garantia de indexação nem de posição.** O código remove obstáculos e
  dá sinais consistentes; quando e como o Google indexa é decisão dele. Para um
  domínio novo, com poucos links externos, semanas são normais.
- **"LZDEV" é uma sequência curta**, e outros perfis e projetos com nome parecido
  podem existir. O que diferencia este site é consistência (mesmo nome, mesmo
  domínio, mesmos dados em todo lugar) e links reais apontando para ele.
- **Medições abaixo são de laboratório**, não Core Web Vitals. Os dados de campo
  (CrUX), que são os usados pelo Google, só existem com tráfego suficiente e
  aparecem no relatório "Core Web Vitals" do Search Console e no PageSpeed
  Insights. Nada aqui afirma que o site "passou" nos Core Web Vitals.
- O comportamento do `vercel.json` (barra final, cabeçalhos) foi testado num
  servidor local que imita a Vercel. Confirme no preview com `check:prod` antes
  de promover para produção (seção 6).
- `npm run images` precisa de Chrome ou Edge instalado na máquina de quem roda.

---

## 10. Medições de laboratório (20/10/2026)

Chrome headless via DevTools Protocol, nesta máquina de desenvolvimento (que
mostrou bastante variação entre execuções — por isso medianas). "Celular" =
412×823, CPU 4× mais lenta, rede 150 ms / 1,6 Mbps (perfil "Slow 4G" do
Lighthouse). "Local" = `dist/` servido por um servidor local que aplica o
`vercel.json`.

| Cenário | LCP (mediana) | FCP (mediana) | CLS | Transferido |
|---|---|---|---|---|
| Produção atual (www), celular, 3 execuções | 4.496 ms | 2.380 ms | 0,0002 | 2.337 kB |
| Build original, local, celular, 5 execuções | 5.428 ms | 3.196 ms | 0,0002 | 2.306 kB |
| **Build novo, local, celular, 5 execuções** | **2.244 ms** | 2.244 ms | 0,0002 | **311 kB** |
| Build original, local, desktop, 5 execuções | 2.096 ms | 696 ms | 0,0001 | 967 kB |
| **Build novo, local, desktop, 3–5 execuções** | **~1.250–1.520 ms** | ~820–1.450 ms (ruído) | 0,0001 | **292 kB** |

- O LCP do build novo coincide com o FCP no celular: o conteúdo principal aparece
  na primeira pintura, sem esperar o JavaScript.
- Maior duração de interação medida (abrir FAQ, menu, navegação): ≤ 64 ms no
  desktop, ≤ 144 ms no celular simulado.
- Em todas as execuções do build novo: **nenhuma** violação de CSP, erro de
  console, exceção JavaScript, resposta ≥ 400 ou requisição com falha; classe
  `js` aplicada (o script inline passou pela CSP); WebP de 640 px escolhido nas
  duas telas.
- O FCP do desktop oscilou entre execuções nos dois builds (o desvio entre
  execuções foi maior que a diferença entre eles); não há regressão consistente.
