/**
 * Revisão automática do build — a lista de conferência, executável.
 *
 *   npm run build && npm run check
 *
 * Ele lê dist/ (o site como o servidor vai entregá-lo) e verifica o que dá para
 * verificar sem abrir um navegador: âncoras que não existem, imagem sem alt,
 * hierarquia de headings furada, link externo sem rel, title comprido, JSON-LD
 * inválido, sitemap apontando para outro domínio, og:image que não foi
 * publicado. São exatamente os erros que ninguém vê olhando a tela — e que só
 * aparecem semanas depois, num relatório do Search Console.
 *
 * Sai com código 1 se encontrar ERRO (algo quebrado) e 0 com AVISOS (algo a
 * melhorar), para poder virar etapa de CI sem travar o time por um aviso.
 * O `npm run build` roda este check no fim: um erro aqui reprova o deploy na
 * Vercel, e o site no ar continua sendo a versão anterior, que funcionava.
 *
 * Tudo aqui é LOCAL — nenhuma requisição de rede. O que só dá para conferir no
 * servidor de verdade (redirecionamentos, status HTTP, cabeçalhos, certificado)
 * está em scripts/check-prod.mjs (`npm run check:prod`).
 */
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { SITE_URL, absolute, pageMeta, pages, site } from '../src/data/seo.js'
import { LOCALES, localizePath } from '../src/i18n/locales.js'
import { ROUTES, routeLocale } from '../src/lib/anchors.js'
import { validateProjects } from '../src/data/portfolio.js'
import { iconLinks, iconProblems, imageInfo, largestSide } from './lib/favicon.mjs'
import { repoRoot } from './lib/mark.mjs'

const dist = join(repoRoot, 'dist')
const errors = []
const warnings = []
const notes = []

const fail = (message) => errors.push(message)
const warn = (message) => warnings.push(message)
const note = (message) => notes.push(message)

if (!existsSync(join(dist, 'index.html'))) {
  console.error('dist/index.html não existe — rode `npm run build` primeiro.')
  process.exit(1)
}

const html = readFileSync(join(dist, 'index.html'), 'utf8')

/** Caminho sem a barra final — a mesma normalização de src/lib/anchors.js. */
const normalize = (path) => (path.length > 1 ? path.replace(/\/+$/, '') : path)

/**
 * O caminho leva a algo publicado? Uma rota de ROUTES (que o prerender copia
 * para dist/<rota>/index.html) ou um arquivo de dist/.
 */
const isPublished = (path) => {
  const clean = normalize(decodeURI(path.split(/[?#]/)[0]))
  if (Object.hasOwn(ROUTES, clean)) return true
  const file = join(dist, clean.slice(1))
  return existsSync(file) && statSync(file).isFile()
}

/** O arquivo de dist/ que o servidor entrega para um caminho de página. */
const pageFile = (path) => {
  const clean = normalize(path)
  return clean === '/' ? join(dist, 'index.html') : join(dist, clean.slice(1), 'index.html')
}

const canonicalOf = (doc) => doc.match(/<link\s+rel="canonical"[^>]*href="([^"]*)"/)?.[1]
const robotsMetaOf = (doc) => doc.match(/<meta\s+name="robots"[^>]*content="([^"]*)"/)?.[1] ?? ''

/* -------------------------------------------------------------------------- */
/*  1 · PRERENDER — o conteúdo chegou ao HTML?                                */
/* -------------------------------------------------------------------------- */
const root = html.match(/<div id="root">([\s\S]*)<\/div>\s*<\/body>/)
const rootHtml = root ? root[1] : ''
if (rootHtml.length < 10_000) {
  fail(
    `#root tem só ${rootHtml.length} bytes: o prerender não rodou, e o site será publicado em branco para quem não executa JavaScript (WhatsApp, LinkedIn, Facebook, Discord).`
  )
} else {
  note(`prerender: ${(rootHtml.length / 1024).toFixed(0)} kB de conteúdo dentro de #root`)
}

/* -------------------------------------------------------------------------- */
/*  2 · HEADINGS — um H1 e nenhum nível pulado                                */
/* -------------------------------------------------------------------------- */
const headings = [...html.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/g)].map((m) => ({
  level: Number(m[1]),
  text: m[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
}))

const h1s = headings.filter((h) => h.level === 1)
if (h1s.length !== 1) fail(`a página tem ${h1s.length} <h1> — precisa ter exatamente um.`)
else note(`H1: "${h1s[0].text}"`)

let previous = 0
for (const heading of headings) {
  if (previous && heading.level > previous + 1) {
    fail(`heading pula de H${previous} para H${heading.level} em "${heading.text}" — a estrutura fica mentindo sobre quem contém quem.`)
  }
  if (!heading.text) fail(`existe um H${heading.level} vazio.`)
  previous = heading.level
}
note(`headings: ${headings.filter((h) => h.level === 2).length} H2, ${headings.filter((h) => h.level === 3).length} H3, ${headings.filter((h) => h.level === 4).length} H4`)

/* -------------------------------------------------------------------------- */
/*  3 · LINKS — âncora que não existe, href morto, aba nova sem rel           */
/* -------------------------------------------------------------------------- */
const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))
const anchors = [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)]

let internal = 0
let external = 0

