import { Color, Vector3 } from 'three'
import { VOLTA, criarSorteio } from './matematica'
import { Molde, misturar } from './molde'

const FUNDO = new Color('#052a45')
const AGUA = new Color('#128a9c')
const ESPUMA = new Color('#a8fff0')
const CORES_DAS_AGUAS_VIVAS = ['#5effe0', '#7cb8ff', '#ff9de0']

// Universo 2: um mar sem chão, onde a luz também sabe nadar.
export function criarMare(tamanhoDaPeca: number) {
  const molde = new Molde(tamanhoDaPeca)
  const sortear = criarSorteio(202)

  for (let x = -13; x < 13; x += tamanhoDaPeca) {
    for (let z = -15; z < 3; z += tamanhoDaPeca) {
      const onda = Math.sin(x * 0.7 + z * 0.5)
      const naCrista = onda > 0.9 && sortear() > 0.5
      molde.adicionar(
        new Vector3(x, -2.7 + onda * 0.16, z),
        new Vector3(-onda * 0.5, 1, 0.3).normalize(),
        naCrista ? ESPUMA : misturar(FUNDO, AGUA, onda * 0.4 + 0.4 + sortear(-0.12, 0.12)),
        { brilho: naCrista ? 0.12 : 0, balanco: 0.16, fase: x * 0.7 + z * 0.5 },
      )
    }
  }

  const aguasVivas = [
    [-2.1, 1.5, -2.5, 0.75],
    [2.3, 0.7, -2, 0.6],
    [-3.9, -0.4, -4, 0.8],
    [4.6, 2.3, -5, 1.1],
    [-5.8, 2.9, -7, 1.2],
    [1.5, 3.1, -5, 0.65],
    [7.2, 0.2, -7, 0.9],
  ]

  aguasVivas.forEach(([x, y, z, raio], indice) => {
    const cor = new Color(CORES_DAS_AGUAS_VIVAS[indice % 3])
    const movimento = { balanco: 0.22, fase: indice * 1.7 }

    const sino = (u: number, v: number) => {
      const angulo = u * VOLTA
      const abertura = v * 1.7
      const babado = 1 + Math.sin(angulo * 8) * 0.06 * v
      return new Vector3(
        x + Math.cos(angulo) * Math.sin(abertura) * raio * babado,
        y + Math.cos(abertura) * raio * 0.8,
        z + Math.sin(angulo) * Math.sin(abertura) * raio * babado,
      )
    }
    molde.cobrir(
      sino,
      (_, v) => ({ cor: misturar(AGUA, cor, v), brilho: 0.15 + v * 0.45, ...movimento }),
      56,
      18,
    )

    for (let fio = 0; fio < 7; fio++) {
      const angulo = (fio / 7) * VOLTA
      const comprimento = raio * sortear(1.6, 2.8)
      for (let passo = 0; passo < 26; passo++) {
        const t = passo / 26
        const ponto = new Vector3(
          x + Math.cos(angulo) * raio * 0.55 + Math.sin(t * 7 + fio) * 0.1,
          y - t * comprimento,
          z + Math.sin(angulo) * raio * 0.55,
        )
        molde.adicionar(ponto, new Vector3(0, 0, 1), cor, { brilho: 0.6 * (1 - t), ...movimento })
      }
    }
  })

  return molde
}
