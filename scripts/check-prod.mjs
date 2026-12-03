/**
 * Testes HTTP do site NO AR — o que o check local (check-seo.mjs) não enxerga.
 *
 *   npm run check:prod                                  → produção (SITE_URL)
 *   npm run check:prod -- https://<deploy>.vercel.app   → um preview da Vercel
 *   (preview protegido: segredo de bypass em VERCEL_AUTOMATION_BYPASS_SECRET)
 *
 * O check local lê dist/ e garante que o HTML está certo. Este aqui pergunta ao
 * SERVIDOR: o domínio canônico responde 200 ou redireciona? O www cai no
 * domínio certo em um salto? O endereço que não existe devolve 404 de verdade
 * (e não a home com 200, o "soft 404")? Os cabeçalhos de segurança e de cache
 * do vercel.json chegaram? O certificado está válido nos dois hosts? São
 * exatamente as respostas que o Googlebot recebe, e nenhuma delas está no
 * código-fonte.
 *
 * Só leitura: GET e HEAD, nenhuma alteração em lugar nenhum. Precisa de rede.
 * Sai com código 1 se encontrar ERRO, como o check local.
 *
 * Num preview, os testes de domínio (apex/www, HTTP → HTTPS, certificado do
 * domínio) são pulados — eles só fazem sentido no endereço de produção — e o
 * `X-Robots-Tag: noindex` que a Vercel põe em todo preview é o esperado.
 */
import { readFileSync } from 'node:fs'
import { connect } from 'node:tls'
import { SITE_URL, absolute } from '../src/data/seo.js'
import { projects } from '../src/data/site.js'
import { localizePath } from '../src/i18n/locales.js'
import { ROUTES, routeLocale } from '../src/lib/anchors.js'
import { iconLinks, iconProblems, imageInfo, largestSide } from './lib/favicon.mjs'

const base = (process.argv[2] ?? SITE_URL).replace(/\/+$/, '')
const production = base === SITE_URL
/** Onde os testes de conteúdo rodam: `base`, ou para onde o domínio canônico redireciona hoje. */
let target = base
const canonicalHost = new URL(SITE_URL).host
const alternateHost = canonicalHost.startsWith('www.') ? canonicalHost.slice(4) : `www.${canonicalHost}`

const errors = []
const warnings = []
const notes = []
const fail = (message) => errors.push(message)
const warn = (message) => warnings.push(message)
const note = (message) => notes.push(message)

const USER_AGENT = 'lzdev-check-prod/1.0 (verificacao tecnica do proprio site)'

/* Preview protegido (Vercel → Settings → Deployment Protection): com o segredo
   de "Protection Bypass for Automation" nesta variável, cada requisição AO
   PREVIEW o leva no cabeçalho que a Vercel reconhece. Só em preview — a
   produção é pública —, só para o host testado — os sites dos projetos são de
   outros domínios e nunca recebem o segredo — e o valor nunca é impresso. */
const BYPASS = production ? '' : (process.env.VERCEL_AUTOMATION_BYPASS_SECRET ?? '').trim()
const BYPASS_HOST = new URL(base).host

/**
 * Uma requisição, SEM seguir redirecionamento — o salto é parte do teste.
 * `ua` troca o user-agent (o favicon é testado como o Googlebot o busca);
 * `buffer` traz os bytes, para conferir imagem sem confiar no Content-Type.
 */
async function request(url, { method = 'GET', ua = USER_AGENT } = {}) {
  const bypass = BYPASS && new URL(url).host === BYPASS_HOST
  const response = await fetch(url, {
    method,
    redirect: 'manual',
    headers: { 'user-agent': ua, ...(bypass && { 'x-vercel-protection-bypass': BYPASS }) },
    signal: AbortSignal.timeout(20_000),
  })
  const buffer = method === 'GET' ? Buffer.from(await response.arrayBuffer()) : Buffer.alloc(0)
  const body = buffer.toString('utf8')
  return { url, status: response.status, headers: response.headers, location: response.headers.get('location'), body, buffer }
}

