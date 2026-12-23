// Troque aqui os textos do site. Com destinatario vazio, o nome não aparece.
export const destinatario = 'minha princesa'
export const assinatura = ''

export interface Universo {
  titulo: string
  apoio?: string
}

export const universos: Universo[] = [
  { titulo: 'Em cada universo', apoio: 'Role a tela para atravessar a fenda.' },
  { titulo: 'Você é a minha direção.' },
  { titulo: 'Te amo mil milhões.' },
  { titulo: 'Em um mundo de sonhos, o meu Tsukuyomi seria sobre você.' },
  { titulo: 'Você estaria entre as lembranças mais preciosas que dariam forma ao meu patrono.' },
  { titulo: 'Toda vez que eu olhasse no espelho de Ojesed, eu veria nós dois.' },
  { titulo: 'Te amo em cada universo.' },
  { titulo: 'Este buquê é seu.', apoio: 'Arraste para girar.' },
]
