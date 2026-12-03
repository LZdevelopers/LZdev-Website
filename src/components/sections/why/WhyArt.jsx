import { useEffect, useId, useState } from 'react'

/**
 * AS ILUSTRAÇÕES DOS DIFERENCIAIS, ANIMADAS.
 *
 * Eram arquivos em /public/diferenciais, carregados por <img>. Um SVG dentro de
 * <img> não recebe classe da página, então não dava para animar quando o
 * diferencial é ESCOLHIDO — só quando o arquivo carrega, uma vez. Agora elas
 * estão aqui, no próprio HTML, e cada parte tem uma classe (`wa-*`) que
 * src/styles/why.css anima enquanto o painel está em `.is-playing`:
 *
 *   · Desenvolvimento sob medida — a janela monta, as cotas se abrem e o
 *     marcador da régua corre até a medida.
 *   · Performance — o ponteiro sobe, o arco enche e a nota conta até 98.
 *   · Design — as telas se abrem em leque e a paleta entra cor a cor.
 *   · SEO — a busca é digitada, os resultados chegam e o seu sobe para o 1º.
 *   · Código limpo — as linhas se escrevem e a revisão aprova.
 *   · Suporte — a pergunta chega, "digitando…" e a resposta aparece.
 *   · Responsividade — monitor, tablet e celular entram em sequência.
 *
 * O ESTADO PARADO É O FINAL. As animações só existem sob `.is-playing` e
 * usam `fill-mode: both`: sem JavaScript, com movimento reduzido ou antes da
 * seção entrar na tela, cada ilustração aparece pronta, como era a imagem.
 *
 * IDs DOS GRADIENTES. Os sete desenhos usavam os mesmos ids (`bg`, `grid`,
 * `glow`…), o que não tem problema em arquivos separados, mas quebra no mesmo
 * HTML: o segundo `#glow` passaria a pintar com a cor do primeiro. Cada
 * moldura gera os seus com `useId`.
 */

const FONT = "'Plus Jakarta Sans', Inter, system-ui, sans-serif"

/** Atraso de uma peça, em ms — vira `--d` no CSS. */
const d = (ms) => ({ '--d': ms })

/** Fundo, grade, brilho e vinheta: iguais nas sete, só o acento muda. */
function Frame({ accent, children }) {
  const raw = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const id = (name) => `wa${raw}-${name}`
  const url = (name) => `url(#${id(name)})`

  return (
    <svg className="why-art" viewBox="0 0 800 440" fill="none" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id('bg')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#141821" />
          <stop offset="1" stopColor="#05060a" />
        </linearGradient>
        <pattern id={id('grid')} width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M40 0H0v40" stroke="#ffffff" strokeOpacity=".05" />
        </pattern>
        <radialGradient id={id('glow')} cx=".5" cy="0" r=".85">
          <stop offset="0" stopColor={accent} stopOpacity=".2" />
          <stop offset="1" stopColor={accent} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id('vig')} cx=".5" cy=".42" r=".72">
          <stop offset=".5" stopColor="#05060a" stopOpacity="0" />
          <stop offset="1" stopColor="#05060a" stopOpacity=".7" />
        </radialGradient>
      </defs>

      <rect width="800" height="440" fill={url('bg')} />
      <rect width="800" height="440" fill={url('grid')} />
      <rect width="800" height="440" fill={url('glow')} />
      {children}
      <rect width="800" height="440" fill={url('vig')} />
    </svg>
  )
}

/* -------------------------------------------------------------------------- */

const BLUE = '#60a5fa'
const CYAN = '#22d3ee'
const VIOLET = '#a78bfa'

