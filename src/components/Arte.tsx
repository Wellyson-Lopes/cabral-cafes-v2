/**
 * Ilustrações provisórias (SVG) que aparecem enquanto as fotos não chegam.
 * São leves, combinam com a paleta da marca e somem sozinhas quando o
 * arquivo de imagem correspondente é colocado em public/assets/.
 */
import { useId, useMemo } from 'react'
import { misturar, semente } from '../lib/util'

const ESPRESSO = '#1D120B'
const MARROM = '#3A2418'
const CREME = '#EFE4D0'
const CARAMELO = '#8A5A35'

export const COR_GRAO: Record<string, string> = {
  clara: '#9A5F33',
  media: '#6B3F22',
  escura: '#3E2314',
  verde: '#A9B98A',
}

/* ---------------- Grão ---------------- */
export function Grao({ cor = COR_GRAO.media, x = 0, y = 0, r = 0, s = 1 }: { cor?: string; x?: number; y?: number; r?: number; s?: number }) {
  const escuro = misturar(cor, '#000000', 0.45)
  const claro = misturar(cor, '#ffffff', 0.35)
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <ellipse rx="10" ry="13.5" fill={cor} />
      <ellipse rx="10" ry="13.5" fill="none" stroke={escuro} strokeOpacity=".35" strokeWidth=".8" />
      <path d="M0.6 -12.6 C 5 -6, -4.5 5, 0.4 12.6" fill="none" stroke={escuro} strokeWidth="2.2" strokeLinecap="round" />
      <ellipse cx="-4.2" cy="-5" rx="2.2" ry="4.4" fill={claro} opacity=".45" transform="rotate(14 -4.2 -5)" />
    </g>
  )
}

export function GraoArte({ torra = 'media' }: { torra?: string }) {
  const cor = torra === 'cereja' ? '#B3262A' : COR_GRAO[torra] ?? COR_GRAO.media
  return (
    <svg viewBox="-20 -20 40 40" className="arte" aria-hidden="true">
      {torra === 'cereja' ? (
        <g>
          <circle r="11" fill={cor} />
          <circle cx="-3.5" cy="-4" r="3" fill="#fff" opacity=".25" />
          <path d="M2 -10 C 4 -16, 10 -17, 13 -15" stroke="#4B6B34" strokeWidth="2" fill="none" />
          <path d="M8 -16 C 14 -22, 19 -17, 15 -13 C 12 -12, 9 -14, 8 -16Z" fill="#5E7A4A" />
        </g>
      ) : (
        <Grao cor={cor} s={1.2} r={-18} />
      )}
    </svg>
  )
}

/* ---------------- Logo provisória (selo) ---------------- */
export function SeloArte({ tamanho = 64, className = '' }: { tamanho?: number; className?: string }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg viewBox="0 0 120 120" width={tamanho} height={tamanho} className={className} role="img" aria-label="Cabral Cafés">
      <defs>
        <path id={`arco-${id}`} d="M 22 60 A 38 38 0 0 1 98 60" />
      </defs>
      <circle cx="60" cy="60" r="58" fill={CREME} />
      <circle cx="60" cy="60" r="53" fill="none" stroke={CARAMELO} strokeWidth="1.2" />
      <circle cx="60" cy="60" r="50" fill="none" stroke={MARROM} strokeWidth=".6" strokeDasharray="1 2.4" />
      <text x="60" y="66" textAnchor="middle" fontFamily="Playfair Display, Georgia, serif" fontWeight="800" fontStyle="italic" fontSize="50" fill={MARROM}>C</text>
      <text x="60" y="86" textAnchor="middle" fontFamily="Playfair Display, Georgia, serif" fontWeight="700" fontSize="12.5" letterSpacing="2.4" fill={MARROM}>CABRAL</text>
      <text x="60" y="96.5" textAnchor="middle" fontFamily="'Jost', Arial, sans-serif" fontWeight="600" fontSize="6" letterSpacing="3" fill={CARAMELO}>CAFÉS</text>
      <text fontFamily="'Jost', Arial, sans-serif" fontSize="5.4" letterSpacing="2.2" fill={CARAMELO} fontWeight="600">
        <textPath href={`#arco-${id}`} startOffset="50%" textAnchor="middle">PARA OS APRECIADORES</textPath>
      </text>
    </svg>
  )
}

