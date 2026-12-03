import { useEffect, useRef, useState } from 'react'
import { Icon } from '../../primitives/Icon'
import {
  BASE_PITCH,
  CENTER_Y,
  FACETS,
  INITIAL_POSE,
  STAR_SCALE,
  SYMMETRY,
  TETRA_DOWN,
  TETRA_UP,
  facetTone,
  fallbackFacets,
  projector,
  transform,
  visibleFacets,
} from './starGeometry'

/**
 * A MARCA DA LZDEV EM 3D — o elemento memorável do Hero.
 *
 * A estrela do logo vira o sólido que ela sempre desenhou: um tetraedro
 * estrelado em grafite e prata, levemente translúcido, com as arestas do logo
 * em branco e poeira ao redor. As faces são iluminadas de cima; o lado de trás
 * aparece apagado através da frente. A montagem da superfície (24 facetas,
 * as 8 pontas da estrela) está explicada em starGeometry.js.
 *
 * GIRO NATURAL, CORPO RÍGIDO. Ela gira sozinha, devagar, como um objeto
 * exposto. Arrastar assume o giro (com inércia); ao soltar, a velocidade volta
 * aos poucos ao giro de cruzeiro. A poeira tem o próprio giro e não acompanha
 * a estrela. Só a estrela se arrasta: o arraste começa sobre as facetas
 * pintadas, não em qualquer ponto da caixa (que inclui a poeira e a aura).
 *
 * O QUE MAIS ELA FAZ — cada camada tem a sua seção abaixo:
 *   · ENTRADA: a cada visita, uma de três animações é sorteada.
 *   · ROLAGEM: descer a página gira a estrela para a frente.
 *   · MOUSE POR CIMA: o ÍMÃ — as pontas perto do cursor se esticam para ele.
 *     Ele se apaga enquanto um efeito de clique roda: o clique sai sempre igual.
 *   · CLIQUE: cada clique faz uma coisa diferente (CLICK_ORDER), com faíscas.
 *     Cinco cliques rápidos disparam a SUPERNOVA. Sem aviso na tela: é
 *     descoberta.
 *
 * POR QUE CANVAS 2D E NÃO WEBGL / THREE.JS
 *   São 24 triângulos. three.js custaria ~150 kB comprimidos para desenhar
 *   isso; o Spline, mais de 500 kB. Aqui a projeção é feita à mão, com 0 kB
 *   de dependência — e o canvas 2D já tem de graça o que o visual pede:
 *   transparência, gradiente e soma de luz (`lighter`).
 *
 * DESEMPENHO E LCP
 *   · O canvas não é candidato a LCP: o maior elemento da tela continua sendo
 *     o <h1>, que vem pronto no HTML. Nada aqui atrasa o texto.
 *   · O desenho só começa depois da hidratação, e PARA quando o Hero sai da
 *     tela (IntersectionObserver) ou a aba fica oculta (o próprio rAF para).
 *   · Densidade de pixels limitada pela ÁREA do canvas (~1,6 milhão de
 *     pixels, no máximo 2×): o canvas é maior que a caixa da estrela, e um
 *     2× cheio num notebook retina passava de 3 milhões por quadro.
 *   · A poeira é um sprite pré-desenhado (um `drawImage` por ponto, em vez de
 *     dois círculos), e a aura pinta só o quadrado do próprio círculo.
 *
 * ANTES DO JAVASCRIPT
 *   O HTML pré-renderizado leva um SVG na MESMA pose do primeiro quadro (ver
 *   starGeometry.js). Sem JavaScript, a marca aparece parada. Com JavaScript e
 *   movimento liberado, o SVG começa escondido, porque a estrela nasce pela
 *   animação de entrada; se o script atrasar demais, ele aparece sozinho
 *   depois de alguns segundos (hero.css).
 *
 * MOVIMENTO REDUZIDO
 *   Sem entrada, sem giro sozinho, sem giro pela rolagem, sem inércia e sem
 *   faíscas: a estrela fica parada no formato do logo. Arrastar e clicar ainda
 *   funcionam (o clique é sempre a onda, a mais calma). O ímã, que mexe na
 *   forma, fica desligado.
 *
 * ACESSIBILIDADE
 *   Tudo aqui é decorativo (`aria-hidden`): a estrela não carrega informação
 *   nenhuma que a página não diga em texto. Por isso também não é focável.
 */

/** Giro de cruzeiro (rad/s): uma volta a cada ~18 s. */
const IDLE_SPIN = 0.35
/** Com que rapidez a inércia do arraste volta ao giro de cruzeiro. */
const SETTLE_RATE = 1.3
/** Opacidade das facetas da frente e das de costas (vistas através da frente). */
const FACE_ALPHA = 0.84
const BACK_ALPHA = 0.7

const PARTICLE_COUNT = 54
/** A poeira gira sozinha, devagar, e NÃO acompanha o giro da estrela (rad/s). */
const DUST_SPIN = 0.07
/** Quanto a rolagem gira a estrela: radianos por pixel rolado. */
const SCROLL_SPIN = 0.006

/** Teto de pixels do canvas (largura × altura × densidade²). */
const MAX_CANVAS_PIXELS = 1.6e6

