/**
 * Sincroniza a seção "Projetos" com o GitHub da LZdevelopers.
 *
 *   npm run portfolio                         (ou pelo GitHub: Actions → "Atualizar portfólio")
 *   PORTFOLIO_PRINTS=todos npm run portfolio  refaz o print de todos
 *   PORTFOLIO_PRINTS=fileosophy npm run portfolio
 *
 * QUEM APARECE NO SITE: só os repositórios PÚBLICOS da organização com o
 * tópico `lzdev-portfolio` e um `portfolio.json` na raiz. Tirar o tópico tira
 * o projeto do site na próxima sincronização. Formato do arquivo:
 * docs/PORTFOLIO.md.
 *
 * O QUE ESTE SCRIPT ESCREVE:
 *   · src/data/portfolio.generated.js   os projetos, na ordem de `ordem`
 *   · public/projetos/<repo>.png        o print de cada projeto (1280×862)
 *   · src/data/seo.js                   lastmod de /, /en e /es, se os dados mudaram
 * Os WebP saem depois, com `npm run images` (o workflow encadeia os dois).
 *
 * PRINT — QUANDO: o print só é refeito quando alguém pede. Por padrão
 * (PORTFOLIO_PRINTS=novos) só o projeto que ainda não tem print ganha um; os
 * outros continuam com o que já está publicado. `todos` refaz todos; uma lista
 * de repositórios separados por vírgula refaz só esses.
 *
 * PRINT — COMO: o padrão das capturas do site. A página abre numa tela de
 * 1910×929 (um monitor Full HD com a barra do navegador), em português, tema
 * escuro, fuso de Brasília e movimento reduzido — assim nenhuma animação de
 * entrada sai pela metade. Do print, só a coluna central de 1380×929 (do logo
 * aos botões do cabeçalho, sem as bordas vazias), reduzida para 1280×862.
 * Se o repositório tiver um print próprio (`"print"` no portfolio.json), ele
 * vale no lugar do automático, com o mesmo recorte.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { openBrowser } from './lib/browser.mjs'
import { publicDir, repoRoot } from './lib/mark.mjs'

const ORG = process.env.PORTFOLIO_ORG ?? 'LZdevelopers'
const TOPIC = 'lzdev-portfolio'
const LOCALES = ['pt', 'en', 'es']

/** Tela do print e o recorte central (ver o cabeçalho). */
const SCREEN = { width: 1910, height: 929 }
const CROP = { width: 1380, height: 929 }
const OUTPUT_WIDTH = 1280
/** Respiro depois do `load`: fontes, imagens tardias e dados (clima, hora). */
const SETTLE_MS = 5000

const OUT_DATA = join(repoRoot, 'src', 'data', 'portfolio.generated.js')
const SEO_FILE = join(repoRoot, 'src', 'data', 'seo.js')
const SHOTS_DIR = join(publicDir, 'projetos')

const printsWanted = (process.env.PORTFOLIO_PRINTS ?? 'novos').trim().toLowerCase() || 'novos'

/* -------------------------------------------------------------------------- */
/*  1 · GitHub                                                                */
/* -------------------------------------------------------------------------- */
const headers = {
  Accept: 'application/vnd.github+json',
  'X-GitHub-Api-Version': '2022-11-28',
  'User-Agent': 'lzdev-website-portfolio',
  ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
}

async function github(path, accept) {
  const response = await fetch(`https://api.github.com${path}`, {
    headers: accept ? { ...headers, Accept: accept } : headers,
  })
  if (response.status === 404) return null
  if (!response.ok) throw new Error(`GitHub respondeu ${response.status} em ${path}: ${await response.text()}`)
  return accept?.includes('raw') ? Buffer.from(await response.arrayBuffer()) : response.json()
}

/** Todos os repositórios públicos da organização (paginado, 100 por vez). */
async function listRepos() {
  const repos = []
  for (let page = 1; ; page += 1) {
    const batch = await github(`/orgs/${ORG}/repos?type=public&per_page=100&page=${page}`)
    if (!batch) throw new Error(`organização ${ORG} não encontrada no GitHub`)
    repos.push(...batch)
    if (batch.length < 100) return repos
  }
}

const rawFile = (repo, path) =>
  github(`/repos/${repo.full_name}/contents/${encodeURI(path)}?ref=${repo.default_branch}`, 'application/vnd.github.raw+json')

/* -------------------------------------------------------------------------- */
/*  2 · portfolio.json → projeto                                              */
/* -------------------------------------------------------------------------- */
const problems = []