/* ---------------- Pacote ---------------- */
type PacoteProps = { cor: string; explosao?: boolean; torra?: string; semente?: number }

export function PacoteArte({ cor, explosao = false, torra = 'media', semente: sem = 7 }: PacoteProps) {
  const id = useId().replace(/:/g, '')
  const corGrao = COR_GRAO[torra] ?? COR_GRAO.media
  const graos = useMemo(() => {
    if (!explosao) return []
    const rnd = semente(sem)
    return Array.from({ length: 30 }, (_, i) => {
      const t = i / 30
      const ang = (-90 + (rnd() - 0.5) * 80 * (0.25 + t)) * (Math.PI / 180)
      const dist = 6 + t * 185 + rnd() * 24
      return {
        x: 150 + Math.cos(ang) * dist * 0.85 + (rnd() - 0.5) * (14 + t * 30),
        y: 140 + Math.sin(ang) * dist,
        r: rnd() * 360,
        s: 0.75 + rnd() * 0.75 - t * 0.25,
        o: 1 - t * 0.15,
      }
    })
  }, [explosao, sem])

  // pacote em pé, levemente inclinado (como pede o roteiro)
  const vb = explosao ? '0 -40 300 440' : '0 20 300 375'
  return (
    <svg viewBox={vb} className="arte arte--pacote" aria-hidden="true">
      <defs>
        <linearGradient id={`papel-${id}`} x1="0" x2="1">
          <stop offset="0" stopColor={misturar(CREME, '#000', 0.12)} />
          <stop offset=".22" stopColor={CREME} />
          <stop offset=".62" stopColor={misturar(CREME, '#fff', 0.25)} />
          <stop offset="1" stopColor={misturar(CREME, '#000', 0.18)} />
        </linearGradient>
        <linearGradient id={`faixa-${id}`} x1="0" x2="1">
          <stop offset="0" stopColor={misturar(cor, '#000', 0.15)} />
          <stop offset=".5" stopColor={cor} />
          <stop offset="1" stopColor={misturar(cor, '#000', 0.2)} />
        </linearGradient>
        <radialGradient id={`sombra-${id}`}>
          <stop offset="0" stopColor="#000" stopOpacity=".28" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* grãos atrás */}
      {graos.filter((_, i) => i % 3 === 0).map((g, i) => (
        <Grao key={`a${i}`} cor={misturar(corGrao, '#000', 0.15)} x={g.x} y={g.y} r={g.r} s={g.s * 0.8} />
      ))}

      <g transform="rotate(5 150 250)">
        <ellipse cx="150" cy="384" rx="78" ry="9" fill={`url(#sombra-${id})`} />
        {/* corpo */}
        <path
          d="M74 150 L226 150 C 229 230, 236 320, 236 372 C 236 380, 230 384, 222 384 L78 384 C 70 384, 64 380, 64 372 C 64 320, 71 230, 74 150 Z"
          fill={`url(#papel-${id})`}
        />
        {/* boca aberta / selagem */}
        {explosao ? (
          <path d="M74 150 C 100 138, 200 138, 226 150 C 200 160, 100 160, 74 150 Z" fill={misturar(CREME, '#000', 0.35)} />
        ) : (
          <>
            <rect x="72" y="136" width="156" height="18" rx="2" fill={misturar(CREME, '#000', 0.06)} />
            {Array.from({ length: 26 }, (_, i) => (
              <line key={i} x1={76 + i * 5.9} x2={76 + i * 5.9} y1="139" y2="151" stroke={misturar(CREME, '#000', 0.2)} strokeWidth=".8" />
            ))}
          </>
        )}
        {/* faixa colorida */}
        <path d="M66.5 300 L233.5 300 C 234.6 322, 235.6 345, 236 358 L64 358 C 64.4 345, 65.4 322, 66.5 300 Z" fill={`url(#faixa-${id})`} />
        {/* selo */}
        <g transform="translate(150 222)">
          <circle r="40" fill="none" stroke={MARROM} strokeWidth="1.2" />
          <circle r="36" fill="none" stroke={MARROM} strokeWidth=".5" strokeDasharray="1 2" />
          <text y="9" textAnchor="middle" fontFamily="Playfair Display, Georgia, serif" fontWeight="800" fontStyle="italic" fontSize="34" fill={MARROM}>C</text>
          <text y="25" textAnchor="middle" fontFamily="Playfair Display, Georgia, serif" fontWeight="700" fontSize="9" letterSpacing="1.8" fill={MARROM}>CABRAL</text>
        </g>
        {/* brilho lateral */}
        <path d="M200 160 C 205 240, 210 320, 212 380" stroke="#fff" strokeOpacity=".35" strokeWidth="5" fill="none" strokeLinecap="round" />
      </g>

      {/* grãos na frente */}
      {graos.filter((_, i) => i % 3 !== 0).map((g, i) => (
        <Grao key={`f${i}`} cor={corGrao} x={g.x} y={g.y} r={g.r} s={g.s} />
      ))}
      {!explosao && (
        <>
          <Grao cor={corGrao} x={70} y={392} r={30} s={0.8} />
          <Grao cor={corGrao} x={232} y={386} r={-50} s={0.7} />
          <Grao cor={corGrao} x={250} y={360} r={80} s={0.55} />
        </>
      )}
    </svg>
  )
}