for (const [, attrs, inner] of anchors) {
  const href = attrs.match(/href="([^"]*)"/)?.[1]
  const text = inner.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
  const label = attrs.match(/aria-label="([^"]*)"/)?.[1]

  if (href === undefined) {
    fail(`existe um <a> sem href (texto: "${text || '—'}") — link que não leva a nada.`)
    continue
  }
  if (href === '' || href === '#') {
    fail(`link morto href="${href}" (texto: "${text || label || '—'}").`)
    continue
  }
  if (!text && !label) {
    fail(`link sem nome acessível para href="${href}" — leitor de tela anuncia só a URL.`)
  }

  if (href.startsWith('#')) {
    internal += 1
    const id = href.slice(1)
    if (!ids.has(id)) fail(`âncora "${href}" não existe na página (nenhum elemento com id="${id}").`)
  } else if (href.startsWith('/') && !href.startsWith('//')) {
    /* Link interno por caminho (/servicos, /projetos…): precisa cair numa rota
       de ROUTES ou num arquivo publicado. Sem isto, um link para uma seção que
       mudou de nome passava pelo check e virava 404 no ar. */
    internal += 1
    if (!isPublished(href)) {
      fail(`link interno "${href}" não leva a nada publicado — não é rota de ROUTES (src/lib/anchors.js) nem arquivo em dist/.`)
    }
  } else if (/^https?:\/\//.test(href)) {
    external += 1
    const target = attrs.match(/target="([^"]*)"/)?.[1]
    const rel = attrs.match(/rel="([^"]*)"/)?.[1] ?? ''
    if (target === '_blank' && !rel.includes('noopener')) {
      fail(`link externo abre em nova aba sem rel="noopener": ${href}`)
    }
    if (href.startsWith('http://')) warn(`link externo sem HTTPS: ${href}`)
  } else if (!href.startsWith('mailto:') && !href.startsWith('tel:')) {
    warn(`href com formato inesperado: ${href}`)
  }
}
note(`links: ${internal} internos (rotas e âncoras), ${external} externos, todos com destino`)

/* As rotas de seção: o id que cada uma rola até existe, e a cópia do HTML que
   o prerender gerou está lá — com o MESMO canonical da raiz do idioma dela
   (/en/projetos → /en). As raízes dos idiomas são páginas de verdade e são
   conferidas na seção 8. */
const localeRoots = new Set(LOCALES.map((locale) => localizePath('/', locale.code)))
for (const [path, id] of Object.entries(ROUTES)) {
  if (!ids.has(id)) fail(`a rota ${path} rola até id="${id}", que não existe na página.`)
  if (localeRoots.has(path)) continue
  const root = absolute(localizePath('/', routeLocale(path)))
  const file = pageFile(path)
  if (!existsSync(file)) {
    fail(`a rota ${path} não foi publicada (falta dist${path}/index.html) — o link responderia 404.`)
    continue
  }
  const copy = readFileSync(file, 'utf8')
  if (canonicalOf(copy) !== root) {
    fail(`dist${path}/index.html tem canonical "${canonicalOf(copy)}" — as rotas de seção precisam apontar para ${root}.`)
  }
}
note(`rotas de seção: ${Object.keys(ROUTES).length - localeRoots.size} publicadas (${LOCALES.length} idiomas), todas com canonical para a raiz do idioma`)

/* A página 404 é HTML solto (public/404.html): os links dela também. */
if (existsSync(join(dist, '404.html'))) {
  const notFound = readFileSync(join(dist, '404.html'), 'utf8')
  if (!robotsMetaOf(notFound).includes('noindex')) fail('404.html sem <meta name="robots" content="noindex"> — se for servida com 200, vira soft 404 indexado.')
  for (const [, href] of notFound.matchAll(/\shref="(\/[^"]*)"/g)) {
    if (!isPublished(href)) fail(`404.html tem link para "${href}", que não existe.`)
  }
  for (const [, src] of notFound.matchAll(/\ssrc="(\/[^"]*)"/g)) {
    if (!isPublished(src)) fail(`404.html carrega "${src}", que não existe no build.`)
  }
}

/* -------------------------------------------------------------------------- */
/*  4 · IMAGENS — alt sempre presente, dimensão declarada                     */
/* -------------------------------------------------------------------------- */
const images = [...html.matchAll(/<img\b([^>]*)>/g)].map((m) => m[1])
for (const attrs of images) {
  const src = attrs.match(/src="([^"]*)"/)?.[1] ?? '(sem src)'
  if (!/\salt="/.test(attrs)) {
    fail(`<img src="${src}"> sem atributo alt. (Decorativa? Então alt="" explícito.)`)
  }
  if (!/\swidth="/.test(attrs) || !/\sheight="/.test(attrs)) {
    warn(`<img src="${src}"> sem width/height — o layout pode pular quando a imagem chega.`)
  }
  if (src.startsWith('/') && !existsSync(join(dist, src.slice(1)))) {
    fail(`<img src="${src}"> aponta para um arquivo que não existe no build.`)
  }
}
note(`imagens: ${images.length}, todas com alt`)

/* As variantes WebP dos <picture> (src/data/images.json): um srcset apontando
   para arquivo que não existe é imagem quebrada justamente para quem tem o
   navegador mais novo — o PNG de reserva nunca seria tentado. */
let variants = 0
/* `i`: o React escreve `srcSet`, e atributo HTML não diferencia maiúsculas. */
for (const [, srcset] of html.matchAll(/<source\b[^>]*\ssrcset="([^"]*)"/gi)) {
  for (const candidate of srcset.split(',')) {
    const file = candidate.trim().split(/\s+/)[0]
    variants += 1
    if (file.startsWith('/') && !existsSync(join(dist, file.slice(1)))) {
      fail(`srcset aponta para ${file}, que não existe no build — rode \`npm run images\`.`)
    }
  }
}
if (variants) note(`variantes responsivas: ${variants} arquivos de srcset, todos publicados`)

