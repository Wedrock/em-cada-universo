import { Color, Vector3 } from 'three'
import { VOLTA, criarSorteio } from './matematica'
import { Molde, misturar } from './molde'

const AREIA = new Color('#a3222f')
const AREIA_ESCURA = new Color('#3a0a1c')
const CRISTAL = new Color('#ff7a5c')
const CHAMA = new Color('#ffb46b')

function alturaDaDuna(x: number, z: number) {
  return -2.7 + Math.sin(x * 0.5 + z * 0.35) * 0.35 + Math.sin(z * 0.8 - x * 0.2) * 0.22
}

// Universo 1: um deserto de cristais que guarda calor por dentro.
export function criarBrasa(tamanhoDaPeca: number) {
  const molde = new Molde(tamanhoDaPeca)
  const sortear = criarSorteio(101)

  for (let x = -13; x < 13; x += tamanhoDaPeca) {
    for (let z = -15; z < 3; z += tamanhoDaPeca) {
      const altura = alturaDaDuna(x, z)
      const inclinacao = altura - alturaDaDuna(x + 0.3, z)
      const normal = new Vector3(inclinacao, 0.4, 0.2).normalize()
      const cor = misturar(AREIA_ESCURA, AREIA, (altura + 3.2) * 1.1 + sortear(-0.1, 0.1))
      molde.adicionar(new Vector3(x, altura, z), normal, cor)
    }
  }

  for (let i = 0; i < 22; i++) {
    const lado = i % 2 ? 1 : -1
    const x = lado * sortear(1.7, 8)
    const z = sortear(-11, -1.5)
    const altura = sortear(1.2, 4.4)
    const inclinacao = sortear(-0.35, 0.35)
    const raio = sortear(0.25, 0.55)

    const cristal = (u: number, v: number) => {
      const largura = raio * (v < 0.55 ? 0.7 + v * 0.55 : (1 - v) / 0.45)
      const face = Math.floor(u * 6)
      const inicio = (face / 6) * VOLTA
      const fim = ((face + 1) / 6) * VOLTA
      const naFace = (u * 6) % 1
      const cosseno = Math.cos(inicio) * (1 - naFace) + Math.cos(fim) * naFace
      const seno = Math.sin(inicio) * (1 - naFace) + Math.sin(fim) * naFace
      return new Vector3(
        x + cosseno * largura + inclinacao * v * altura,
        -2.9 + v * altura,
        z + seno * largura,
      )
    }
    molde.cobrir(
      cristal,
      (u, v) => {
        const emBrasa = sortear() > 0.97
        const face = (Math.floor(u * 6) % 3) * 0.22
        return {
          cor: emBrasa ? CHAMA : misturar(AREIA, CRISTAL, v * 0.8 + face),
          brilho: emBrasa ? 0.8 : v * 0.15,
        }
      },
      48,
      Math.ceil(altura / tamanhoDaPeca) + 2,
    )
  }

  return molde
}
