import { Color, Vector3 } from 'three'
import { VOLTA, criarSorteio } from './matematica'
import { Molde, misturar } from './molde'

const AGUA = new Color('#2f7fae')
const AGUA_CLARA = new Color('#a9dcf0')
const VIDRO = new Color('#d8f3ff')
const VIDRO_ESCURO = new Color('#6fa9dc')
const MOLDURA = new Color('#ff8f7a')
const MOLDURA_CLARA = new Color('#ffd9b8')
const PELE = new Color('#c98a66')
const FRENTE = new Vector3(0, 0, 1)

function criarDisco(molde: Molde, centro: Vector3, raio: number, fase: number) {
  const passo = molde.tamanho
  for (let x = -raio; x <= raio; x += passo) {
    for (let y = -raio; y <= raio; y += passo) {
      const distancia = Math.hypot(x, y)
      if (distancia > raio) continue
      const naBorda = distancia > raio - passo * 1.5
      const reflexo = Math.abs(x + y * 0.6 - raio * 0.3) < raio * 0.13
      const vidro = reflexo ? VIDRO : misturar(VIDRO_ESCURO, VIDRO, y / raio / 2 + 0.4)
      molde.adicionar(centro.clone().add(new Vector3(x, y, 0)), FRENTE, naBorda ? MOLDURA : vidro, {
        brilho: 0.12,
        balanco: 0.1,
        fase,
      })
    }
  }
}

// O universo do espelho: vidros redondos flutuam sobre a água parada.
export function criarEspelhos(tamanhoDaPeca: number) {
  const molde = new Molde(tamanhoDaPeca)
  const sortear = criarSorteio(606)

  for (let x = -13; x < 13; x += tamanhoDaPeca) {
    for (let z = -15; z < 3; z += tamanhoDaPeca) {
      const anel = Math.sin(Math.hypot(x, z + 1) * 4)
      const cor = misturar(AGUA, AGUA_CLARA, anel * 0.35 + 0.2 + sortear(-0.08, 0.08))
      molde.adicionar(new Vector3(x, -2.75, z), new Vector3(0, 1, 0.2), cor)
    }
  }

  const discos = [
    [-3.4, 1.6, -4, 0.9],
    [3.3, 0.2, -3.5, 0.75],
    [4.4, 2.6, -5.5, 1.15],
    [-5.6, -0.5, -6, 1.1],
    [-1.9, 3.7, -7, 0.85],
    [7.4, 0.4, -8, 1.3],
    [-7.8, 3, -9, 1.4],
  ]
  discos.forEach(([x, y, z, raio], fase) => criarDisco(molde, new Vector3(x, y, z), raio, fase))

  return molde
}

function criarPessoa(molde: Molde, x: number, lado: number, roupa: Color, cabelo: Color, cabeloLongo: boolean) {
  const passo = molde.tamanho
  for (let dx = -0.42; dx <= 0.42; dx += passo) {
    for (let y = -0.7; y <= 0.85; y += passo) {
      const naCabeca = Math.hypot(dx, y - 0.45) < 0.21
      const noCabelo =
        Math.hypot(dx, y - 0.5) < 0.26 && (y > 0.52 || (cabeloLongo && Math.abs(dx) > 0.15))
      const mechas = cabeloLongo && Math.abs(dx) > 0.14 && Math.abs(dx) < 0.26 && y > 0.05 && y < 0.5
      const noCorpo = y < 0.24 && Math.abs(dx) < 0.17 + (0.24 - y) * 0.13
      // Os braços de dentro se encontram: os dois estão de mãos dadas.
      const noBraco = dx * lado < -0.12 && Math.abs(y + 0.1 + dx * lado * -0.4 + 0.1) < 0.05
      if (!naCabeca && !noCabelo && !mechas && !noCorpo && !noBraco) continue

      const cor = noCabelo || mechas ? cabelo : naCabeca ? PELE : roupa
      molde.adicionar(new Vector3(x + dx, y, 0.1), FRENTE, cor, { brilho: 0.2 })
    }
  }
}

// O espelho principal fica atrás do buquê e mostra sempre o casal.
export function criarReflexo() {
  const molde = new Molde(0.05)

  criarPessoa(molde, -0.4, -1, new Color('#3f5bd8'), new Color('#2c1a22'), false)
  criarPessoa(molde, 0.4, 1, new Color('#ff5f86'), new Color('#4a2418'), true)

  for (let x = -1.45; x <= 1.45; x += 0.05) {
    for (let y = -1.45; y <= 1.45; y += 0.05) {
      if (Math.hypot(x, y) > 1.42) continue
      const reflexo = Math.abs(x + y * 0.6 - 0.95) < 0.1
      const cor = reflexo ? VIDRO : misturar(VIDRO_ESCURO, VIDRO, y * 0.3 + 0.45)
      molde.adicionar(new Vector3(x, y, 0), FRENTE, cor, { brilho: 0.08 })
    }
  }

  // Pétalas em volta do vidro formam a moldura.
  for (let i = 0; i < 1500; i++) {
    const angulo = (i / 1500) * VOLTA
    const petala = Math.abs(Math.sin(angulo * 8))
    for (let raio = 1.42; raio < 1.5 + petala * 0.24; raio += 0.045) {
      const ponto = new Vector3(Math.cos(angulo) * raio, Math.sin(angulo) * raio, 0.05)
      molde.adicionar(ponto, FRENTE, misturar(MOLDURA, MOLDURA_CLARA, (raio - 1.42) * 4), { brilho: 0.15 })
    }
  }

  return molde
}
