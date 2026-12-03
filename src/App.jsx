import { useEffect } from 'react'
import { usePauseOffscreen } from './hooks/usePauseOffscreen'
import { useReveal } from './hooks/useReveal'
import { LocaleProvider, useContent } from './i18n/LocaleContext'
import { DEFAULT_LOCALE, localizePath } from './i18n/locales'
import { afterTwoFrames, isSiteRoute, routeLocale, scrollToAnchor } from './lib/anchors'
import { Footer } from './components/layout/Footer'
import { GridBackdrop } from './components/layout/GridBackdrop'
import { Navbar } from './components/layout/Navbar'
import { StructuredData } from './components/layout/StructuredData'
import { WhatsAppFab } from './components/layout/WhatsAppFab'
import { Contact } from './components/sections/Contact'
import { Faq } from './components/sections/Faq'
import { Hero } from './components/sections/Hero'
import { InvisibleCost } from './components/sections/InvisibleCost'
import { Projects } from './components/sections/Projects'
import { Services } from './components/sections/Services'
import { Team } from './components/sections/Team'
import { Tools } from './components/sections/Tools'
import { WhyUs } from './components/sections/WhyUs'
import { NotFound } from './components/pages/NotFound'

/**
 * `locale` vem de fora: no build, scripts/prerender.mjs renderiza o App uma vez
 * por idioma; no navegador, main.jsx lê o prefixo da URL (/en, /es). Os dois
 * PRECISAM concordar, senão a hidratação encontra um texto diferente do HTML.
 */
export default function App({ locale = DEFAULT_LOCALE }) {
  return (
    <LocaleProvider locale={locale}>
      <Page locale={locale} />
    </LocaleProvider>
  )
}

function Page({ locale }) {
  useReveal()
  usePauseOffscreen()
  const { ui } = useContent()

  const pathname = typeof window === 'undefined' ? localizePath('/', locale) : window.location.pathname

  useEffect(() => {
    const restoreRoute = () =>
      scrollToAnchor(window.location.pathname, { updateHistory: false, focus: false, behavior: 'auto' })

    afterTwoFrames(restoreRoute)
    window.addEventListener('popstate', restoreRoute)
    return () => window.removeEventListener('popstate', restoreRoute)
  }, [])

  const onInternalNavigation = (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return

    const link = event.target.closest('a[href]')
    if (!link || link.target || link.download) return

    const url = new URL(link.href, window.location.href)
    if (url.origin !== window.location.origin || !isSiteRoute(url.pathname)) return

    /* Link para OUTRO idioma (o seletor do header) é troca de página, não
       rolagem: a seção existe aqui também, mas em outra língua. Deixar o
       navegador seguir o link carrega a versão certa. */
    if (routeLocale(url.pathname) !== locale) return

    event.preventDefault()
    scrollToAnchor(url.pathname)
  }

  if (!isSiteRoute(pathname)) return <NotFound />

  return (
    <div onClick={onInternalNavigation}>
      <StructuredData />
      <GridBackdrop />

      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:rounded-lg focus:bg-brand focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-bg"
      >
        {ui.skipLink}
      </a>

      <Navbar />

      <main id="conteudo">
        {/* Jornada: o que fazemos → o que se contrata → prova → capacidade →
            dor → solução → quem entrega → objeções → conversão.
            Serviços entra em segundo lugar de propósito: quem acabou de ler o
            H1 quer saber o que pode contratar, e essa resposta não pode estar
            depois de quatro seções de argumento. */}
        <Hero />
        <Services />
        <Projects />
        <Tools />
        <InvisibleCost />
        <WhyUs />
        <Team />
        <Faq />
        <Contact />
      </main>

      <Footer />
      <WhatsAppFab />
    </div>
  )
}