/* -------------------------------------------------------------------------- */
/*  5 · METADADOS                                                             */
/* -------------------------------------------------------------------------- */
const title = html.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? ''
if (!title) fail('sem <title>.')
else if (title.length > 60) warn(`<title> com ${title.length} caracteres: o Google corta perto de 60. ("${title}")`)
else note(`<title> (${title.length} caracteres): "${title}"`)

const description = html.match(/<meta\s+name="description"[^>]*content="([^"]*)"/)?.[1] ?? ''
if (!description) fail('sem meta description.')
else if (description.length > 165) warn(`meta description com ${description.length} caracteres: o resultado de busca corta perto de 160.`)
else if (description.length < 70) warn(`meta description com só ${description.length} caracteres — sobra espaço para explicar melhor.`)
else note(`meta description: ${description.length} caracteres`)

const canonical = canonicalOf(html)
if (!canonical) fail('sem <link rel="canonical">.')
else if (!canonical.startsWith(SITE_URL)) fail(`canonical aponta para fora do domínio configurado (${canonical} ≠ ${SITE_URL}).`)
else if (canonical !== absolute('/')) fail(`a home tem canonical "${canonical}" — precisa ser ela mesma, ${absolute('/')}.`)
else note(`canonical: ${canonical}`)

/* noindex acidental: o erro mais caro que uma linha de <head> pode causar. */
const robotsMeta = robotsMetaOf(html)
const directives = robotsMeta.toLowerCase().split(',').map((d) => d.trim())
if (directives.includes('noindex') || directives.includes('none')) fail(`a home tem <meta name="robots" content="${robotsMeta}"> — ela sairia do Google.`)
else note(`meta robots: "${robotsMeta || '(ausente — o padrão é indexar)'}"`)

/* O mesmo endereço em todo lugar que declara "esta é a página". */
const ogUrl = html.match(/<meta\s+property="og:url"[^>]*content="([^"]*)"/)?.[1]
if (ogUrl && canonical && ogUrl !== canonical) fail(`og:url (${ogUrl}) diferente do canonical (${canonical}).`)

if (!/<html[^>]+lang="pt-BR"/.test(html)) fail('o <html> não declara lang="pt-BR".')
if (!/<meta\s+name="viewport"/.test(html)) fail('sem meta viewport — o site não se adapta ao celular.')