function readProject(repo, json) {
  const where = `${repo.name}/portfolio.json`
  const fail = (message) => problems.push(`${where}: ${message}`)

  let data
  try {
    data = JSON.parse(json.toString('utf8').replace(/^﻿/, ''))
  } catch (error) {
    fail(`JSON inválido (${error.message})`)
    return null
  }

  const texts = (field) => {
    const value = data[field]
    if (!value || typeof value !== 'object') {
      fail(`falta "${field}" com os textos em ${LOCALES.join(', ')}`)
      return null
    }
    for (const locale of LOCALES) {
      if (typeof value[locale] !== 'string' || !value[locale].trim()) fail(`falta "${field}.${locale}"`)
    }
    return Object.fromEntries(LOCALES.map((locale) => [locale, String(value[locale] ?? '').trim()]))
  }

  const site = data.site ?? ''
  if (site && !/^https:\/\//.test(site)) fail(`"site" precisa começar com https:// (veio "${site}")`)
  if (!Array.isArray(data.stack) || !data.stack.length) fail('falta "stack" (lista de tecnologias)')
  if (data.ordem !== undefined && !Number.isFinite(data.ordem)) fail('"ordem" precisa ser um número')
  if (!site && !data.print) fail('sem "site" e sem "print": não há de onde tirar a imagem do card')

  return {
    slug: repo.name.toLowerCase(),
    order: Number.isFinite(data.ordem) ? data.ordem : 1000,
    name: String(data.nome ?? repo.name).trim(),
    category: texts('categoria'),
    text: texts('descricao'),
    stack: (data.stack ?? []).map(String),
    url: site,
    repo: repo.html_url,
    print: data.print ? String(data.print) : null,
    source: repo,
  }
}

/* -------------------------------------------------------------------------- */
/*  3 · Prints                                                                */
/* -------------------------------------------------------------------------- */
function wantsPrint(project, file) {
  if (printsWanted === 'todos') return true
  if (printsWanted === 'novos') return !existsSync(file)
  const list = printsWanted.split(',').map((item) => item.trim())
  return list.includes(project.slug) || list.includes(project.name.toLowerCase()) || !existsSync(file)
}

/** Dimensões de um PNG lidas do cabeçalho IHDR. */
const pngSize = (bytes) => ({ width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) })

async function prepare(page, { width, height }) {
  await page.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false })
  await page.send('Emulation.setEmulatedMedia', {
    features: [
      { name: 'prefers-color-scheme', value: 'dark' },
      { name: 'prefers-reduced-motion', value: 'reduce' },
    ],
  })
  await page.send('Emulation.setTimezoneOverride', { timezoneId: 'America/Sao_Paulo' }).catch(() => {})
  await page.send('Emulation.setLocaleOverride', { locale: 'pt-BR' }).catch(() => {})
  await page.send('Network.setUserAgentOverride', {
    userAgent: (await page.send('Browser.getVersion')).userAgent.replace('HeadlessChrome', 'Chrome'),
    acceptLanguage: 'pt-BR,pt;q=0.9',
  })
}

async function navigate(page, url) {
  const loaded = page.once('Page.loadEventFired')
  const { errorText } = await page.send('Page.navigate', { url })
  if (errorText) throw new Error(`não abriu ${url}: ${errorText}`)
  await loaded
}

/** Print do site no ar: tela 1910×929, coluna central de 1380, saída 1280 de largura. */
async function shootLive(page, url) {
  await prepare(page, SCREEN)
  await navigate(page, url)
  await new Promise((resolve) => setTimeout(resolve, SETTLE_MS))
  // A página pode ter rolado sozinha (âncora, foco): o print é sempre do topo.
  await page.send('Runtime.evaluate', { expression: 'window.scrollTo(0, 0)' })
  await new Promise((resolve) => setTimeout(resolve, 400))
  const { data } = await page.send('Page.captureScreenshot', {
    format: 'png',
    clip: {
      x: (SCREEN.width - CROP.width) / 2,
      y: 0,
      width: CROP.width,
      height: CROP.height,
      scale: OUTPUT_WIDTH / CROP.width,
    },
  })
  return Buffer.from(data, 'base64')
}

/**
 * Print enviado pelo repositório: o mesmo recorte do automático — a imagem
 * cobre 1280×862 alinhada pelo TOPO e pelo CENTRO (`object-fit: cover`). Num
 * print de tela cheia isso é exatamente a coluna central de 1380×929.
 */
async function shootProvided(page, bytes, name) {
  const output = { width: OUTPUT_WIDTH, height: Math.round((CROP.height * OUTPUT_WIDTH) / CROP.width) }
  const mime = name.toLowerCase().endsWith('.png') ? 'image/png' : name.toLowerCase().endsWith('.webp') ? 'image/webp' : 'image/jpeg'
  await prepare(page, output)
  await navigate(page, 'about:blank')
  await page.send('Runtime.evaluate', {
    awaitPromise: true,
    expression: `(async () => {
      document.documentElement.style.cssText = 'margin:0;background:#000'
      document.body.style.margin = '0'
      const img = new Image()
      img.style.cssText = 'display:block;width:${output.width}px;height:${output.height}px;object-fit:cover;object-position:center top'
      img.src = 'data:${mime};base64,${bytes.toString('base64')}'
      document.body.append(img)
      await img.decode()
    })()`,
  })
  const { data } = await page.send('Page.captureScreenshot', {
    format: 'png',
    clip: { x: 0, y: 0, width: output.width, height: output.height, scale: 1 },
  })
  return Buffer.from(data, 'base64')
}

