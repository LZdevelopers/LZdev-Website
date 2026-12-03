import { createContext, useContext } from 'react'
import * as en from '../data/site.en.js'
import * as es from '../data/site.es.js'
import * as pt from '../data/site.js'
import { DEFAULT_LOCALE, localizePath } from './locales.js'

/**
 * O idioma da página, entregue a toda a árvore.
 *
 * Quem decide é a URL (ver App.jsx): no build, o prerender renderiza o App uma
 * vez por idioma; no navegador, main.jsx lê o prefixo do endereço. Nenhum
 * estado guarda o idioma — trocar de idioma é trocar de PÁGINA (o seletor do
 * header é um link), e é isso que mantém cada versão indexável.
 *
 * Os três dicionários vão no mesmo bundle: juntos somam poucos kB comprimidos,
 * e carregar o idioma sob demanda obrigaria a hidratação a esperar uma segunda
 * requisição antes de o primeiro clique funcionar.
 */
const CONTENT = { pt, en, es }

const LocaleContext = createContext(DEFAULT_LOCALE)

export function LocaleProvider({ locale, children }) {
  return <LocaleContext value={locale}>{children}</LocaleContext>
}

export const useLocale = () => useContext(LocaleContext)

/** O conteúdo inteiro do idioma atual: `const { hero, ui } = useContent()`. */
export const useContent = () => CONTENT[useContext(LocaleContext)] ?? pt

/**
 * Caminho interno no idioma atual. Os `href` em site.js são escritos sem
 * prefixo ('/contato'); é aqui que viram '/en/contato' na página em inglês.
 */
export function useLocalePath() {
  const locale = useContext(LocaleContext)
  return (path) => localizePath(path, locale)
}

/** 'Item {n} de {total}' + { n: 2, total: 5 } → 'Item 2 de 5'. */
export const fill = (template, values) => template.replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? ''))
