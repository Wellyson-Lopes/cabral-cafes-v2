import { useState } from 'react'
import { PLANOS, FORMAS, MOAGENS, FREQUENCIAS, CURADORIA } from '../data/planos'
import { CAFES } from '../data/cafes'
import { MOSTRAR_AVISO_EXEMPLO } from '../data/contato'
import { useApp } from '../lib/contexto'
import { reais, saudacao } from '../lib/util'
import { BotaoWhats, IconeWhats } from '../components/BotaoWhats'
import { VideoLoop } from '../components/VideoLoop'
import { resolverVideo } from '../data/assets'

const temVideoPacote = resolverVideo('video-pacote') !== null

type Forma = (typeof FORMAS)[number]['id']
type Moagem = (typeof MOAGENS)[number]['id']
type Freq = (typeof FREQUENCIAS)[number]['id']

export function SeloExemplo() {
  return MOSTRAR_AVISO_EXEMPLO ? <span className="selo-exemplo">valores de exemplo</span> : null
}

export function Planos() {
  const { cafePlano, escolherCafePlano } = useApp()
  const [planoId, setPlanoId] = useState(PLANOS.find((p) => p.destaque)?.id ?? PLANOS[0].id)
  const [forma, setForma] = useState<Forma>('grao')
  const [moagem, setMoagem] = useState<Moagem>('media')
  const [freq, setFreq] = useState<Freq>('mensal')

  const plano = PLANOS.find((p) => p.id === planoId)!
  const frequencia = FREQUENCIAS.find((f) => f.id === freq)!
  const moag = MOAGENS.find((m) => m.id === moagem)!
  const nomeCafe = cafePlano >= 0 ? CAFES[cafePlano].nome : CURADORIA
  const porMes = plano.preco * frequencia.entregasPorMes

  const mensagem = () =>
    [
      `${saudacao} Quero assinar café especial.`,
      ``,
      `*Plano:* ${plano.nome} (${plano.pacotes} × ${plano.gramas} g por entrega)`,
      `*Café:* ${nomeCafe}`,
      `*Forma:* ${forma === 'grao' ? 'em grão' : `moído — moagem ${moag.nome.toLowerCase()} (${moag.uso})`}`,
      `*Frequência:* ${frequencia.nome.toLowerCase()}`,
      `*Valor de referência no site:* ${reais(plano.preco)} por entrega`,
      ``,
      `Pode me passar o frete e como fazer o pagamento?`,
    ].join('\n')

  return (
    <section id="planos" className="secao secao--escura planos" aria-labelledby="planos-titulo">
      <div className="container">
        <header className="secao__cabeca" data-revelar>
          <p className="sobretitulo">Planos</p>
          <h2 id="planos-titulo" className="titulo">
            Escolha quanto café <em>cabe no seu mês.</em>
          </h2>
          <p className="secao__intro">Todos os planos com pacotes de 250 g, em grão ou moído. Você escolhe o café ou deixa a curadoria surpreender. <SeloExemplo /></p>
        </header>

        <fieldset className="planos__cartoes" data-revelar>
          <legend className="sr-only">Plano</legend>
          {PLANOS.map((p) => (
            <label key={p.id} className={`plano ${p.id === planoId ? 'is-escolhido' : ''} ${p.destaque ? 'plano--destaque' : ''}`}>
              <input type="radio" name="plano" value={p.id} checked={p.id === planoId} onChange={() => setPlanoId(p.id)} className="sr-only" />
              <span className="plano__topo">
                <span className="plano__nome">{p.nome}</span>
                <span className="plano__pacotes" aria-hidden="true">
                  {Array.from({ length: p.pacotes }, (_, k) => (
                    <span key={k} className="plano__pacotinho" />
                  ))}
                </span>
              </span>
              <span className="plano__resumo">{p.resumo}</span>
              <span className="plano__preco">
                {reais(p.preco)} <small>por entrega</small>
              </span>
              <ul className="plano__itens">
                {p.itens.map((it) => (
                  <li key={it}>{it}</li>
                ))}
              </ul>
              <span className="plano__marcar" aria-hidden="true">{p.id === planoId ? 'Escolhido' : 'Escolher'}</span>
            </label>
          ))}
        </fieldset>

        <div className={`planos__monte ${temVideoPacote ? 'tem-video' : ''}`}>
        {temVideoPacote && (
          <div className="planos__video moldura" data-revelar>
            <VideoLoop nome="video-pacote" rotulo="Grãos de café e chocolate saltando do pacote do café Tradicional da Cabral" reserva={null} />
          </div>
        )}
        <div className="montar" data-revelar>
          <h3 className="montar__titulo">Monte a sua assinatura</h3>
          <div className="montar__grade">
            <div className="campo">
              <label htmlFor="cafe-plano" className="campo__rotulo">Café</label>
              <div className="seletor">
                <select id="cafe-plano" value={cafePlano} onChange={(e) => escolherCafePlano(Number(e.target.value))}>
                  <option value={-1}>{CURADORIA}</option>
                  {CAFES.map((c, i) => (
                    <option key={c.num} value={i}>
                      {c.nome} — Linha {c.linha}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <fieldset className="campo">
              <legend className="campo__rotulo">Como você quer receber</legend>
              <div className="pilulas">
                {FORMAS.map((f) => (
                  <label key={f.id} className="pilula">
                    <input type="radio" name="forma" value={f.id} checked={forma === f.id} onChange={() => setForma(f.id)} />
                    <span>{f.nome}</span>
                  </label>
                ))}
              </div>
              <p className="campo__dica">{FORMAS.find((f) => f.id === forma)!.dica}</p>
            </fieldset>

            {forma === 'moido' && (
              <fieldset className="campo campo--largo">
                <legend className="campo__rotulo">Moagem</legend>
                <div className="pilulas">
                  {MOAGENS.map((m) => (
                    <label key={m.id} className="pilula">
                      <input type="radio" name="moagem" value={m.id} checked={moagem === m.id} onChange={() => setMoagem(m.id)} />
                      <span>
                        {m.nome} <small>{m.uso}</small>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            <fieldset className="campo">
              <legend className="campo__rotulo">Frequência</legend>
              <div className="pilulas">
                {FREQUENCIAS.map((f) => (
                  <label key={f.id} className="pilula">
                    <input type="radio" name="freq" value={f.id} checked={freq === f.id} onChange={() => setFreq(f.id)} />
                    <span>{f.nome}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          </div>

          <div className="resumo" aria-live="polite">
            <div>
              <p className="resumo__linha">
                <strong>{plano.nome}</strong> · {plano.pacotes} × {plano.gramas} g · {forma === 'grao' ? 'em grão' : `moído (${moag.uso})`} · {frequencia.nome.toLowerCase()}
              </p>
              <p className="resumo__cafe">{nomeCafe}</p>
              <p className="resumo__preco">
                {reais(plano.preco)} <small>por entrega</small>
                {frequencia.entregasPorMes > 1 && <small className="resumo__mes"> · cerca de {reais(porMes)} por mês</small>}
              </p>
              <p className="resumo__frete">Frete calculado no atendimento, conforme o seu endereço.</p>
            </div>
            <BotaoWhats mensagem={mensagem} className="botao botao--claro botao--grande">
              <IconeWhats /> Assinar pelo WhatsApp
            </BotaoWhats>
          </div>
        </div>
        </div>
      </div>
    </section>
  )
}
