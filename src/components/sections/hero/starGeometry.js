/**
 * A geometria da marca da LZdev em 3D: um TETRAEDRO ESTRELADO — dois
 * tetraedros regulares atravessados um no outro, um apontando para cima e o
 * outro para baixo. De frente, a silhueta é exatamente o hexagrama do logo
 * (brand/logo.png); girando, aparece o volume que o desenho plano só sugere.
 *
 * Módulo puro, sem DOM: o mesmo cálculo desenha o canvas no navegador
 * (HeroMark3D.jsx) e o SVG de reserva que vai no HTML pré-renderizado — por
 * isso o canvas assume a tela na MESMA pose em que o SVG estava, sem salto.
 *
 * Convenções: y para cima, z na direção de quem olha. Raio circunscrito 1.
 */

/** Raio da base de um tetraedro regular de raio circunscrito 1: √8 / 3. */
const BASE_RADIUS = Math.sqrt(8) / 3

/** Três pontos da base, a 120° um do outro, na altura `y`. */
const base = (y, offset) =>
  [0, 1, 2].map((k) => {
    const angle = offset + (k * 2 * Math.PI) / 3
    return [BASE_RADIUS * Math.cos(angle), y, BASE_RADIUS * Math.sin(angle)]
  })

/**
 * Os dois sólidos. O de baixo é o de cima refletido pelo centro (x,y,z → −x,−y,−z),
 * que é a definição do tetraedro estrelado: os oito vértices juntos são os
 * cantos de um cubo. O deslocamento de 30° põe duas pontas da base de cima
 * simétricas na frente — é o ângulo em que a silhueta vira o hexagrama.
 */
export const TETRA_UP = [[0, 1, 0], ...base(-1 / 3, Math.PI / 6)]
export const TETRA_DOWN = TETRA_UP.map(([x, y, z]) => [-x, -y, -z])

/**
 * A SUPERFÍCIE DE FORA, para desenhar a estrela SÓLIDA.
 *
 * Dois tetraedros atravessados não se desenham como sólido face a face: cada
 * face de um corta o outro, e ordenar as 8 faces grandes por profundidade erra
 * sempre em algum ângulo. Mas o tetraedro estrelado também é um octaedro com
 * uma PONTA (um tetraedro pequeno) em cada uma das 8 faces — e a superfície
 * que se vê é só a das pontas: 8 pontas × 3 faces = 24 triângulos pequenos.
 *
 * Cada ponta tem como bico um vértice dos tetraedros e como base os pontos
 * médios das três arestas que saem dele. Triângulos pequenos, com normal para
 * fora, se ordenam por profundidade sem erro visível, e os de costas para a
 * câmera simplesmente não se desenham.
 *
 * Em cada faceta, os lados que saem do bico (`apex → mid`) são metade de uma
 * aresta do logo: as linhas claras. O lado entre os dois pontos médios é o
 * vinco entre duas pontas vizinhas: uma linha escura.
 */
const midpoint = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]

export const FACETS = [TETRA_UP, TETRA_DOWN].flatMap((solid) =>
  solid.flatMap((apex, i) => {
    const mids = solid.filter((_, j) => j !== i).map((other) => midpoint(apex, other))
    return [
      [apex, mids[0], mids[1]],
      [apex, mids[1], mids[2]],
      [apex, mids[2], mids[0]],
    ]
  }),
)

/** Luz vinda de cima, da esquerda e da frente. */
const normalize = ([x, y, z]) => {
  const length = Math.hypot(x, y, z) || 1
  return [x / length, y / length, z / length]
}
export const LIGHT = normalize([-0.45, 0.75, 0.55])

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]

/** Distância da câmera ao centro — perspectiva suave, sem deformar as pontas. */
export const CAMERA = 5.2

/**
 * Inclinação de repouso: a câmera um pouco ACIMA do centro. É o que revela o
 * volume desde o primeiro quadro, mesmo antes de qualquer giro.
 */
export const BASE_PITCH = 0.2

/**
 * Pose de repouso: a de frente, em que a silhueta é o logo. É a do SVG de
 * reserva, a do primeiro quadro do canvas e, com movimento reduzido, a pose
 * para onde a estrela volta depois de ser girada.
 */
export const INITIAL_POSE = { yaw: 0, pitch: BASE_PITCH, lift: 0 }

/**
 * A estrela é igual a si mesma a cada 120° de giro em torno do eixo vertical
 * (os dois tetraedros têm simetria tripla). Para voltar ao logo depois de um
 * giro, basta chegar ao múltiplo de 120° mais próximo — sem desenrolar voltas.
 */
export const SYMMETRY = (2 * Math.PI) / 3

/** Ponto do centro da estrela na caixa, em fração da altura (sobra embaixo para a plataforma). */
export const CENTER_Y = 0.45

