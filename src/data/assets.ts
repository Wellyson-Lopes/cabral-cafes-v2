/**
 * MANIFESTO DE IMAGENS E VÍDEOS
 * Todos os nomes vêm do ROTEIRO-DE-PROMPTS.md. Os arquivos ficam em public/assets/.
 * Aceita .avif, .webp, .png e .jpg/.jpeg (e versões por tamanho, ex.: 01-cena-800.webp,
 * geradas pelo scripts/otimizar.mjs). Se o arquivo não existir, o site mostra uma
 * ilustração provisória no lugar, sem erro.
 */
import presentes from 'virtual:assets-presentes'

const NN = ['01', '02', '03', '04', '05', '06', '07', '08']

export const NOMES = {
  logo: ['logo'],
  cenas: NN.map((n) => `${n}-cena`),
  pacotes: NN.map((n) => `${n}-pacote`),
  fundos: NN.map((n) => `${n}-fundo`),
  graos: [
    'grao-clara-1', 'grao-clara-2', 'grao-clara-3',
    'grao-media-1', 'grao-media-2', 'grao-media-3',
    'grao-escura-1', 'grao-escura-2', 'grao-escura-3',
    'grao-verde', 'cereja-cafe',
  ],
  ingredientes: ['ing-01-chocolate-amargo', 'ing-01-po-de-cafe', 'ing-02-cereja-ramo', 'ing-02-flor-cafe', 'ing-03-avela', 'ing-03-caramelo', 'ing-04-abacaxi', 'ing-04-cana', 'ing-04-doce-de-leite', 'ing-05-framboesa', 'ing-05-mirtilo', 'ing-05-tamara', 'ing-06-pera', 'ing-06-chocolate-branco', 'ing-06-castanha', 'ing-07-calda', 'ing-07-noz', 'ing-07-trufa', 'ing-08-cereja-amarela', 'ing-08-flor-cafe', 'ing-08-folhas-cafe'],
  produtos: [
    'prod-moedor', 'prod-moka', 'prod-v60', 'prod-prensa', 'prod-chaleira',
    'prod-balanca', 'prod-filtros', 'prod-xicara', 'prod-kit',
  ],
  ambiente: ['amb-caixa', 'amb-moendo', 'amb-coado', 'amb-moka', 'amb-casario', 'amb-fazenda', 'amb-graos'],
  videos: ['video-abertura-16x9', 'video-abertura-9x16'],
} as const

/**
 * As imagens geradas no Gemini vêm com fundo liso (sem transparência).
 * Enquanto os recortes não forem feitos, deixe `false`: o site suaviza as bordas
 * para o fundo da imagem se misturar ao fundo animado. Depois do recorte, troque para `true`.
 */
export const IMAGENS_RECORTADAS = true

const BASE = import.meta.env.BASE_URL + 'assets/'
const lista = new Set<string>(presentes)
const FORMATOS = ['avif', 'webp', 'png', 'jpg', 'jpeg'] as const
const MIME: Record<string, string> = { avif: 'image/avif', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg' }

export type ImagemResolvida = {
  src: string
  sources: { type: string; srcSet: string }[]
}

const cache = new Map<string, ImagemResolvida | null>()

/** Descobre qual arquivo existe para um nome (sem extensão). */
export function resolverImagem(nome: string): ImagemResolvida | null {
  if (cache.has(nome)) return cache.get(nome)!
  let resultado: ImagemResolvida | null = null

  // versões por largura: nome-640.webp, nome-1280.avif...
  const re = new RegExp(`^${nome.replace(/[-]/g, '\\-')}-(\\d+)\\.(avif|webp)$`)
  const porFormato: Record<string, { w: number; f: string }[]> = {}
  for (const f of lista) {
    const m = f.match(re)
    if (m) (porFormato[m[2]] ??= []).push({ w: Number(m[1]), f })
  }
  const sources = (['avif', 'webp'] as const)
    .filter((fmt) => porFormato[fmt]?.length)
    .map((fmt) => ({
      type: MIME[fmt],
      srcSet: porFormato[fmt]
        .sort((a, b) => a.w - b.w)
        .map((v) => `${BASE}${v.f} ${v.w}w`)
        .join(', '),
    }))

  const unico = [...FORMATOS].reverse().find((fmt) => lista.has(`${nome}.${fmt}`))
  // prioridade do arquivo "simples": webp > png > jpg > avif
  const ordem = ['webp', 'png', 'jpg', 'jpeg', 'avif']
  const simples = ordem.find((fmt) => lista.has(`${nome}.${fmt}`)) ?? unico
  if (simples) {
    resultado = { src: `${BASE}${nome}.${simples}`, sources }
  } else if (sources.length) {
    const maior = porFormato.webp ?? porFormato.avif
    const ultimo = maior.sort((a, b) => b.w - a.w)[0]
    resultado = { src: `${BASE}${ultimo.f}`, sources }
  }
  cache.set(nome, resultado)
  return resultado
}

/** Endereço de um vídeo, se existir */
export function resolverVideo(nome: string): string | null {
  for (const fmt of ['mp4', 'webm']) if (lista.has(`${nome}.${fmt}`)) return `${BASE}${nome}.${fmt}`
  return null
}

/** Logo oficial (logo.svg ou logo.png), se já tiver sido colocada */
export function resolverLogo(): string | null {
  if (lista.has('logo.svg')) return `${BASE}logo.svg`
  return resolverImagem('logo')?.src ?? null
}

export const temImagem = (nome: string) => resolverImagem(nome) !== null
