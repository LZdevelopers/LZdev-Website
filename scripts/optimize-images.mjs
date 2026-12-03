/**
 * Gera versões WebP, em várias larguras, das capturas dos projetos e das
 * fotos da equipe.
 *
 *   node scripts/optimize-images.mjs      (ou: npm run images)
 *
 * POR QUE: as capturas são PNG de tela cheia — 1440 a 1920px de largura e até
 * 1,4 MB cada — para uma moldura que nunca passa de ~560px na tela. O visitante
 * de celular baixava ~2 MB de imagem para ver três cards. Em WebP, na largura
 * certa para cada tela, a mesma captura cai para dezenas de kB, sem diferença
 * visível.
 *
 * COMO, sem dependência: quem codifica é o navegador. O script abre o Chrome
 * (ou o Edge) em modo headless, desenha o PNG num <canvas> já na largura de
 * destino e pede `toDataURL('image/webp')` — o mesmo codificador que o Chrome
 * usa em produção. Nada é instalado no projeto; só é preciso ter um dos dois
 * navegadores na máquina (ou apontar `CHROME_PATH` para ele).
 *
 * Saídas:
 *   · public/projetos/<nome>-<largura>.webp   (de `projects.items[].image`, PNG)
 *   · public/equipe/<nome>-<largura>.webp     (de `team.members[].photo`, JPEG)
 *   · src/data/images.json  → o mapa original → variantes que os cards leem
 *
 * O original continua publicado: é o `src` de reserva do <picture> para o
 * navegador que não entende WebP. Imagem sem entrada no images.json (uma
 * captura ou foto nova, antes de alguém rodar este script) aparece normalmente
 * no formato original — nada quebra, só fica mais pesado. Reexecute sempre que
 * uma imagem mudar.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { projects, team } from '../src/data/site.js'
import { publicDir, repoRoot } from './lib/mark.mjs'

/**
 * O que é convertido e em que larguras. Nenhuma variante passa da largura do
 * original — ampliar só aumentaria o arquivo.
 *
 *   · Capturas: a moldura do card de projeto no celular comum (≈320px × 2), no
 *     celular denso e no tablet (≈320px × 3) e no desktop (≈560px × 2).
 *   · Retratos: a coluna da foto no desktop (224px × 2 ≈ 480) e a faixa larga
 *     do topo do card no celular (≈320–400px × 2–3, até ~1000).
 */
const SOURCES = [
  ...projects.items.filter((p) => p.image?.endsWith('.png')).map((p) => ({ file: p.image, widths: [640, 960, 1280] })),
  ...team.members.filter((m) => /\.jpe?g$/.test(m.photo ?? '')).map((m) => ({ file: m.photo, widths: [480, 800, 1024] })),
]

/** Qualidade do WebP: acima disso o arquivo cresce sem ganho visível. */
const QUALITY = 0.82

const CANDIDATES = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  '/usr/bin/microsoft-edge',
].filter(Boolean)

const browser = CANDIDATES.find((path) => existsSync(path))
if (!browser) {
  console.error('Nenhum Chrome/Edge encontrado. Instale um deles ou defina CHROME_PATH com o caminho do executável.')
  process.exit(1)
}

/**
 * Página que codifica UM arquivo. O resultado volta pelo próprio DOM: o Chrome
 * imprime o documento no fim (`--dump-dom`), e o <pre> leva as variantes como
 * `largura:dataURL`, separadas por espaço (data URL não contém espaço). As
 * larguras maiores que o original são puladas ali mesmo, com o tamanho real.
 */
const page = (bytes, mime, widths) => `<!doctype html><meta charset="utf-8"><body><pre id="out"></pre><script>
const img = new Image()
img.onload = () => {
  const out = []
  for (const w of ${JSON.stringify(widths)}.filter((w) => w <= img.naturalWidth)) {
    const h = Math.round((img.naturalHeight * w) / img.naturalWidth)
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(img, 0, 0, w, h)
    out.push(w + ':' + canvas.toDataURL('image/webp', ${QUALITY}))
  }
  document.getElementById('out').textContent = out.join(' ')
}
img.src = 'data:${mime};base64,${bytes.toString('base64')}'
</script>`

const work = mkdtempSync(join(tmpdir(), 'lzdev-images-'))
const manifest = {}
let before = 0
let after = 0

try {
  for (const { file: image, widths } of SOURCES) {
    const bytes = readFileSync(join(publicDir, image))
    const mime = image.endsWith('.png') ? 'image/png' : 'image/jpeg'

    const html = join(work, 'page.html')
    writeFileSync(html, page(bytes, mime, widths), 'utf8')

    const dom = execFileSync(
      browser,
      [
        '--headless=new',
        '--disable-gpu',
        '--no-first-run',
        '--no-default-browser-check',
        `--user-data-dir=${join(work, 'profile')}`,
        '--virtual-time-budget=15000',
        '--dump-dom',
        pathToFileURL(html).href,
      ],
      { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] }
    )

    const encoded = dom.match(/<pre id="out">([^<]*)<\/pre>/)?.[1].trim()
    if (!encoded) throw new Error(`o navegador não devolveu nenhuma variante para ${image}`)

    const variants = []
    for (const part of encoded.split(' ')) {
      const at = part.indexOf(':')
      const width = Number(part.slice(0, at))
      const data = part.slice(at + 1)
      if (!data.startsWith('data:image/webp;base64,')) {
        throw new Error(`o navegador não codificou WebP para ${image} (${width}px)`)
      }
      const webp = Buffer.from(data.split(',')[1], 'base64')
      const file = image.replace(/\.(png|jpe?g)$/, `-${width}.webp`)
      writeFileSync(join(publicDir, file), webp)
      variants.push({ src: file, width })
      after += webp.length
      console.log(`${file.padEnd(44)} ${(webp.length / 1024).toFixed(0).padStart(4)} kB`)
    }

    before += bytes.length
    manifest[image] = variants
  }
} finally {
  rmSync(work, { recursive: true, force: true })
}

writeFileSync(join(repoRoot, 'src', 'data', 'images.json'), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8')

console.log(
  `\nimages · ${Object.keys(manifest).length} imagens · originais ${(before / 1024).toFixed(0)} kB → todas as variantes WebP somadas ${(after / 1024).toFixed(0)} kB`
)
console.log('  src/data/images.json atualizado')
