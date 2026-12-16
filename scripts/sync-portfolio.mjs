/**
 * Tira os prints dos projetos listados no projetos.json.
 *
 *   npm run portfolio                          (ou pelo GitHub: Actions → "Atualizar portfólio")
 *   PORTFOLIO_PRINTS=todos npm run portfolio   refaz o print de todos
 *   PORTFOLIO_PRINTS=fileosophy npm run portfolio
 *
 * O QUE ENTRA NO SITE é decidido só pelo projetos.json (raiz do repositório):
 * este script não lê nada dos repositórios dos projetos. Ele só abre o
 * endereço do `site` de cada projeto para tirar o print. Formato do arquivo e
 * passo a passo: docs/PORTFOLIO.md.
 *
 * O QUE ESTE SCRIPT ESCREVE:
 *   · public/projetos/<nome-do-projeto>.png   o print (1600×800)
 *   · src/data/seo.js                         lastmod de /, /en e /es, se o
 *                                             projetos.json mudou depois dele
 * Os WebP saem depois, com `npm run images` (o workflow encadeia os dois), e é
 * o images.json que faz o card passar a usar o print.
 *
 * PRINT — QUANDO: só quando alguém pede. Com PORTFOLIO_PRINTS=novos (o padrão)
 * só o projeto que ainda não tem print ganha um; os outros ficam como estão.
 * `todos` refaz todos; nomes separados por vírgula refazem só esses.
 *
 * PRINT — COMO: a página abre numa tela de 1920×960 (Full HD com a barra do
 * navegador), em português, tema escuro, fuso de Brasília e movimento reduzido
 * — nenhuma animação de entrada sai pela metade. O print é a tela INTEIRA, de
 * ponta a ponta, reduzida para 1600×800. Até 16/12/2026 ele recortava a coluna
 * central de 1380px, e bastou o Fileosophy alargar o cabeçalho para o logo e o
 * seletor de idioma ficarem de fora. Com `print` no projetos.json (endereço de
 * uma imagem), ela vale no lugar do print automático, ajustada ao 2:1.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { projectSlug, SHOT, validateProjects } from '../src/data/portfolio.js'
import { openBrowser } from './lib/browser.mjs'
import { publicDir, repoRoot } from './lib/mark.mjs'

const SCREEN = { width: 1920, height: 960 }
/** Respiro depois do `load`: fontes, imagens tardias e dados (clima, hora). */
const SETTLE_MS = 5000

const DATA_FILE = 'projetos.json'
const SEO_FILE = join(repoRoot, 'src', 'data', 'seo.js')
const SHOTS_DIR = join(publicDir, 'projetos')

const printsWanted = (process.env.PORTFOLIO_PRINTS ?? 'novos').trim().toLowerCase() || 'novos'

/* -------------------------------------------------------------------------- */
/*  1 · projetos.json                                                         */
/* -------------------------------------------------------------------------- */
let projects
try {
  // Lido do disco (e não importado) para pegar o arquivo como está agora.
  projects = JSON.parse(readFileSync(join(repoRoot, DATA_FILE), 'utf8').replace(/^﻿/, ''))
} catch (error) {
  console.error(`${DATA_FILE} não é um JSON válido: ${error.message}`)
  console.error('Dica: confira vírgulas entre os campos e aspas duplas em volta dos textos.')
  process.exit(1)
}

const problems = validateProjects(projects)
if (problems.length) {
  console.error('Nenhum print foi tirado — o projetos.json tem problemas:\n')
  for (const problem of problems) console.error(`  · ${problem}`)
  process.exit(1)
}

/* -------------------------------------------------------------------------- */
/*  2 · Prints                                                                */
/* -------------------------------------------------------------------------- */
function wantsPrint(project, file) {
  if (printsWanted === 'todos') return true
  if (!existsSync(file)) return true
  if (printsWanted === 'novos') return false
  const list = printsWanted.split(',').map((item) => item.trim())
  return list.includes(projectSlug(project.nome)) || list.includes(project.nome.toLowerCase())
}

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