/* Open Graph: as tags existem E a imagem foi publicada de fato. */
for (const property of ['og:title', 'og:description', 'og:image', 'og:url', 'og:type']) {
  if (!html.includes(`property="${property}"`)) fail(`sem ${property}.`)
}
const ogImage = html.match(/<meta\s+property="og:image"[^>]*content="([^"]*)"/)?.[1]
if (ogImage) {
  const file = ogImage.replace(SITE_URL, '')
  if (!existsSync(join(dist, file.replace(/^\//, '')))) {
    fail(`og:image aponta para ${ogImage}, que NÃO existe no build — o cartão de compartilhamento sai sem imagem.`)
  } else {
    note(`og:image publicada: ${file}`)
  }
}

/* -------------------------------------------------------------------------- */
/*  6 · JSON-LD                                                               */
/* -------------------------------------------------------------------------- */
const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
if (!blocks.length) fail('nenhum bloco JSON-LD no HTML — os dados estruturados não chegaram ao build.')
for (const [, raw] of blocks) {
  try {
    const data = JSON.parse(raw)
    const nodes = data['@graph'] ?? [data]
    note(`JSON-LD válido: ${nodes.map((n) => n['@type']).join(', ')}`)

    if (data['@context'] !== 'https://schema.org') fail(`JSON-LD com @context "${data['@context']}" — o esperado é https://schema.org.`)
    for (const node of nodes) {
      if (!node['@type']) fail('existe um nó de JSON-LD sem @type.')
      if (node['@id'] && !node['@id'].startsWith(SITE_URL)) fail(`@id "${node['@id']}" fora do domínio configurado.`)
    }

    /* Os três nós que dizem "quem é e onde está" precisam concordar com o
       <head>: um WebPage com url diferente do canonical é a página dizendo
       duas coisas sobre si mesma. */
    const byType = (type) => nodes.find((n) => n['@type'] === type)
    const org = byType('Organization')
    const website = byType('WebSite')
    const webpage = byType('WebPage')
    if (!org) fail('JSON-LD sem Organization — é ele que diz ao Google quem é a LZdev.')
    if (!website) fail('JSON-LD sem WebSite — é dele que sai o nome do site no resultado de busca.')
    for (const node of [org, website, webpage].filter(Boolean)) {
      if (node.url !== absolute('/')) fail(`${node['@type']}.url é "${node.url}" — precisa ser ${absolute('/')}, o canonical.`)
    }
    if (website && website.name !== site.name) fail(`WebSite.name é "${website.name}", e a marca é "${site.name}".`)

    /* O logo precisa existir de verdade e ser legível sobre fundo branco —
       é assim que o Google o mostra. */
    const logo = org?.logo?.url ?? org?.logo
    if (!logo) warn('Organization sem logo.')
    else if (!logo.startsWith(SITE_URL) || !existsSync(join(dist, logo.slice(SITE_URL.length + 1)))) {
      fail(`o logo do JSON-LD (${logo}) não existe no build.`)
    } else {
      note(`logo da organização publicado: ${logo.slice(SITE_URL.length)}`)
    }
    /* Marcação de avaliação sem avaliação na página é o motivo nº 1 de punição
       manual de dados estruturados. Se um dia alguém adicionar, o check reclama. */
    if (raw.includes('aggregateRating') || raw.includes('"review"')) {
      fail('o JSON-LD declara nota/avaliação. A página não exibe avaliações de clientes com autor e nota — isso é marcação enganosa.')
    }
  } catch (error) {
    fail(`JSON-LD inválido: ${error.message}`)
  }
}

/* -------------------------------------------------------------------------- */
/*  7 · ARQUIVOS QUE O BUSCADOR PROCURA                                       */
/* -------------------------------------------------------------------------- */
for (const file of ['robots.txt', 'sitemap.xml', 'site.webmanifest', '404.html', 'og-cover.png', 'favicon.ico']) {
  if (!existsSync(join(dist, file))) fail(`dist/${file} não foi publicado.`)
}

if (existsSync(join(dist, 'robots.txt'))) {
  const robots = readFileSync(join(dist, 'robots.txt'), 'utf8')
  if (!/^User-agent:\s*\*\s*$/im.test(robots)) fail('robots.txt sem "User-agent: *" — as regras não se aplicam a ninguém.')
  const sitemaps = [...robots.matchAll(/^Sitemap:\s*(\S+)\s*$/gim)].map((m) => m[1])
  if (!sitemaps.includes(absolute('/sitemap.xml'))) fail('robots.txt não aponta para o sitemap do domínio configurado.')
  for (const url of sitemaps) if (!url.startsWith(SITE_URL)) fail(`robots.txt declara um sitemap fora do domínio: ${url}`)
  if (/^Disallow:\s*\/\s*$/im.test(robots)) fail('robots.txt tem "Disallow: /" — isso bloqueia o site inteiro.')
  if (/Disallow:.*\.(css|js)/i.test(robots)) fail('robots.txt bloqueia CSS ou JavaScript — o Google renderiza a página e veria um site quebrado.')
  if (/^Disallow:\s*\/assets/im.test(robots)) fail('robots.txt bloqueia /assets — é lá que estão o CSS e o JavaScript.')
  if (/^Noindex:/im.test(robots)) warn('robots.txt usa "Noindex:", que o Google não suporta desde 2019 — use a meta robots.')
  note(`robots.txt: sem bloqueio de página, CSS ou JS · sitemap em ${sitemaps.join(', ')}`)
}

if (existsSync(join(dist, 'sitemap.xml'))) {
  const sitemap = readFileSync(join(dist, 'sitemap.xml'), 'utf8')
  const today = new Date().toISOString().slice(0, 10)

  /* Estrutura: o que o protocolo exige (sitemaps.org) e o Search Console recusa
     quando falta. Uma validação contra o XSD oficial está documentada em
     docs/SEO-PRODUCAO.md; aqui fica o que dá para conferir sem rede. */
  if (!sitemap.startsWith('<?xml version="1.0" encoding="UTF-8"?>')) fail('sitemap.xml não começa com a declaração <?xml version="1.0" encoding="UTF-8"?>.')
  if (!sitemap.includes('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">')) fail('sitemap.xml sem <urlset> com o namespace do protocolo.')
  if (!/<\/urlset>\s*$/.test(sitemap)) fail('sitemap.xml não fecha o </urlset>.')
  const blocks = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => m[1])
  if (blocks.length !== (sitemap.match(/<url>/g) ?? []).length) fail('sitemap.xml tem <url> sem fechamento.')
  if (blocks.length > 50_000 || Buffer.byteLength(sitemap) > 50 * 1024 * 1024) fail('sitemap.xml passa do limite do protocolo (50 mil URLs ou 50 MB).')
  if (/&(?!amp;|lt;|gt;|quot;|apos;)/.test(sitemap)) fail('sitemap.xml tem "&" sem escapar — XML inválido.')

  const locs = []
  for (const block of blocks) {
    const loc = block.match(/<loc>([^<]+)<\/loc>/)?.[1]
    const lastmod = block.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1]
    if (!loc) {
      fail('sitemap.xml tem um <url> sem <loc>.')
      continue
    }
    locs.push(loc)

    let url
    try {
      url = new URL(loc)
    } catch {
      fail(`sitemap lista "${loc}", que não é uma URL absoluta.`)
      continue
    }
    if (!loc.startsWith(SITE_URL)) fail(`sitemap lista ${loc}, fora do domínio configurado.`)
    if (url.hash) fail(`sitemap lista uma âncora (${loc}) — âncora não é URL.`)
    if (url.search) fail(`sitemap lista uma URL com parâmetro (${loc}).`)

    /* A URL do sitemap precisa existir, ser a canônica DELA MESMA e poder ser
       indexada. Qualquer uma das três falhando, o Search Console a reporta
       como problema — e o sitemap perde credibilidade com o robô. */
    const path = normalize(url.pathname)
    if (!localeRoots.has(path) && Object.hasOwn(ROUTES, path)) {
      fail(`sitemap lista a rota de seção ${loc} — ela tem canonical para a raiz e não deve ser enviada.`)
    }
    const file = pageFile(path)
    if (!existsSync(file)) {
      fail(`sitemap lista ${loc}, mas não existe página publicada para ela (${file.slice(dist.length)}).`)
    } else {
      const doc = readFileSync(file, 'utf8')
      if (canonicalOf(doc) !== loc) fail(`${loc} está no sitemap mas o canonical dela é "${canonicalOf(doc)}".`)
      const meta = robotsMetaOf(doc).toLowerCase()
      if (meta.includes('noindex') || meta.split(',').map((d) => d.trim()).includes('none')) {
        fail(`${loc} está no sitemap e tem noindex.`)
      }
    }

    if (lastmod) {
      if (!/^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2}))?$/.test(lastmod)) {
        fail(`lastmod "${lastmod}" fora do formato W3C (AAAA-MM-DD).`)
      } else if (lastmod.slice(0, 10) > today) {
        fail(`lastmod "${lastmod}" está no futuro — data falsa ensina o Google a ignorar o campo.`)
      }
    }
  }
  if (!locs.length) fail('sitemap.xml sem nenhuma <loc>.')
  if (new Set(locs).size !== locs.length) fail('sitemap.xml lista a mesma URL mais de uma vez.')
  note(`sitemap: ${locs.length} URL(s), todas publicadas, autocanônicas e indexáveis — ${locs.join(', ')}`)
}

