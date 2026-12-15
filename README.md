# LZdev — Website

![Capa do site da LZdev: a estrela da marca sobre a plataforma de luz, em fundo preto](public/og-cover.png)

Site institucional da **LZdev**, que desenvolve sites, landing pages e sistemas
web sob medida. É uma página única, pensada para conversão, em **português,
inglês e espanhol**, pré-renderizada para o Google e para as redes sociais.

**No ar:** <https://lzdev.com.br> · [/en](https://lzdev.com.br/en) · [/es](https://lzdev.com.br/es)

```bash
npm install
npm run dev        # http://localhost:5173
```

## Sumário

- [Destaques](#destaques)
- [Stack](#stack)
- [Comandos](#comandos)
- [Onde mudar as coisas](#onde-mudar-as-coisas)
- [Idiomas](#idiomas)
- [Regras de conteúdo (e as travas do build)](#regras-de-conteúdo-e-as-travas-do-build)
- [As seções por dentro](#as-seções-por-dentro)
- [Publicação](#publicação)
- [Estrutura](#estrutura)
- [Marca, imagens e fontes](#marca-imagens-e-fontes)
- [Acessibilidade e movimento](#acessibilidade-e-movimento)

## Destaques

- **A marca em 3D no Hero.** A estrela da LZdev é desenhada em Canvas 2D, sem
  biblioteca. Ela gira sozinha, devagar, como um objeto só, e quem arrasta
  assume o giro.
- **Três idiomas com URL própria.** `/`, `/en` e `/es`, cada um com `lang`,
  canonical, `hreflang` e dados estruturados próprios.
- **HTML completo sem JavaScript.** O prerender coloca a página inteira no HTML
  publicado: WhatsApp, LinkedIn e rastreadores de IA leem o conteúdo, não um
  `<div>` vazio.
- **Pouco texto à vista.** A página mostra o que se lê de relance. O detalhe
  aparece quando o visitante pede (acordeões, logos com detalhe ao passar o
  mouse, miniaturas que mostram o formato de cada serviço) e continua no HTML
  para o Google.
- **O build revisa a si mesmo.** `npm run check` reprova o deploy por link
  quebrado, SEO inconsistente, idioma errado, preço, prazo ou número sem
  comprovação.
- **Cinco dependências.** React, React DOM, as duas fontes e o Lenis (rolagem
  suave, ~4 kB). Sem biblioteca de animação, de ícones, de formulário ou de
  rotas.

## Stack

React 19 · Vite 7 · Tailwind CSS v4 · prerender próprio (`renderToString` +
`hydrateRoot`) · hospedagem na Vercel.

Todas as interações são CSS moderno e hooks próprios, e os ícones são SVG
inline. A única biblioteca de interface é o [Lenis](https://lenis.darkroom.engineering/),
que suaviza a rolagem da roda do mouse (ver "Rolagem e desempenho").

## Comandos

```bash
npm run dev         # servidor de desenvolvimento
npm run build       # build de produção em dist/ (SEO + prerender + revisão)
npm run preview     # serve o build (cada idioma pelo seu index.html, como na Vercel)
npm run check       # revisão automática do build
npm run check:prod  # testes HTTP do site no ar (domínio, redirects, 404, cabeçalhos)

npm run seo         # reescreve o <head>, robots.txt, sitemap.xml e o manifest
npm run icons       # regera os ícones da marca a partir de brand/logo.png
npm run og          # regera a imagem de compartilhamento (og-cover.png)
npm run fonts       # copia as fontes de node_modules para public/fonts
npm run images      # gera os WebP das capturas e das fotos da equipe (precisa de Chrome ou Edge)
npm run portfolio   # tira os prints dos projetos do projetos.json (ver docs/PORTFOLIO.md)
npm run assets      # icons + og + fonts de uma vez
```

O `npm run build` encadeia cinco passos:

```
npm run seo                     meta tags, robots.txt, sitemap e manifest
vite build                      o bundle do site em dist/
vite build --ssr entry-server   um bundle de servidor em dist-ssr/ (temporário)
node scripts/prerender.mjs      renderiza a página em cada idioma e escreve
                                dist/index.html, dist/en/, dist/es/ e as rotas de seção
node scripts/check-seo.mjs      a revisão automática: um ERRO reprova o build
```

Com erro na revisão, o deploy da Vercel falha e a versão anterior continua no
ar.

> **Produção, domínio e Search Console:** ver
> [`docs/SEO-PRODUCAO.md`](docs/SEO-PRODUCAO.md).

## Onde mudar as coisas

| Quero mudar… | Arquivo |
|---|---|
| Qualquer texto, lista, link, serviço ou pergunta do FAQ | `src/data/site.js` (e as traduções, ver [Idiomas](#idiomas)) |
| Os projetos do portfólio (entrar, sair, texto, ordem, tags, links) | `projetos.json`, na raiz; os prints saem do workflow **Atualizar portfólio**, ver [`docs/PORTFOLIO.md`](docs/PORTFOLIO.md) |
| `title`, `description`, Open Graph, domínio, URLs do sitemap | `src/data/seo.js` |
| E-mail, WhatsApp e redes de cada pessoa | objetos `enzo` e `luis` no topo de `src/data/site.js` |
| A ordem das seções | `src/App.jsx` |
| Cores, raios, fontes, animações globais | `src/styles/index.css` (bloco `@theme`) |

**Alterar texto nunca exige mexer em JSX.** As seções aparecem em
`site.js` na mesma ordem e com a mesma numeração da página.

**O domínio aparece num lugar só.** `npm run seo` leva o valor de `seo.js` para
o `<head>`, o `robots.txt`, o `sitemap.xml` e o manifest, e o JSON-LD lê o mesmo
arquivo. O bloco do `index.html` entre `<!-- SEO:START -->` e `<!-- SEO:END -->`
é gerado, então editar ali só vale até o próximo build.

**Contatos também.** Trocar um link nos objetos `enzo` e `luis` atualiza o
cartão da Equipe, a área de contato, o botão flutuante e o JSON-LD de uma vez.
O primeiro item de `contact.whatsapps` é o canal principal: é dele que saem o
botão flutuante e o envio do formulário.

## Idiomas

| Idioma | URL | Conteúdo |
|---|---|---|
| Português (padrão, `x-default`) | `/` | `src/data/site.js` |
| English | `/en` | `src/data/site.en.js` |
| Español | `/es` | `src/data/site.es.js` |

- **Texto novo entra nos três arquivos.** Os de tradução têm a mesma forma do
  português. As listas usam `translate()`, que pega do português os campos que
  não são texto (ícone, imagem, link) e troca só as frases.
- **Os idiomas ficam em `src/i18n/locales.js`.** Acrescentar um idioma é
  acrescentar uma linha ali e um arquivo de conteúdo. Rotas, `hreflang`,
  sitemap, seletor e revisão leem essa lista.
- **O seletor do header** usa links de verdade (`<a href="/en">`), então
  funciona sem JavaScript. Com JavaScript, ele mantém a seção que está sendo
  lida: quem troca de idioma no FAQ cai no FAQ do outro idioma.
- **Os metadados de cada idioma** (`title`, `description`, `og:locale`) ficam
  em `localized`, dentro de `src/data/seo.js`.
- O atendimento descrito nas traduções continua sendo "remoto em todo o
  Brasil", e o JSON-LD declara `availableLanguage: pt-BR`. Atualize os dois se
  a LZdev passar a atender em inglês ou espanhol.
- **As traduções EN e ES ainda não passaram por revisão de nativo.**

## Regras de conteúdo (e as travas do build)

**Sem preço e sem prazo.** Valor e cronograma sem escopo definido são chute, e
chute publicado vira âncora contra a própria proposta e promessa que alguém
cobra depois. Os dois aparecem na conversa, quando já existe escopo.

**Sem número de vitrine sem comprovação.** A seção "Nossos números" (30+
projetos, 100% de satisfação…) saiu em 21/10/2026 por esse motivo, e `/numeros`
redireciona para a raiz.

As duas regras são verificadas pelo build: `npm run check` varre o texto
visível dos três idiomas e **reprova o build** se aparecer um preço (`R$ …`,
`$…`, "reais"), um prazo ("em 7 dias", "2 a 3 semanas", "in 2 weeks") ou um
número de vitrine. A regra vale também para texto que venha de tradução ou de
outro arquivo.

**O schema espelha a tela.** `services` alimenta os cards e os nós `Service` do
JSON-LD ao mesmo tempo. Serviço novo entra ali primeiro. Anunciar ao Google o
que a página não mostra é marcação enganosa, e por isso os nós `Service` também
não têm `offers`.

**Link vazio nunca vira botão morto.** Uma rede em `contact.socials` só aparece
com `href`. Um projeto sem `url` mostra "Publicação em breve". Sem `image` ou
`photo`, o card desenha uma moldura de espera ou as iniciais, nunca uma imagem
quebrada. O portfólio só mostra projeto que abre, e o `npm run check:prod` abre
cada botão de projeto da página publicada.

Campos opcionais que ficam vazios de propósito:

| O quê | Onde | Vazio significa |
|---|---|---|
| Perfis **oficiais** da LZdev | `contact.socials` | o bloco "Também estamos aqui" não aparece |

**Fotos da equipe.** Ficam em `public/equipe/` (no próprio domínio, porque a
CSP bloqueia imagem de fora) como JPEG, apontadas por `team.members[].photo`,
com a dimensão real em `photoSize`. Para trocar uma foto: substitua o JPEG,
atualize `photoSize` e rode `npm run images`, que gera os WebP em 480, 800 e
1024 px. O card usa um `<picture>`: o navegador baixa só o WebP na largura da
tela, e o JPEG fica de reserva. Sem `photo`, o cartão mostra as iniciais.

## As seções por dentro

| # | Seção | Como ela fala pouco |
|---|---|---|
| 1 | **Hero** | Uma frase, um subtítulo, dois botões e a estrela 3D |
| 2 | **Serviços** | Cada card abre com uma miniatura animada do formato |
| 3 | **Projetos** | Carrossel com captura e link para o site no ar |
| 4 | **Tecnologias** | Logos em três painéis; a frase de cada um aparece sob demanda |
| 5 | **O custo invisível** | Título e consequência à vista; problema e saída num acordeão |
| 6 | **Diferenciais** | Abas: lista à esquerda, vitrine com ilustração animada e uma frase à direita |
| 7 | **Equipe** | Nome, uma frase e os links da pessoa |
| 8 | **FAQ** | Busca, perguntas com ícone e assunto, resposta em forma de mensagem |
| 9 | **Contato** | Formulário que abre no WhatsApp, e-mail e redes |

### Hero: a estrela 3D

`hero/HeroMark3D.jsx` desenha a marca como um sólido em grafite e prata, levemente
translúcido (`FACE_ALPHA` = 0,84), com as arestas do logo em branco. A superfície
tem 24 facetas, as 8 pontas da estrela, ordenadas por profundidade. As facetas de
costas também são desenhadas, escuras e com aresta fraca, e aparecem apagadas através
da frente. A geometria fica em `hero/starGeometry.js`,
um módulo sem DOM que desenha tanto o canvas quanto o SVG de reserva do HTML
pré-renderizado, na mesma pose.

- **Giro natural.** Ela gira sozinha, devagar (uma volta a cada ~18 s). Os dois
  tetraedros giram juntos, como um corpo rígido, e por isso o desenho continua
  sendo o logo.
- **Arrastar assume o giro**, com inércia. Ao soltar, a velocidade volta aos
  poucos ao giro de cruzeiro. Só a estrela se arrasta: o arraste (e o cursor de
  "pegar") vale em cima das facetas pintadas, não na poeira em volta.
- **Entrada sorteada.** A cada visita, uma de três animações é sorteada:
  montagem, traçado ou estilhaços (`INTROS` em `HeroMark3D.jsx`).
  `?entrada=tracado` na URL força uma, para conferir.
- **Mouse por cima: ímã.** As pontas perto do cursor se esticam na direção
  dele, e o giro desacelera um pouco. O ímã se apaga enquanto um efeito de
  clique roda (`clickMix`), então nunca interfere no clique. Com movimento
  reduzido, fica desligado. (Lanterna, aramado, olhar, brilho, órbita e pulso
  foram testados e saíram em 03/12/2026.)
- **A poeira não gira junto.** Os pontos em volta têm o próprio giro, lento;
  arrastar, rolar ou clicar mexe só na estrela.
- **Giro com a rolagem.** Descer a página gira a estrela para a frente, subir
  gira para trás.
- **O botão "Solicitar orçamento" não mexe na estrela.** A reação antiga
  (estrela de frente, onda de choque, plataforma acesa) saiu em 03/12/2026.
- **Cliques.** Um clique ou toque sem arrastar dispara um efeito, em ciclo
  (`CLICK_ORDER`), com faíscas (sem anéis de onda de choque):
  - **onda**: as pontas se abrem uma depois da outra, no sentido do relógio a
    partir do topo, e voltam com mola;
  - **separar**: os dois tetraedros se afastam na vertical, giram 120° cada um
    para um lado e se encaixam de novo;
  - **implodir**: as pontas se recolhem para dentro, a estrela encolhe e
    acende, e elas saltam de volta, passando do lugar.

  Abrir, pirueta, pião, gelatina, estilhaçar, batida e pulo foram testados e
  saíram em 03/12/2026.

  Clicar no meio de um efeito não faz nada (só conta para o combo). **Cinco cliques rápidos**
  (em 2,4 s) disparam a **supernova**: a estrela encolhe, esquenta e explode
  em todas as direções, empurrando a poeira, e se remonta. Não há aviso na
  tela: é uma surpresa. O efeito ativo fica em `data-effect` na `.hero-mark`.
- **Espaço para os efeitos.** O canvas sangra 22% para cada lado da caixa
  (sem receber o ponteiro), e o alcance da explosão encolhe quando a tela é
  estreita, para as pontas não serem cortadas.
- **O desenho para quando o Hero sai da tela**, e para também com a aba oculta.
  A densidade de pixels do canvas é limitada pela área (~1,6 milhão de pixels),
  a poeira é um sprite pré-desenhado e a aura pinta só o quadrado do círculo.
- **Sem JavaScript**, aparece o SVG na mesma pose.
- **Com movimento reduzido**, ela fica parada no formato do logo: sem
  entrada, sem giro sozinho, sem giro pela rolagem, sem inclinação pelo mouse
  e sem faíscas. O clique é sempre a onda. Arrastar continua
  funcionando, e ao soltar ela volta ao logo pelo múltiplo de 120° mais próximo.

### Diferenciais

`why/WhyArt.jsx` tem as sete ilustrações em SVG no próprio HTML. Cada uma se
anima quando o diferencial é escolhido: o ponteiro do medidor sobe e a nota
conta até 98, o resultado de busca sobe para o 1º lugar, o código se escreve, a
resposta do suporte chega depois do "digitando…". As animações ficam em
`src/styles/why.css`, sob `.is-playing`, que o painel recebe quando está ativo
e a vitrine já entrou na tela. O estado parado é o final: sem JavaScript ou com
movimento reduzido, a ilustração aparece pronta. O campo `art` de cada item
escolhe a ilustração.

### FAQ

A busca filtra por pergunta, resposta e assunto, sem acento nem maiúscula, e
marca o termo no texto. Sem resultado, a seção oferece perguntar direto. Aberta,
a resposta chega como mensagem: três pontos de "digitando…" e depois o balão
(`src/styles/faq.css`). Todas as respostas continuam no HTML, na mesma redação
do FAQPage. O campo `icon` de cada pergunta fica em `site.js`, e EN e ES herdam.

### Serviços

`services/ServiceVisual.jsx` desenha uma miniatura por formato, só com blocos de
CSS, sem imagem e sem texto: a landing page é uma coluna que rola até o botão,
o site institucional tem menu de várias páginas e o sistema tem painel com
gráfico. A miniatura parada já mostra o estado pronto. O movimento acontece só
no hover do card, e só com mouse (`src/styles/services.css`). O campo `visual`
de cada serviço escolhe a miniatura.

### Tecnologias e Custo invisível

Em **Tecnologias**, cada logo é um `<button>` que troca a frase no rodapé do
painel, por mouse, toque ou teclado. As pastilhas da base (HTML, CSS e
JavaScript) também, com o campo `text` em `extras`. A dica "Passe o mouse…" só
aparece em telas com mouse. As frases continuam todas no HTML,
empilhadas na mesma célula do grid, para o painel não mudar de altura.

No **Custo invisível**, cada prejuízo é um `<details>` nativo. Funciona sem
JavaScript, e o texto fechado continua indexável. A animação de abrir usa
`::details-content` onde o navegador suporta.

### Equipe

Os cartões não dividem áreas nem listam tecnologia. A seção promete que o
cliente fala direto com quem escreve o código, e separar "front" de "back"
criaria a pergunta que ela existe para eliminar. O fundo (`team.css`) é
textura: uma trama de pontos e um halo que acompanha o cursor de longe.

### Formulário de contato

O formulário valida no cliente e monta uma mensagem que abre no WhatsApp
(`wa.me`), sem backend. Para enviar a um endpoint no futuro, troque o
`window.open` do `onSubmit` em `src/components/sections/Contact.jsx` por um
`fetch`. A montagem da mensagem já está separada.

O formulário e o card "Prefere falar direto?" têm sempre a mesma altura: os dois
esticam até a linha do grid, e o espaço que sobra fica antes do rodapé de cada um.

## Publicação

O site está na **Vercel**, com DNS na Cloudflare. O `vercel.json` define:

- os cabeçalhos de segurança (CSP, nosniff, Referrer-Policy, proteção contra
  iframe);
- o cache de um ano dos assets com hash;
- os redirects `/projetos/` → `/projetos`, `/index.html` → `/` e `/numeros` → `/`.

O host principal (`lzdev.com.br` × `www`) é configurado no painel da Vercel, e
não no `vercel.json`. Ver [`docs/SEO-PRODUCAO.md`](docs/SEO-PRODUCAO.md), seção
4. Depois de cada deploy, rode `npm run check:prod`.

O site é estático, e `dist/` funciona em qualquer host, com dois cuidados:

- **`404.html`** é usado automaticamente pela Vercel, Netlify, GitHub Pages,
  Cloudflare Pages e Nginx. É um HTML solto, com CSS embutido.
- **Não configure reescrita de SPA** (`/* → /index.html`). Sem roteador,
  qualquer endereço errado devolveria a home com status 200, e o Google
  trataria isso como *soft 404*.

**Search Console:** o domínio está verificado por DNS e o sitemap já foi
enviado. Por isso `googleSiteVerification` em `seo.js` continua `null`. Nunca
preencha esse campo com um valor inventado.

## Estrutura

```
brand/logo.png               arte original da marca (fonte dos ícones, NÃO publicada)
docs/SEO-PRODUCAO.md         produção: domínio, Vercel, Search Console, verificações
projetos.json                os projetos do portfólio (o único arquivo que se edita para isso)
docs/PORTFOLIO.md            como editar o projetos.json e rodar o workflow dos prints
.github/workflows/           portfolio.yml, o "Atualizar portfólio" (só roda manualmente)
vercel.json                  cabeçalhos de segurança e cache, barra final, redirects
public/
├─ 404.html                  página de erro, com CSS embutido
├─ fonts/                    as duas famílias em .woff2 (subconjunto latino)
├─ equipe/                   fotos da equipe em JPEG + variantes WebP (`npm run images`)
├─ marcas/                   logo que não cabe em SVG inline (Composer)
├─ projetos/                 prints dos projetos em PNG + WebP (gerados por `npm run portfolio`)
└─ …                         ícones, og-cover.png, robots.txt, sitemap.xml e
                             manifest: todos GERADOS, não edite à mão
scripts/
├─ lib/seo-head.mjs          o <head> de cada idioma (canonical, hreflang, OG)
├─ lib/png.mjs, lib/mark.mjs codec de PNG e recorte da marca, sem dependências
├─ lib/browser.mjs           Chrome/Edge headless pelo DevTools Protocol, sem dependências
├─ sync-portfolio.mjs        prints dos projetos do projetos.json
├─ generate-*.mjs            ícones, og-cover, SEO
├─ prerender.mjs             renderiza os três idiomas e todas as rotas de seção
├─ check-seo.mjs             revisão automática do build
└─ check-prod.mjs            testes HTTP do site publicado
src/
├─ data/
│  ├─ site.js                conteúdo em português (fonte das formas)
│  ├─ site.en.js, site.es.js traduções
│  ├─ portfolio.js           lê e valida o projetos.json, no idioma de cada página
│  └─ seo.js                 metadados, domínio e metadados por idioma
├─ i18n/
│  ├─ locales.js             lista de idiomas e funções de rota (sem React)
│  └─ LocaleContext.jsx      useContent, useLocalePath, fill()
├─ styles/                   index.css (tokens), hero.css, services.css, team.css
├─ hooks/                    reveal, scroll, seção ativa, altura da barra
├─ lib/anchors.js            rotas de seção em todos os idiomas e a rolagem
├─ components/
│  ├─ primitives/            Section, Reveal, Card, Button, Carousel, Icon
│  ├─ layout/                Navbar, LanguageSwitcher, Footer, StructuredData…
│  └─ sections/              uma seção por arquivo
│     ├─ hero/               HeroStage, HeroMark3D, starGeometry, HeroBackdrop
│     └─ services/           ServiceVisual (miniaturas dos formatos)
├─ App.jsx                   ordem das seções
├─ main.jsx                  lê o idioma da URL e hidrata
└─ entry-server.jsx          render(idioma), usado só pelo prerender
```

## Marca, imagens e fontes

**Ícones.** `brand/logo.png` é a única fonte dos ícones e fica fora de
`public/` de propósito, porque tem 1,1 MB e nenhum navegador a pede.
`npm run icons` recorta o canvas morto, centraliza a estrela num quadrado e
gera cada tamanho. Nos tamanhos de aba (16, 32 e 48 px) o script engrossa o
traço antes de reduzir e reforça o contraste depois; a dose fica na tabela
`TARGETS`. `ICON_THEME=white npm run icons` inverte a placa.

**Imagem de compartilhamento.** `public/og-cover.png` (1200×630) é gerada por
`npm run og` e não tem texto: as redes desenham `og:title` ao lado. Para uma
capa com texto, exporte 1200×630 e sobrescreva o arquivo.

**Fontes.** `src/styles/fonts.css` aponta para `public/fonts`, só com o
subconjunto latino, e o `index.html` pré-carrega os dois arquivos. Para
atualizar: `npm update` e depois `npm run fonts`.

**Ícones da interface.** `primitives/Icon.jsx` reúne ícones de traço desenhados
à mão e logos de marca com a geometria do Simple Icons. Sem `title`, o ícone é
decorativo e sai da árvore de acessibilidade.

## Acessibilidade e movimento

- Cada `<section>` é uma região nomeada pelo próprio `<h2>`.
- O menu marca a seção sendo lida com cor e traço, nunca só com cor, e com
  `aria-current`.
- Alvos de toque têm no mínimo 24 px. O foco aparece como um anel branco.
- Toda animação respeita `prefers-reduced-motion`, num único bloco em
  `index.css`.
- Efeitos que seguem o cursor (brilho dos cards, halo da Equipe, inclinação da
  estrela) escrevem custom properties sem re-render do React e ignoram dedo e
  caneta.

## Rolagem e desempenho

- **Rolagem suave.** Com mouse ou trackpad, o Lenis (`src/lib/smoothScroll.js`)
  interpola a rolagem: a roda deixa de andar em degraus. No toque, no teclado
  e com movimento reduzido, a rolagem é a nativa. Âncoras e o "voltar ao
  campo com erro" do formulário passam por `scrollToElement`, que usa o Lenis
  quando ele está ligado; o desconto da barra continua sendo o
  `scroll-margin-top`. Com o menu do celular aberto, o Lenis para.
- **Animação fora da tela não roda.** `usePauseOffscreen` marca
  `data-offscreen` nas seções longe da tela, e o CSS pausa tudo dentro delas.
- **Fundo global parado.** Os três halos com `blur(150px)` não derivam mais.
- **Sem `will-change` em massa.** O `[data-reveal]` não reserva mais uma
  camada de compositor por bloco ainda não revelado.
- **Sem órbitas na plataforma.** Os dois pontos de luz que corriam pelas
  elipses do chão saíram (03/12/2026), e com eles os keyframes.

Medido em 03/12/2026 (Chrome headless, 1440×900, 2×), antes → depois:
recálculo de estilo com o Hero parado de ~295 → ~150 ms a cada 4 s; rolando a
página com a roda, quadro médio de 50 → 20 ms e quadros acima de 25 ms de
165 → 65 (com o Lenis o mesmo teste percorre menos página, então essa parte é
aproximada).
