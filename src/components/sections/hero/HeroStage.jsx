import { useContent } from '../../../i18n/LocaleContext'
import { HeroMark3D } from './HeroMark3D'

/**
 * Palco do lado direito: a marca da LZdev em 3D sobre a plataforma
 * holográfica.
 *
 * A ordem de pintura é controlada por z-index em hero.css:
 * plataforma (1) → estrela (2).
 *
 * Os dois pontos de luz que corriam pelas elipses da plataforma (as
 * "órbitas") saíram em 03/12/2026: achatados pela elipse, viravam dois riscos
 * se mexendo no chão, sem relação com a estrela.
 *
 * Até 02/12/2026 o palco era um painel de dashboard inclinado, com três cards
 * flutuantes (Performance, Código limpo, Segurança). Saíram os dois: o painel
 * era um mockup como o de qualquer agência, cheio de texto miúdo, e os cards
 * repetiam a seção Diferenciais. A estrela é a identidade da própria LZdev —
 * o que alguém lembra depois de fechar a aba.
 */

/** Anéis concêntricos da plataforma — desenhados em SVG para controle do traço. */
function Platform() {
  return (
    <div className="hero-platform" aria-hidden="true">
      <div className="hero-platform-floor" />
      <div className="hero-platform-core" />

      <svg className="hero-platform-rings" viewBox="0 0 400 140" fill="none">
        <defs>
          {/* O anel já nascia claro no centro (#ede9fe) e sumia nas pontas: o
              desenho era de LUZ, não de matiz, então em branco puro ele é o
              mesmo traço — só perdeu o violeta e o ciano das extremidades. */}
          <linearGradient id="hero-ring" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="22%" stopColor="#ffffff" stopOpacity="0.7" />
            <stop offset="50%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="78%" stopColor="#ffffff" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="hero-ring-fill" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>
        </defs>

        <ellipse cx="200" cy="72" rx="150" ry="42" fill="url(#hero-ring-fill)" />
        <ellipse cx="200" cy="72" rx="190" ry="52" stroke="url(#hero-ring)" strokeWidth="1" opacity="0.75" />
        <ellipse cx="200" cy="72" rx="140" ry="38" stroke="url(#hero-ring)" strokeWidth="1.2" opacity="0.9" />
        <ellipse cx="200" cy="72" rx="92" ry="25" stroke="url(#hero-ring)" strokeWidth="1.4" />
        <ellipse cx="200" cy="72" rx="46" ry="12" stroke="url(#hero-ring)" strokeWidth="1" opacity="0.8" />
      </svg>
    </div>
  )
}

export function HeroStage() {
  const { hero } = useContent()

  return (
    <div className="hero-stage-outer">
      <div className="hero-stage">
        <Platform />

        {/* A estrela flutua sobre a plataforma, na frente das órbitas */}
        <HeroMark3D hint={hero.dragHint} />
      </div>
    </div>
  )
}
