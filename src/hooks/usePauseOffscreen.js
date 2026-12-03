import { useEffect } from 'react'

/**
 * PAUSA AS ANIMAÇÕES CSS DAS SEÇÕES QUE NÃO ESTÃO NA TELA.
 *
 * Animação CSS infinita não para sozinha quando sai da tela: o brilho das
 * partículas do Hero, as órbitas, os "digitando…" do FAQ e das ilustrações
 * dos Diferenciais continuavam rodando — e cada quadro de cada uma pede ao
 * navegador um recálculo de estilo. Medido em 03/12/2026: com o Hero parado
 * na tela, ~7% de um núcleo ia só nisso; rolando, era o maior custo da página.
 *
 * Aqui um único IntersectionObserver marca `data-offscreen` em cada <section>
 * longe da tela, e o CSS (src/styles/index.css) pausa tudo o que está dentro.
 * A margem de 200px religa a seção um pouco ANTES de ela aparecer, então
 * ninguém vê a animação "acordar".
 */
export function usePauseOffscreen() {
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) delete entry.target.dataset.offscreen
          else entry.target.dataset.offscreen = 'true'
        }
      },
      { rootMargin: '200px 0px' },
    )
    document.querySelectorAll('main section[id]').forEach((section) => io.observe(section))
    return () => io.disconnect()
  }, [])
}
