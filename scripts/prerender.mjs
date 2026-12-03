/**
 * Transforma o build num HTML estático completo — um por idioma.
 *
 *   node scripts/prerender.mjs      (o `npm run build` já roda)
 *
 * O `vite build` deixa em dist/index.html um documento com o <head> pronto e o
 * corpo vazio (`<div id="root"></div>`). Este script renderiza o App em texto
 * (usando o bundle de servidor gerado em dist-ssr/) e escreve o resultado dentro
 * dessa div — o mesmo HTML que o React produziria no navegador, só que já pronto
 * no arquivo. O JavaScript continua sendo carregado e assume a página por
 * hidratação; a diferença é que agora existe conteúdo antes dele.
 *
 * IDIOMAS: o App é renderizado uma vez por idioma de src/i18n/locales.js. O
 * português vai para dist/index.html; os outros para dist/en/index.html e
 * dist/es/index.html, cada um com o <head> do seu idioma (title, description,
 * canonical, Open Graph — ver scripts/lib/seo-head.mjs) e o `<html lang>` certo.
 *
 * dist-ssr/ é lixo de build: é removido no fim, e nunca vai para o servidor.
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { LOCALES, localizePath } from '../src/i18n/locales.js'
import { SECTIONS } from '../src/lib/anchors.js'
import { replaceHead } from './lib/seo-head.mjs'
import { repoRoot } from './lib/mark.mjs'

const dist = join(repoRoot, 'dist')
const distSsr = join(repoRoot, 'dist-ssr')
const target = '<div id="root"></div>'
const htmlTag = /<html lang="[^"]*">/

const { render } = await import(pathToFileURL(join(distSsr, 'entry-server.js')).href)

const indexPath = join(dist, 'index.html')
const template = readFileSync(indexPath, 'utf8')
if (!template.includes(target)) {
  throw new Error(`dist/index.html não tem ${target} — o prerender não sabe onde escrever`)
}
if (!htmlTag.test(template)) {
  throw new Error('dist/index.html não tem <html lang="…"> — o prerender não sabe onde declarar o idioma')
}

/** Escreve `html` em dist/<caminho>/index.html (ou dist/index.html para '/'). */
const writePage = (path, html) => {
  const dir = path === '/' ? dist : join(dist, path.slice(1))
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, 'index.html'), html, 'utf8')
}

const sizes = []
for (const locale of LOCALES) {
  const app = render(locale.code)
  const html = replaceHead(template, locale.code)
    .replace(htmlTag, `<html lang="${locale.lang}">`)
    .replace(target, `<div id="root">${app}</div>`)

  // Cada URL de seção recebe uma cópia do HTML do idioma. Assim /projetos e
  // /en/projetos funcionam também em hospedagem estática pura, sem depender de
  // uma regra de rewrite do servidor. A lista sai de SECTIONS
  // (src/lib/anchors.js), a mesma que o navegador usa para decidir para onde
  // rolar — duas listas escritas à mão eram uma rota nova esquecida em uma delas.
  //
  // A cópia é idêntica de propósito, inclusive no canonical: as rotas de seção
  // apontam para a raiz do idioma e o Google consolida tudo nela.
  for (const path of Object.keys(SECTIONS)) writePage(localizePath(path, locale.code), html)

  sizes.push(`${locale.short} ${(app.length / 1024).toFixed(0)} kB`)
}
rmSync(distSsr, { recursive: true, force: true })

/* Um número por idioma: se algum voltar a ficar perto de zero, o prerender
   parou de funcionar e aquela versão foi publicada em branco — sem erro nenhum
   no build. */
console.log(`prerender · HTML dentro de #root: ${sizes.join(' · ')}`)