/* ---------------- Notas de sabor ---------------- */
export function IngredienteArte({ nome }: { nome: string }) {
  const tipo = nome.replace(/^ing-\d\d-/, '')
  const escuro = nome.startsWith('ing-03')
  return (
    <svg viewBox="-50 -50 100 100" className="arte" aria-hidden="true">
      {tipo === 'mel' && (
        <g>
          {[[0, 0], [17, 10], [-17, 10], [0, 20], [17, -10], [-17, -10], [0, -20]].map(([x, y], i) => (
            <path key={i} transform={`translate(${x} ${y})`} d="M-9.5 0 L-4.8 -8.3 L4.8 -8.3 L9.5 0 L4.8 8.3 L-4.8 8.3 Z" fill={i % 2 ? '#E8B13A' : '#F2C55A'} stroke="#B27A1E" strokeWidth="1.6" />
          ))}
          <path d="M6 28 C 6 36, 2 40, 4 46 C 6 50, 10 48, 9 43 C 8 38, 9 33, 9 28Z" fill="#E09A1E" />
        </g>
      )}
      {tipo === 'pessego' && (
        <g transform="rotate(-20)">
          <path d="M-34 6 A 34 34 0 0 1 34 6 L 24 10 A 24 24 0 0 0 -24 10 Z" fill="#E9833A" />
          <path d="M-31 8 A 31 31 0 0 1 31 8 L 24 10 A 24 24 0 0 0 -24 10Z" fill="#F7C25B" />
          <path d="M-24 10 A 24 24 0 0 1 24 10 C 10 4, -10 4, -24 10Z" fill="#FBD98A" />
        </g>
      )}
      {tipo === 'castanha' && (
        <g transform="rotate(25)">
          <path d="M0 -30 C 22 -22, 26 18, 0 32 C -26 18, -22 -22, 0 -30Z" fill="#5A3620" />
          <path d="M0 -18 C 12 -12, 14 12, 0 22 C -12 12, -12 -12, 0 -18Z" fill="#E8D7B8" />
          <path d="M-6 -10 L 4 0 L -3 10" stroke="#C9B48F" strokeWidth="1.4" fill="none" />
        </g>
      )}
      {tipo === 'chocolate' && (
        <g transform="rotate(-14)">
          <path d="M-30 -18 L 26 -24 L 32 18 L -24 24 Z" fill={escuro ? '#2B160D' : '#7A4A2C'} />
          <path d="M-30 -18 L 26 -24 L 22 -16 L -24 -10 Z" fill={escuro ? '#4A2618' : '#94603D'} />
          <path d="M-2 -20 L 3 21 M -27 3 L 29 -3" stroke={escuro ? '#1A0D07' : '#5E361F'} strokeWidth="2" />
        </g>
      )}
      {tipo === 'framboesa' && (
        <g>
          {[[0, -14], [-11, -6], [11, -6], [-14, 6], [0, 2], [14, 6], [-7, 16], [7, 16], [0, 26]].map(([x, y], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r="8.5" fill="#C7243F" />
              <circle cx={x - 2.5} cy={y - 2.5} r="2.2" fill="#fff" opacity=".35" />
            </g>
          ))}
          <path d="M-10 -22 L 0 -28 L 10 -22 L 0 -18Z" fill="#5E7A4A" />
        </g>
      )}
      {tipo === 'noz' && (
        <g transform="rotate(-10)">
          <path d="M-28 4 C -30 -22, 30 -22, 28 4 C 26 26, -26 26, -28 4Z" fill="#B07A45" />
          <path d="M-18 -4 C -12 -12, -4 -4, 0 -12 C 4 -4, 12 -12, 18 -4 M -16 8 C -8 2, -4 12, 0 4 C 4 12, 8 2, 16 8" stroke="#7A4E27" strokeWidth="3" fill="none" strokeLinecap="round" />
        </g>
      )}
      {tipo === 'cacau' && (
        <g>
          {[[-14, -8, 10], [6, -14, -30], [16, 6, 50], [-6, 10, -10], [-22, 12, 70], [4, 24, 20], [24, -16, 5]].map(([x, y, r], i) => (
            <path key={i} transform={`translate(${x} ${y}) rotate(${r})`} d="M-7 -4 L 4 -7 L 8 3 L -2 7 Z" fill={i % 2 ? '#3B1F12' : '#55301C'} />
          ))}
        </g>
      )}
      {tipo === 'folha' && (
        <g transform="rotate(-35)">
          <path d="M0 -40 C 26 -20, 26 20, 0 40 C -26 20, -26 -20, 0 -40Z" fill="#2F5A2A" />
          <path d="M0 -38 L 0 38 M 0 -18 L 12 -26 M 0 -18 L -12 -26 M 0 0 L 14 -8 M 0 0 L -14 -8 M 0 18 L 12 10 M 0 18 L -12 10" stroke="#5C8A4A" strokeWidth="1.6" />
        </g>
      )}
      {tipo === 'laranja' && (
        <path d="M-34 10 C -20 -30, 10 30, 30 -14" stroke="#E8741E" strokeWidth="12" strokeLinecap="round" fill="none" />
      )}
      {tipo === 'rapadura' && (
        <g transform="rotate(12)">
          <path d="M-26 -12 L 20 -20 L 30 12 L -18 22 Z" fill="#8A4F22" />
          <path d="M-26 -12 L 20 -20 L 24 -10 L -22 -2 Z" fill="#B06B32" />
          {[[-10, 4], [6, 8], [14, -4], [-4, 14]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.6" fill="#D8964F" />)}
        </g>
      )}
      {tipo === 'canela' && (
        <g transform="rotate(-30)">
          <rect x="-38" y="-7" width="76" height="14" rx="5" fill="#8B4A26" />
          <path d="M-38 -7 L 38 -7" stroke="#A9653A" strokeWidth="3" />
          <ellipse cx="38" cy="0" rx="4" ry="7" fill="#C27C4A" />
          <path d="M38 -3 C 41 -1, 40 3, 37 3" stroke="#6B3519" strokeWidth="1.2" fill="none" />
        </g>
      )}
    </svg>
  )
}

/* ---------------- Produtos ---------------- */
export function ProdutoArte({ tipo }: { tipo: string }) {
  const p = ESPRESSO
  const m = '#7C6A58'
  const v = '#B9A98F'
  return (
    <svg viewBox="0 0 200 200" className="arte arte--produto" aria-hidden="true">
      <ellipse cx="100" cy="178" rx="52" ry="6" fill="#000" opacity=".08" />
      {tipo === 'moedor' && (
        <g>
          <rect x="72" y="70" width="56" height="100" rx="8" fill={p} />
          <rect x="72" y="112" width="56" height="6" fill="#2E2219" />
          <rect x="96" y="44" width="8" height="28" fill="#3A2C22" />
          <path d="M100 48 L 150 40" stroke="#3A2C22" strokeWidth="6" strokeLinecap="round" />
          <circle cx="152" cy="40" r="9" fill="#6B4226" />
        </g>
      )}
      {tipo === 'moka' && (
        <g>
          <path d="M70 110 L 130 110 L 138 170 L 62 170 Z" fill="#A7A39C" />
          <path d="M74 52 L 126 52 L 132 104 L 68 104 Z" fill="#BDB9B1" />
          <path d="M86 40 L 114 40 L 126 52 L 74 52 Z" fill="#8E8A83" />
          <path d="M132 60 C 156 64, 156 96, 132 100" stroke={p} strokeWidth="9" fill="none" />
          <path d="M74 52 L 64 46" stroke="#8E8A83" strokeWidth="6" strokeLinecap="round" />
          <rect x="66" y="104" width="68" height="6" fill="#77736C" />
        </g>
      )}
      {tipo === 'v60' && (
        <g>
          <path d="M70 116 L 130 116 L 134 172 L 66 172 Z" fill="#D9E2E2" opacity=".75" stroke={m} strokeWidth="1.5" />
          <path d="M66 136 L 134 136 L 134 172 L 66 172Z" fill="#4A2C1E" opacity=".8" />
          <path d="M56 58 L 144 58 L 112 112 L 88 112 Z" fill="#FBF8F2" stroke={v} strokeWidth="2" />
          <path d="M72 66 L 92 106 M 100 64 L 100 108 M 128 66 L 108 106" stroke={v} strokeWidth="1.5" />
          <rect x="82" y="110" width="36" height="8" rx="2" fill="#FBF8F2" stroke={v} strokeWidth="2" />
        </g>
      )}
      {tipo === 'prensa' && (
        <g>
          <rect x="70" y="62" width="60" height="106" rx="4" fill="#D9E2E2" opacity=".7" stroke={m} strokeWidth="2" />
          <rect x="70" y="112" width="60" height="56" fill="#4A2C1E" opacity=".85" />
          <rect x="66" y="56" width="68" height="10" rx="3" fill="#9C9890" />
          <rect x="97" y="30" width="6" height="28" fill="#9C9890" />
          <circle cx="100" cy="28" r="7" fill={p} />
          <path d="M130 76 C 152 80, 152 140, 130 146" stroke={p} strokeWidth="8" fill="none" />
          <rect x="66" y="166" width="68" height="6" rx="2" fill="#9C9890" />
        </g>
      )}
      {tipo === 'chaleira' && (
        <g>
          <path d="M62 110 C 62 80, 138 80, 138 110 L 140 166 L 60 166 Z" fill={p} />
          <path d="M66 120 C 40 120, 40 70, 26 64" stroke={p} strokeWidth="7" fill="none" strokeLinecap="round" />
          <path d="M134 92 C 168 92, 168 150, 136 152" stroke="#3A2C22" strokeWidth="9" fill="none" />
          <circle cx="100" cy="80" r="6" fill="#3A2C22" />
        </g>
      )}
      {tipo === 'balanca' && (
        <g>
          <path d="M36 140 L 164 140 L 172 160 L 28 160 Z" fill={p} />
          <rect x="44" y="132" width="112" height="10" rx="3" fill="#2E2219" />
          <rect x="78" y="146" width="44" height="9" rx="2" fill="#3F362E" />
        </g>
      )}
      {tipo === 'filtros' && (
        <g>
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M${54 + i * 4} ${78 + i * 12} L ${146 - i * 4} ${78 + i * 12} L ${116 - i * 2} ${150 + i * 6} L ${84 + i * 2} ${150 + i * 6} Z`} fill={['#C9A57C', '#BF9A70', '#B58F65', '#AB855B'][i]} stroke="#8F6A44" strokeWidth="1" />
          ))}
        </g>
      )}
      {tipo === 'xicara' && (
        <g>
          <ellipse cx="100" cy="160" rx="60" ry="12" fill="#F3EADB" stroke={v} strokeWidth="2" />
          <path d="M62 104 L 138 104 C 136 140, 122 156, 100 156 C 78 156, 64 140, 62 104Z" fill="#F3EADB" stroke={v} strokeWidth="2" />
          <ellipse cx="100" cy="104" rx="38" ry="7" fill="#E4D6BE" stroke="#6B4226" strokeWidth="2.5" />
          <path d="M136 114 C 156 114, 154 138, 132 136" stroke="#E4D6BE" strokeWidth="7" fill="none" />
        </g>
      )}
      {tipo === 'kit' && (
        <g>
          <g transform="translate(44 26) scale(.5)">
            <rect x="72" y="70" width="56" height="100" rx="8" fill={p} />
            <path d="M100 48 L 150 40" stroke="#3A2C22" strokeWidth="6" />
            <circle cx="152" cy="40" r="9" fill="#6B4226" />
          </g>
          <g transform="translate(78 36)">
            <path d="M6 26 L 50 26 C 51 60, 53 92, 53 108 L 3 108 C 3 92, 5 60, 6 26Z" fill={CREME} stroke={v} />
            <rect x="4" y="80" width="48" height="18" fill={CARAMELO} />
            <text x="28" y="66" textAnchor="middle" fontFamily="Playfair Display, serif" fontStyle="italic" fontWeight="800" fontSize="20" fill={MARROM}>C</text>
          </g>
          <g transform="translate(96 60) scale(.5)">
            <path d="M56 58 L 144 58 L 112 112 L 88 112 Z" fill="#FBF8F2" stroke={v} strokeWidth="3" />
            <path d="M70 116 L 130 116 L 134 172 L 66 172 Z" fill="#4A2C1E" opacity=".8" />
          </g>
        </g>
      )}
    </svg>
  )
}

/* ---------------- Fotos de ambiente ---------------- */
const AMBIENTE: Record<string, [string, string, string]> = {
  'amb-caixa': ['#E7D6B8', '#C9A97E', '#8A5A35'],
  'amb-moendo': ['#3D5A80', '#8A5A35', '#E8D7B8'],
  'amb-coado': ['#5B3A26', '#B7773A', '#F0DDBD'],
  'amb-moka': ['#3F6E77', '#C2502E', '#EBD9B9'],
  'amb-casario': ['#D9A441', '#C2502E', '#5E8FB0'],
  'amb-fazenda': ['#5E7A4A', '#B3262A', '#E7C98A'],
  'amb-graos': ['#2A170D', '#5A3620', '#8A5A35'],
}

export function AmbienteArte({ nome }: { nome: string }) {
  const id = useId().replace(/:/g, '')
  const [a, b, c] = AMBIENTE[nome] ?? AMBIENTE['amb-graos']
  const graos = useMemo(() => {
    const rnd = semente(nome.length * 97 + 13)
    return Array.from({ length: nome === 'amb-graos' ? 70 : 14 }, () => ({
      x: rnd() * 300, y: rnd() * 200, r: rnd() * 360, s: 0.5 + rnd() * 0.9,
    }))
  }, [nome])
  return (
    <svg viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice" className="arte arte--ambiente" aria-hidden="true">
      <defs>
        <linearGradient id={`g-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={c} />
          <stop offset=".55" stopColor={b} />
          <stop offset="1" stopColor={a} />
        </linearGradient>
        <radialGradient id={`l-${id}`} cx=".2" cy=".15" r=".9">
          <stop offset="0" stopColor="#FFF3DC" stopOpacity=".55" />
          <stop offset="1" stopColor="#FFF3DC" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="300" height="200" fill={`url(#g-${id})`} />
      {graos.map((g, i) => (
        <Grao key={i} cor={nome === 'amb-graos' ? (i % 3 ? '#5A3620' : '#3E2314') : misturar(a, '#1D120B', 0.55)} x={g.x} y={g.y} r={g.r} s={g.s} />
      ))}
      <rect width="300" height="200" fill={`url(#l-${id})`} />
    </svg>
  )
}