function SobMedida() {
  return (
    <Frame accent={BLUE}>
      {/* eixos de construção */}
      <g className="wa-fade" style={d(0)} stroke={BLUE} strokeOpacity=".14" strokeDasharray="6 9">
        <path d="M400 46V400" />
        <path d="M64 225h672" />
      </g>

      {/* painel projetado */}
      <g className="wa-rise" style={d(60)}>
        <rect x="210" y="110" width="380" height="230" rx="14" fill="#0a0c11" stroke="#ffffff" strokeOpacity=".14" />
        <path d="M210 146h380" stroke="#ffffff" strokeOpacity=".08" />
        <g fill="#ffffff" fillOpacity=".18">
          <circle cx="232" cy="128" r="3.5" />
          <circle cx="246" cy="128" r="3.5" />
          <circle cx="260" cy="128" r="3.5" />
        </g>
        <rect x="226" y="162" width="70" height="160" rx="8" fill="#ffffff" fillOpacity=".04" />
      </g>
      <g fill="#ffffff" fillOpacity=".12">
        <rect className="wa-grow-x" style={d(300)} x="238" y="176" width="46" height="7" rx="3.5" />
        <rect className="wa-grow-x" style={d(360)} x="238" y="194" width="34" height="7" rx="3.5" />
        <rect className="wa-grow-x" style={d(420)} x="238" y="212" width="42" height="7" rx="3.5" />
      </g>
      <rect className="wa-grow-x" style={d(260)} x="310" y="162" width="260" height="54" rx="10" fill={BLUE} fillOpacity=".1" stroke={BLUE} strokeOpacity=".35" />
      <g fill="#ffffff" fillOpacity=".11">
        <rect className="wa-grow-x" style={d(420)} x="310" y="234" width="190" height="8" rx="4" />
        <rect className="wa-grow-x" style={d(480)} x="310" y="252" width="150" height="8" rx="4" />
        <rect className="wa-grow-x" style={d(540)} x="310" y="270" width="212" height="8" rx="4" />
      </g>
      <rect className="wa-pop" style={d(680)} x="310" y="294" width="98" height="26" rx="8" fill={BLUE} fillOpacity=".85" />

      {/* alças de ajuste nos cantos: nada aqui é tamanho padrão */}
      <g fill="#05060a" stroke={BLUE} strokeOpacity=".85">
        <rect className="wa-pop" style={d(760)} x="205.5" y="105.5" width="9" height="9" rx="2" />
        <rect className="wa-pop" style={d(820)} x="585.5" y="105.5" width="9" height="9" rx="2" />
        <rect className="wa-pop" style={d(880)} x="585.5" y="335.5" width="9" height="9" rx="2" />
        <rect className="wa-pop" style={d(940)} x="205.5" y="335.5" width="9" height="9" rx="2" />
      </g>

      {/* cotas: abrem do centro para as pontas */}
      <g stroke={BLUE} strokeOpacity=".6" strokeLinecap="round">
        <path className="wa-grow-c" style={d(560)} d="M210 78h164M426 78h164" />
        <path className="wa-fade" style={d(560)} d="M210 68v20M590 68v20" />
        <path className="wa-grow-cy" style={d(640)} d="M178 110v92M178 248v92" />
        <path className="wa-fade" style={d(640)} d="M168 110h20M168 340h20" />
      </g>
      <path className="wa-pop" style={d(900)} d="M400 71l7 7-7 7-7-7z" fill={BLUE} fillOpacity=".8" />
      <path className="wa-pop" style={d(960)} d="M178 218l7 7-7 7-7-7z" fill={BLUE} fillOpacity=".8" />

      {/* régua: o marcador corre até a medida e fica ajustando */}
      <g className="wa-fade" style={d(200)}>
        <rect x="210" y="366" width="380" height="26" rx="6" fill="#ffffff" fillOpacity=".04" stroke="#ffffff" strokeOpacity=".08" />
        <path
          d="M226 372v10M246 372v14M266 372v10M286 372v14M306 372v10M326 372v14M346 372v10M366 372v14M386 372v10M426 372v10M446 372v14M466 372v10M486 372v14M506 372v10M526 372v14M546 372v10M566 372v14"
          stroke="#ffffff"
          strokeOpacity=".22"
          strokeLinecap="round"
        />
      </g>
      <path className="wa-ruler" style={d(300)} d="M406 370v18" stroke={BLUE} strokeOpacity=".9" strokeWidth="2" strokeLinecap="round" />
    </Frame>
  )
}

