/**
 * Favicon segundo o Google Search — as regras que o check local (dist/) e o de
 * produção (site no ar) aplicam do mesmo jeito.
 *
 * Fonte: https://developers.google.com/search/docs/appearance/favicon-in-search
 * (atualizada em 28/08/2026). O que ela exige:
 *
 *   · um <link> na home com rel "icon", "shortcut icon", "apple-touch-icon" ou
 *     "apple-touch-icon-precomposed";
 *   · imagem quadrada (1:1) de pelo menos 8×8px — e recomenda MAIOR que 48×48;
 *   · formato BMP, GIF, ICO, PNG, JPEG, PPM ou TIFF (SVG não está na lista);
 *   · Googlebot rastreando a home e Googlebot-Image rastreando o arquivo;
 *   · URL estável.
 *
 * Cumprir tudo não garante o ícone no resultado — a própria página diz isso.
 * O que o check garante é que um deploy não quebre nenhum desses pontos sem
 * ninguém perceber.
 */

export const GOOGLE_ICON_RELS = ['icon', 'shortcut icon', 'apple-touch-icon', 'apple-touch-icon-precomposed']

/** Os <link> de ícone de um trecho de HTML: { rel, href, sizes, type }. */
export function iconLinks(html) {
  const links = []
  for (const [tag] of html.matchAll(/<link\b[^>]*>/gi)) {
    const attr = (name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`, 'i'))?.[1]
    const rel = (attr('rel') ?? '').trim().toLowerCase().replace(/\s+/g, ' ')
    if (GOOGLE_ICON_RELS.includes(rel)) links.push({ rel, href: attr('href') ?? '', sizes: attr('sizes'), type: attr('type') })
  }
  return links
}

/**
 * Formato e dimensão lidos dos primeiros bytes — sem decodificar a imagem.
 * Devolve null para o que não é imagem aceita pelo Google (HTML de erro, SVG…).
 * ICO traz a lista de tamanhos internos; o "tamanho" dele é o maior.
 */
export function imageInfo(buf) {
  if (!buf || buf.length < 12) return null
  if (buf.subarray(1, 4).toString('latin1') === 'PNG' && buf.length >= 24) {
    return { format: 'PNG', width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) }
  }
  if (buf.readUInt16LE(0) === 0 && buf.readUInt16LE(2) === 1) {
    const count = buf.readUInt16LE(4)
    if (!count || buf.length < 6 + count * 16) return null
    const entries = []
    for (let i = 0; i < count; i++) entries.push({ width: buf[6 + i * 16] || 256, height: buf[7 + i * 16] || 256 })
    const largest = entries.reduce((a, b) => (b.width > a.width ? b : a))
    return { format: 'ICO', width: largest.width, height: largest.height, entries }
  }
  if (buf.subarray(0, 3).toString('latin1') === 'GIF') return { format: 'GIF', width: buf.readUInt16LE(6), height: buf.readUInt16LE(8) }
  if (buf.subarray(0, 2).toString('latin1') === 'BM') return { format: 'BMP', width: buf.readInt32LE(18), height: Math.abs(buf.readInt32LE(22)) }
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    for (let i = 2; i + 9 < buf.length; ) {
      if (buf[i] !== 0xff) return null
      const marker = buf[i + 1]
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
        return { format: 'JPEG', width: buf.readUInt16BE(i + 7), height: buf.readUInt16BE(i + 5) }
      }
      i += 2 + buf.readUInt16BE(i + 2)
    }
    return null
  }
  return null
}

/**
 * Problemas de UM ícone já baixado: [] quando ele serve ao Google.
 * `declared` é o atributo sizes ("48x48"), quando existe.
 */
export function iconProblems(info, declared) {
  if (!info) return ['não é imagem em formato aceito pelo Google (BMP, GIF, ICO, PNG, JPEG, PPM, TIFF)']
  const problems = []
  const boxes = info.entries ?? [info]
  if (boxes.some((box) => box.width !== box.height)) problems.push(`não é quadrado (${boxes.map((b) => `${b.width}×${b.height}`).join(', ')})`)
  if (info.width < 8) problems.push(`menor que 8×8 (${info.width}×${info.height})`)
  if (declared && declared !== 'any' && !boxes.some((box) => declared === `${box.width}x${box.height}`)) {
    problems.push(`sizes="${declared}" não confere com o arquivo (${info.width}×${info.height})`)
  }
  return problems
}

/** O maior lado entre os ícones válidos — o Google recomenda que passe de 48. */
export const largestSide = (infos) => Math.max(0, ...infos.filter(Boolean).map((info) => Math.min(info.width, info.height)))