/* lastmod esquecido: o conteúdo (src/data/site.js, ou os projetos do
   projetos.json) mudou num commit DEPOIS da data declarada no sitemap. Só aviso, e só onde há histórico do git — no build da Vercel o
   .git não existe, e a verificação é pulada em silêncio. */
const PORTFOLIO_FILE = 'projetos.json'
const CONTENT_FILES = {
  pt: ['src/data/site.js', PORTFOLIO_FILE],
  en: ['src/data/site.en.js', PORTFOLIO_FILE],
  es: ['src/data/site.es.js', PORTFOLIO_FILE],
}
for (const locale of LOCALES) {
  try {
    const page = pages.find((item) => item.path === localizePath('/', locale.code))
    for (const source of CONTENT_FILES[locale.code]) {
      const changed = execFileSync('git', ['log', '-1', '--format=%cs', '--', source], {
        cwd: repoRoot,
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
      }).trim()
      if (page && changed && changed > page.lastmod) {
        warn(`${source} mudou em ${changed}, depois do lastmod de ${page.path} (${page.lastmod}) — atualize \`pages\` em src/data/seo.js.`)
      }
    }
  } catch {
    /* sem git: nada a comparar */
  }
}

/* -------------------------------------------------------------------------- */
/*  7b · vercel.json — a CSP libera o script inline que o build gerou?        */
/*                                                                            */
/*  A Content Security Policy libera o único script inline do site (a classe  */
/*  `js` no <html>) pelo hash do conteúdo. Se alguém mudar uma vírgula desse  */
/*  script e não atualizar o hash, o navegador o bloqueia em produção — sem   */
/*  erro no build, sem nada na tela. Aqui o build reprova antes.              */
/* -------------------------------------------------------------------------- */
const vercelPath = join(repoRoot, 'vercel.json')
if (!existsSync(vercelPath)) {
  warn('vercel.json não existe — os cabeçalhos de segurança e de cache não serão aplicados.')
} else {
  let vercel
  try {
    vercel = JSON.parse(readFileSync(vercelPath, 'utf8'))
  } catch (error) {
    fail(`vercel.json inválido: ${error.message} — a Vercel recusaria o deploy.`)
  }

  if (vercel) {
    const headerValue = (key) =>
      (vercel.headers ?? [])
        .flatMap((rule) => rule.headers ?? [])
        .find((header) => header.key.toLowerCase() === key.toLowerCase())?.value
    const csp = headerValue('Content-Security-Policy')

    if (csp) {
      const scriptSrc = csp.split(';').map((d) => d.trim()).find((d) => d.startsWith('script-src')) ?? ''
      const documents = ['index.html', '404.html'].filter((file) => existsSync(join(dist, file)))
      let inline = 0
      for (const file of documents) {
        const doc = readFileSync(join(dist, file), 'utf8')
        /* Só script EXECUTÁVEL: com src externo ou bloco de dados (JSON-LD) a
           CSP não se aplica ao conteúdo inline. */
        for (const [, attrs, body] of doc.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
          if (/\ssrc=/.test(attrs) || /type="application\/ld\+json"/.test(attrs) || !body.trim()) continue
          inline += 1
          const hash = `'sha256-${createHash('sha256').update(body, 'utf8').digest('base64')}'`
          if (!scriptSrc.includes(hash)) {
            fail(`script inline de dist/${file} não está liberado na CSP do vercel.json — o navegador o bloquearia. Troque o hash em script-src por ${hash}.`)
          }
          if (/[\r\n]/.test(body)) {
            warn(`o script inline de dist/${file} tem quebra de linha — o hash muda entre CRLF (Windows) e LF (Vercel). Deixe-o em uma linha só.`)
          }
        }
      }
      if (!/frame-ancestors/.test(csp)) warn('CSP sem frame-ancestors — o site pode ser embutido em iframe de terceiros.')
      note(`vercel.json: CSP cobre ${inline} script(s) inline pelo hash`)
    } else {
      warn('vercel.json sem Content-Security-Policy.')
    }

    /* Redirecionamento de domínio mora no PAINEL da Vercel (Settings → Domains).
       Um redirect por host aqui, somado ao do painel no sentido contrário, é
       loop infinito — e o site inteiro fora do ar. */
    const hostRules = (vercel.redirects ?? []).filter((rule) => (rule.has ?? []).some((condition) => condition.type === 'host'))
    if (hostRules.length) {
      warn('vercel.json tem redirect condicionado a host. Confirme que o painel da Vercel não redireciona no sentido contrário (loop).')
    }

    /* Rota aposentada (ex.: /numeros, a seção que saiu da página) redireciona
       para a raiz. Se ela voltar a ROUTES sem o redirect sair daqui, a Vercel
       redireciona ANTES de servir a cópia — a seção fica inalcançável pelo link. */
    for (const rule of vercel.redirects ?? []) {
      if (!rule.has && Object.hasOwn(ROUTES, rule.source)) {
        fail(`vercel.json redireciona "${rule.source}", que também é rota de ROUTES — o link para essa seção nunca chegaria à página. Tire um dos dois.`)
      }
    }
  }
}

