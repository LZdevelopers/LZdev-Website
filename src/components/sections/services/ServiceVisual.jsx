/**
 * MINIATURAS DOS SERVIÇOS — o topo de cada card MOSTRA o formato em vez de
 * descrevê-lo ("show, don't tell"): uma página única que rola até o botão, um
 * site com menu de várias páginas, um painel de sistema com gráfico.
 *
 * Tudo aqui é desenho de blocos (spans), sem imagem e sem texto: carrega com o
 * HTML, não pesa e não envelhece como uma captura de tela. É decorativo
 * (`aria-hidden`) — o nome e a descrição do card dizem a mesma coisa em texto.
 *
 * Parado, cada miniatura já mostra o estado "pronto". O movimento só acontece
 * no hover do card (a página rola, o menu percorre as abas, as barras crescem),
 * e quem pede movimento reduzido vê só o estado parado. Estilos em
 * src/styles/services.css.
 */

function Chrome() {
  return (
    <span className="svc-chrome">
      <i />
      <i />
      <i />
      <b />
    </span>
  )
}

function Landing() {
  return (
    <span className="svc-page">
      <span className="svc-hero">
        <span className="svc-line w-[70%]" />
        <span className="svc-line svc-line-soft w-[48%]" />
        <span className="svc-cta" />
      </span>
      <span className="svc-block h-9" />
      <span className="svc-row">
        <span className="svc-block h-7" />
        <span className="svc-block h-7" />
        <span className="svc-block h-7" />
      </span>
      <span className="svc-line svc-line-soft mx-auto w-[56%]" />
      <span className="svc-cta svc-cta-end" />
    </span>
  )
}

function Site() {
  return (
    <span className="svc-site">
      <span className="svc-nav">
        <span className="svc-logo" />
        <span className="svc-tabs">
          <i />
          <i />
          <i />
          <i />
          <span className="svc-tab-active" />
        </span>
      </span>
      <span className="svc-banner">
        <span className="svc-line w-[58%]" />
        <span className="svc-line svc-line-soft w-[38%]" />
      </span>
      <span className="svc-row">
        <span className="svc-block svc-card" />
        <span className="svc-block svc-card" />
        <span className="svc-block svc-card" />
      </span>
    </span>
  )
}

const BARS = [42, 64, 50, 78, 58, 92, 70]

function System() {
  return (
    <span className="svc-system">
      <span className="svc-side">
        <i className="is-on" />
        <i />
        <i />
        <i />
      </span>
      <span className="svc-main">
        <span className="svc-row">
          <span className="svc-kpi">
            <span className="svc-line w-[60%]" />
            <span className="svc-line svc-line-strong w-[40%]" />
          </span>
          <span className="svc-kpi">
            <span className="svc-line w-[50%]" />
            <span className="svc-line svc-line-strong w-[56%]" />
          </span>
          <span className="svc-kpi">
            <span className="svc-line w-[64%]" />
            <span className="svc-line svc-line-strong w-[34%]" />
          </span>
        </span>
        <span className="svc-chart">
          {BARS.map((height, i) => (
            <i key={i} style={{ '--h': `${height}%`, '--i': i }} />
          ))}
        </span>
      </span>
    </span>
  )
}

const VISUALS = { landing: Landing, site: Site, system: System }

export function ServiceVisual({ kind }) {
  const Body = VISUALS[kind]
  if (!Body) return null
  return (
    <span className="svc-visual" data-kind={kind} aria-hidden="true">
      <span className="svc-window">
        <Chrome />
        <span className="svc-viewport">
          <Body />
        </span>
      </span>
    </span>
  )
}