/** Raio da estrela na tela, em fração do menor lado da caixa. */
export const STAR_SCALE = 0.33

const rotateY = ([x, y, z], angle) => {
  const c = Math.cos(angle)
  const s = Math.sin(angle)
  return [x * c + z * s, y, -x * s + z * c]
}

const rotateX = ([x, y, z], angle) => {
  const c = Math.cos(angle)
  const s = Math.sin(angle)
  return [x, y * c - z * s, y * s + z * c]
}

/**
 * Leva os vértices de um sólido para o espaço da câmera. Os dois tetraedros
 * usam SEMPRE a mesma pose: a estrela é um corpo rígido, e é isso que mantém o
 * formato do logo em qualquer ângulo. (Uma versão anterior girava os dois em
 * sentidos opostos — o efeito "merkaba" —, e o desenho deixava de ser o logo.)
 */
export function transform(vertices, { yaw, pitch, lift }) {
  return vertices.map((vertex) => {
    const [x, y, z] = rotateX(rotateY(vertex, yaw), pitch)
    return [x, y + lift, z]
  })
}

/**
 * Projeção em perspectiva para uma caixa de `width` × `height`.
 * Devolve x/y na tela, a escala local (para espessura de traço e brilho
 * diminuírem com a distância) e o z original para ordenar a pintura.
 */
export function projector(width, height) {
  const size = Math.min(width, height)
  const focal = size * STAR_SCALE * CAMERA
  const cx = width / 2
  const cy = height * CENTER_Y
  return ([x, y, z]) => {
    const scale = focal / (CAMERA - z)
    return { x: cx + x * scale, y: cy - y * scale, z, scale: scale / (focal / CAMERA) }
  }
}

/**
 * As facetas que a câmera vê, da mais distante para a mais próxima (ordem de
 * pintura), já projetadas. `light` é a iluminação difusa (0–1) e `facing`
 * quanto a faceta encara a câmera (1 = de frente, perto de 0 = rasante).
 *
 * Com `withBack`, as facetas de costas também entram (marcadas `back: true`,
 * com `facing` em módulo): o canvas desenha o sólido levemente translúcido, e
 * o lado de trás aparece apagado através da frente.
 */
export function visibleFacets(pose, project, withBack = false, displace = null, poseOf = null) {
  const out = []
  FACETS.forEach((facet, index) => {
    /* `poseOf` dá uma pose própria a cada faceta — é o que deixa as duas
       metades da estrela (as pontas de cada tetraedro) girarem separadas
       num efeito de clique. Sem ele, a estrela é um corpo rígido. */
    let [a, b, c] = transform(facet, poseOf ? poseOf(index) : pose)
    const centroid = [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3 - pose.lift, (a[2] + b[2] + c[2]) / 3]
    let normal = normalize(cross(sub(b, a), sub(c, a)))
    // normal para FORA: a estrela é estrelada em relação ao centro
    if (dot(normal, centroid) < 0) normal = normal.map((n) => -n)
    /* Deslocamento por faceta, no espaço da câmera — só a animação de entrada
       usa (pontas que chegam de longe e se encaixam). A normal e a luz são as
       da posição final, então a faceta já chega com a cor certa. */
    const offset = displace?.(index)
    if (offset) [a, b, c] = [a, b, c].map((p) => [p[0] + offset[0], p[1] + offset[1], p[2] + offset[2]])
    const facing = dot(normal, normalize(sub([0, 0, CAMERA], centroid)))
    const back = facing <= 0.002
    if (back && !withBack) return
    out.push({
      index,
      points: [a, b, c].map(project),
      z: centroid[2] + (offset ? offset[2] : 0),
      facing: Math.abs(facing),
      light: Math.max(0, dot(normal, LIGHT)),
      back,
    })
  })
  return out.sort((f, g) => f.z - g.z)
}

/**
 * O tom de uma faceta (0–255), em grafite → prata: base escura, a luz difusa
 * clareia e a borda rasante ganha um pouco de brilho — é o que faz o sólido
 * parecer metal polido em vez de recorte chapado.
 */
export const facetTone = ({ light, facing }) => Math.round(34 + 178 * light + 34 * (1 - facing))

/**
 * As facetas da pose inicial numa caixa 100 × 100 — o desenho do SVG de
 * reserva. Arredondado em uma casa: a string precisa sair IGUAL no build e no
 * navegador, senão a hidratação reclama de atributo diferente.
 */
export function fallbackFacets() {
  return visibleFacets(INITIAL_POSE, projector(100, 100)).map((facet) => ({
    points: facet.points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' '),
    tone: facetTone(facet),
    ridges: [facet.points[1], facet.points[2]].map((p) => [
      facet.points[0].x.toFixed(1),
      facet.points[0].y.toFixed(1),
      p.x.toFixed(1),
      p.y.toFixed(1),
    ]),
  }))
}
