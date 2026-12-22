import type { CSSProperties } from 'react'
import { CAFES } from '../data/cafes'
import { Asset } from '../components/Asset'
import { PacoteArte } from '../components/Arte'
import { useApp } from '../lib/contexto'
import { irPara } from '../lib/scroll'

export function GradeCafes() {
  const { vitrineIr, escolherCafePlano, abrirDetalhe } = useApp()
  return (
    <section id="nossos-cafes" className="secao secao--areia grade" aria-labelledby="grade-titulo">
      <div className="container">
        <header className="secao__cabeca" data-revelar>
          <p className="sobretitulo">A seleção</p>
          <h2 id="grade-titulo" className="titulo">
            Oito cafés, <em>duas linhas.</em>
          </h2>
        </header>
        <ul className="grade__lista">
          {CAFES.map((c, i) => (
            <li key={c.num} className="cartao-cafe" data-revelar style={{ '--cor': c.cor } as CSSProperties}>
              <button type="button" className="cartao-cafe__imagem" onClick={() => vitrineIr.current?.(i)} aria-label={`Ver ${c.nome} na vitrine`}>
                <span className="cartao-cafe__disco" aria-hidden="true" />
                <Asset nome={`${c.num}-pacote`} alt="" sizes="(max-width: 899px) 46vw, 30vw" fallback={<PacoteArte cor={c.cor} torra={c.grao} />} />
              </button>
              <div className="cartao-cafe__texto">
                <p className="cartao-cafe__meta">
                  Linha {c.linha} · {c.selo}
                </p>
                <h3 className="cartao-cafe__nome">{c.nome}</h3>
                <p className="cartao-cafe__notas">{c.notas.join(' · ')}</p>
                <div className="cartao-cafe__acoes">
                  <button
                    type="button"
                    className="botao botao--pequeno"
                    onClick={() => {
                      escolherCafePlano(i)
                      irPara('#planos')
                    }}
                  >
                    Assinar
                  </button>
                  <button type="button" className="link-seta" onClick={() => abrirDetalhe(i)}>
                    Detalhes
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
