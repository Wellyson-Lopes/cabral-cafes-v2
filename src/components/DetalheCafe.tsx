import { useEffect, useRef, type CSSProperties } from 'react'
import { CAFES, PREPARO } from '../data/cafes'
import { useApp } from '../lib/contexto'
import { Asset } from './Asset'
import { PacoteArte } from './Arte'
import { gsap, irPara } from '../lib/scroll'
import { movimentoReduzido } from '../lib/util'
import { tintaDe } from '../sections/Vitrine'

/** Ficha do café (abre em "Ver detalhes"). Usa <dialog> nativo: Esc fecha e o foco fica preso. */
export function DetalheCafe() {
  const { detalhe, abrirDetalhe, escolherCafePlano } = useApp()
  const ref = useRef<HTMLDialogElement>(null)
  const ultimo = useRef(0)
  if (detalhe !== null) ultimo.current = detalhe
  const c = CAFES[ultimo.current]

  useEffect(() => {
    const d = ref.current!
    if (detalhe !== null && !d.open) {
      d.showModal()
      if (!movimentoReduzido()) {
        gsap.fromTo(d, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 })
        gsap.fromTo(d.querySelector('.ficha'), { y: 40, scale: 0.97 }, { y: 0, scale: 1, duration: 0.7, ease: 'expo.out' })
      }
    } else if (detalhe === null && d.open) d.close()
  }, [detalhe])

  return (
    <dialog
      ref={ref}
      className="dialogo"
      data-lenis-prevent
      aria-labelledby="ficha-titulo"
      onClose={() => abrirDetalhe(null)}
      onClick={(e) => e.target === ref.current && abrirDetalhe(null)}
      style={{ '--cor-ficha': c.cor, '--tinta-ficha': tintaDe(c) } as CSSProperties}
    >
      <div className="ficha">
        <button type="button" className="dialogo__x" onClick={() => abrirDetalhe(null)} aria-label="Fechar detalhes">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
        <div className="ficha__imagem">
          <Asset nome={`${c.num}-pacote`} alt={`Pacote do café ${c.nome}`} sizes="(max-width: 899px) 80vw, 30vw" fallback={<PacoteArte cor={c.cor} torra={c.grao} />} />
        </div>
        <div className="ficha__texto">
          <p className="ficha__num">{c.num} / {String(CAFES.length).padStart(2, '0')}</p>
          <h2 id="ficha-titulo" className="ficha__titulo">{c.nome}</h2>
          <p className="ficha__destaque">{c.destaque}</p>
          <p>{c.descricao}</p>
          <dl className="ficha__lista">
            <div><dt>Origem</dt><dd>{c.origem}</dd></div>
            {c.torra && <div><dt>Torra</dt><dd>{c.torra}</dd></div>}
            <div><dt>Linha</dt><dd>{c.linha} · {c.selo}</dd></div>
            <div><dt>Notas</dt><dd>{c.notas.join(', ')}</dd></div>
            <div><dt>Preparo</dt><dd>{PREPARO}</dd></div>
          </dl>
          <div className="ficha__acoes">
            <button
              type="button"
              className="botao"
              onClick={() => {
                const i = ultimo.current
                abrirDetalhe(null)
                escolherCafePlano(i)
                window.setTimeout(() => irPara('#planos'), 50)
              }}
            >
              Assinar este café
            </button>
            <button type="button" className="botao botao--linha" onClick={() => abrirDetalhe(null)}>
              Fechar
            </button>
          </div>
        </div>
      </div>
    </dialog>
  )
}

export function Aviso() {
  const { aviso, fecharAviso } = useApp()
  return (
    <div className="aviso-regiao" aria-live="polite">
      {aviso && (
        <div className="aviso" key={aviso.id} role="status">
          <p>{aviso.texto}</p>
          {aviso.link && (
            <a href={aviso.link.href} target="_blank" rel="noopener noreferrer">
              {aviso.link.rotulo}
            </a>
          )}
          <button type="button" onClick={fecharAviso} aria-label="Fechar aviso">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
      )}
    </div>
  )
}
