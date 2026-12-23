import { Color, Vector3 } from 'three'
import { VOLTA } from './matematica'
import { Molde } from './molde'

type Contorno = (x: number, y: number, z: number) => boolean

// O casal muda de corpo em cada universo, mas continua sendo o mesmo par.
const CONTORNOS: Contorno[] = [
  (x, y, z) => Math.hypot(x, y, z) < 0.5,
  (x, y, z) => Math.abs(x) + Math.abs(y) * 0.6 + Math.abs(z) < 0.6,
  (x, y, z) => Math.hypot(x * (1.1 + y), y * 0.8, z * (1.1 + y)) < 0.55,
  (x, y, z) => Math.abs(y - Math.abs(x) * 0.6) < 0.16 && Math.abs(x) < 1 && Math.abs(z) < 0.35 - Math.abs(x) * 0.25,
  (x, y, z) => Math.max(Math.abs(x), Math.abs(y) * 0.8) < 0.5 && Math.abs(z) < 0.2,
  (x, y, z) => Math.abs(Math.hypot(x, y) - 0.45) < 0.17 && Math.abs(z) < 0.2,
  (x, y, z) => (x * x + y * y * 1.1 - 0.4) ** 3 - x * x * y ** 3 < 0 && Math.abs(z) < 0.25,
  (x, y, z) => Math.hypot(x, y) < 0.36 + 0.24 * Math.cos(Math.atan2(x, y) * 5) && Math.abs(z) < 0.2,
]

export function criarCorpoDaLuz(universo: number, cor: string) {
  const molde = new Molde(0.045)
  const corDaLuz = new Color(cor)
  const contorno = CONTORNOS[universo]

  for (let x = -1; x <= 1; x += 0.16) {
    for (let y = -1; y <= 1; y += 0.16) {
      for (let z = -0.64; z <= 0.64; z += 0.16) {
        if (!contorno(x, y, z)) continue
        const ponto = new Vector3(x, y, z).multiplyScalar(0.045 / 0.16)
        molde.adicionar(ponto, new Vector3(0, 0, 1), corDaLuz, { brilho: 0.3 })
      }
    }
  }

  return molde
}

export function criarPoeira() {
  const molde = new Molde(0.05)

  for (let i = 0; i < 260; i++) {
    const angulo = i * 2.4
    const raio = 1.5 + ((i * 0.618) % 1) * 4.5
    const altura = ((i * 0.377) % 1) * 7 - 3
    const ponto = new Vector3(Math.cos(angulo) * raio, altura, Math.sin(angulo) * raio - 1)
    const brilho = i % 4 === 0 ? 0.9 : 0.1
    molde.adicionar(ponto, new Vector3(0, 0, 1), new Color('#ffffff'), {
      brilho,
      balanco: 0.4,
      fase: i * (VOLTA / 9),
    })
  }

  return molde
}