const ease = (rate, dt) => 1 - Math.exp(-rate * dt)
const clamp01 = (v) => Math.min(1, Math.max(0, v))
const easeOutCubic = (k) => 1 - (1 - k) ** 3
const easeInOut = (k) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2)
const easeOutBack = (k) => 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2
/** Um pico suave em torno de `at`, para os clarões. */
const bump = (k, at, width) => Math.max(0, 1 - Math.abs(k - at) / width)
/** Sai (out), segura (hold) e volta com mola (back): 0 → 1 → 0. */
const openClose = (t, out, hold, back) => {
  if (t < 0) return 0
  if (t < out) return easeOutCubic(t / out)
  if (t < out + hold) return 1
  return 1 - easeOutBack(clamp01((t - out - hold) / back))
}
/** Lê um parâmetro da URL se ele for uma das opções. */
const fromUrl = (name, options) => {
  if (typeof window === 'undefined') return null
  const value = new URLSearchParams(window.location.search).get(name)
  return value && Object.hasOwn(options, value) ? value : null
}

/* -------------------------------------------------------------------------- */
/*  HOVER — o que acontece com o mouse em cima da estrela                      */
/* -------------------------------------------------------------------------- */

/**
 * O ÍMÃ: as pontas perto do cursor se esticam na direção dele. (Lanterna,
 * aramado, olhar, brilho, órbita e pulso foram testados e saíram em
 * 03/12/2026.)
 *
 * Enquanto um efeito de CLIQUE roda, o ímã se apaga (`clickMix`) e volta
 * depois: o clique sai sempre exatamente igual, com ou sem o mouse em cima.
 */
/** Mouse por cima: quanto o giro de cruzeiro desacelera. */
const HOVER_SLOW = 0.6
/** Até onde o ímã pega (raios da estrela, do cursor à ponta) e quanto estica a ponta mais perto. */
const MAGNET_RANGE = 1.2
const MAGNET_PULL = 0.5

/* -------------------------------------------------------------------------- */
/*  ENTRADA                                                                    */
/* -------------------------------------------------------------------------- */

/**
 * A cada visita, uma é sorteada — todas com a mesma chance. (A "queda" e o
 * "giro" foram testados e saíram.) `?entrada=montagem` na URL força uma,
 * para conferir no navegador. Duração em segundos.
 */
const INTROS = { montagem: 1.8, tracado: 2.4, estilhacos: 2.1 }

function pickIntro() {
  const forced = fromUrl('entrada', INTROS)
  if (forced) return forced
  const names = Object.keys(INTROS)
  return names[Math.floor(Math.random() * names.length)]
}

/** Uma direção sorteada para cada faceta, e um atraso — por carga. */
const randomShards = (maxDelay) =>
  FACETS.map(() => {
    const theta = Math.random() * Math.PI * 2
    const y = Math.random() * 2 - 1
    const r = Math.sqrt(1 - y * y)
    return { dir: [r * Math.cos(theta), y, r * Math.sin(theta)], delay: Math.random() * maxDelay }
  })
const SHARDS = randomShards(0.38)

/** O estado visual da entrada no instante `k` (0 → 1). */
function introFrame(kind, k, apexDir) {
  const fx = { yaw: 0, fade: 1, displace: null, facetFade: null, ridge: 1, fill: 1, flash: 0 }
  if (kind === 'montagem') {
    // as 8 pontas chegam de fora, cada uma pelo próprio eixo, e se encaixam
    const e = easeOutCubic(k)
    fx.displace = (i) => apexDir(i).map((v) => v * 1.05 * (1 - e))
    fx.yaw = -1.4 * (1 - e)
    fx.fade = clamp01(k * 2.5)
    fx.flash = bump(k, 0.92, 0.18)
  } else if (kind === 'tracado') {
    // as arestas do logo se desenham; depois as faces enchem
    fx.ridge = easeInOut(clamp01(k / 0.55))
    fx.fill = easeOutCubic(clamp01((k - 0.42) / 0.58))
    fx.flash = bump(k, 0.6, 0.22) * 0.8
  } else if (kind === 'estilhacos') {
    // as 24 facetas voam de direções soltas e se juntam
    const local = (i) => clamp01((k - SHARDS[i].delay) / 0.62)
    fx.displace = (i) => SHARDS[i].dir.map((v) => v * 2.2 * (1 - easeOutCubic(local(i))))
    fx.facetFade = (i) => clamp01(local(i) * 2)
    fx.yaw = -0.8 * (1 - easeOutCubic(k))
    fx.flash = bump(k, 0.96, 0.14)
  }
  return fx
}

/* -------------------------------------------------------------------------- */
/*  CLIQUES                                                                    */
/* -------------------------------------------------------------------------- */

/**
 * Duração (s) de cada efeito. (Abrir, pirueta, pião, gelatina, estilhaçar,
 * batida e pulo foram testados e saíram em 03/12/2026.)
 */
const CLICKS = { onda: 1.35, separar: 1.8, implodir: 1.5, supernova: 2.7 }
/** A fila: cada clique pega o próximo. A supernova fica de fora (é o combo). */
const CLICK_ORDER = ['onda', 'separar', 'implodir']
const COMBO = { count: 5, window: 2.4 }

/**
 * Quanto as pontas voam numa explosão, em raios da estrela. No desktop o
 * canvas tem sobra de sobra; no celular a estrela ocupa a largura da tela, e o
 * alcance encolhe para as pontas não sumirem pela borda (ver `reach`).
 */
const MAX_REACH = 0.78
const MIN_REACH = 0.3

/**
 * Momentos de cada efeito: faíscas, empurrão na poeira e, só na supernova,
 * um "tranco" no giro. `at` em segundos desde o clique. (As ondas de choque —
 * os anéis em volta da estrela — saíram, e o implodir não acelera mais o giro.)
 */
const CLICK_EVENTS = {
  onda: [{ at: 0.05, sparks: 12 }],
  separar: [
    { at: 0.05, sparks: 8 },
    { at: 1.32, sparks: 14, push: 0.4 },
  ],
  supernova: [
    { at: 0.46, sparks: 72, push: 1, kick: 7 },
    { at: 2.45, sparks: 12 },
  ],
  implodir: [{ at: 0.52, sparks: 22, push: 0.45 }],
}

