import { useEffect, useId, useRef, useState } from 'react'
import { fill, useContent, useLocale } from '../../i18n/LocaleContext'
import { LOCALES, localeByCode, localizePath } from '../../i18n/locales'
import { SECTIONS } from '../../lib/anchors'
import { Icon } from '../primitives/Icon'

/**
 * Seletor de idioma do header — à direita do CTA, como pedido.
 *
 * CADA IDIOMA É UM LINK DE VERDADE (`<a href="/en">`), não um botão que troca
 * texto. É o que faz o seletor funcionar sem JavaScript, deixa o robô seguir
 * para as outras versões e permite abrir o idioma numa aba nova. `hreflang` e
 * `lang` em cada link dizem ao leitor de tela em que língua pronunciar
 * "English" e "Español".
 *
 * Com JavaScript, o clique ainda MANTÉM A SEÇÃO: quem está lendo o FAQ em
 * português e troca para o espanhol cai no FAQ em espanhol, não no topo. O
 * `href` continua apontando para a raiz do idioma — é o destino honesto para
 * quem não tem script e o único que o HTML pré-renderizado pode conhecer.
 *
 * Padrão de divulgação (botão + lista), não `role="menu"`: menu de aplicativo
 * exige setas, Home/End e foco gerenciado, e o leitor de tela anuncia um modo
 * de interação que uma lista de três links não precisa.
 */
export function LanguageSwitcher() {
  const locale = useLocale()
  const { ui } = useContent()
  const current = localeByCode[locale]
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const buttonRef = useRef(null)
  const listId = useId()

  useEffect(() => {
    if (!open) return

    const onPointerDown = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false)
    }
    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      buttonRef.current?.focus()
    }

    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  /** O foco saiu do seletor (Tab adiante): a lista fecha, como um <select>. */
  const onBlur = (event) => {
    if (!rootRef.current?.contains(event.relatedTarget)) setOpen(false)
  }

  const onPick = (code) => (event) => {
    if (code === locale) {
      event.preventDefault()
      setOpen(false)
      return
    }
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return

    event.preventDefault()
    window.location.assign(localizePath(currentSectionPath(), code))
  }

  return (
    <div ref={rootRef} className="relative" onBlur={onBlur}>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls={listId}
        aria-label={fill(ui.language.label, { name: current.name })}
        className={`inline-flex h-11 items-center gap-1.5 rounded-full border px-3 text-sm font-semibold text-ink backdrop-blur-md transition-[border-color,background-color] duration-300 sm:px-3.5 ${
          open ? 'border-white/50 bg-[rgb(18_18_18/0.85)]' : 'border-white/20 bg-[rgb(8_8_8/0.7)] hover:border-white/45'
        }`}
      >
        <Icon name="globe" size={16} className="shrink-0 text-muted" />
        <span>{current.short}</span>
        <Icon
          name="chevronDown"
          size={14}
          className={`shrink-0 text-faint transition-transform duration-300 ease-[var(--ease-out-soft)] ${open ? 'rotate-180' : ''}`}
        />
      </button>

      <div
        id={listId}
        hidden={!open}
        className="absolute top-full right-0 z-10 mt-2 w-48 overflow-hidden rounded-2xl border border-white/12 bg-[rgb(10_10_10/0.94)] p-1.5 shadow-[0_24px_60px_-20px_rgb(0_0_0/0.95)] backdrop-blur-xl"
      >
        <p className="px-3 pt-1.5 pb-2 text-[0.65rem] font-semibold tracking-[0.16em] text-faint uppercase">
          {ui.language.menu}
        </p>
        <ul className="flex flex-col gap-0.5">
          {LOCALES.map((item) => {
            const active = item.code === locale
            return (
              <li key={item.code}>
                <a
                  href={localizePath('/', item.code)}
                  hrefLang={item.lang}
                  lang={item.lang}
                  aria-current={active ? 'true' : undefined}
                  onClick={onPick(item.code)}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors duration-200 ${
                    active ? 'bg-white/[0.07] font-semibold text-ink' : 'text-muted hover:bg-white/[0.05] hover:text-ink'
                  }`}
                >
                  <span className="w-6 text-[0.7rem] font-bold tracking-wider text-faint">{item.short}</span>
                  <span className="flex-1">{item.name}</span>
                  {active ? <Icon name="check" size={15} className="shrink-0 text-ink" /> : null}
                </a>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}

/**
 * A seção que a pessoa está lendo agora, como caminho sem idioma
 * ('/faq', '/'…). Lida na hora do clique: é a última seção cujo topo já
 * passou de uma "linha de leitura" a 30% da área útil da tela.
 *
 * Não dá para usar a borda da barra fixa como linha: ao chegar por um link,
 * a seção para um pouco ABAIXO da barra (o `scroll-margin-top` de
 * index.css), e a seção anterior seria escolhida no lugar dela.
 *
 * No fim da página a última seção nunca sobe até a linha (não há mais o que
 * rolar): quem chegou ao fundo está no Contato.
 */
function currentSectionPath() {
  const paths = Object.keys(SECTIONS)
  const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4
  if (atBottom) return paths[paths.length - 1]

  const bar = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 72
  const line = bar + (window.innerHeight - bar) * 0.3
  let found = '/'
  for (const [path, id] of Object.entries(SECTIONS)) {
    const section = document.getElementById(id)
    if (section && section.getBoundingClientRect().top <= line) found = path
  }
  return found
}
