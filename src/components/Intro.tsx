import { useEffect, useMemo, useRef, useState } from 'react'
import { resolverVideo } from '../data/assets'
import { gsap } from '../lib/scroll'
import { liberarRolagem, pararRolagem } from '../lib/scroll'
import { movimentoReduzido, semente } from '../lib/util'
import { useApp } from '../lib/contexto'
import { Grao, COR_GRAO } from './Arte'

const CHAVE = 'cabral-abertura-vista'

/**
 * Abertura curta (≤ 5 s), só na primeira visita da sessão, pulável.
 * Usa o vídeo do Gemini se existir; senão, grãos caindo feitos em código.
 */
export function Intro() {
  const { setIntroAcabou } = useApp()
  const [ativa, setAtiva] = useState(() => {
    try {
      return !sessionStorage.getItem(CHAVE) && !movimentoReduzido()
    } catch {
      return !movimentoReduzido()
    }
  })
  const raiz = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const tl = useRef<gsap.core.Timeline | null>(null)
  const retrato = typeof window !== 'undefined' && window.innerHeight > window.innerWidth
  const srcVideo = resolverVideo(retrato ? 'video-abertura-9x16' : 'video-abertura-16x9') ?? resolverVideo('video-abertura-16x9')
  const [usarVideo, setUsarVideo] = useState(!!srcVideo)

  const graos = useMemo(() => {
    const rnd = semente(42)
    return Array.from({ length: 34 }, (_, i) => ({
      x: rnd() * 100,
      r: rnd() * 360,
      s: 0.6 + rnd() * 1.6,
      cor: [COR_GRAO.clara, COR_GRAO.media, COR_GRAO.escura][i % 3],
      atraso: rnd() * 0.9,
    }))
  }, [])

  const terminar = () => {
    try {
      sessionStorage.setItem(CHAVE, '1')
    } catch {
      /* navegação privada */
    }
    liberarRolagem()
    setIntroAcabou(true)
    setAtiva(false)
  }

  const pular = () => {
    if (!tl.current) return terminar()
    tl.current.timeScale(3)
  }

  useEffect(() => {
    if (!ativa) {
      setIntroAcabou(true)
      return
    }
    pararRolagem()
    const q = gsap.utils.selector(raiz)
    const t = gsap.timeline({ onComplete: terminar, delay: 0.1 })
    tl.current = t

    if (usarVideo && video.current) {
      const v = video.current
      const prep = () => {
        // o vídeo tem ~8 s em câmera lenta: acelera para caber em ~4 s
        if (v.duration && isFinite(v.duration)) v.playbackRate = Math.min(4, Math.max(1, v.duration / 4.6))
      }
      v.addEventListener('loadedmetadata', prep)
      prep()
      v.play().catch(() => setUsarVideo(false))
      t.to(q('.intro__logo'), { autoAlpha: 1, scale: 1, duration: 1.4, ease: 'power2.out' }, 0.2)
      t.to(raiz.current, { yPercent: -100, duration: 0.8, ease: 'expo.inOut' }, 4.3)
    } else {
      q('.intro__grao').forEach((g, i) => {
        const d = graos[i]
        t.fromTo(g, { y: '-20vh', rotate: d.r }, { y: '115vh', rotate: d.r + 220, duration: 1.4 + d.s * 0.2, ease: 'power1.in' }, d.atraso * 0.8)
      })
      t.to(q('.intro__logo'), { autoAlpha: 1, scale: 1, duration: 1.2, ease: 'power2.out' }, 0.1)
      t.to(q('.intro__frase'), { autoAlpha: 1, y: 0, duration: 0.6, ease: 'expo.out' }, 0.8)
      t.to(raiz.current, { yPercent: -100, duration: 0.8, ease: 'expo.inOut' }, 3.4)
    }

    const esc = (e: KeyboardEvent) => e.key === 'Escape' && pular()
    window.addEventListener('keydown', esc)
    return () => {
      window.removeEventListener('keydown', esc)
      t.kill()
      liberarRolagem()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ativa, usarVideo])

  if (!ativa) return null

  return (
    <div className="intro" ref={raiz} role="presentation">
      {usarVideo && srcVideo ? (
        <video ref={video} className="intro__video" src={srcVideo} muted playsInline autoPlay preload="auto" aria-hidden="true" onError={() => setUsarVideo(false)} />
      ) : (
        <div className="intro__chuva" aria-hidden="true">
          {graos.map((g, i) => (
            <div key={i} className="intro__grao" style={{ left: `${g.x}%`, width: `${g.s * 2.2}rem` }}>
              <svg viewBox="-14 -14 28 28">
                <Grao cor={g.cor} />
              </svg>
            </div>
          ))}
        </div>
      )}
      <div className="intro__centro">
        <div className="intro__logo">
          <img src={`${import.meta.env.BASE_URL}assets/logo-completa.webp`} alt="Cabral Cafés" width={500} height={483} />
        </div>
        {!usarVideo && <p className="intro__frase">Para os Apreciadores</p>}
      </div>
      <button type="button" className="intro__pular" onClick={pular}>
        Pular abertura
      </button>
    </div>
  )
}
