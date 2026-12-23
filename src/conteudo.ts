// Troque aqui os textos do site. Com destinatario vazio, o nome não aparece.
export const destinatario = ''
export const mensagemFinal = 'Se existir mais um universo, eu te encontro lá.'
export const assinatura = ''

export interface Universo {
  nome: string
  quemFala?: string
  corDaFala?: string
  frase: string
}

export const universos: Universo[] = [
  {
    nome: 'Em cada universo',
    frase: 'Role a tela para atravessar a fenda.',
  },
  {
    nome: 'Brasa',
    quemFala: 'Cinza, a raposa de fogo',
    corDaFala: '#ffb45e',
    frase: '“Eu atravessaria este fogo todo dia, só para chegar em casa e te encontrar.”',
  },
  {
    nome: 'Maré',
    quemFala: 'Bruma, a baleia que canta luz',
    corDaFala: '#8ff5e4',
    frase: '“Mesmo no fundo do mar, o meu canto só sabe um caminho: o seu.”',
  },
  {
    nome: 'Âmbar',
    quemFala: 'Aurora, a garça do vento',
    corDaFala: '#ffe08a',
    frase: '“Me deram uma tarde sem fim. Com você, ainda achei pouco.”',
  },
  {
    nome: 'Casa',
    quemFala: 'Vigília, a coruja da estrela',
    corDaFala: '#cbbcff',
    frase: '“Pode demorar. Eu deixo a luz acesa até você voltar.”',
  },
  {
    nome: mensagemFinal,
    frase: 'Este buquê é seu. Arraste para girar.',
  },
]