/* -------------------------------------------------------------------------- */
/*  7c · FAVICON — os requisitos do Google (scripts/lib/favicon.mjs)          */
/*                                                                            */
/*  O Google lê o ícone do <head> da HOME. Aqui cada declaração é aberta e    */
/*  conferida: arquivo publicado, imagem de verdade, quadrada, `sizes` certo  */
/*  — e pelo menos uma maior que 48×48, como a documentação recomenda.        */
/* -------------------------------------------------------------------------- */
{
  const head = html.slice(0, html.indexOf('</head>'))
  const declared = iconLinks(head)
  if (iconLinks(html.slice(html.indexOf('</head>'))).length) {
    warn('há <link rel="icon"> fora do <head> — o Google só lê o ícone declarado no <head> da home.')
  }
  if (!declared.length) fail('a home não declara nenhum favicon (<link rel="icon"> no <head>) — o Google não teria ícone para o resultado.')

  const infos = []
  for (const link of declared) {
    if (!link.href.startsWith('/') || link.href.startsWith('//')) {
      warn(`favicon "${link.href}" fora do site: o Google aceita, mas o check só confere arquivos publicados.`)
      continue
    }
    const file = join(dist, link.href.split(/[?#]/)[0])
    if (!existsSync(file) || !statSync(file).isFile()) {
      fail(`favicon ${link.href} (rel="${link.rel}") não foi publicado em dist/.`)
      continue
    }
    const info = imageInfo(readFileSync(file))
    infos.push(info)
    for (const problem of iconProblems(info, link.sizes)) fail(`favicon ${link.href}: ${problem}.`)
  }

  const ico = join(dist, 'favicon.ico')
  if (existsSync(ico)) {
    const info = imageInfo(readFileSync(ico))
    if (info?.format !== 'ICO') fail('dist/favicon.ico não é um arquivo ICO válido.')
    else for (const problem of iconProblems(info)) fail(`favicon.ico: ${problem}.`)
  }

  const largest = largestSide(infos)
  if (declared.length && largest <= 48) {
    warn(`o maior favicon declarado tem ${largest}px — o Google recomenda maior que 48×48.`)
  }
  if (declared.length && infos.length === declared.length && infos.every(Boolean)) {
    note(`favicon: ${declared.length} declarações no <head>, todas imagens quadradas publicadas; maior ${largest}×${largest} (o Google recomenda > 48) · favicon.ico válido`)
  }
}

/* -------------------------------------------------------------------------- */
/*  8 · REGRAS DE CONTEÚDO — preço, prazo e estatística não confirmada        */
/*                                                                            */
/*  A varredura roda no HTML PUBLICADO, não no código-fonte: assim ela pega o */
/*  valor mesmo que ele venha de outro arquivo, de uma tradução ou de um CMS. */
/*                                                                            */
/*  As três reprovam o build (`strict: true`). São decisão fechada da LZdev e */
/*  o site está limpo das três — a trava existe para ninguém reintroduzir um  */
/*  "a partir de R$", um "2 a 3 semanas" ou um "30+ projetos" sem perceber.   */
/*                                                                            */
/*  ESTATÍSTICA só avisava enquanto a seção "Nossos números" (30+, 20+, 10+,  */
/*  100%) estava no ar sem confirmação. A seção saiu em 21/10/2026 porque os  */
/*  números não tinham lastro, e a regra virou trava como as outras duas. Um  */
/*  número confirmado de verdade, quando existir, entra com a regra ajustada  */
/*  de propósito — não por descuido.                                          */
/* -------------------------------------------------------------------------- */

/**
 * Remove do texto todo elemento declarado como IMAGEM (`role="img"`).
 *
 * O painel do Hero é um deles: os números lá dentro ("R$ 48.750,00",
 * "+12,5% este mês", "50k") são dado fictício de um mockup, para a tela parecer
 * um sistema em uso — não são preço nem estatística da empresa. Sem esta
 * exclusão, a varredura reportaria a ilustração e o aviso perderia o sentido.
 *
 * O caminhamento conta `<div` e `</div>` para achar o fechamento certo, em vez
 * de chutar um `</div>` qualquer: dentro do painel há dezenas deles aninhados.
 */
function stripRoleImg(html) {
  let out = html
  let guard = 0
  while (guard++ < 50) {
    const at = out.indexOf('role="img"')
    if (at === -1) break
    const open = out.lastIndexOf('<div', at)
    if (open === -1) break

    let depth = 0
    let i = open
    let end = -1
    while (i < out.length) {
      if (out.startsWith('<div', i)) depth += 1
      else if (out.startsWith('</div>', i)) {
        depth -= 1
        if (depth === 0) {
          end = i + '</div>'.length
          break
        }
      }
      i += 1
    }
    if (end === -1) break
    out = out.slice(0, open) + ' ' + out.slice(end)
  }
  return out
}

/** Texto visível: sem tags, sem script/style, com as entidades mais comuns. */
const textOf = (body) =>
  stripRoleImg(body)
    .replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/\s+/g, ' ')

/**
 * As regras valem para os TRÊS idiomas: um "2 weeks" na página em inglês é o
 * mesmo prazo publicado que um "2 semanas" na portuguesa. Por isso cada padrão
 * cobre as três línguas.
 */

const CONTENT_RULES = [
  {
    name: 'PREÇO',
    strict: true,
    /* R$ 1.800 · R$1.800,00 · 1.800 reais · US$ 500 · $500 · € 300 · 500 dollars */
    pattern: /R\$\s?\d|US\$\s?\d|(?:^|[\s(])\$\s?\d|€\s?\d|\d+\s?(?:reais|dollars|d[oó]lares|euros)\b/gi,
    why: 'valor publicado faz o visitante decidir por um número antes de saber o que está comprando.',
  },
  {
    name: 'PRAZO',
    strict: true,
    /* "em 7 dias" · "2 a 3 semanas" · "within 2 weeks" · "en 3 días" · "24 hours" */
    pattern:
      /\b\d+\s?(?:(?:a|to|-)\s?\d+\s?)?(?:hora|horas|hour|hours|dia|dias|d[ií]a|d[ií]as|day|days|semana|semanas|week|weeks|m[eê]s|meses|month|months)\b/gi,
    why: 'prazo sem escopo é chute, e chute publicado vira promessa que alguém cobra.',
  },
  {
    name: 'ESTATÍSTICA NÃO CONFIRMADA',
    strict: true,
    /* "30+ projetos" · "100% de satisfação" · "100% satisfaction" · "10 years of experience" */
    pattern:
      /\b\d+\s?\+|\b\d{2,3}\s?% (?:de |of )?\w+|\b\d+\s?(?:anos|years|a[nñ]os) (?:de |of )?(?:experi[eê]ncia|experiencia|experience|mercado|market)/gi,
    why: 'número de vitrine sem alguém que confirme é o que uma revisão técnica derruba primeiro.',
  },
]

/** Aplica as regras ao texto de uma página; `label` diz qual (ex.: "/en"). */
function checkContent(body, label) {
  const text = textOf(body)
  const excerpt = (match, index) => {
    const from = Math.max(0, index - 40)
    return `…${text.slice(from, index + match.length + 40).trim()}…`
  }

  let clean = 0
  for (const rule of CONTENT_RULES) {
    const hits = [...text.matchAll(rule.pattern)]
    if (!hits.length) {
      clean += 1
      continue
    }
    for (const match of hits) {
      const message = `${rule.name} no texto de ${label} ("${match[0].trim()}") — ${rule.why} Contexto: ${excerpt(match[0], match.index)}`
      if (rule.strict) fail(message)
      else warn(message)
    }
  }
  return { clean, size: text.length }
}

{
  const { clean, size } = checkContent(rootHtml, '/')
  note(
    `regras de conteúdo: ${clean} de ${CONTENT_RULES.length} limpas em ${(size / 1024).toFixed(0)} kB de texto visível — preço, prazo e estatística não confirmada reprovam o build`
  )
}

/* -------------------------------------------------------------------------- */
/*  8b · IDIOMAS — /en e /es são páginas de verdade                           */
/*                                                                            */
/*  Cada versão precisa: existir, declarar o próprio `<html lang>`, ter        */
/*  canonical para SI MESMA (não para a raiz portuguesa — senão o Google       */
/*  descarta a tradução como duplicata), apontar para as três versões por      */
/*  hreflang e passar pelas mesmas travas de conteúdo e de estrutura da home.  */
/*  Um link interno da página em inglês que leva à versão portuguesa também   */
/*  é erro: o visitante clica em "Services" e cai num site em português.      */
/* -------------------------------------------------------------------------- */
const hreflangOf = (doc) =>
  new Map([...doc.matchAll(/<link\s+rel="alternate"\s+hreflang="([^"]+)"\s+href="([^"]+)"/g)].map((m) => [m[1], m[2]]))

const expectedAlternates = new Map([
  ...LOCALES.map((locale) => [locale.lang, absolute(localizePath('/', locale.code))]),
  ['x-default', absolute('/')],
])

for (const locale of LOCALES) {
  const path = localizePath('/', locale.code)
  const url = absolute(path)
  const file = pageFile(path)
  if (!existsSync(file)) {
    fail(`a versão ${locale.name} não foi publicada (falta dist${path === '/' ? '' : path}/index.html).`)
    continue
  }
  const doc = readFileSync(file, 'utf8')
  const meta = pageMeta(locale.code)
  const problems = errors.length

  if (!new RegExp(`<html[^>]+lang="${locale.lang}"`).test(doc)) fail(`${path}: o <html> não declara lang="${locale.lang}".`)
  if (canonicalOf(doc) !== url) fail(`${path}: canonical "${canonicalOf(doc)}" — cada idioma precisa ser canônico de si mesmo (${url}).`)
  const ogUrl = doc.match(/<meta\s+property="og:url"[^>]*content="([^"]*)"/)?.[1]
  if (ogUrl !== url) fail(`${path}: og:url (${ogUrl}) diferente do canonical (${url}).`)

  const docTitle = doc.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? ''
  if (docTitle !== meta.title) fail(`${path}: <title> "${docTitle}" — o esperado era "${meta.title}" (src/data/seo.js).`)
  if (docTitle.length > 60) warn(`${path}: <title> com ${docTitle.length} caracteres: o Google corta perto de 60.`)
  const docDescription = doc.match(/<meta\s+name="description"[^>]*content="([^"]*)"/)?.[1] ?? ''
  if (docDescription.length > 165 || docDescription.length < 70) {
    warn(`${path}: meta description com ${docDescription.length} caracteres (o ideal fica entre 70 e 160).`)
  }

  const found = hreflangOf(doc)
  for (const [lang, href] of expectedAlternates) {
    if (found.get(lang) !== href) fail(`${path}: falta <link rel="alternate" hreflang="${lang}" href="${href}">.`)
  }
  for (const lang of found.keys()) {
    if (!expectedAlternates.has(lang)) fail(`${path}: hreflang "${lang}" não corresponde a nenhum idioma do site.`)
  }

  if (locale.code === LOCALES[0].code) {
    if (errors.length === problems) note(`idioma ${locale.short}: lang, canonical, og:url, title e hreflang (${found.size}) corretos`)
    continue // o resto da home portuguesa já foi conferido acima
  }

  const body = doc.match(/<div id="root">([\s\S]*)<\/div>\s*<\/body>/)?.[1] ?? ''
  if (body.length < 10_000) fail(`${path}: #root tem só ${body.length} bytes — o prerender desta versão não rodou.`)

  const h1 = [...body.matchAll(/<h1\b[^>]*>/g)].length
  if (h1 !== 1) fail(`${path}: a página tem ${h1} <h1> — precisa ter exatamente um.`)

  for (const [, attrs] of body.matchAll(/<a\b([^>]*)>/g)) {
    const href = attrs.match(/\shref="([^"]*)"/)?.[1]
    if (!href || !href.startsWith('/') || href.startsWith('//')) continue
    if (!isPublished(href)) fail(`${path}: link interno "${href}" não leva a nada publicado.`)
    /* `i`: o React escreve `hrefLang`, e atributo HTML não diferencia maiúsculas. */
    else if (Object.hasOwn(ROUTES, normalize(href)) && routeLocale(href) !== locale.code && !/\shreflang="/i.test(attrs)) {
      fail(`${path}: o link "${href}" leva a outro idioma sem ser o seletor de idioma — a página em ${locale.name} mandaria o visitante para outra língua.`)
    }
  }

  for (const [, raw] of body.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      const graph = JSON.parse(raw)['@graph'] ?? []
      const webpage = graph.find((node) => node['@type'] === 'WebPage')
      if (!webpage || webpage.url !== url) fail(`${path}: o WebPage do JSON-LD tem url "${webpage?.url}" — precisa ser ${url}.`)
      if (webpage && webpage.inLanguage !== locale.lang) fail(`${path}: o WebPage do JSON-LD declara inLanguage "${webpage.inLanguage}".`)
    } catch (error) {
      fail(`${path}: JSON-LD inválido: ${error.message}`)
    }
  }

  const { clean, size } = checkContent(body, path)
  if (errors.length === problems) {
    note(
      `idioma ${locale.short}: ${path} publicado com lang, canonical, hreflang, H1, links e JSON-LD corretos · regras de conteúdo ${clean}/${CONTENT_RULES.length} em ${(size / 1024).toFixed(0)} kB`
    )
  }
}

