/**
 * OS 8 CAFÉS DA CABRAL (dados do manual da marca)
 * As imagens seguem o número: NN-cena e NN-pacote em public/assets.
 */
export type Cafe = {
  num: string
  nome: string
  linha: 'Raiz' | 'Premium'
  origem: string
  /** Palavra gigante que fica atrás do pacote */
  palavra: string
  /** vazio = o manual não informa a torra */
  torra: string
  /** qual desenho de grão flutua em volta */
  grao: 'clara' | 'media' | 'escura'
  notas: string[]
  destaque: string
  descricao: string
  cor: string
  /** 'claro' = texto claro sobre fundo escuro */
  texto: 'claro' | 'escuro'
  ingredientes: string[]
  selo: string
}

export const CAFES: Cafe[] = [
  { num: "01", nome: "Tradicional", linha: "Raiz", origem: "Ibiraci (MG), Alta Mogiana", palavra: "TRADICIONAL", torra: "mais escura", grao: "escura", notas: ["intenso", "encorpado"], destaque: "Forte, do dia a dia.", descricao: "Intenso e encorpado. Para quem gosta do café forte e clássico do dia a dia.", cor: "#5D2E1A", texto: "claro", ingredientes: ["ing-01-chocolate-amargo", "ing-01-po-de-cafe"], selo: "100% arábica · Catuaí Vermelho" },
  { num: "02", nome: "Gourmet", linha: "Raiz", origem: "Ibiraci (MG), Alta Mogiana", palavra: "GOURMET", torra: "média", grao: "media", notas: ["equilibrado", "aromático"], destaque: "Menos amargo.", descricao: "Equilibrado e aromático, com menos amargor que o Tradicional.", cor: "#A82314", texto: "claro", ingredientes: ["ing-02-cereja-ramo", "ing-02-flor-cafe"], selo: "100% arábica · Catuaí Vermelho" },
  { num: "03", nome: "Especial", linha: "Raiz", origem: "Ibiraci (MG), Alta Mogiana", palavra: "ESPECIAL", torra: "média", grao: "media", notas: ["avelã", "caramelo"], destaque: "Avelã e caramelo.", descricao: "Doce e complexo, com notas de avelã e caramelo.", cor: "#B7781A", texto: "escuro", ingredientes: ["ing-03-avela", "ing-03-caramelo"], selo: "84 pontos SCA · Catuaí Vermelho" },
  { num: "04", nome: "Mundo Novo", linha: "Premium", origem: "Cabo Verde (MG), Sul de Minas, 1.150 m", palavra: "MUNDO NOVO", torra: "", grao: "media", notas: ["abacaxi em calda", "doce de leite", "avelã", "chocolate"], destaque: "Cremoso, lembra doce de leite.", descricao: "Cremoso e de acidez delicada, lembra doce de leite e chocolate.", cor: "#D08938", texto: "escuro", ingredientes: ["ing-04-abacaxi", "ing-04-cana", "ing-04-doce-de-leite"], selo: "85 pontos SCA · processo natural" },
  { num: "05", nome: "Bourbon Vermelho", linha: "Premium", origem: "Cabo Verde (MG), Sul de Minas, 1.150 m", palavra: "VERMELHO", torra: "", grao: "media", notas: ["frutas vermelhas", "tâmara", "mirtilo", "melaço"], destaque: "Frutas vermelhas.", descricao: "Encorpado e frutado, com frutas vermelhas e melaço.", cor: "#751F18", texto: "claro", ingredientes: ["ing-05-framboesa", "ing-05-mirtilo", "ing-05-tamara"], selo: "86 pontos SCA · processo natural" },
  { num: "06", nome: "Bourbon Amarelo", linha: "Premium", origem: "Cabo Verde (MG), Sul de Minas, 1.150 m", palavra: "AMARELO", torra: "", grao: "clara", notas: ["pera", "castanha", "chocolate branco", "avelã"], destaque: "Cítrico, com pera.", descricao: "Encorpado e cítrico, com pera, castanha e chocolate branco.", cor: "#D9A72E", texto: "escuro", ingredientes: ["ing-06-pera", "ing-06-chocolate-branco", "ing-06-castanha"], selo: "86,5 pontos SCA · processo natural" },
  { num: "07", nome: "Arara", linha: "Premium", origem: "Cabo Verde (MG), Sul de Minas, 1.150 m", palavra: "ARARA", torra: "", grao: "media", notas: ["calda de abacaxi", "nozes", "avelã", "trufado"], destaque: "Abacaxi e trufa.", descricao: "Cremoso e cítrico, com calda de abacaxi e um toque trufado.", cor: "#C7571F", texto: "escuro", ingredientes: ["ing-07-calda", "ing-07-noz", "ing-07-trufa"], selo: "86,5 pontos SCA · processo natural" },
  { num: "08", nome: "Fermentado Reserva", linha: "Premium", origem: "Cabo Verde (MG), Sul de Minas, 1.150 m", palavra: "RESERVA", torra: "", grao: "escura", notas: ["edição limitada", "Catuaí Amarelo"], destaque: "A maior pontuação da casa.", descricao: "Reserva em edição limitada, o de maior pontuação da casa.", cor: "#481621", texto: "claro", ingredientes: ["ing-08-cereja-amarela", "ing-08-flor-cafe", "ing-08-folhas-cafe"], selo: "88 pontos SCA · edição limitada" },
]

/** Preparo indicado no manual */
export const PREPARO = '10 g para cada 100 ml, água entre 92 e 96 °C, de 3 a 4 minutos'