/** Print do site no ar: a tela inteira de 1920×960, reduzida para 1600×800. */
async function shootLive(page, url) {
  await prepare(page, SCREEN)
  await navigate(page, url)
  await new Promise((resolve) => setTimeout(resolve, SETTLE_MS))
  // A página pode ter rolado sozinha (âncora, foco): o print é sempre do topo.
  await page.send('Runtime.evaluate', { expression: 'window.scrollTo(0, 0)' })
  await new Promise((resolve) => setTimeout(resolve, 400))
  const { data } = await page.send('Page.captureScreenshot', {
    format: 'png',
    clip: { x: 0, y: 0, width: SCREEN.width, height: SCREEN.height, scale: SHOT.width / SCREEN.width },
  })
  return Buffer.from(data, 'base64')
}

/**
 * Print enviado como imagem (`print` no projetos.json): a imagem cobre
 * 1600×800 alinhada pelo TOPO e pelo CENTRO (`object-fit: cover`). Um print de
 * tela cheia de um monitor Full HD entra praticamente inteiro.
 */
async function shootImage(page, url) {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`a imagem de "print" (${url}) respondeu ${response.status}`)
  const mime = response.headers.get('content-type')?.split(';')[0] || 'image/png'
  const bytes = Buffer.from(await response.arrayBuffer())

  await prepare(page, SHOT)
  await navigate(page, 'about:blank')
  await page.send('Runtime.evaluate', {
    awaitPromise: true,
    expression: `(async () => {
      document.documentElement.style.cssText = 'margin:0;background:#000'
      document.body.style.margin = '0'
      const img = new Image()
      img.style.cssText = 'display:block;width:${SHOT.width}px;height:${SHOT.height}px;object-fit:cover;object-position:center top'
      img.src = 'data:${mime};base64,${bytes.toString('base64')}'
      document.body.append(img)
      await img.decode()
    })()`,
  })
  const { data } = await page.send('Page.captureScreenshot', {
    format: 'png',
    clip: { x: 0, y: 0, width: SHOT.width, height: SHOT.height, scale: 1 },
  })
  return Buffer.from(data, 'base64')
}

/* -------------------------------------------------------------------------- */
/*  3 · Execução                                                              */
/* -------------------------------------------------------------------------- */
mkdirSync(SHOTS_DIR, { recursive: true })

const { page, close } = await openBrowser()
try {
  await page.send('Page.enable')
  for (const project of projects) {
    const file = join(SHOTS_DIR, `${projectSlug(project.nome)}.png`)
    const label = project.nome.padEnd(24)
    if (!wantsPrint(project, file)) {
      console.log(`${label} print mantido`)
    } else if (project.print) {
      writeFileSync(file, await shootImage(page, project.print))
      console.log(`${label} print a partir da imagem ${project.print}`)
    } else if (project.site) {
      writeFileSync(file, await shootLive(page, project.site))
      console.log(`${label} print novo de ${project.site}`)
    } else {
      console.log(`${label} sem "site" nem "print": o card fica com a moldura de espera`)
    }
  }
} finally {
  close()
}

// Prints de projetos que saíram do projetos.json: a pasta é deste script, e
// arquivo órfão em public/ continuaria publicado à toa.
const keep = new Set(projects.map((project) => projectSlug(project.nome)))
for (const file of readdirSync(SHOTS_DIR)) {
  if (/\.(png|webp)$/.test(file) && !keep.has(file.replace(/(-\d+)?\.(png|webp)$/, ''))) {
    rmSync(join(SHOTS_DIR, file))
    console.log(`removido public/projetos/${file} (o projeto saiu do projetos.json)`)
  }
}

// lastmod: o texto da página é o do projetos.json. Se ele mudou num commit
// depois da data declarada, a data acompanha (seo.js explica por que ela só
// muda quando o CONTEÚDO muda). Sem histórico do git, fica como está.
try {
  const changed = execFileSync('git', ['log', '-1', '--format=%cs', '--', DATA_FILE], {
    cwd: repoRoot,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
  }).trim()
  const seo = readFileSync(SEO_FILE, 'utf8')
  const current = seo.match(/\{ path: '\/', lastmod: '(\d{4}-\d{2}-\d{2})' \}/)?.[1]
  if (changed && current && changed > current) {
    writeFileSync(SEO_FILE, seo.replace(/(\{ path: '\/(?:en|es)?', lastmod: ')\d{4}-\d{2}-\d{2}(' \})/g, `$1${changed}$2`), 'utf8')
    console.log(`\nlastmod de /, /en e /es → ${changed} (projetos.json mudou depois de ${current})`)
  }
} catch {
  /* sem git: nada a comparar */
}

console.log(`\nportfolio · ${projects.length} projeto(s) no projetos.json`)