/** A nota conta de 0 até `to` quando a animação começa. */
function useCountUp(play, to) {
  const [value, setValue] = useState(to)
  useEffect(() => {
    if (!play || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setValue(to)
      return undefined
    }
    let frame = 0
    const start = performance.now() + 150
    const duration = 1300
    const tick = (now) => {
      const k = Math.min(1, Math.max(0, (now - start) / duration))
      setValue(Math.round(to * (1 - (1 - k) ** 3)))
      if (k < 1) frame = requestAnimationFrame(tick)
    }
    setValue(0)
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [play, to])
  return value
}

function Performance({ play }) {
  const score = useCountUp(play, 98)
  return (
    <Frame accent={CYAN}>
      {/* métricas de apoio */}
      {[86, 562].map((x, i) => (
        <g key={x} className="wa-fade" style={d(80 + i * 100)}>
          <rect x={x} y="96" width="152" height="46" rx="12" fill="#ffffff" fillOpacity=".04" stroke="#ffffff" strokeOpacity=".08" />
          <circle cx={x + 22} cy="119" r="6" fill={CYAN} fillOpacity=".75" />
          <rect x={x + 40} y="108" width="82" height="7" rx="3.5" fill="#ffffff" fillOpacity=".2" />
          <rect x={x + 40} y="124" width="52" height="6" rx="3" fill="#ffffff" fillOpacity=".1" />
        </g>
      ))}

      {/* marcações do medidor */}
      <path
        className="wa-fade"
        style={d(0)}
        d="M266 300h10M276.2 248.7l9.2 3.8M305.3 205.3l7 7M348.7 176.2l3.8 9.2M400 166v10M451.3 176.2l-3.8 9.2M494.7 205.3l-7 7M523.8 248.7l-9.2 3.8M534 300h-10"
        stroke="#ffffff"
        strokeOpacity=".18"
        strokeLinecap="round"
      />

      {/* arco: trilha e preenchimento, que enche junto com o ponteiro */}
      <path d="M250 300a150 150 0 0 1 300 0" stroke="#ffffff" strokeOpacity=".1" strokeWidth="18" strokeLinecap="round" />
      <path className="wa-draw wa-gauge" style={d(150)} pathLength="1" d="M250 300A150 150 0 0 1 539.5 244.8" stroke={CYAN} strokeWidth="18" strokeLinecap="round" />

      {/* ponteiro */}
      <path className="wa-needle" style={d(150)} d="M400 300l102-40.5" stroke="#ffffff" strokeOpacity=".9" strokeWidth="4" strokeLinecap="round" />
      <circle cx="400" cy="300" r="11" fill="#05060a" stroke="#ffffff" strokeOpacity=".3" strokeWidth="2" />
      <circle cx="400" cy="300" r="4" fill={CYAN} />

      {/* pontuação */}
      <text x="400" y="284" textAnchor="middle" fontFamily={FONT} fontSize="88" fontWeight="800" fill="#ffffff" letterSpacing="-3">
        {score}
      </text>

      {/* evolução */}
      <rect className="wa-grow-y" style={d(700)} x="352" y="376" width="24" height="22" rx="5" fill="#ffffff" fillOpacity=".14" />
      <rect className="wa-grow-y" style={d(800)} x="388" y="360" width="24" height="38" rx="5" fill="#ffffff" fillOpacity=".2" />
      <rect className="wa-grow-y" style={d(900)} x="424" y="342" width="24" height="56" rx="5" fill={CYAN} fillOpacity=".75" />
    </Frame>
  )
}

function Design() {
  return (
    <Frame accent={VIOLET}>
      {/* escala tipográfica: hierarquia antes de qualquer enfeite */}
      <g fill="#ffffff">
        <rect className="wa-grow-x" style={d(0)} x="104" y="112" width="92" height="17" rx="4" fillOpacity=".24" />
        <rect className="wa-grow-x" style={d(90)} x="104" y="141" width="66" height="12" rx="4" fillOpacity=".15" />
        <rect className="wa-grow-x" style={d(180)} x="104" y="164" width="46" height="8" rx="4" fillOpacity=".1" />
        <rect className="wa-grow-x" style={d(270)} x="104" y="183" width="34" height="6" rx="3" fillOpacity=".07" />
      </g>

      {/* telas em camadas: saem de trás da da frente, em leque */}
      <g transform="rotate(-4 415 200)">
        <rect className="wa-layer-2" style={d(200)} x="252" y="94" width="330" height="210" rx="16" fill="#080a0e" stroke="#ffffff" strokeOpacity=".07" />
      </g>
      <rect className="wa-layer-1" style={d(120)} x="271" y="115" width="330" height="210" rx="16" fill="#0a0d12" stroke="#ffffff" strokeOpacity=".1" />
      <g className="wa-rise" style={d(0)}>
        <rect x="290" y="136" width="330" height="210" rx="16" fill="#10131a" stroke="#ffffff" strokeOpacity=".16" />
      </g>
      <rect className="wa-grow-x" style={d(320)} x="312" y="158" width="112" height="12" rx="6" fill="#ffffff" fillOpacity=".24" />
      <rect className="wa-grow-x" style={d(380)} x="312" y="180" width="182" height="8" rx="4" fill="#ffffff" fillOpacity=".1" />
      <g className="wa-pop" style={d(460)}>
        <rect x="312" y="204" width="286" height="64" rx="10" fill={VIOLET} fillOpacity=".12" stroke={VIOLET} strokeOpacity=".3" />
        <circle cx="344" cy="236" r="14" fill={VIOLET} fillOpacity=".5" />
        <g fill="#ffffff" fillOpacity=".18">
          <rect x="370" y="228" width="120" height="7" rx="3.5" />
          <rect x="370" y="243" width="86" height="6" rx="3" />
        </g>
      </g>
      <g fill="#ffffff" fillOpacity=".06">
        <rect className="wa-fade" style={d(560)} x="312" y="280" width="134" height="46" rx="10" />
        <rect className="wa-fade" style={d(620)} x="464" y="280" width="134" height="46" rx="10" />
      </g>

      {/* cota de respiro: espaçamento é decisão, não sobra */}
      <g stroke={VIOLET} strokeOpacity=".4" strokeLinecap="round">
        <path className="wa-grow-cy" style={d(700)} d="M654 136v72M654 254v92" />
        <path className="wa-fade" style={d(700)} d="M644 136h20M644 346h20" />
      </g>
      <path className="wa-pop" style={d(900)} d="M654 224l7 7-7 7-7-7z" fill={VIOLET} fillOpacity=".75" />

      {/* paleta, cor a cor */}
      <g stroke="#ffffff" strokeOpacity=".14">
        {['#ffffff', '#d4d8de', '#9aa0ac', VIOLET, '#15181e'].map((fill, i) => (
          <circle key={fill} className="wa-pop" style={d(600 + i * 90)} cx={120 + i * 42} cy="372" r="17" fill={fill} />
        ))}
      </g>
    </Frame>
  )
}

function Seo() {
  const result = (n, extra) => (
    <g className="wa-fade" style={d(2350)}>
      <circle cx="184" cy={extra.cy} r="14" fill="#ffffff" fillOpacity=".05" stroke="#ffffff" strokeOpacity=".1" />
      <text x="184" y={extra.cy + 5} textAnchor="middle" fontFamily={FONT} fontSize="13" fontWeight="700" fill="#ffffff" fillOpacity=".35">
        {n}
      </text>
    </g>
  )
  return (
    <Frame accent={BLUE}>
      {/* curva de tráfego ao fundo */}
      <path className="wa-fade" style={d(2100)} d="M56 402L180 364 300 334 420 302 540 252 660 202 744 162V440H56z" fill={BLUE} fillOpacity=".05" />
      <path className="wa-draw" style={d(1900)} pathLength="1" d="M56 402l124-38 120-30 120-32 120-50 120-50 84-40" stroke={BLUE} strokeOpacity=".2" strokeWidth="3" strokeLinecap="round" />
      <g fill={BLUE} fillOpacity=".3">
        {[
          [180, 364],
          [300, 334],
          [420, 302],
          [540, 252],
          [660, 202],
        ].map(([cx, cy], i) => (
          <circle key={cx} className="wa-pop" style={d(2000 + i * 90)} cx={cx} cy={cy} r="4" />
        ))}
      </g>

      {/* campo de busca: a consulta é digitada e o botão é apertado */}
      <g className="wa-fade" style={d(0)}>
        <rect x="150" y="78" width="500" height="52" rx="26" fill="#0a0c11" fillOpacity=".9" stroke="#ffffff" strokeOpacity=".12" />
        <g stroke="#ffffff" strokeOpacity=".45" strokeWidth="2.6" strokeLinecap="round">
          <circle cx="187" cy="102" r="9.5" />
          <path d="M194 109l7.5 7.5" />
        </g>
      </g>
      <rect className="wa-type" style={d(150)} x="218" y="99" width="172" height="10" rx="5" fill="#ffffff" fillOpacity=".22" />
      <rect className="wa-press" style={d(950)} x="594" y="92" width="38" height="24" rx="10" fill={BLUE} fillOpacity=".85" />

      {/* resultados 2 e 3: chegam na frente e descem uma posição */}
      <g className="wa-slot-2" style={d(1100)}>
        <rect x="150" y="246" width="500" height="62" rx="14" fill="#0a0c11" fillOpacity=".75" stroke="#ffffff" strokeOpacity=".07" />
        <rect x="214" y="263" width="180" height="10" rx="5" fill="#ffffff" fillOpacity=".16" />
        <rect x="214" y="283" width="260" height="7" rx="3.5" fill="#ffffff" fillOpacity=".09" />
      </g>
      <g className="wa-slot-3" style={d(1180)}>
        <rect x="150" y="320" width="500" height="62" rx="14" fill="#0a0c11" fillOpacity=".75" stroke="#ffffff" strokeOpacity=".07" />
        <rect x="214" y="337" width="150" height="10" rx="5" fill="#ffffff" fillOpacity=".16" />
        <rect x="214" y="357" width="222" height="7" rx="3.5" fill="#ffffff" fillOpacity=".09" />
      </g>

      {/* resultado 1, o seu: chega em 3º e sobe para o topo */}
      <g className="wa-climb" style={d(1260)}>
        <rect x="150" y="156" width="500" height="78" rx="14" fill="#0a0c11" stroke={BLUE} strokeOpacity=".35" />
        <rect x="150" y="156" width="500" height="78" rx="14" fill={BLUE} fillOpacity=".08" />
        <rect x="214" y="176" width="232" height="12" rx="6" fill="#ffffff" fillOpacity=".38" />
        <rect x="214" y="198" width="152" height="8" rx="4" fill={BLUE} fillOpacity=".5" />
        <rect x="214" y="214" width="300" height="7" rx="3.5" fill="#ffffff" fillOpacity=".12" />
      </g>

      {/* as posições só aparecem depois que a ordem assenta */}
      <g className="wa-pop" style={d(2300)}>
        <circle cx="184" cy="195" r="16" fill={BLUE} fillOpacity=".9" />
        <text x="184" y="201" textAnchor="middle" fontFamily={FONT} fontSize="16" fontWeight="800" fill="#05060a">
          1
        </text>
      </g>
      {result(2, { cy: 277 })}
      {result(3, { cy: 351 })}
    </Frame>
  )
}

/** As linhas do editor: [atraso da linha, [x, largura, cor, opacidade]…] */
const CODE = [
  [128, [[212, 46, CYAN, 0.85], [268, 92, '#fff', 0.3], [370, 58, '#fff', 0.12]]],
  [154, [[236, 70, '#fff', 0.2], [316, 40, CYAN, 0.55], [366, 112, '#fff', 0.12]]],
  [180, [[260, 120, '#fff', 0.16], [390, 52, '#fff', 0.1]]],
  [206, [[260, 34, CYAN, 0.5], [304, 150, '#fff', 0.16]]],
  [232, [[236, 60, '#fff', 0.2], [306, 92, '#fff', 0.1]]],
  [258, [[212, 20, '#fff', 0.14]]],
  [310, [[212, 46, CYAN, 0.85], [268, 110, '#fff', 0.3]]],
  [336, [[236, 132, '#fff', 0.16], [378, 58, '#fff', 0.1]]],
]

function CodigoLimpo() {
  return (
    <Frame accent={CYAN}>
      {/* janela do editor */}
      <g className="wa-rise" style={d(0)}>
        <rect x="140" y="66" width="520" height="308" rx="16" fill="#0a0c11" stroke="#ffffff" strokeOpacity=".12" />
        <path d="M140 110h520" stroke="#ffffff" strokeOpacity=".08" />
        <g fill="#ffffff" fillOpacity=".16">
          <circle cx="168" cy="88" r="4.5" />
          <circle cx="186" cy="88" r="4.5" />
          <circle cx="204" cy="88" r="4.5" />
        </g>
        <rect x="230" y="76" width="94" height="24" rx="7" fill="#ffffff" fillOpacity=".05" />
        <rect x="243" y="85" width="52" height="6" rx="3" fill="#ffffff" fillOpacity=".2" />
        {/* medianiz e numeração */}
        <path d="M196 110v264" stroke="#ffffff" strokeOpacity=".06" />
        <g fill="#ffffff" fillOpacity=".12">
          {[131, 157, 183, 209, 235, 261, 287, 313, 339].map((y) => (
            <rect key={y} x="170" y={y} width="12" height="4" rx="2" />
          ))}
        </g>
        {/* guias de indentação */}
        <path d="M234 146v196M258 172v144" stroke="#ffffff" strokeOpacity=".07" strokeDasharray="3 6" />
      </g>

      {/* linhas de código, escritas uma a uma: recuo constante, blocos que fecham */}
      {CODE.map(([y, parts], row) =>
        parts.map(([x, width, fill, opacity], j) => (
          <rect
            key={`${y}-${x}`}
            className="wa-grow-x wa-quick"
            style={d(200 + row * 150 + j * 60)}
            x={x}
            y={y}
            width={width}
            height="9"
            rx="4.5"
            fill={fill}
            fillOpacity={opacity}
          />
        )),
      )}
      <rect className="wa-caret" x="442" y="334" width="3" height="13" rx="1.5" fill={CYAN} />

      {/* revisão aprovada */}
      <circle className="wa-pop" style={d(1450)} cx="602" cy="330" r="20" fill={CYAN} fillOpacity=".12" stroke={CYAN} strokeOpacity=".4" />
      <path className="wa-draw" style={d(1600)} pathLength="1" d="M593 330l6.5 6.5L612 323" stroke={CYAN} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </Frame>
  )
}

function Suporte() {
  return (
    <Frame accent={VIOLET}>
      {/* pergunta do cliente */}
      <g className="wa-bubble-l" style={d(0)}>
        <path d="M162 196v26l26-26z" fill="#ffffff" fillOpacity=".05" />
        <rect x="140" y="104" width="282" height="92" rx="18" fill="#ffffff" fillOpacity=".05" stroke="#ffffff" strokeOpacity=".1" />
        <g fill="#ffffff">
          <rect x="166" y="128" width="192" height="10" rx="5" fillOpacity=".22" />
          <rect x="166" y="148" width="140" height="8" rx="4" fillOpacity=".12" />
          <rect x="166" y="166" width="172" height="8" rx="4" fillOpacity=".12" />
        </g>
      </g>

      {/* "digitando…": só existe durante a animação */}
      <g className="wa-typing" style={d(550)}>
        <rect x="548" y="278" width="108" height="44" rx="18" fill={VIOLET} fillOpacity=".12" stroke={VIOLET} strokeOpacity=".32" />
        {[580, 602, 624].map((cx, i) => (
          <circle key={cx} className="wa-typing-dot" style={d(i * 160)} cx={cx} cy="300" r="5" fill={VIOLET} fillOpacity=".8" />
        ))}
      </g>

      {/* resposta da LZdev */}
      <g className="wa-bubble-r" style={d(1500)}>
        <path d="M634 322v26l-26-26z" fill={VIOLET} fillOpacity=".12" />
        <rect x="374" y="226" width="282" height="96" rx="18" fill={VIOLET} fillOpacity=".12" stroke={VIOLET} strokeOpacity=".32" />
        <rect x="400" y="250" width="200" height="10" rx="5" fill="#ffffff" fillOpacity=".4" />
        <rect x="400" y="270" width="158" height="8" rx="4" fill={VIOLET} fillOpacity=".5" />
        <rect x="400" y="288" width="188" height="8" rx="4" fill="#ffffff" fillOpacity=".14" />
      </g>

      {/* quem responde, disponível */}
      <g className="wa-pop" style={d(400)}>
        <circle cx="694" cy="240" r="24" fill={VIOLET} fillOpacity=".16" stroke={VIOLET} strokeOpacity=".35" />
        <circle cx="694" cy="233" r="7.5" fill={VIOLET} fillOpacity=".6" />
        <path d="M679.5 256a15 13 0 0 1 29 0z" fill={VIOLET} fillOpacity=".6" />
        <circle cx="712" cy="257" r="7" fill="#05060a" />
      </g>
      <circle className="wa-ping" style={d(700)} cx="712" cy="257" r="5" fill="#34d399" />
      <circle className="wa-pop" style={d(500)} cx="712" cy="257" r="5" fill="#34d399" />

      {/* linha do tempo: a relação continua depois do "no ar" */}
      <path d="M150 390h500" stroke="#ffffff" strokeOpacity=".1" strokeWidth="2" />
      <path className="wa-grow-x" style={d(1700)} d="M150 390h375" stroke={VIOLET} strokeOpacity=".55" strokeWidth="2" />
      <g fill={VIOLET}>
        {[150, 275, 400, 525].map((cx, i) => (
          <circle key={cx} className="wa-pop" style={d(1700 + i * 160)} cx={cx} cy="390" r="7" />
        ))}
      </g>
      <circle className="wa-fade" style={d(2300)} cx="650" cy="390" r="7" fill="#05060a" stroke="#ffffff" strokeOpacity=".28" strokeWidth="2" />
    </Frame>
  )
}

function Responsividade() {
  return (
    <Frame accent={BLUE}>
      {/* pontos de quebra */}
      <path className="wa-fade" style={d(0)} d="M434 96v272M602 96v272" stroke={BLUE} strokeOpacity=".14" strokeDasharray="5 8" />

      {/* monitor */}
      <g className="wa-rise" style={d(0)}>
        <rect x="120" y="110" width="300" height="196" rx="12" fill="#0a0c11" stroke="#ffffff" strokeOpacity=".16" />
        <rect x="132" y="122" width="276" height="160" rx="8" fill="#ffffff" fillOpacity=".03" />
        <rect x="252" y="306" width="36" height="34" fill="#ffffff" fillOpacity=".1" />
        <rect x="216" y="340" width="108" height="10" rx="5" fill="#ffffff" fillOpacity=".14" />
      </g>
      <rect className="wa-grow-x" style={d(250)} x="144" y="134" width="252" height="14" rx="4" fill="#ffffff" fillOpacity=".1" />
      <rect className="wa-grow-x" style={d(320)} x="144" y="158" width="252" height="52" rx="6" fill={BLUE} fillOpacity=".12" stroke={BLUE} strokeOpacity=".28" />
      <g fill="#ffffff" fillOpacity=".06">
        {[144, 232, 320].map((x, i) => (
          <rect key={x} className="wa-pop" style={d(400 + i * 70)} x={x} y="220" width="76" height="48" rx="6" />
        ))}
      </g>

      {/* tablet */}
      <g className="wa-rise" style={d(250)}>
        <rect x="448" y="170" width="140" height="180" rx="14" fill="#0a0c11" stroke="#ffffff" strokeOpacity=".16" />
        <rect x="458" y="182" width="120" height="156" rx="8" fill="#ffffff" fillOpacity=".03" />
      </g>
      <rect className="wa-grow-x" style={d(500)} x="468" y="192" width="100" height="11" rx="4" fill="#ffffff" fillOpacity=".1" />
      <rect className="wa-grow-x" style={d(560)} x="468" y="211" width="100" height="44" rx="6" fill={BLUE} fillOpacity=".12" stroke={BLUE} strokeOpacity=".28" />
      <g fill="#ffffff" fillOpacity=".06">
        <rect className="wa-pop" style={d(640)} x="468" y="265" width="46" height="34" rx="6" />
        <rect className="wa-pop" style={d(700)} x="522" y="265" width="46" height="34" rx="6" />
        <rect className="wa-grow-x" style={d(760)} x="468" y="309" width="100" height="20" rx="6" />
      </g>

      {/* celular */}
      <g className="wa-rise" style={d(500)}>
        <rect x="616" y="210" width="96" height="140" rx="16" fill="#0a0c11" stroke="#ffffff" strokeOpacity=".16" />
        <rect x="624" y="224" width="80" height="114" rx="10" fill="#ffffff" fillOpacity=".03" />
        <rect x="652" y="216" width="24" height="4" rx="2" fill="#ffffff" fillOpacity=".2" />
      </g>
      <rect className="wa-grow-x" style={d(750)} x="632" y="234" width="64" height="9" rx="4" fill="#ffffff" fillOpacity=".1" />
      <rect className="wa-grow-x" style={d(810)} x="632" y="250" width="64" height="34" rx="6" fill={BLUE} fillOpacity=".12" stroke={BLUE} strokeOpacity=".28" />
      <g fill="#ffffff" fillOpacity=".06">
        <rect className="wa-grow-x" style={d(880)} x="632" y="292" width="64" height="20" rx="5" />
        <rect className="wa-grow-x" style={d(940)} x="632" y="318" width="44" height="12" rx="5" />
      </g>

      {/* eixo de larguras */}
      <g stroke={BLUE} strokeOpacity=".5" strokeLinecap="round">
        <path className="wa-grow-x" style={d(300)} d="M120 386h592" />
        <path className="wa-fade" style={d(300)} d="M120 378v16M712 378v16" />
      </g>
      <path className="wa-pop wa-beat" style={d(900)} d="M434 379l7 7-7 7-7-7z" fill={BLUE} fillOpacity=".85" />
      <path className="wa-pop wa-beat" style={d(1050)} d="M602 379l7 7-7 7-7-7z" fill={BLUE} fillOpacity=".85" />
    </Frame>
  )
}

const ART = {
  'sob-medida': SobMedida,
  performance: Performance,
  design: Design,
  seo: Seo,
  'codigo-limpo': CodigoLimpo,
  suporte: Suporte,
  responsividade: Responsividade,
}

/** A ilustração de um diferencial pela chave `art` do conteúdo. */
export function WhyArt({ name, play }) {
  const Art = ART[name]
  return Art ? <Art play={play} /> : null
}
