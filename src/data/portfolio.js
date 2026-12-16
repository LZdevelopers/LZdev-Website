import projetos from '../../projetos.json' with { type: 'json' }
import optimized from './images.json' with { type: 'json' }

/**
 * A seção "Projetos" sai do `projetos.json` na RAIZ do repositório — um
 * arquivo que dá para editar pelo próprio site do GitHub, sem abrir o código.
 * Passo a passo e formato: docs/PORTFOLIO.md.
 *
 *   · aparecem só os projetos listados no arquivo, NA ORDEM do arquivo;
 *   · nome, categoria, descrição e tags são os que estão escritos lá;
 *   · os botões saem de `site` e `repositorio` (vazio esconde o botão).
 *
 * O PRINT não mora no arquivo: é `public/projetos/<nome-do-projeto>.png`,
 * tirado pelo workflow manual "Atualizar portfólio" (ou `npm run portfolio`).
 * O card só usa o print depois que ele tem WebP no images.json — antes disso,
 * mostra a moldura de espera com o nome, nunca uma imagem quebrada.
 */

export const LOCALES = ['pt', 'en', 'es']

/**
 * Todo print sai do workflow no mesmo tamanho (ver scripts/sync-portfolio.mjs):
 * a tela INTEIRA de um monitor Full HD (1920×960), reduzida. A moldura do card
 * usa a mesma proporção 2:1, então nada do print é cortado.
 */
export const SHOT = { width: 1600, height: 800 }

export const projectList = projetos

/** "Global Time" → "global-time": o nome do arquivo do print. */
export const projectSlug = (name) =>
  String(name)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

export const shotPath = (project) => `/projetos/${projectSlug(project.nome)}.png`

/**
 * Problemas do projetos.json, em português, um por linha. Lista vazia = ok.
 * Usado pela revisão do build (um erro aqui reprova o deploy) e pelo workflow.
 */
export function validateProjects(list = projetos) {
  const problems = []
  if (!Array.isArray(list)) return ['projetos.json precisa ser uma lista: [ { … }, { … } ]']
  if (!list.length) problems.push('projetos.json está vazio — a seção Projetos ficaria sem nenhum card')

  const isUrl = (value) => typeof value === 'string' && /^https:\/\/\S+$/.test(value)
  const seen = new Map()

  list.forEach((project, i) => {
    const where = `projetos.json, projeto ${i + 1}${project?.nome ? ` (${project.nome})` : ''}`
    if (!project || typeof project !== 'object') {
      problems.push(`${where}: não é um objeto { … }`)
      return
    }
    if (typeof project.nome !== 'string' || !project.nome.trim()) problems.push(`${where}: falta "nome"`)
    for (const field of ['categoria', 'descricao']) {
      for (const locale of LOCALES) {
        const value = project[field]?.[locale]
        if (typeof value !== 'string' || !value.trim()) problems.push(`${where}: falta "${field}" em "${locale}"`)
      }
    }
    if (!Array.isArray(project.tags) || !project.tags.length || project.tags.some((tag) => typeof tag !== 'string' || !tag.trim())) {
      problems.push(`${where}: "tags" precisa ser uma lista de textos, ex.: ["React", "Node.js"]`)
    }
    for (const field of ['site', 'repositorio', 'print']) {
      if (project[field] && !isUrl(project[field])) problems.push(`${where}: "${field}" precisa ser um endereço começando com https://`)
    }
    const slug = project.nome ? projectSlug(project.nome) : ''
    if (slug && seen.has(slug)) problems.push(`${where}: o nome repete o do projeto ${seen.get(slug)} (os dois usariam o mesmo print)`)
    if (slug) seen.set(slug, i + 1)
  })
  return problems
}

/**
 * Os projetos já no idioma de cada página, no formato que o card lê.
 *
 * @param {'pt' | 'en' | 'es'} locale
 */
export const projectItems = (locale) =>
  projetos.map((project) => {
    const image = shotPath(project)
    const ready = Boolean(optimized[image])
    return {
      name: project.nome,
      category: project.categoria?.[locale] ?? '',
      text: project.descricao?.[locale] ?? '',
      image: ready ? image : '',
      shot: ready ? SHOT : null,
      stack: project.tags ?? [],
      url: project.site ?? '',
      repo: project.repositorio ?? '',
    }
  })