/** Faceta → ponta da estrela (0–7): cada ponta são 3 facetas seguidas. */
const spikeOf = (i) => Math.floor(i / 3)

/**
 * O estado visual de um efeito de clique, `t` segundos depois do clique.
 * `apexDir(i)` é a direção (no espaço da câmera) do bico da faceta `i`.
 *
 *   · onda — as pontas saltam uma depois da outra, no sentido do relógio a
 *     partir do topo, e voltam com mola.
 *   · separar — os dois tetraedros se afastam na vertical, giram 120° cada um
 *     para um lado e se encaixam de novo (encaixe perfeito: cada tetraedro é
 *     igual a si mesmo a cada 120°).
 *   · supernova — encolhe e esquenta, explode em todas as direções com
 *     faíscas, segura no ar e volta.
 *   · implodir — as pontas afundam no miolo, a estrela encolhe e acende, e
 *     elas saem de uma vez, passando do lugar e voltando.
 */
function clickFrame(kind, t, apexDir, reach = MAX_REACH) {
  const fx = { displace: null, groupYaw: null, scale: 1, flash: 0 }

  if (kind === 'separar') {
    const apart = t < 0.35 ? easeOutCubic(t / 0.35) : t < 1.1 ? 1 : 1 - easeOutBack(clamp01((t - 1.1) / 0.7))
    const turn = easeInOut(clamp01((t - 0.3) / 0.8)) * SYMMETRY
    fx.displace = (i) => [0, (i < 12 ? 1 : -1) * 0.6 * apart, 0]
    fx.groupYaw = [turn, -turn]
    fx.flash = bump(t, 1.32, 0.22)
  } else if (kind === 'supernova') {
    const charge = clamp01(t / 0.45)
    const boom = t < 0.45 ? 0 : t < 0.75 ? easeOutCubic((t - 0.45) / 0.3) : t < 1.4 ? 1 : 1 - easeOutBack(clamp01((t - 1.4) / 1.1))
    fx.scale = t < 0.45 ? 1 - 0.18 * easeInOut(charge) : 1 - 0.18 * (1 - easeOutCubic(clamp01((t - 0.45) / 0.25)))
    fx.displace = (i) => apexDir(i).map((v) => v * reach * boom)
    fx.flash = (t < 0.45 ? 1.3 * charge : 0) + 2.4 * bump(t, 0.47, 0.28) + 0.8 * bump(t, 2.45, 0.22)
  } else if (kind === 'onda') {
    // a ordem de cada ponta é o ângulo dela na tela, no sentido do relógio a partir do topo
    const delayOf = (i) => {
      const [x, y] = apexDir(spikeOf(i) * 3)
      const angle = (Math.PI / 2 - Math.atan2(y, x) + Math.PI * 4) % (Math.PI * 2)
      return (angle / (Math.PI * 2)) * 0.6
    }
    fx.displace = (i) => {
      const open = openClose(t - delayOf(i), 0.14, 0.05, 0.42) * Math.min(0.36, reach)
      return apexDir(i).map((v) => v * open)
    }
    fx.flash = 0.35 * bump(t, 0.35, 0.35)
  } else if (kind === 'implodir') {
    // as pontas afundam, seguram, e saem com tudo — passando do lugar e voltando
    let depth
    if (t < 0.35) depth = -0.55 * easeInOut(t / 0.35)
    else if (t < 0.5) depth = -0.55
    else if (t < 0.72) depth = -0.55 + 0.8 * easeOutCubic((t - 0.5) / 0.22)
    else depth = 0.25 * (1 - easeOutBack(clamp01((t - 0.72) / 0.75)))
    fx.scale = t < 0.5 ? 1 - 0.1 * easeInOut(clamp01(t / 0.35)) : 1
    fx.displace = (i) => apexDir(i).map((v) => v * depth * (depth > 0 ? Math.min(1, reach / 0.4) : 1))
    fx.flash = 0.9 * clamp01(t / 0.45) * (t < 0.5 ? 1 : 0) + 1.8 * bump(t, 0.53, 0.22)
  }
  return fx
}

/* -------------------------------------------------------------------------- */
/*  Utilidades                                                                 */
/* -------------------------------------------------------------------------- */

/** Distância de um ponto a um segmento, em px. */
function segmentDistance(px, py, a, b) {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const t = clamp01(((px - a.x) * dx + (py - a.y) * dy) / (dx * dx + dy * dy || 1))
  return Math.hypot(px - (a.x + t * dx), py - (a.y + t * dy))
}

/** O ponto está dentro do triângulo — ou a `slack` px da borda dele? */
function nearTriangle(px, py, [a, b, c], slack) {
  const side = (p, q) => (q.x - p.x) * (py - p.y) - (q.y - p.y) * (px - p.x)
  const s1 = side(a, b)
  const s2 = side(b, c)
  const s3 = side(c, a)
  if ((s1 >= 0 && s2 >= 0 && s3 >= 0) || (s1 <= 0 && s2 <= 0 && s3 <= 0)) return true
  return Math.min(segmentDistance(px, py, a, b), segmentDistance(px, py, b, c), segmentDistance(px, py, c, a)) <= slack
}

/** Poeira em três anéis inclinados ao redor da estrela. */
function makeParticles() {
  const rings = [0.42, -0.36, 0.08]
  return Array.from({ length: PARTICLE_COUNT }, (_, i) => ({
    radius: 1.28 + Math.random() * 0.42,
    angle: Math.random() * Math.PI * 2,
    speed: (0.1 + Math.random() * 0.22) * (i % 2 ? 1 : -1),
    tilt: rings[i % rings.length] + (Math.random() - 0.5) * 0.18,
    height: (Math.random() - 0.5) * 0.16,
    size: 0.5 + Math.random() * 1.1,
    phase: Math.random() * Math.PI * 2,
  }))
}

