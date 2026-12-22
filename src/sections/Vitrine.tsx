import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { CAFES, type Cafe } from '../data/cafes'
import { IMAGENS_RECORTADAS, resolverImagem } from '../data/assets'
import { Asset } from '../components/Asset'
import { GraoArte, IngredienteArte, PacoteArte } from '../components/Arte'
import { Liquido } from '../lib/liquido'
import { gsap, ScrollTrigger, useGSAP, irPara } from '../lib/scroll'
import { ehToque, misturar, movimentoReduzido } from '../lib/util'
import { useApp } from '../lib/contexto'

const TINTA_ESCURA = '#1D120B'
const TINTA_CLARA = '#FFF8EE'
const DURACAO_AUTO = 7 // segundos por café no avanço automático

export const tintaDe = (c: Cafe) => (c.texto === 'escuro' ? TINTA_ESCURA : TINTA_CLARA)
const corPalavra = (c: Cafe) => misturar(c.cor, '#FFF6E5', c.texto === 'escuro' ? 0.3 : 0.14)
const tomDe = (c: Cafe) => (c.texto === 'escuro' ? 1 : -1)

/** Posições dos elementos flutuantes, em % da caixa do pacote. d = profundidade (parallax). */
type Slot = { x: number; y: number; s: number; d: number; z: 'tras' | 'frente'; r: number; tipo: 'ingA' | 'ingB' | 'grao1' | 'grao2' | 'grao3' }
const SLOTS: Slot[] = [
  { x: -8, y: 18, s: 22, d: 0.55, z: 'tras', r: -12, tipo: 'ingA' },
  { x: 106, y: 60, s: 26, d: 1.15, z: 'frente', r: 16, tipo: 'ingB' },
  { x: 94, y: 8, s: 11, d: 0.35, z: 'tras', r: 30, tipo: 'grao1' },
  { x: -4, y: 80, s: 12, d: 1.35, z: 'frente', r: -40, tipo: 'grao2' },
  { x: 122, y: 32, s: 8, d: 0.25, z: 'tras', r: 70, tipo: 'grao3' },
  { x: -20, y: 52, s: 13, d: 0.9, z: 'frente', r: 25, tipo: 'ingA' },
  { x: 74, y: 98, s: 9, d: 1.6, z: 'frente', r: 110, tipo: 'grao1' },
  { x: 12, y: -4, s: 7, d: 0.2, z: 'tras', r: -60, tipo: 'grao2' },
  { x: 64, y: -10, s: 12, d: 0.45, z: 'tras', r: 15, tipo: 'ingB' },
]

function nomeFlutuante(c: Cafe, tipo: Slot['tipo']) {
  if (tipo === 'ingA') return c.ingredientes[0]
  if (tipo === 'ingB') return c.ingredientes[1]
  // o terceiro ingrediente, quando existe, ocupa o lugar de um dos grãos
  if (tipo === 'grao3' && c.ingredientes[2]) return c.ingredientes[2]
  return `grao-${c.grao}-${tipo.slice(-1)}`
}

/** Grão: se a variação 2 ou 3 não existir, reaproveita a 1 */
function nomeComReserva(nome: string) {
  if (resolverImagem(nome) || !nome.startsWith('grao-')) return nome
  const base = nome.replace(/-\d$/, '-1')
  if (resolverImagem(base)) return base
  // sem a torra pedida: usa qualquer grão que já exista (clara, média ou escura)
  for (const torra of ['media', 'clara', 'escura']) {
    const alt = `grao-${torra}-1`
    if (resolverImagem(alt)) return alt
  }
  return nome
}

