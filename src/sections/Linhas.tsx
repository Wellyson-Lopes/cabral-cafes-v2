/** Fotos com os cafés juntos (originais em "Cabral Cafés - Ativos") */
const BASE = import.meta.env.BASE_URL + 'assets/foto-'

function Foto({ nome, alt }: { nome: string; alt: string }) {
  return (
    <img
      className="linhas__foto"
      src={`${BASE}${nome}-1400.webp`}
      srcSet={`${BASE}${nome}-800.webp 800w, ${BASE}${nome}-1400.webp 1400w`}
      sizes="(max-width: 899px) 92vw, 1100px"
      width={1400}
      height={788}
      alt={alt}
      loading="lazy"
      decoding="async"
      data-revelar
    />
  )
}

export function Linhas() {
  return (
    <section id="linhas" className="secao linhas" aria-labelledby="linhas-titulo">
      <div className="linhas__faixa linhas__faixa--clara">
       <div className="container">
        <header className="secao__cabeca" data-revelar>
          <p className="sobretitulo">A família</p>
          <h2 id="linhas-titulo" className="titulo">
            As linhas <em>Cabral.</em>
          </h2>
        </header>
        <Foto nome="linhas-juntas" alt="Os oito cafés da Cabral lado a lado" />

        <h3 className="linhas__titulo" data-revelar>Linha Raiz</h3>
        <p className="linhas__texto" data-revelar>Tradicional, Gourmet e Especial, de Ibiraci (MG), Alta Mogiana.</p>
        <div className="linhas__par">
          <Foto nome="linha-raiz" alt="Cafés Tradicional, Gourmet e Especial sobre um expositor de couro" />
          <Foto nome="abertura-raiz" alt="Cafés da Linha Raiz com grãos caindo em volta" />
        </div>
       </div>
      </div>
      <div className="linhas__faixa linhas__faixa--escura">
       <div className="container">
        <h3 className="linhas__titulo" data-revelar>Linha Premium</h3>
        <p className="linhas__texto" data-revelar>Mundo Novo, Bourbon Vermelho, Bourbon Amarelo, Arara e Fermentado Reserva, de Cabo Verde (MG).</p>
        <div className="linhas__par">
          <Foto nome="linha-premium" alt="Os cinco cafés da Linha Premium sobre uma mesa de madeira" />
          <Foto nome="abertura-premium" alt="Cafés da Linha Premium com grãos caindo em volta" />
        </div>
       </div>
      </div>
    </section>
  )
}