/* -------------------------------------------------------------------------- */
/*  9 · O QUE PRECISA DE GENTE                                                */
/*                                                                            */
/*  O marcador FALTA é só para dado que o site PRECISA e ninguém informou.    */
/*  Campo opcional vazio (foto do time, rede oficial que ainda não existe)    */
/*  não leva o marcador — senão o aviso vira ruído permanente e ninguém mais  */
/*  o lê quando aparecer uma falta de verdade.                                */
/* -------------------------------------------------------------------------- */
/* projetos.json: é editado pelo site do GitHub, sem passar pelo editor de
   código — então é aqui que um texto faltando num idioma ou um link sem
   https:// reprova o deploy, em vez de publicar um card pela metade. */
const projectProblems = validateProjects()
for (const problem of projectProblems) fail(problem)
if (!projectProblems.length) note('projetos.json: todos os projetos com nome, categoria e descrição nos 3 idiomas, tags e links válidos')

const pendings = []
const siteData = readFileSync(join(repoRoot, 'src', 'data', 'site.js'), 'utf8')
for (const [, comment] of siteData.matchAll(/\/\/\s*FALTA:?\s*([^\n]*)/g)) pendings.push(comment.trim())
if (pendings.length) warn(`${pendings.length} pendência(s) marcadas com FALTA em src/data/site.js (dado real que ninguém informou ainda).`)
else note('pendências: nenhum dado obrigatório marcado com FALTA em src/data/site.js')

/* -------------------------------------------------------------------------- */
console.log(`\ncheck · ${site.name} · ${SITE_URL}\n`)
for (const message of notes) console.log(`  ok    ${message}`)
for (const message of warnings) console.log(`  aviso ${message}`)
for (const message of errors) console.log(`  ERRO  ${message}`)

console.log(
  `\n${errors.length} erro(s) · ${warnings.length} aviso(s)\n`
)
process.exit(errors.length ? 1 : 0)
