import codigoDaAbertura from './formas/buque.ts?raw'
import codigoDaBrasa from './formas/brasa.ts?raw'
import codigoDaMare from './formas/mare.ts?raw'
import codigoDoAmbar from './formas/ambar.ts?raw'
import codigoDaCasa from './formas/casa.ts?raw'
import codigoDaFlor from './formas/flor.ts?raw'

// Troque aqui os textos do site. Com destinatario vazio, o nome não aparece.
export const destinatario = ''
export const mensagemFinal = 'Se existir mais um universo, eu te encontro lá.'
export const assinatura = ''

export interface Universo {
  nome: string
  quemFala?: string
  corDaFala?: string
  frase: string
  arquivo: string
  codigo: string
}

export const universos: Universo[] = [
  {
    nome: 'Em cada universo',
    frase: 'Role a tela para atravessar a fenda.',
    arquivo: 'buque.ts',
    codigo: codigoDaAbertura,
  },
  {
    nome: 'Brasa',
    quemFala: 'Cinza, a raposa de fogo',
    corDaFala: '#ffb45e',
    frase: 'Onde o chão queimava, eu fiquei mais um pouco porque você estava lá.',
    arquivo: 'brasa.ts',
    codigo: codigoDaBrasa,
  },
  {
    nome: 'Maré',
    quemFala: 'Bruma, a baleia que canta luz',
    corDaFala: '#8ff5e4',
    frase: 'Onde não havia chão nenhum, eu aprendi a nadar até você.',
    arquivo: 'mare.ts',
    codigo: codigoDaMare,
  },
  {
    nome: 'Âmbar',
    quemFala: 'Aurora, a garça do vento',
    corDaFala: '#ffe08a',
    frase: 'Onde a tarde nunca acabava, eu ainda pedi mais cinco minutos.',
    arquivo: 'ambar.ts',
    codigo: codigoDoAmbar,
  },
  {
    nome: 'Casa',
    quemFala: 'Vigília, a coruja da estrela',
    corDaFala: '#cbbcff',
    frase: 'E onde não tinha quase nada, você deixou a luz acesa.',
    arquivo: 'casa.ts',
    codigo: codigoDaCasa,
  },
  {
    nome: mensagemFinal,
    frase: 'Este buquê é seu. Arraste para girar.',
    arquivo: 'flor.ts',
    codigo: codigoDaFlor,
  },
]