export function Vitrine() {
  const { introAcabou, detalhe, abrirDetalhe, escolherCafePlano, vitrineIr } = useApp()
  const secao = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const liquido = useRef<Liquido | null>(null)
  const atualRef = useRef(0)
  const tl = useRef<gsap.core.Timeline | null>(null)
  const progresso = useRef<gsap.core.Tween | null>(null)
  const parallax = useRef<{ x: gsap.QuickToFunc; y: gsap.QuickToFunc; d: number }[]>([])
  const entrou = useRef(false)

  const [atual, setAtual] = useState(0)
  const [carregadas, setCarregadas] = useState(() => new Set([0, 1, CAFES.length - 1]))
  const [auto, setAuto] = useState(() => !movimentoReduzido())
  const [visivel, setVisivel] = useState(true)
  const [abaVisivel, setAbaVisivel] = useState(true)
  const [pausaInteracao, setPausaInteracao] = useState(false)
  const [anuncio, setAnuncio] = useState('')
  const [semWebgl] = useState(() => !Liquido.suportado())

  const sel = useCallback((q: string) => gsap.utils.toArray<HTMLElement>(q, secao.current!), [])

  /* ---------- ajuste da palavra gigante à largura da tela ---------- */
  useLayoutEffect(() => {
    const ajustar = () => {
      const celular = window.innerWidth < 900
      const larguraAlvo = window.innerWidth * (celular ? 0.94 : 0.9)
      const alturaMax = window.innerHeight * (celular ? 0.2 : 0.36)
      sel('.palavra').forEach((el) => {
        el.style.fontSize = '100px'
        const w = el.scrollWidth || 1
        el.style.fontSize = `${Math.min((larguraAlvo / w) * 100, alturaMax)}px`
      })
    }
    ajustar()
    document.fonts?.ready.then(ajustar)
    window.addEventListener('resize', ajustar)
    return () => window.removeEventListener('resize', ajustar)
  }, [sel])

  /* ---------- fundo líquido ---------- */
  useEffect(() => {
    if (!canvas.current || !Liquido.suportado()) return
    try {
      liquido.current = new Liquido(canvas.current, { cor: CAFES[0].cor, tom: tomDe(CAFES[0]), reduzido: movimentoReduzido() })
    } catch {
      liquido.current = null
    }
    return () => {
      liquido.current?.destruir()
      liquido.current = null
    }
  }, [])

  /* ---------- estado inicial + entrada ---------- */
  useGSAP(
    () => {
      const raiz = document.documentElement
      gsap.set(raiz, { '--cena': CAFES[0].cor, '--tinta': tintaDe(CAFES[0]) })
      CAFES.forEach((_, i) => {
        if (i === 0) return
        gsap.set(sel(`[data-cena="${i}"], [data-info="${i}"], [data-num="${i}"]`), { autoAlpha: 0 })
      })
      if (!movimentoReduzido()) {
        gsap.set(sel('[data-cena="0"] .letra'), { yPercent: 115 })
        gsap.set(sel('[data-cena="0"] .cena__objeto'), { autoAlpha: 0, scale: 1.12, y: 60 })
        gsap.set(sel('[data-cena="0"] .flut__anim'), { autoAlpha: 0, scale: 0.2 })
        gsap.set(sel('[data-info="0"] .info__item, [data-num="0"] .num__digito'), { autoAlpha: 0, y: 30 })
      }

      // ao rolar para baixo, o palco recua de leve
      if (!movimentoReduzido()) {
        gsap.to(sel('.vitrine__recuo'), {
          yPercent: 10,
          scale: 0.94,
          ease: 'none',
          scrollTrigger: { trigger: secao.current, start: 'top top', end: 'bottom top', scrub: true },
        })
      }
    },
    { scope: secao },
  )

  useEffect(() => {
    if (!introAcabou || entrou.current) return
    entrou.current = true
    if (movimentoReduzido()) return
    const t = gsap.timeline({ defaults: { ease: 'expo.out' } })
    t.to(sel('[data-cena="0"] .letra'), { yPercent: 0, duration: 1.3, stagger: 0.04 }, 0)
      .to(sel('[data-cena="0"] .cena__objeto'), { autoAlpha: 1, scale: 1, y: 0, duration: 1.5 }, 0.15)
      .to(sel('[data-cena="0"] .flut__anim'), { autoAlpha: 1, scale: 1, duration: 1.4, stagger: 0.05 }, 0.35)
      .to(sel('[data-info="0"] .info__item, [data-num="0"] .num__digito'), { autoAlpha: 1, y: 0, duration: 1, stagger: 0.06 }, 0.4)
    ScrollTrigger.refresh()
  }, [introAcabou, sel])

  /* ---------- parallax (mouse / giroscópio) ---------- */
  const montarParallax = useCallback(
    (i: number) => {
      parallax.current = sel(`[data-cena="${i}"] [data-d]`).map((el) => ({
        x: gsap.quickTo(el, 'x', { duration: 0.9, ease: 'power3' }),
        y: gsap.quickTo(el, 'y', { duration: 0.9, ease: 'power3' }),
        d: Number(el.dataset.d),
      }))
    },
    [sel],
  )

  useEffect(() => {
    if (movimentoReduzido()) return
    montarParallax(0)
    const el = secao.current!
    const mover = (nx: number, ny: number) => {
      const amp = window.innerWidth < 900 ? 18 : 34
      parallax.current.forEach((p) => {
        p.x(nx * amp * p.d)
        p.y(ny * amp * p.d)
      })
      liquido.current?.moverMouse(nx, ny)
    }
    const aoMover = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const r = el.getBoundingClientRect()
      mover(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1)
    }
    el.addEventListener('pointermove', aoMover)

    // giroscópio (Android; no iPhone exige permissão, então fica de fora)
    let aoGirar: ((e: DeviceOrientationEvent) => void) | null = null
    const DOE = window.DeviceOrientationEvent as unknown as { requestPermission?: unknown } | undefined
    if (ehToque() && DOE && typeof DOE.requestPermission !== 'function') {
      aoGirar = (e) => {
        if (e.gamma == null || e.beta == null) return
        mover(gsap.utils.clamp(-1, 1, e.gamma / 25), gsap.utils.clamp(-1, 1, (e.beta - 45) / 25))
      }
      window.addEventListener('deviceorientation', aoGirar)
    }
    return () => {
      el.removeEventListener('pointermove', aoMover)
      if (aoGirar) window.removeEventListener('deviceorientation', aoGirar)
    }
  }, [montarParallax])

  /* ---------- troca de café ---------- */
  const ir = useCallback(
    (para: number, origem: 'usuario' | 'auto' = 'usuario', dirForcada?: 1 | -1) => {
      const total = CAFES.length
      const de = atualRef.current
      para = ((para % total) + total) % total
      if (para === de) return
      const dir = dirForcada ?? (para > de ? 1 : -1)
      atualRef.current = para
      setAtual(para)
      setCarregadas((s) => new Set([...s, para, (para + 1) % total, (para - 1 + total) % total]))
      if (origem === 'usuario') setAnuncio(`${CAFES[para].nome}, café ${para + 1} de ${total}`)

      const c = CAFES[para]
      liquido.current?.mudarCor(c.cor, tomDe(c))
      tl.current?.progress(1).kill()

      const reduzido = movimentoReduzido()
      const raiz = document.documentElement
      const sai = `[data-cena="${de}"]`
      const entra = `[data-cena="${para}"]`

      if (reduzido) {
        gsap.set(raiz, { '--cena': c.cor, '--tinta': tintaDe(c) })
        gsap.set(sel(`${sai}, [data-info="${de}"], [data-num="${de}"]`), { autoAlpha: 0 })
        gsap.set(sel(`${entra}, [data-info="${para}"], [data-num="${para}"]`), { autoAlpha: 1 })
        montarParallax(para)
        return
      }

      const t = gsap.timeline({
        defaults: { ease: 'expo.out' },
        onComplete: () => {
          gsap.set(sel(`${sai}, [data-info="${de}"], [data-num="${de}"]`), { autoAlpha: 0 })
          gsap.set(sel(`${entra} .cena__objeto, ${entra} .flut__anim`), { clearProps: 'willChange' })
        },
      })
      tl.current = t
      t.set(sel(`${entra}, [data-info="${para}"], [data-num="${para}"]`), { autoAlpha: 1 }, 0)
      t.set(sel(`${entra} .cena__objeto, ${entra} .flut__anim`), { willChange: 'transform, opacity' }, 0)
      t.to(raiz, { '--cena': c.cor, '--tinta': tintaDe(c), duration: 1.1, ease: 'power2.inOut' }, 0)

      // palavra gigante: letras saem por cima, novas sobem por baixo (máscara)
      t.to(sel(`${sai} .letra`), { yPercent: -115 * dir, duration: 0.55, stagger: 0.02, ease: 'power3.in' }, 0)
      t.fromTo(sel(`${entra} .letra`), { yPercent: 115 * dir }, { yPercent: 0, duration: 1.15, stagger: 0.035 }, 0.32)

      // pacote
      t.to(sel(`${sai} .cena__objeto`), { autoAlpha: 0, scale: 0.8, rotate: -9 * dir, xPercent: -22 * dir, duration: 0.65, ease: 'power3.in' }, 0)
      t.fromTo(
        sel(`${entra} .cena__objeto`),
        { autoAlpha: 0, scale: 1.14, rotate: 9 * dir, xPercent: 24 * dir, y: 0 },
        { autoAlpha: 1, scale: 1, rotate: 0, xPercent: 0, duration: 1.35 },
        0.38,
      )

      // flutuantes
      t.to(sel(`${sai} .flut__anim`), { autoAlpha: 0, scale: 0.3, duration: 0.5, stagger: 0.015, ease: 'power2.in' }, 0)
      t.fromTo(sel(`${entra} .flut__anim`), { autoAlpha: 0, scale: 0.25, y: 70 }, { autoAlpha: 1, scale: 1, y: 0, duration: 1.5, stagger: 0.045 }, 0.5)

      // textos e número
      t.to(sel(`[data-info="${de}"] .info__item, [data-num="${de}"] .num__digito`), { autoAlpha: 0, y: -18, duration: 0.4, stagger: 0.025, ease: 'power2.in' }, 0)
      t.fromTo(
        sel(`[data-info="${para}"] .info__item, [data-num="${para}"] .num__digito`),
        { autoAlpha: 0, y: 28 },
        { autoAlpha: 1, y: 0, duration: 0.95, stagger: 0.055 },
        0.48,
      )
      t.add(() => montarParallax(para), 0.5)
    },
    [sel, montarParallax],
  )

  const proximo = useCallback(() => ir(atualRef.current + 1, 'usuario', 1), [ir])
  const anterior = useCallback(() => ir(atualRef.current - 1, 'usuario', -1), [ir])

  useEffect(() => {
    vitrineIr.current = (i: number) => {
      irPara(secao.current!)
      window.setTimeout(() => ir(i), 350)
    }
    return () => {
      vitrineIr.current = null
    }
  }, [ir, vitrineIr])

  /* ---------- teclado ---------- */
  useEffect(() => {
    const aoTeclar = (e: KeyboardEvent) => {
      if (!visivel || detalhe !== null) return
      const alvo = e.target as HTMLElement
      if (alvo.closest('input, select, textarea, [contenteditable], dialog')) return
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        proximo()
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        anterior()
      }
    }
    window.addEventListener('keydown', aoTeclar)
    return () => window.removeEventListener('keydown', aoTeclar)
  }, [visivel, detalhe, proximo, anterior])

  /* ---------- arrastar / deslizar ---------- */
  const arraste = useRef<{ x: number; y: number; id: number } | null>(null)
  const aoApertar = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('button, a')) return
    arraste.current = { x: e.clientX, y: e.clientY, id: e.pointerId }
  }
  const aoSoltar = (e: React.PointerEvent) => {
    const a = arraste.current
    arraste.current = null
    if (!a || a.id !== e.pointerId) return
    const dx = e.clientX - a.x
    const dy = e.clientY - a.y
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) (dx < 0 ? proximo : anterior)()
  }

  /* ---------- visibilidade (pausa tudo fora da tela) ---------- */
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisivel(e.intersectionRatio > 0.35), { threshold: [0, 0.35, 0.6] })
    io.observe(secao.current!)
    const aba = () => setAbaVisivel(!document.hidden)
    document.addEventListener('visibilitychange', aba)
    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', aba)
    }
  }, [])

  /* ---------- avanço automático ---------- */
  const rodando = auto && visivel && abaVisivel && !pausaInteracao && detalhe === null && introAcabou

  useEffect(() => {
    progresso.current?.kill()
    const barras = sel('.indice__barra')
    gsap.set(barras, { scaleX: 0 })
    if (!auto) return
    progresso.current = gsap.fromTo(
      barras[atual],
      { scaleX: 0 },
      { scaleX: 1, duration: DURACAO_AUTO, ease: 'none', paused: true, onComplete: () => ir(atualRef.current + 1, 'auto', 1) },
    )
    return () => {
      progresso.current?.kill()
    }
  }, [atual, auto, ir, sel])

  useEffect(() => {
    const p = progresso.current
    if (!p) return
    if (rodando) p.play()
    else p.pause()
  }, [rodando, atual, auto])

  const suave = IMAGENS_RECORTADAS ? false : 'radial'

  return (
    <section
      id="vitrine"
      ref={secao}
      className="vitrine"
      aria-roledescription="carrossel"
      aria-label="Vitrine dos cafés da Cabral"
      onFocus={() => setPausaInteracao(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setPausaInteracao(false)
      }}
    >
      <div className="vitrine__fundo" aria-hidden="true">
        {semWebgl && CAFES.map((c, i) =>
          resolverImagem(`${c.num}-fundo`) ? (
            <img key={c.num} className={`vitrine__fundo-img ${i === atual ? 'is-ativo' : ''}`} src={resolverImagem(`${c.num}-fundo`)!.src} alt="" loading={carregadas.has(i) ? 'eager' : 'lazy'} />
          ) : null,
        )}
        <canvas ref={canvas} className="vitrine__liquido" />
        <div className="vitrine__grao-textura" />
      </div>

      <h1 className="sr-only">Cabral Cafés — assinatura de cafés especiais brasileiros, em grãos ou moídos</h1>

      <div className="vitrine__palco" onPointerDown={aoApertar} onPointerUp={aoSoltar} onPointerCancel={() => (arraste.current = null)}>
        <div className="vitrine__recuo">
          {CAFES.map((c, i) => (
            <div key={c.num} className="cena" data-cena={i} aria-hidden={i !== atual}>
              <div className="cena__palavra" aria-hidden="true">
                <span className="palavra" style={{ color: corPalavra(c) }}>
                  {c.palavra.split('').map((l, k) => (
                    <span key={k} className="letra-mascara">
                      <span className="letra">{l === ' ' ? '\u00a0' : l}</span>
                    </span>
                  ))}
                </span>
              </div>

              <div className="cena__caixa" style={{ '--cor': c.cor } as CSSProperties}>
                {(['tras', 'frente'] as const).map((camada) => (
                  <div key={camada} className={`cena__flutuantes cena__flutuantes--${camada}`}>
                    {SLOTS.map((s, k) => {
                      if (s.z !== camada) return null
                      const nome = nomeComReserva(nomeFlutuante(c, s.tipo))
                      const ehGrao = nome.startsWith('grao-')
                      return (
                        <div
                          key={k}
                          className="flut"
                          data-d={s.d}
                          style={{ '--x': s.x, '--y': s.y, '--s': s.s, '--r': `${s.r}deg`, '--dur': `${5 + (k % 4) * 1.3}s`, '--atraso': `${-k * 0.7}s` } as CSSProperties}
                        >
                          <div className="flut__anim">
                            <div className="flut__boia">
                              <Asset
                                nome={nome}
                                alt=""
                                carregar={carregadas.has(i)}
                                suavizar={suave}
                                sizes="(max-width: 899px) 20vw, 12vw"
                                fallback={ehGrao ? <GraoArte torra={c.grao} /> : resolverImagem(`${c.num}-cena`) ? null : <IngredienteArte nome={nome} />}
                              />
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                ))}

                <div className="cena__objeto-parallax" data-d="0.18"><div className="cena__objeto">
                  <Asset
                    nome={`${c.num}-cena`}
                    alt={`Pacote do café ${c.nome} com grãos saltando para fora`}
                    carregar={carregadas.has(i)}
                    prioridade={i === 0}
                    suavizar={suave}
                    sizes="(max-width: 899px) 80vw, 45vw"
                    fallback={<PacoteArte cor={c.cor} explosao torra={c.grao} semente={i * 31 + 7} />}
                  />
                </div></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* bloco de texto (um por café, empilhados) */}
      <div className="vitrine__info" onPointerEnter={() => setPausaInteracao(true)} onPointerLeave={() => setPausaInteracao(false)}>
        {CAFES.map((c, i) => (
          <div
            key={c.num}
            className="info"
            data-info={i}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} de ${CAFES.length}`}
            aria-hidden={i !== atual}
            inert={i !== atual}
            style={{ '--tinta-info': tintaDe(c), '--cor-info': c.cor } as CSSProperties}
          >
            <p className="info__item info__categoria">
              Linha {c.linha} <span aria-hidden="true">·</span> {c.torra ? `torra ${c.torra}` : '250 g'}
            </p>
            <h2 className="info__item info__nome">{c.nome}</h2>
            <p className="info__item info__origem">{c.origem} · {c.selo}</p>
            <p className="info__item info__destaque">{c.destaque}</p>
            <p className="info__item info__desc">{c.descricao}</p>
            <ul className="info__item info__chips" aria-label="Notas de sabor">
              {c.notas.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
            <div className="info__item info__acoes">
              <button
                type="button"
                className="botao botao--cena"
                onClick={() => {
                  escolherCafePlano(i)
                  irPara('#planos')
                }}
              >
                Assinar este café
              </button>
              <button type="button" className="botao botao--linha-cena" onClick={() => abrirDetalhe(i)}>
                Ver detalhes
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* número grande + setas */}
      <div className="vitrine__nav" onPointerEnter={() => setPausaInteracao(true)} onPointerLeave={() => setPausaInteracao(false)}>
        <div className="num" aria-hidden="true">
          {CAFES.map((c, i) => (
            <span key={c.num} className="num__item" data-num={i}>
              {c.num.split('').map((d, k) => (
                <span key={k} className="num__mascara">
                  <span className="num__digito">{d}</span>
                </span>
              ))}
            </span>
          ))}
          <span className="num__total">/ {String(CAFES.length).padStart(2, '0')}</span>
        </div>
        <div className="setas">
          <button type="button" className="seta" onClick={anterior} aria-label="Café anterior">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
          </button>
          <button type="button" className="seta" onClick={proximo} aria-label="Próximo café">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
          </button>
        </div>
      </div>

      {/* índice 01–06 + pausa */}
      <div className="vitrine__indice">
        <button
          type="button"
          className="indice__pausa"
          onClick={() => setAuto((a) => !a)}
          aria-pressed={!auto}
          aria-label={auto ? 'Pausar troca automática dos cafés' : 'Retomar troca automática dos cafés'}
        >
          {auto ? (
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5h3v14H8zM13 5h3v14h-3z" /></svg>
          ) : (
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z" /></svg>
          )}
        </button>
        <ol className="indice__lista">
          {CAFES.map((c, i) => (
            <li key={c.num}>
              <button
                type="button"
                className={`indice__botao ${i === atual ? 'is-ativo' : ''}`}
                onClick={() => ir(i)}
                aria-label={`Ver café ${i + 1}: ${c.nome}`}
                aria-current={i === atual ? 'true' : undefined}
              >
                <span className="indice__num">{c.num}</span>
                <span className="indice__nome">{c.palavra.toLowerCase()}</span>
                <span className="indice__trilho" aria-hidden="true">
                  <span className="indice__barra" />
                </span>
              </button>
            </li>
          ))}
        </ol>
        <p className="indice__dica" aria-hidden="true">
          {ehToque() ? 'Deslize para o lado' : 'Use ← → ou arraste'}
        </p>
      </div>

      <p className="sr-only" aria-live="polite">
        {anuncio}
      </p>
    </section>
  )
}
