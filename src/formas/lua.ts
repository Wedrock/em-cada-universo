import { Color, Vector3 } from 'three'
import { VOLTA, criarSorteio } from './matematica'
import { Molde, misturar } from './molde'

const LAGO = new Color('#2a1a4e')
const REFLEXO = new Color('#ffdbe6')
const PEROLA = new Color('#fff1e4')
const CRATERA = new Color('#d99bb8')
const HASTE = new Color('#2f7a78')
const PETALA = new Color('#ff9cc4')
const PETALA_CLARA = new Color('#fff0f6')

const CENTRO_DA_LUA = new Vector3(1.6, 2.1, -10)
const RAIO_DA_LUA = 3.1

// O universo do sonho: uma lua de pérola sobre um lago de flores.
export function criarLua(tamanhoDaPeca: number) {
  const molde = new Molde(tamanhoDaPeca)
  const sortear = criarSorteio(101)

  const lua = (u: number, v: number) =>
    new Vector3(
      Math.sin(v * Math.PI) * Math.cos(u * VOLTA),
      Math.cos(v * Math.PI),
      Math.sin(v * Math.PI) * Math.sin(u * VOLTA),
    )
      .multiplyScalar(RAIO_DA_LUA)
      .add(CENTRO_DA_LUA)
  const pinturaDaLua = (u: number, v: number) => {
    const mancha = Math.sin(u * 31) * Math.cos(v * 17) + Math.sin(u * 13 + v * 21) * 0.6
    return { cor: misturar(PEROLA, CRATERA, mancha - 0.35), brilho: 0.45 }
  }
  molde.cobrir(lua, pinturaDaLua, 190, 100)

  for (let x = -13; x < 13; x += tamanhoDaPeca) {
    for (let z = -15; z < 3; z += tamanhoDaPeca) {
      const noReflexo = Math.abs(x - 0.9) < 1.7 + Math.sin(z * 5) * 0.7 && sortear() > 0.45
      const cor = noReflexo ? REFLEXO : misturar(LAGO, CRATERA, sortear(0, 0.14))
      molde.adicionar(new Vector3(x, -2.75, z), new Vector3(0, 1, 0.3), cor, {
        brilho: noReflexo ? 0.1 : 0,
        balanco: 0.05,
        fase: x + z * 2,
      })
    }
  }

  for (let i = 0; i < 70; i++) {
    const x = (i % 2 ? 1 : -1) * sortear(1.5, 9)
    const z = sortear(-9, 0.5)
    const altura = sortear(0.5, 1.5)
    const movimento = { balanco: 0.05, fase: i }
    for (let y = 0; y < altura; y += tamanhoDaPeca) {
      molde.adicionar(new Vector3(x, -2.7 + y, z), new Vector3(0, 0.3, 1), HASTE, movimento)
    }
    for (let petala = 0; petala < 6; petala++) {
      const angulo = (petala / 6) * VOLTA
      for (let passo = 1; passo < 4; passo++) {
        const distancia = passo * tamanhoDaPeca
        const ponto = new Vector3(
          x + Math.cos(angulo) * distancia,
          -2.7 + altura + passo * passo * 0.035,
          z + Math.sin(angulo) * distancia,
        )
        const cor = misturar(PETALA, PETALA_CLARA, passo / 3)
        molde.adicionar(ponto, new Vector3(0, 0.6, 1).normalize(), cor, { brilho: 0.15, ...movimento })
      }
    }
  }

  return molde
}
