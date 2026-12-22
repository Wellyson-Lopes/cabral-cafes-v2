import { useEffect } from 'react'
import { ProvedorApp, useApp } from './lib/contexto'
import { gsap, ScrollTrigger, iniciarRolagem } from './lib/scroll'
import { movimentoReduzido } from './lib/util'
import { Intro } from './components/Intro'
import { Cabecalho } from './components/Cabecalho'
import { DetalheCafe, Aviso } from './components/DetalheCafe'
import { Vitrine } from './sections/Vitrine'
import { ComoFunciona } from './sections/ComoFunciona'
import { Planos } from './sections/Planos'
import { Loja } from './sections/Loja'
import { GradeCafes } from './sections/GradeCafes'
import { Linhas } from './sections/Linhas'
import { Sobre } from './sections/Sobre'
import { Duvidas } from './sections/Duvidas'
import { Rodape } from './sections/Rodape'

function Movimento() {
  const { introAcabou } = useApp()
  useEffect(() => {
    iniciarRolagem()
  }, [])

  useEffect(() => {
    if (!introAcabou) return
    if (movimentoReduzido()) {
      document.documentElement.classList.add('sem-movimento')
      return
    }
    const ctx = gsap.context(() => {
      // revelação ao rolar: só opacidade e deslocamento (barato)
      gsap.set('[data-revelar]', { autoAlpha: 0, y: 40 })
      ScrollTrigger.batch('[data-revelar]', {
        start: 'top 88%',
        once: true,
        onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08, overwrite: true }),
      })
      // parallax leve nas fotos do "Sobre"
      gsap.utils.toArray<HTMLElement>('[data-paralaxe]').forEach((el) => {
        gsap.fromTo(
          el,
          { yPercent: -Number(el.dataset.paralaxe) },
          { yPercent: Number(el.dataset.paralaxe), ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } },
        )
      })
      // imagens dentro de molduras: zoom suave ao entrar
      gsap.utils.toArray<HTMLElement>('.moldura .asset').forEach((el) => {
        gsap.fromTo(el, { scale: 1.12 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom 40%', scrub: true } })
      })
    })
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 400)
    return () => {
      window.clearTimeout(t)
      ctx.revert()
    }
  }, [introAcabou])
  return null
}

export default function App() {
  return (
    <ProvedorApp>
      <Movimento />
      <Intro />
      <Cabecalho />
      <main id="conteudo">
        <Vitrine />
        <ComoFunciona />
        <Planos />
        <Loja />
        <Linhas />
        <GradeCafes />
        <Sobre />
        <Duvidas />
      </main>
      <Rodape />
      <DetalheCafe />
      <Aviso />
    </ProvedorApp>
  )
}