/** Os 8 bicos da estrela — de onde as faíscas saem. */
const APEXES = [...TETRA_UP, ...TETRA_DOWN]

/** Um ponto de luz macio, desenhado uma vez: a poeira usa por `drawImage`. */
function makeGlowSprite() {
  const sprite = document.createElement('canvas')
  sprite.width = sprite.height = 64
  const g = sprite.getContext('2d')
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  grad.addColorStop(0, 'rgba(255,255,255,1)')
  grad.addColorStop(0.27, 'rgba(255,255,255,0.92)')
  grad.addColorStop(0.34, 'rgba(255,255,255,0.2)')
  grad.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 64, 64)
  return sprite
}

export function HeroMark3D({ hint }) {
  const hostRef = useRef(null)
  const canvasRef = useRef(null)
  const [ready, setReady] = useState(false)
  const [touched, setTouched] = useState(false)

  useEffect(() => {
    const host = hostRef.current
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!host || !ctx) return undefined

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let reduced = motion.matches

    const particles = makeParticles()
    const state = {
      ...INITIAL_POSE,
      velocity: reduced ? 0 : IDLE_SPIN,
      tiltX: 0,
      tiltY: 0,
      targetTiltX: 0,
      targetTiltY: 0,
      dragging: false,
      lastX: 0,
      lastY: 0,
      time: 0,
      dustYaw: 0, // o giro próprio da poeira
      dustPush: 0, // a poeira empurrada para fora por uma explosão
      scrollSpin: 0, // giro pedido pela rolagem, ainda por aplicar
      hover: 0, // mouse em cima da estrela (0–1, suavizado)
      hoverTarget: 0,
      clickMix: 0, // um efeito de clique rodando (0–1, suavizado): apaga o hover
      mouseX: 0, // cursor na caixa, em px
      mouseY: 0,
      click: null, // { kind, t, fired }: o efeito de clique em curso
      clickIndex: 0,
      clickTimes: [],
    }
    /** Faíscas em voo. */
    const sparks = []
    const sprite = makeGlowSprite()

    /* Entrada sorteada. Começa um pouco atrasada, junto com o fade do palco.
       Com movimento reduzido, não há entrada. */
    const introKind = reduced ? null : pickIntro()
    let intro = introKind ? { kind: introKind, t: -0.25, duration: INTROS[introKind] } : null
    if (intro) host.dataset.intro = intro.kind

    /** Os triângulos da última pintura, em px — é neles que o arraste pega. */
    let hitArea = []
    /** Durante um efeito de clique, o miolo da estrela fica vazado: o círculo dela também conta. */
    let hitCircle = null

    let width = 0
    let height = 0
    /* O canvas é MAIOR que a caixa da estrela (ver .hero-mark-canvas em
       hero.css): sobra espaço para as pontas voarem num efeito de clique sem
       bater na borda. Todo o desenho continua nas coordenadas da caixa; `ox`/`oy`
       é quanto o canvas sangra para fora dela. */
    let ox = 0
    let oy = 0
    let reach = MAX_REACH
    let dpr = 1
    /** A transformação base: coordenadas da caixa → pixels do canvas, com escala em volta de (cx, cy). */
    const baseTransform = (sx = 1, sy = 1, cx = 0, cy = 0) =>
      ctx.setTransform(dpr * sx, 0, 0, dpr * sy, dpr * (ox + cx * (1 - sx)), dpr * (oy + cy * (1 - sy)))
    let visible = true
    let running = false
    let frameId = 0
    let last = 0

    /** O ímã vale, agora? (0–1) Some durante um clique e com movimento reduzido. */
    const hoverStrength = () => (reduced ? 0 : state.hover * (1 - state.clickMix))

    /** A pose da estrela agora, sem efeitos de clique — de onde saem as faíscas. */
    const currentPose = () => ({
      yaw: state.yaw + state.tiltY,
      pitch: state.pitch + state.tiltX,
      lift: 0,
    })

    const addSparks = (count, power = 1, lift = 0) => {
      const pose = currentPose()
      const tips = transform(APEXES, pose)
      for (let n = 0; n < count; n++) {
        const tip = tips[n % tips.length]
        const len = Math.hypot(...tip) || 1
        const jitter = () => (Math.random() - 0.5) * 0.9
        const speed = (1.4 + Math.random() * 2.2) * power
        const life = 0.6 + Math.random() * 0.8
        sparks.push({
          p: [tip[0], tip[1] + lift, tip[2]],
          v: [(tip[0] / len + jitter()) * speed, (tip[1] / len + jitter()) * speed, (tip[2] / len + jitter()) * speed],
          life,
          max: life,
          size: 0.7 + Math.random() * 1.2,
        })
      }
    }

    /* ------------------------------------------------------------------ */
    /*  Desenho de um quadro                                              */
    /* ------------------------------------------------------------------ */
    const draw = () => {
      if (!width || !height) return
      const project = projector(width, height)
      const size = Math.min(width, height)
      const unit = size / 460 // espessura de traço proporcional à caixa
      const basePose = currentPose()
      const apexDir = (i) => transform([FACETS[i][0]], basePose)[0]
      const radius = size * STAR_SCALE

      const k = intro ? clamp01(intro.t / intro.duration) : 1
      const fx = introFrame(intro?.kind, k, apexDir)
      const cfx = state.click ? clickFrame(state.click.kind, state.click.t, apexDir, reach) : null

      // o ímã (0–1): já vem zerado durante um clique
      const magnet = hoverStrength()

      const flash = fx.flash + (cfx?.flash ?? 0)
      const energy = (1 + 1.3 * flash) * (1 + 0.25 * magnet)
      const ridgeBoost = 1 + 0.6 * flash

      const pose = { ...basePose, yaw: basePose.yaw + fx.yaw }
      // no "separar", cada tetraedro gira para um lado
      const poseOf = cfx?.groupYaw ? (i) => ({ ...pose, yaw: pose.yaw + cfx.groupYaw[i < 12 ? 0 : 1] }) : null

      /* Deslocamentos por faceta: o da entrada ou o do clique, mais o do ímã
         (as pontas perto do cursor se esticam para ele). */
      const pull =
        magnet > 0.001
          ? (i) => {
              const dir = apexDir(i)
              const tip = project(dir)
              const d = Math.hypot(tip.x - state.mouseX, tip.y - state.mouseY) / radius
              const f = clamp01(1 - d / MAGNET_RANGE) ** 2 * MAGNET_PULL * magnet
              return f > 0.001 ? dir.map((v) => v * f) : null
            }
          : null
      const own = fx.displace ?? cfx?.displace ?? null
      const displace =
        own && pull
          ? (i) => {
              const a = own(i)
              const b = pull(i)
              return b ? a.map((v, n) => v + b[n]) : a
            }
          : (own ?? pull)

      const scale = cfx?.scale ?? 1

      baseTransform()
      ctx.clearRect(-ox, -oy, width + 2 * ox, height + 2 * oy)
      if (intro && intro.t <= 0) return

      const center = project([0, 0, 0])

      /* Aura atrás de tudo: um círculo que chega a zero ANTES da borda do
         canvas, pintado só no quadrado dele. Um gradiente cortado por uma
         borda (do canvas ou do retângulo pintado) aparece como um quadrado de
         luz em volta da estrela. */
      ctx.globalCompositeOperation = 'source-over'
      const edge = Math.min(center.x + ox, width + ox - center.x, center.y + oy, height + oy - center.y) - 1
      const auraRadius = Math.max(1, Math.min(radius * 1.9, edge))
      const aura = ctx.createRadialGradient(center.x, center.y, 0, center.x, center.y, auraRadius)
      aura.addColorStop(0, `rgba(255,255,255,${Math.min(0.5, 0.11 * energy)})`)
      aura.addColorStop(0.45, `rgba(255,255,255,${Math.min(0.2, 0.035 * energy)})`)
      aura.addColorStop(1, 'rgba(255,255,255,0)')
      ctx.fillStyle = aura
      ctx.fillRect(center.x - auraRadius, center.y - auraRadius, auraRadius * 2, auraRadius * 2)

      /* Poeira: gira no próprio ritmo (DUST_SPIN) e NÃO acompanha a estrela —
         arrastar, rolar ou clicar mexe só na forma. Uma explosão a empurra
         para fora (dustPush). */
      const spread = 1 + 0.55 * state.dustPush
      const dust = particles.map((p) => {
        let point = [Math.cos(p.angle) * p.radius * spread, p.height, Math.sin(p.angle) * p.radius * spread]
        point = transform([point], { yaw: state.dustYaw * Math.sign(p.speed), pitch: p.tilt, lift: 0 })[0]
        point = transform([point], { yaw: 0, pitch: BASE_PITCH, lift: 0 })[0]
        return { p, at: project(point) }
      })

      const drawDust = (front) => {
        ctx.globalCompositeOperation = 'lighter'
        for (const { p, at } of dust) {
          if (front !== at.z >= 0) continue
          const depth = Math.min(1, Math.max(0, (at.z + 1.8) / 3.6))
          const twinkle = 0.55 + 0.45 * Math.sin(p.phase)
          const alpha = (0.18 + 0.7 * depth) * twinkle * k * (1 + 0.6 * state.dustPush)
          // o sprite tem o miolo em ~30% do raio: o halo vai a 3,2× o ponto
          const r = p.size * unit * at.scale * 3.2
          ctx.globalAlpha = Math.min(1, alpha)
          ctx.drawImage(sprite, at.x - r, at.y - r, r * 2, r * 2)
        }
        ctx.globalAlpha = 1
      }

      drawDust(false)

      /* O sólido, da faceta mais distante para a mais próxima. Levemente
         translúcido: as de costas também são desenhadas, escuras, e aparecem
         apagadas através da frente. A escala (supernova, implodir) é em
         volta do centro da estrela. */
      if (scale !== 1) baseTransform(scale, scale, center.x, center.y)
      ctx.globalCompositeOperation = 'source-over'
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      const facets = visibleFacets(pose, project, true, displace, poseOf)
      const scaled = (p) => ({ x: center.x + (p.x - center.x) * scale, y: center.y + (p.y - center.y) * scale })
      hitArea = intro ? [] : facets.map((facet) => facet.points.map(scaled))
      hitCircle = state.click && !intro ? { x: center.x, y: center.y, r: radius * 0.95 } : null

      for (const facet of facets) {
        const [apex, m1, m2] = facet.points
        const pscale = apex.scale
        const lit = facetTone(facet)
        const tone = facet.back ? Math.round(lit * 0.45) : lit
        const shown = fx.fade * (fx.facetFade ? fx.facetFade(facet.index) : 1)
        if (shown <= 0.002) continue
        const alpha = (facet.back ? BACK_ALPHA : FACE_ALPHA) * shown * fx.fill
        const rgba = (t, dr, dg, db) =>
          `rgba(${Math.max(0, Math.min(255, t + dr))},${Math.max(0, Math.min(255, t + dg))},${Math.max(0, Math.min(255, t + db))},${alpha})`

        // Do bico (mais claro) para o vinco (mais escuro): o brilho de metal
        const base = { x: (m1.x + m2.x) / 2, y: (m1.y + m2.y) / 2 }
        const shade = ctx.createLinearGradient(apex.x, apex.y, base.x, base.y)
        shade.addColorStop(0, rgba(tone, 34, 36, 40))
        shade.addColorStop(1, rgba(tone, -26, -25, -22))
        ctx.fillStyle = shade
        ctx.beginPath()
        ctx.moveTo(apex.x, apex.y)
        ctx.lineTo(m1.x, m1.y)
        ctx.lineTo(m2.x, m2.y)
        ctx.closePath()
        ctx.fill()

        // Vinco entre duas pontas: linha escura
        ctx.strokeStyle = `rgba(0,0,0,${(facet.back ? 0.2 : 0.45) * shown * fx.fill})`
        ctx.lineWidth = 1.1 * unit * pscale
        ctx.beginPath()
        ctx.moveTo(m1.x, m1.y)
        ctx.lineTo(m2.x, m2.y)
        ctx.stroke()

        // Arestas do logo (do bico até o meio da aresta): halo e fio branco.
        // As de trás ficam bem fracas — só um traço visto através da frente.
        const strength = (facet.back ? 0.22 : 0.55 + 0.45 * facet.facing) * shown * ridgeBoost
        // no "traçado" da entrada, a aresta cresce do bico até o meio
        const along = (m) => ({ x: apex.x + (m.x - apex.x) * fx.ridge, y: apex.y + (m.y - apex.y) * fx.ridge })
        const [r1, r2] = [along(m1), along(m2)]
        for (const [lineWidth, a] of [
          [4.5, 0.14],
          [1.6, 0.95],
        ]) {
          ctx.strokeStyle = `rgba(255,255,255,${Math.min(1, a * strength)})`
          ctx.lineWidth = lineWidth * unit * pscale
          ctx.beginPath()
          ctx.moveTo(r1.x, r1.y)
          ctx.lineTo(apex.x, apex.y)
          ctx.lineTo(r2.x, r2.y)
          ctx.stroke()
        }
      }

      baseTransform()
      drawDust(true)

      /* Faíscas: um traço curto na direção do voo, que apaga com a vida. */
      ctx.globalCompositeOperation = 'lighter'
      ctx.lineCap = 'round'
      for (const s of sparks) {
        const a = clamp01(s.life / s.max) ** 1.2
        const head = project(s.p)
        const tail = project([s.p[0] - s.v[0] * 0.05, s.p[1] - s.v[1] * 0.05, s.p[2] - s.v[2] * 0.05])
        ctx.strokeStyle = `rgba(255,255,255,${a * 0.9})`
        ctx.lineWidth = s.size * unit * head.scale
        ctx.beginPath()
        ctx.moveTo(tail.x, tail.y)
        ctx.lineTo(head.x, head.y)
        ctx.stroke()
      }
      ctx.globalCompositeOperation = 'source-over'
    }

    /* ------------------------------------------------------------------ */
    /*  Física e tempo                                                    */
    /* ------------------------------------------------------------------ */
    /** O múltiplo de 120° mais próximo: a pose do logo mais perto de onde está. */
    const restYaw = () => Math.round(state.yaw / SYMMETRY) * SYMMETRY
    const FULL_TURN = 2 * Math.PI

    const step = (dt) => {
      state.time += dt
      if (intro) {
        intro.t += dt
        if (intro.t >= intro.duration) {
          intro = null
          delete host.dataset.intro
        }
      }
      state.hover += (state.hoverTarget - state.hover) * ease(6, dt)
      state.clickMix += ((state.click ? 1 : 0) - state.clickMix) * ease(9, dt)

      // a poeira gira sozinha, independente da estrela
      if (!reduced) state.dustYaw = (state.dustYaw + DUST_SPIN * dt) % FULL_TURN
      state.dustPush -= state.dustPush * ease(1.6, dt)

      // efeito de clique e os seus momentos (faíscas, empurrão, tranco da supernova)
      if (state.click) {
        const c = state.click
        c.t += dt
        for (const event of CLICK_EVENTS[c.kind]) {
          if (c.fired.has(event) || c.t < event.at) continue
          c.fired.add(event)
          if (reduced) continue
          if (event.sparks) addSparks(event.sparks, c.kind === 'supernova' ? 1.5 : 1)
          if (event.push) state.dustPush = Math.max(state.dustPush, event.push)
          if (event.kick) state.velocity += event.kick
        }
        if (c.t >= CLICKS[c.kind]) {
          state.click = null
          delete host.dataset.effect
        }
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i]
        s.life -= dt
        if (s.life <= 0) {
          sparks.splice(i, 1)
          continue
        }
        const drag = 1 - ease(1.7, dt)
        for (let a = 0; a < 3; a++) {
          s.p[a] += s.v[a] * dt
          s.v[a] *= drag
        }
      }

      // rolagem: o giro pedido entra aos poucos, sem tranco
      if (state.scrollSpin) {
        const take = state.scrollSpin * ease(7, dt)
        state.yaw += take
        state.scrollSpin = Math.abs(state.scrollSpin - take) < 1e-4 ? 0 : state.scrollSpin - take
      }

      if (!state.dragging) {
        if (reduced) {
          // movimento reduzido: sem giro sozinho — volta ao logo e para
          state.velocity = 0
          state.yaw += (restYaw() - state.yaw) * ease(4, dt)
        } else {
          // o giro de cruzeiro desacelera com o mouse em cima
          const cruise = IDLE_SPIN * (1 - HOVER_SLOW * state.hover * (1 - state.clickMix))
          state.velocity += (cruise - state.velocity) * ease(SETTLE_RATE, dt)
          state.yaw += state.velocity * dt
          if (Math.abs(state.yaw) > FULL_TURN) state.yaw -= Math.sign(state.yaw) * FULL_TURN
        }
        state.pitch += (BASE_PITCH - state.pitch) * ease(2.5, dt)
      }
      state.tiltX += (state.targetTiltX - state.tiltX) * ease(4, dt)
      state.tiltY += (state.targetTiltY - state.tiltY) * ease(4, dt)
    }

    /**
     * Só em movimento reduzido a estrela chega a parar: aí o laço para e o
     * canvas fica no último quadro. Com movimento, ela gira sempre — o laço
     * só para quando o Hero sai da tela.
     */
    const settled = () => {
      if (!reduced || state.dragging || intro || state.click) return false
      const done =
        Math.abs(state.hover - state.hoverTarget) < 0.002 &&
        Math.abs(state.velocity) < 0.002 &&
        Math.abs(state.yaw - restYaw()) < 0.0015 &&
        Math.abs(state.pitch - BASE_PITCH) < 0.0015 &&
        Math.abs(state.tiltX - state.targetTiltX) < 0.0015 &&
        Math.abs(state.tiltY - state.targetTiltY) < 0.0015
      if (done) {
        // assenta exatamente no logo
        state.yaw = restYaw()
        state.hover = state.hoverTarget
        state.velocity = 0
        state.pitch = BASE_PITCH
        state.tiltX = state.targetTiltX
        state.tiltY = state.targetTiltY
        draw()
      }
      return done
    }

    const frame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      step(dt)
      draw()
      if (visible && !settled()) frameId = requestAnimationFrame(frame)
      else running = false
    }

    const start = () => {
      if (running || !visible) return
      running = true
      last = performance.now()
      frameId = requestAnimationFrame(frame)
    }

    /* ------------------------------------------------------------------ */
    /*  Tamanho                                                           */
    /* ------------------------------------------------------------------ */
    const resize = () => {
      const rect = host.getBoundingClientRect()
      width = rect.width
      height = rect.height
      // a sangria vem do CSS (inset negativo): medida, não repetida aqui
      const box = canvas.getBoundingClientRect()
      ox = rect.left - box.left
      oy = rect.top - box.top
      /* O espaço livre em volta do centro: até a borda do canvas e, na
         horizontal, até a borda da tela. A ponta mais próxima da câmera chega
         a ~1,12 raio com a perspectiva. */
      const cx = width / 2
      const cy = height * CENTER_Y
      const room = Math.min(
        ox + cx,
        oy + cy,
        oy + height - cy,
        rect.left + cx,
        document.documentElement.clientWidth - rect.left - cx,
      )
      const starRadius = Math.min(width, height) * STAR_SCALE * 1.12
      reach = Math.max(MIN_REACH, Math.min(MAX_REACH, room / starRadius - 1))
      // densidade limitada pela área: ~1,6 milhão de pixels, no máximo 2×
      dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(MAX_CANVAS_PIXELS / Math.max(1, box.width * box.height)))
      canvas.width = Math.max(1, Math.round(box.width * dpr))
      canvas.height = Math.max(1, Math.round(box.height * dpr))
      draw()
    }

    /* ------------------------------------------------------------------ */
    /*  Ponteiro: arrastar gira; clicar dispara um efeito; o mouse por     */
    /*  cima liga o hover                                                 */
    /* ------------------------------------------------------------------ */
    const overStar = (event) => {
      const rect = host.getBoundingClientRect()
      const x = event.clientX - rect.left
      const y = event.clientY - rect.top
      const slack = event.pointerType === 'mouse' ? 4 : 12
      if (hitCircle && Math.hypot(x - hitCircle.x, y - hitCircle.y) < hitCircle.r) return true
      return hitArea.some((tri) => nearTriangle(x, y, tri, slack))
    }

    /** Um clique (ou toque) sem arrastar. */
    const onClickStar = () => {
      const now = performance.now() / 1000
      state.clickTimes = [...state.clickTimes.filter((at) => now - at < COMBO.window), now]

      // cinco cliques rápidos: supernova, mesmo no meio de outro efeito
      if (!reduced && state.clickTimes.length >= COMBO.count) {
        state.clickTimes = []
        state.click = { kind: 'supernova', t: 0, fired: new Set() }
        host.dataset.effect = 'supernova'
        return
      }
      /* Clique no meio de um efeito: não faz nada além de contar para a
         supernova. (Antes ele dava um tranco no giro — um "girinho" solto,
         sem animação nenhuma —, que saiu em 03/12/2026.) */
      if (state.click) return
      const kind = reduced ? 'onda' : CLICK_ORDER[state.clickIndex++ % CLICK_ORDER.length]
      state.click = { kind, t: 0, fired: new Set() }
      host.dataset.effect = kind
    }

    const onPointerDown = (event) => {
      if (event.button !== 0 || !overStar(event)) return
      state.dragging = true
      state.lastX = event.clientX
      state.lastY = event.clientY
      // guardado para o clique: um toque rápido não deve frear o giro
      state.down = { x: event.clientX, y: event.clientY, at: performance.now(), velocity: state.velocity }
      state.velocity = 0
      state.lastMove = performance.now()
      host.dataset.dragging = 'true'
      host.setPointerCapture?.(event.pointerId)
      setTouched(true)
      start()
    }

    const onPointerMove = (event) => {
      if (state.dragging) {
        const now = performance.now()
        const dt = Math.max(0.008, (now - state.lastMove) / 1000)
        const dYaw = ((event.clientX - state.lastX) / Math.max(width, 1)) * 5.2
        const dPitch = ((event.clientY - state.lastY) / Math.max(height, 1)) * 3.2
        state.yaw += dYaw
        state.pitch = Math.min(1.1, Math.max(-0.8, state.pitch + dPitch))
        // velocidade suavizada: é ela que vira inércia quando o dedo solta
        state.velocity = state.velocity * 0.4 + (dYaw / dt) * 0.6
        state.lastX = event.clientX
        state.lastY = event.clientY
        state.lastMove = now
        start()
        return
      }
      if (event.pointerType !== 'mouse') return
      const rect = host.getBoundingClientRect()
      state.mouseX = event.clientX - rect.left
      state.mouseY = event.clientY - rect.top
      /* Com o hover ligado, a estrela vale pelo círculo dela: o ímã mexe na
         forma, e o mouse passando por um vão entre as pontas não
         pode desligar e religar o efeito. */
      const radius = Math.min(width, height) * STAR_SCALE
      const inCircle =
        state.hoverTarget === 1 &&
        Math.hypot(state.mouseX - width / 2, state.mouseY - height * CENTER_Y) < radius * 1.02
      const over = overStar(event) || inCircle
      if (over) host.dataset.over = 'true'
      else delete host.dataset.over
      state.hoverTarget = over ? 1 : 0
      if (!reduced) {
        state.targetTiltY = ((event.clientX - rect.left) / rect.width - 0.5) * 0.3
        state.targetTiltX = ((event.clientY - rect.top) / rect.height - 0.5) * 0.18
      }
      start()
    }

    const onPointerUp = (event) => {
      if (!state.dragging) return
      state.dragging = false
      delete host.dataset.dragging
      host.releasePointerCapture?.(event.pointerId)

      // clique (ou toque) sem arrastar: o giro continua de onde estava
      const down = state.down
      const moved = down ? Math.hypot(event.clientX - down.x, event.clientY - down.y) : Infinity
      if (event.type === 'pointerup' && moved < 6 && performance.now() - down.at < 450) {
        state.velocity = down.velocity
        onClickStar()
        start()
        return
      }

      // soltou parado: sem inércia
      if (performance.now() - state.lastMove > 90) state.velocity = 0
      // limite para um arremesso não virar ventilador
      state.velocity = Math.max(-9, Math.min(9, state.velocity))
      start()
    }

    const onPointerLeave = () => {
      delete host.dataset.over
      state.hoverTarget = 0
      state.targetTiltX = 0
      state.targetTiltY = 0
      start()
    }

    const onMotionChange = () => {
      reduced = motion.matches
      start()
    }

    /* GIRO COM A ROLAGEM: descer a página gira a estrela para a frente,
       subir gira para trás. Só enquanto o Hero está na tela (fora dela o
       desenho nem roda) e nunca com movimento reduzido. */
    let lastScroll = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      const delta = y - lastScroll
      lastScroll = y
      if (reduced || !visible || intro) return
      state.scrollSpin += delta * SCROLL_SPIN
      start()
    }

    host.addEventListener('pointerdown', onPointerDown)
    host.addEventListener('pointermove', onPointerMove)
    host.addEventListener('pointerup', onPointerUp)
    host.addEventListener('pointercancel', onPointerUp)
    host.addEventListener('pointerleave', onPointerLeave)
    motion.addEventListener('change', onMotionChange)
    window.addEventListener('scroll', onScroll, { passive: true })

    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(host)

    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) start()
    })
    visibility.observe(host)

    resize()
    setReady(true)
    start()

    return () => {
      cancelAnimationFrame(frameId)
      resizeObserver.disconnect()
      visibility.disconnect()
      motion.removeEventListener('change', onMotionChange)
      window.removeEventListener('scroll', onScroll)
      host.removeEventListener('pointerdown', onPointerDown)
      host.removeEventListener('pointermove', onPointerMove)
      host.removeEventListener('pointerup', onPointerUp)
      host.removeEventListener('pointercancel', onPointerUp)
      host.removeEventListener('pointerleave', onPointerLeave)
    }
  }, [])

  return (
    <div ref={hostRef} className="hero-mark" data-ready={String(ready)} aria-hidden="true">
      <svg className="hero-mark-fallback" viewBox="0 0 100 100" fill="none">
        <defs>
          <filter id="hero-mark-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="1.4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {/* O mesmo sólido do canvas: facetas levemente translúcidas e, por
            cima de cada uma, as duas arestas do logo que saem do bico. */}
        <g strokeLinejoin="round">
          {FALLBACK.map((facet, i) => (
            <polygon
              key={i}
              points={facet.points}
              fill={`rgb(${facet.tone},${facet.tone},${Math.min(255, facet.tone + 4)})`}
              fillOpacity="0.84"
            />
          ))}
        </g>
        <g filter="url(#hero-mark-glow)" stroke="#ffffff" strokeLinecap="round" strokeWidth="0.45" strokeOpacity="0.9">
          {FALLBACK.flatMap((facet, i) =>
            facet.ridges.map(([x1, y1, x2, y2], j) => <line key={`${i}-${j}`} x1={x1} y1={y1} x2={x2} y2={y2} />),
          )}
        </g>
      </svg>

      <canvas ref={canvasRef} className="hero-mark-canvas" />

      {hint ? (
        <p className="hero-mark-hint" data-hidden={String(touched)}>
          <Icon name="rotate" size={14} strokeWidth={2} />
          {hint}
        </p>
      ) : null}
    </div>
  )
}

/** Calculado uma vez por módulo: é a mesma pose sempre. */
const FALLBACK = fallbackFacets()
