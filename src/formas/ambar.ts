import { Color, Vector3 } from 'three'
import { VOLTA, criarSorteio } from './matematica'
import { Molde, misturar } from './molde'

const CAPIM = new Color('#e8b53a')
const CAPIM_CLARO = new Color('#ffe08a')
const TERRA = new Color('#8a4a2c')
const TERRA_ESCURA = new Color('#4a2230')
const COPA = new Color('#ff8652')
const NUVEM = new Color('#ffc7a0')
const NUVEM_ESCURA = new Color('#a9596a')
const AGUA = new Color('#fff3c4')

// Universo 3: ilhas soltas em uma tarde que nunca termina.
export function criarAmbar(tamanhoDaPeca: number) {
  const molde = new Molde(tamanhoDaPeca)
  const sortear = criarSorteio(303)
  const ilhas = [
    [-2.5, 0.4, -2.6, 0.95],
    [2.6, 1.3, -3.4, 1.15],
    [-4.9, 2.5, -7, 1.7],
    [5.9, -0.4, -6, 1.7],
    [1.2, 3.5, -8, 1.1],
    [-7.8, -0.3, -8, 1.6],
  ]

  ilhas.forEach(([x, y, z, raio], indice) => {
    const movimento = { balanco: 0.1, fase: indice * 1.3 }

    for (let dx = -raio; dx <= raio; dx += tamanhoDaPeca) {
      for (let dz = -raio; dz <= raio; dz += tamanhoDaPeca) {
        const distancia = Math.hypot(dx, dz) / raio
        if (distancia > 1) continue

        const topo = new Vector3(x + dx, y + (1 - distancia) * 0.12, z + dz)
        const cor = misturar(CAPIM, CAPIM_CLARO, sortear())
        molde.adicionar(topo, new Vector3(0, 1, 0.2), cor, movimento)

        const profundidade = (1 - distancia ** 1.6) * raio * 1.3 * sortear(0.8, 1.1)
        const fundo = new Vector3(dx, -0.7, dz).normalize()
        for (let descida = tamanhoDaPeca; descida < profundidade + 0.2; descida += tamanhoDaPeca) {
          const naCasca = descida > profundidade - 0.25
          if (!naCasca) continue
          const corDaTerra = misturar(TERRA, TERRA_ESCURA, descida / raio)
          molde.adicionar(new Vector3(x + dx, y - descida, z + dz), fundo, corDaTerra, movimento)
        }
      }
    }

    // Uma árvore redonda e uma cascata de luz em cada ilha.
    const xDaArvore = x - raio * 0.3
    for (let altura = 0; altura < raio * 0.7; altura += tamanhoDaPeca) {
      molde.adicionar(new Vector3(xDaArvore, y + altura, z), new Vector3(0, 0, 1), TERRA, movimento)
    }
    const copa = (u: number, v: number) => {
      const raioDaCopa = raio * 0.4
      return new Vector3(
        xDaArvore + Math.sin(v * Math.PI) * Math.cos(u * VOLTA) * raioDaCopa,
        y + raio * 0.95 + Math.cos(v * Math.PI) * raioDaCopa * 0.85,
        z + Math.sin(v * Math.PI) * Math.sin(u * VOLTA) * raioDaCopa,
      )
    }
    molde.cobrir(copa, (_, v) => ({ cor: misturar(CAPIM_CLARO, COPA, v * 1.5), ...movimento }), 30, 18)

    for (let queda = 0; queda < raio * 2.2; queda += tamanhoDaPeca) {
      for (let coluna = 0; coluna < 3; coluna++) {
        if (sortear() < queda / (raio * 2.6)) continue
        const ponto = new Vector3(x + raio * 0.55 + coluna * tamanhoDaPeca, y - queda, z + raio * 0.75)
        molde.adicionar(ponto, new Vector3(0, 0, 1), AGUA, { brilho: 0.15, ...movimento })
      }
    }
  })

  for (let x = -13; x < 13; x += tamanhoDaPeca) {
    for (let z = -15; z < 2; z += tamanhoDaPeca) {
      const relevo = Math.sin(x * 1.1 + Math.sin(z)) * Math.cos(z * 0.9)
      const cor = misturar(NUVEM_ESCURA, NUVEM, relevo * 0.5 + 0.5)
      const normal = new Vector3(0, 1, relevo * 0.4).normalize()
      molde.adicionar(new Vector3(x, -2.9 + relevo * 0.35, z), normal, cor, { balanco: 0.05, fase: x })
    }
  }

  return molde
}