/** Segue os redirecionamentos à mão, guardando cada salto. */
async function follow(url, limit = 10) {
  const hops = []
  let current = url
  for (let i = 0; i < limit; i++) {
    const response = await request(current)
    hops.push(response)
    if (response.status < 300 || response.status >= 400 || !response.location) return { hops, final: response }
    const next = new URL(response.location, current).href
    if (hops.some((hop) => hop.url === next)) return { hops, final: response, loop: next }
    current = next
  }
  return { hops, final: hops.at(-1), tooMany: true }
}

const canonicalOf = (doc) => doc.match(/<link\s+rel="canonical"[^>]*href="([^"]*)"/)?.[1]
const robotsMetaOf = (doc) => doc.match(/<meta\s+name="robots"[^>]*content="([^"]*)"/)?.[1] ?? ''
const isNoindex = (value) =>
  value
    .toLowerCase()
    .split(',')
    .map((d) => d.trim())
    .some((d) => d === 'noindex' || d === 'none')
const permanent = (status) => status === 301 || status === 308
const describe = (hops) => hops.map((hop) => `${hop.url} (${hop.status})`).join(' → ')

/** Endereço de produção → o mesmo caminho no endereço testado (preview). */
const onBase = (url) => url.replace(SITE_URL, target)

/* -------------------------------------------------------------------------- */
/*  1 · DOMÍNIO — o canônico responde, o resto converge para ele              */
/* -------------------------------------------------------------------------- */
async function checkDomain() {
  const home = await request(`${SITE_URL}/`)
  const inverted = home.status >= 300 && home.status < 400
  if (inverted) {
    fail(
      `${SITE_URL}/ REDIRECIONA (${home.status}) para ${home.location}. O canonical, o sitemap, o robots.txt e o JSON-LD declaram ${SITE_URL}/ como o endereço oficial — o Google recebe uma URL canônica que manda para outra. Correção no painel da Vercel (Settings → Domains): ${canonicalHost} servindo a produção e ${alternateHost} redirecionando para ele. Passo a passo em docs/SEO-PRODUCAO.md.`
    )
    /* O conteúdo continua sendo testado — onde ele está de fato. Sem isto, um
       único problema de domínio virava vinte erros repetidos. */
    const { final } = await follow(`${SITE_URL}/`)
    if (final.status === 200) {
      target = new URL(final.url).origin
      note(`os testes de conteúdo abaixo rodam em ${target}, para onde ${SITE_URL} redireciona hoje`)
    }
  } else if (home.status !== 200) {
    fail(`${SITE_URL}/ respondeu ${home.status}.`)
  } else {
    note(`${SITE_URL}/ responde 200, sem redirecionamento`)
  }

  /* Cada variante precisa terminar no endereço canônico, com o MESMO caminho,
     só com redirecionamento permanente e sem loop. */
  const variants = [
    [`http://${canonicalHost}/`, `${SITE_URL}/`],
    [`http://${alternateHost}/`, `${SITE_URL}/`],
    [`https://${alternateHost}/`, `${SITE_URL}/`],
    [`https://${alternateHost}/projetos`, `${SITE_URL}/projetos`],
    [`http://${alternateHost}/faq`, `${SITE_URL}/faq`],
  ]
  for (const [from, expected] of variants) {
    const { hops, final, loop, tooMany } = await follow(from)
    if (loop || tooMany) {
      fail(`LOOP de redirecionamento a partir de ${from}: ${describe(hops)}`)
      continue
    }
    const redirects = hops.slice(0, -1)
    const temporary = redirects.filter((hop) => !permanent(hop.status))
    if (temporary.length) fail(`redirecionamento não permanente em ${describe(hops)} — use 301/308.`)
    if (inverted) {
      /* Com o domínio invertido, toda variante termina no host errado — é o
         mesmo problema, já relatado acima. Aqui fica só o retrato de hoje. */
      warn(`hoje (consequência do erro de domínio): ${describe(hops)}`)
    } else if (final.url !== expected) {
      fail(`${from} termina em ${final.url} (${final.status}), não em ${expected}: ${describe(hops)}`)
    } else if (final.status !== 200) {
      fail(`${from} chega a ${expected}, mas ela responde ${final.status}.`)
    } else if (redirects.length > 1) {
      warn(`${from} chega ao destino certo em ${redirects.length} saltos (${describe(hops)}). Funciona — o Google segue até 10 —, mas um salto só é o ideal.`)
    } else {
      note(`${from} → ${expected} em ${redirects.length} salto${redirects.length === 1 ? '' : 's'}`)
    }
  }
}