/* -------------------------------------------------------------------------- */
/*  4 · Execução                                                              */
/* -------------------------------------------------------------------------- */
const repos = (await listRepos()).filter((repo) => !repo.private && !repo.archived && repo.topics?.includes(TOPIC))
if (!repos.length) {
  console.error(`Nenhum repositório público de ${ORG} tem o tópico "${TOPIC}". Nada foi alterado.`)
  process.exit(1)
}

const projects = []
for (const repo of repos) {
  const json = await rawFile(repo, 'portfolio.json')
  if (!json) {
    problems.push(`${repo.name}: tem o tópico "${TOPIC}" mas não tem portfolio.json na raiz da branch ${repo.default_branch}`)
    continue
  }
  const project = readProject(repo, json)
  if (project) projects.push(project)
}

// Tudo ou nada: com um portfolio.json quebrado, o site não muda — melhor do
// que publicar a seção com um projeto faltando ou com texto vazio.
if (problems.length) {
  console.error('O portfólio NÃO foi atualizado:\n')
  for (const problem of problems) console.error(`  · ${problem}`)
  process.exit(1)
}

projects.sort((a, b) => a.order - b.order || a.name.localeCompare(b.name, 'pt-BR'))
mkdirSync(SHOTS_DIR, { recursive: true })

const { page, close } = await openBrowser()
try {
  await page.send('Page.enable')
  for (const project of projects) {
    const file = join(SHOTS_DIR, `${project.slug}.png`)
    if (!wantsPrint(project, file)) {
      console.log(`${project.name.padEnd(24)} print mantido`)
      continue
    }
    let png
    if (project.print) {
      const bytes = await rawFile(project.source, project.print)
      if (!bytes) throw new Error(`${project.source.name}: "print" aponta para ${project.print}, que não existe no repositório`)
      png = await shootProvided(page, bytes, project.print)
      console.log(`${project.name.padEnd(24)} print do repositório (${project.print})`)
    } else {
      png = await shootLive(page, project.url)
      console.log(`${project.name.padEnd(24)} print novo de ${project.url}`)
    }
    writeFileSync(file, png)
  }
} finally {
  close()
}

// Prints e variantes de projetos que saíram do portfólio: a pasta é desta
// sincronização, e arquivo órfão em public/ continuaria publicado à toa.
const keep = new Set(projects.map((project) => project.slug))
for (const file of readdirSync(SHOTS_DIR)) {
  const base = file.replace(/(-\d+)?\.(png|webp)$/, '')
  if (/\.(png|webp)$/.test(file) && !keep.has(base)) {
    rmSync(join(SHOTS_DIR, file))
    console.log(`removido public/projetos/${file} (o projeto saiu do portfólio)`)
  }
}

const items = projects.map((project) => {
  const file = join(SHOTS_DIR, `${project.slug}.png`)
  return {
    name: project.name,
    category: project.category,
    text: project.text,
    image: existsSync(file) ? `/projetos/${project.slug}.png` : '',
    shot: existsSync(file) ? pngSize(readFileSync(file)) : null,
    stack: project.stack,
    url: project.url,
    repo: project.repo,
  }
})

const generated = `/**
 * GERADO por \`npm run portfolio\` (scripts/sync-portfolio.mjs) a partir dos
 * repositórios de ${ORG} com o tópico "${TOPIC}". NÃO EDITE À MÃO: a próxima
 * sincronização sobrescreve. Para mudar um projeto, edite o portfolio.json
 * dele e rode o workflow "Atualizar portfólio" — ver docs/PORTFOLIO.md.
 */
export default ${JSON.stringify(items, null, 2)}
`

const previous = existsSync(OUT_DATA) ? readFileSync(OUT_DATA, 'utf8').replace(/\r\n/g, '\n') : ''
if (previous === generated) {
  console.log('\nportfolio · dados iguais aos publicados')
} else {
  writeFileSync(OUT_DATA, generated, 'utf8')
  // O texto da página mudou: o lastmod das três versões acompanha (seo.js
  // explica por que a data só muda quando o CONTEÚDO muda).
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date())
  const seo = readFileSync(SEO_FILE, 'utf8')
  const bumped = seo.replace(/(\{ path: '\/(?:en|es)?', lastmod: ')\d{4}-\d{2}-\d{2}(' \})/g, `$1${today}$2`)
  writeFileSync(SEO_FILE, bumped, 'utf8')
  console.log(`\nportfolio · ${items.length} projeto(s) em src/data/portfolio.generated.js · lastmod ${today}`)
}