/** Certificado TLS: válido, emitido para o host e com folga até vencer. */
function checkCertificate(host) {
  return new Promise((resolve) => {
    const socket = connect({ host, port: 443, servername: host, timeout: 15_000 }, () => {
      const cert = socket.getPeerCertificate()
      const days = Math.floor((new Date(cert.valid_to) - Date.now()) / 86_400_000)
      if (!socket.authorized) fail(`certificado de ${host} inválido: ${socket.authorizationError}`)
      else if (days < 14) warn(`certificado de ${host} vence em ${days} dias (${cert.valid_to}) — a Vercel renova sozinha; se não renovar, confira o DNS.`)
      else note(`TLS de ${host}: válido, emitido por ${cert.issuer?.O ?? '?'}, vence em ${days} dias`)
      socket.end()
      resolve()
    })
    socket.on('error', (error) => {
      fail(`não foi possível abrir TLS com ${host}: ${error.message}`)
      resolve()
    })
    socket.on('timeout', () => {
      fail(`TLS com ${host}: tempo esgotado`)
      socket.destroy()
      resolve()
    })
  })
}

/* -------------------------------------------------------------------------- */
/*  2 · ARQUIVOS DO ROBÔ                                                      */
/* -------------------------------------------------------------------------- */
async function checkRobotsAndSitemap() {
  const robots = await request(`${target}/robots.txt`)
  if (robots.status !== 200) fail(`robots.txt respondeu ${robots.status}${robots.location ? ` → ${robots.location}` : ''}.`)
  else {
    if (!(robots.headers.get('content-type') ?? '').startsWith('text/plain')) warn(`robots.txt com content-type ${robots.headers.get('content-type')}.`)
    if (!robots.body.includes(`Sitemap: ${absolute('/sitemap.xml')}`)) fail(`robots.txt não declara "Sitemap: ${absolute('/sitemap.xml')}".`)
    if (/^Disallow:\s*\/\s*$/im.test(robots.body)) fail('robots.txt publicado tem "Disallow: /" — o site inteiro está bloqueado.')
    note('robots.txt: 200, sem bloqueio, aponta para o sitemap canônico')
  }

  const sitemap = await request(`${target}/sitemap.xml`)
  if (sitemap.status !== 200) {
    fail(`sitemap.xml respondeu ${sitemap.status}${sitemap.location ? ` → ${sitemap.location}` : ''}.`)
    return []
  }
  if (!/xml/.test(sitemap.headers.get('content-type') ?? '')) warn(`sitemap.xml com content-type ${sitemap.headers.get('content-type')}.`)
  const locs = [...sitemap.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
  if (!locs.length) fail('sitemap.xml publicado sem nenhuma <loc>.')
  note(`sitemap.xml: 200, ${locs.length} URL(s)`)
  return locs
}

/* -------------------------------------------------------------------------- */
/*  3 · AS PÁGINAS DO SITEMAP                                                 */
/* -------------------------------------------------------------------------- */
async function checkPages(locs) {
  let home = null
  for (const loc of locs) {
    if (!loc.startsWith(SITE_URL)) {
      fail(`o sitemap publicado lista ${loc}, fora de ${SITE_URL}.`)
      continue
    }
    const page = await request(onBase(loc))
    if (page.status !== 200) {
      fail(`${onBase(loc)} (do sitemap) respondeu ${page.status}${page.location ? ` → ${page.location}` : ''} — URL de sitemap precisa responder 200 sem redirecionar.`)
      continue
    }
    const robotsHeader = page.headers.get('x-robots-tag') ?? ''
    if (isNoindex(robotsHeader)) {
      if (production) fail(`${loc} responde com X-Robots-Tag: ${robotsHeader} — a página está proibida de entrar no Google.`)
      else note(`preview com X-Robots-Tag: ${robotsHeader} (esperado: a Vercel bloqueia previews)`)
    }
    if (canonicalOf(page.body) !== loc) fail(`${loc}: canonical publicado é "${canonicalOf(page.body)}".`)
    if (isNoindex(robotsMetaOf(page.body))) fail(`${loc}: meta robots "${robotsMetaOf(page.body)}".`)
    if (!/<title>[^<]+<\/title>/.test(page.body)) fail(`${loc}: sem <title>.`)
    if (!page.body.includes('application/ld+json')) fail(`${loc}: sem JSON-LD no HTML publicado.`)
    const root = page.body.match(/<div id="root">([\s\S]*)<\/div>\s*<\/body>/)?.[1] ?? ''
    if (root.length < 10_000) fail(`${loc}: #root com ${root.length} bytes — o HTML publicado não tem o conteúdo pré-renderizado.`)
    if (/<(?:script|link|img|source|iframe)\b[^>]*\s(?:src|href|srcset)="http:\/\//i.test(page.body)) {
      fail(`${loc}: recurso carregado por http:// (conteúdo misto).`)
    }
    note(`${onBase(loc)}: 200, canonical ${loc}, indexável, ${(root.length / 1024).toFixed(0)} kB pré-renderizados`)
    if (new URL(loc).pathname === '/') home = page
  }
  return home
}

/* -------------------------------------------------------------------------- */
/*  4 · ROTAS, 404 E DUPLICATAS                                               */
/* -------------------------------------------------------------------------- */
async function checkRoutes() {
  const before = errors.length
  for (const path of Object.keys(ROUTES)) {
    if (path === '/') continue
    const page = await request(`${target}${path}`)
    if (page.status !== 200) {
      fail(`${target}${path} respondeu ${page.status} — o link do menu para essa seção está quebrado no ar.`)
      continue
    }
    /* Cada idioma é uma página própria: /en/faq aponta para /en, não para a
       raiz em português (o hreflang liga as três versões). */
    const home = absolute(localizePath('/', routeLocale(path)))
    if (canonicalOf(page.body) !== home) fail(`${path}: canonical "${canonicalOf(page.body)}", esperado ${home}.`)
  }
  /* O "ok" só sai se NENHUMA rota falhou — antes ele aparecia junto com os erros. */
  if (errors.length === before) note(`rotas de seção: ${Object.keys(ROUTES).length - 1} respondem 200 com canonical para a página do idioma`)

  /* Barra final: /projetos/ e /projetos são duas URLs. O vercel.json
     (`trailingSlash: false`) junta as duas num 308. */
  const slash = await request(`${target}/projetos/`)
  if (permanent(slash.status) && new URL(slash.location, target).pathname === '/projetos') note('/projetos/ → 308 → /projetos (barra final consolidada)')
  else if (slash.status === 200) warn('/projetos/ responde 200 junto com /projetos — duas URLs para o mesmo conteúdo (o canonical resolve, mas o vercel.json deveria redirecionar).')
  else fail(`/projetos/ respondeu ${slash.status}${slash.location ? ` → ${slash.location}` : ''}.`)

  const index = await request(`${target}/index.html`)
  if (permanent(index.status) && new URL(index.location, target).pathname === '/') note('/index.html → redireciona para /')
  else if (index.status === 200) warn('/index.html responde 200 — uma cópia da home em outra URL (o vercel.json deveria redirecionar).')
  else fail(`/index.html respondeu ${index.status}.`)

  /* Rotas aposentadas: cada redirect de caminho fixo do vercel.json (ex.:
     /numeros, a seção que saiu da página) responde 301/308 para o destino.
     Enquanto o deploy novo não sobe, a rota antiga ainda responde 200. */
  const vercel = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'))
  for (const rule of vercel.redirects ?? []) {
    if (rule.has || rule.source === '/index.html' || /[:(*]/.test(rule.source)) continue
    const retired = await request(`${target}${rule.source}`)
    const landed = retired.location ? new URL(retired.location, target).pathname : null
    if (permanent(retired.status) && landed === rule.destination) note(`${rule.source} → ${retired.status} → ${rule.destination} (rota aposentada)`)
    else if (retired.status === 200) warn(`${rule.source} responde 200 — o vercel.json manda redirecionar para ${rule.destination}; o deploy com essa regra ainda não está no ar.`)
    else fail(`${rule.source} respondeu ${retired.status}${retired.location ? ` → ${retired.location}` : ''}, esperado redirecionamento permanente para ${rule.destination}.`)
  }

  /* Soft 404: endereço inexistente respondendo 200 é o Google indexando uma
     página de erro como conteúdo. */
  const missing = await request(`${target}/pagina-que-nao-existe-${Date.now()}`)
  if (missing.status === 200) fail('um endereço inexistente respondeu 200 — soft 404. Não configure reescrita de SPA (/* → /index.html).')
  else if (missing.status !== 404) fail(`um endereço inexistente respondeu ${missing.status}, não 404.`)
  else if (!isNoindex(robotsMetaOf(missing.body))) warn('a página 404 publicada não tem meta noindex.')
  else note('endereço inexistente: 404 de verdade, com a página de erro e noindex')
}

/* -------------------------------------------------------------------------- */
/*  5 · CABEÇALHOS, CACHE E RECURSOS                                          */
/* -------------------------------------------------------------------------- */
async function checkHeadersAndAssets(home) {
  if (!home) return
  const h = home.headers

  /* HSTS só vale em resposta HTTPS — o navegador ignora o cabeçalho em HTTP,
     então num servidor local de teste a ausência não diz nada. */
  if (target.startsWith('https://') && !h.get('strict-transport-security')) fail('sem Strict-Transport-Security (HSTS).')
  if (h.get('x-content-type-options') !== 'nosniff') warn('sem X-Content-Type-Options: nosniff.')
  if (!h.get('referrer-policy')) warn('sem Referrer-Policy.')
  const csp = h.get('content-security-policy')
  if (!csp) warn('sem Content-Security-Policy.')
  if (!h.get('x-frame-options') && !/frame-ancestors/.test(csp ?? '')) warn('sem proteção contra iframe (X-Frame-Options ou frame-ancestors).')
  if (h.get('content-encoding')) note(`HTML comprimido (${h.get('content-encoding')})`)
  else warn('HTML sem compressão.')
  if (csp && h.get('x-content-type-options')) note('cabeçalhos de segurança do vercel.json presentes (CSP, nosniff, Referrer-Policy, frame)')

  /* Os assets com hash no nome podem ficar em cache por um ano: o nome muda
     a cada build, então nunca existe versão velha presa no navegador. */
  const assets = [...home.body.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((m) => m[1])
  for (const asset of [...new Set(assets)]) {
    const response = await request(`${target}${asset}`, { method: 'HEAD' })
    if (response.status !== 200) fail(`${asset} respondeu ${response.status}.`)
    else if (!/immutable/.test(response.headers.get('cache-control') ?? '')) {
      warn(`${asset} com Cache-Control "${response.headers.get('cache-control')}" — asset com hash pode ser "max-age=31536000, immutable".`)
    }
  }
  if (assets.length) note(`assets do build: ${assets.length} arquivo(s) respondendo 200`)

  /* Tudo o que o <head> e o corpo referenciam por caminho: favicon, manifest,
     fontes, imagens, links internos. */
  const paths = new Set(['/favicon.ico'])
  for (const [, path] of home.body.matchAll(/\s(?:href|src)="(\/[^"#?]*)"/g)) if (!path.startsWith('/assets/')) paths.add(path)
  for (const [, srcset] of home.body.matchAll(/\ssrcset="([^"]+)"/gi)) {
    for (const candidate of srcset.split(',')) paths.add(candidate.trim().split(/\s+/)[0])
  }
  const og = home.body.match(/<meta\s+property="og:image"[^>]*content="([^"]*)"/)?.[1]
  if (og) paths.add(new URL(og).pathname)

  const broken = []
  for (const path of paths) {
    const response = await request(`${target}${path}`, { method: 'HEAD' })
    if (response.status !== 200) broken.push(`${path} (${response.status})`)
  }
  if (broken.length) fail(`recursos ou links internos sem resposta 200: ${broken.join(', ')}`)
  else note(`${paths.size} recursos e links internos (favicon, ícones, fontes, imagens, og:image, rotas) respondem 200`)
}

/* -------------------------------------------------------------------------- */
/*  6 · FAVICON — do jeito que o Google busca                                 */
/*                                                                            */
/*  Googlebot lê o <head> da home; Googlebot-Image baixa cada ícone. Cada     */
/*  arquivo tem de chegar como imagem de verdade (não uma página de erro com  */
/*  200), quadrada, e pelo menos um maior que 48×48. Regras em                */
/*  scripts/lib/favicon.mjs. Status ≠ 200 já sai na lista de recursos acima.  */
/* -------------------------------------------------------------------------- */
const GOOGLEBOT = 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)'
const GOOGLEBOT_IMAGE = 'Googlebot-Image/1.0'

async function checkFavicon(home) {
  if (!home) return
  const bot = await request(`${target}/`, { ua: GOOGLEBOT })
  if (bot.status !== 200) fail(`a home respondeu ${bot.status} para o user-agent do Googlebot — o Google não leria o <head> com o favicon.`)

  const declared = iconLinks(home.body.slice(0, home.body.indexOf('</head>')))
  if (!declared.length) {
    fail('a home publicada não declara favicon no <head> (<link rel="icon">).')
    return
  }

  const infos = []
  const problems = []
  for (const link of declared) {
    const icon = await request(new URL(link.href, `${target}/`).href, { ua: GOOGLEBOT_IMAGE })
    if (icon.status !== 200) {
      problems.push(`${link.href} respondeu ${icon.status} para Googlebot-Image`)
      continue
    }
    const type = icon.headers.get('content-type') ?? ''
    if (!type.startsWith('image/')) problems.push(`${link.href} servido como "${type}"`)
    const info = imageInfo(icon.buffer)
    infos.push(info)
    for (const problem of iconProblems(info, link.sizes)) problems.push(`${link.href}: ${problem}`)
  }

  const ico = await request(`${target}/favicon.ico`, { ua: GOOGLEBOT_IMAGE })
  if (ico.status === 200 && imageInfo(ico.buffer)?.format !== 'ICO') problems.push('/favicon.ico responde 200, mas não é um ICO válido')

  for (const problem of problems) fail(`favicon: ${problem}.`)
  const largest = largestSide(infos)
  if (largest <= 48) warn(`o maior favicon publicado tem ${largest}px — o Google recomenda maior que 48×48.`)
  if (!problems.length) {
    note(`favicon: ${declared.length} declarações, todas imagens quadradas e acessíveis ao Googlebot-Image; maior ${largest}×${largest}${ico.status === 200 ? ' · /favicon.ico válido' : ''}`)
  }
}

/* -------------------------------------------------------------------------- */
/*  7 · PORTFÓLIO — o botão "Abrir o site no ar" abre?                        */
/*                                                                            */
/*  Kimori e Tio Preto saíram do portfólio respondendo "Application not       */
/*  found", e nada aqui percebia. Cada link externo da seção #projetos da     */
/*  página PUBLICADA — o botão que o visitante vê, e não a lista do           */
/*  repositório — tem de chegar (seguindo redirecionamento) a uma página HTML */
/*  com 200, e não a um erro da hospedagem. São outros domínios: o segredo do */
/*  preview não vai junto.                                                    */
/* -------------------------------------------------------------------------- */
async function checkProjects(home) {
  if (!home) return
  const start = home.body.indexOf('id="projetos"')
  if (start === -1) {
    warn('a página publicada não tem a seção #projetos — o teste do portfólio não rodou.')
    return
  }
  const section = home.body.slice(start, home.body.indexOf('</section>', start))
  const ownHost = new URL(target).host
  const links = [...new Set([...section.matchAll(/\shref="(https?:\/\/[^"]+)"/g)].map((m) => m[1]))].filter(
    (url) => new URL(url).host !== ownHost
  )
  const nameOf = (url) => projects.items.find((project) => project.url === url)?.name
  const broken = []
  for (const url of links) {
    const label = nameOf(url) ? `${nameOf(url)}: ${url}` : url
    try {
      const { final, loop, tooMany } = await follow(url)
      const type = final.headers.get('content-type') ?? ''
      if (loop || tooMany) broken.push(`${label} entra em loop de redirecionamento`)
      else if (final.status !== 200 || !type.includes('text/html')) broken.push(`${label} respondeu ${final.status} (${type || 'sem Content-Type'})`)
    } catch (error) {
      broken.push(`${label} não respondeu (${error.cause?.code ?? error.name})`)
    }
  }
  for (const message of broken) fail(`projeto do portfólio fora do ar — ${message}. O botão "Abrir o site no ar" leva a um erro; tire o projeto de projects.items ou corrija o endereço.`)
  if (links.length && !broken.length) note(`portfólio: ${links.length} link(s) de projeto na página publicada, todos abrindo com 200 (${links.join(', ')})`)
}

/* -------------------------------------------------------------------------- */
let blocked = false
try {
  if (production) {
    await checkDomain()
    await checkCertificate(canonicalHost)
    await checkCertificate(alternateHost)
  } else {
    note(`modo preview (${base}): testes de domínio e certificado de ${canonicalHost} pulados${BYPASS ? ' · com bypass de proteção' : ''}`)
    const probe = await request(`${base}/`)
    /* Protegido, todo o resto testaria a tela de login da Vercel: um erro só,
       com o caminho, em vez de dezenas de falsos. A proteção aparece de dois
       jeitos — 401/403, ou (Vercel Authentication) um 302 para o login em
       vercel.com/sso-api, que foi o que um preview real devolveu. */
    const toVercelLogin = probe.status >= 300 && probe.status < 400 && /^https:\/\/vercel\.com\/(sso-api|login)/.test(probe.location ?? '')
    if (probe.status === 401 || probe.status === 403 || toVercelLogin) {
      blocked = true
      fail(
        BYPASS
          ? `${base}/ respondeu ${probe.status} mesmo com VERCEL_AUTOMATION_BYPASS_SECRET — o segredo não confere com o do projeto (Settings → Deployment Protection → Protection Bypass for Automation).`
          : `${base}/ respondeu ${probe.status}: o preview está protegido (Vercel → Settings → Deployment Protection). Rode com o segredo de "Protection Bypass for Automation" em VERCEL_AUTOMATION_BYPASS_SECRET, ou teste logado no navegador. Demais testes pulados.`
      )
    }
  }

  /* Contra o host que REALMENTE responde: com o domínio canônico
     redirecionando, os testes de conteúdo rodam onde o conteúdo está. */
  if (!blocked) {
    const locs = await checkRobotsAndSitemap()
    const home = await checkPages(locs)
    await checkRoutes()
    await checkHeadersAndAssets(home)
    await checkFavicon(home)
    await checkProjects(home)
  }
} catch (error) {
  fail(`falha de rede: ${error.cause?.code ?? ''} ${error.message} — sem acesso à internet o teste de produção não roda.`)
}

console.log(`\ncheck:prod · ${base}${production ? ' (produção)' : ' (preview)'}\n`)
for (const message of notes) console.log(`  ok    ${message}`)
for (const message of warnings) console.log(`  aviso ${message}`)
for (const message of errors) console.log(`  ERRO  ${message}`)
console.log(`\n${errors.length} erro(s) · ${warnings.length} aviso(s)\n`)
process.exit(errors.length ? 1 : 0)
