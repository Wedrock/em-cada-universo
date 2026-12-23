import { Color, Vector3 } from 'three'
import { posicionarFlores } from './flor'
import { VOLTA, criarSorteio, suavizar } from './matematica'
import { Molde, misturar } from './molde'

const LUAR = new Color('#c9c2e6')
const SOMBRA = new Color('#5d5590')
const OURO = new Color('#ffcf7a')
const FOLHA = new Color('#2f9d6b')
const FOLHA_ESCURA = new Color('#0d4a45')
const CAPA = new Color('#ff5a4d')
const FORRO = new Color('#8a1f5c')

export function criarPapel(tamanhoDaPeca: number) {
  const molde = new Molde(tamanhoDaPeca)
  const sortear = criarSorteio(21)

  const superficie = (u: number, v: number) => {
    const angulo = u * VOLTA
    // A parte de trás sobe mais que a da frente, como um papel dobrado.
    const fundo = (1 - Math.sin(angulo)) / 2
    const topo = -0.1 + fundo * 0.85 + Math.abs(Math.sin(angulo * 2.5)) * 0.14
    const y = -2.15 + v * (topo + 2.15)
    const barra = 0.24 * suavizar(-1.1, -2.15, y)
    const cone = 1.2 * suavizar(-1.45, 0.9, y)
    const prega = 1 + 0.07 * Math.abs(Math.sin(angulo * 7))
    const raio = (0.2 + barra + cone) * prega
    return new Vector3(Math.cos(angulo) * raio, y, Math.sin(angulo) * raio)
  }

  const pintura = (u: number, v: number) => {
    const prega = Math.abs(Math.sin(u * VOLTA * 7))
    if (v > 0.965) return { cor: OURO, brilho: 0.35 }
    if (sortear() > 0.985) return { cor: OURO, brilho: 0.8 }
    return { cor: misturar(SOMBRA, LUAR, prega * 0.6 + v * 0.4) }
  }

  molde.cobrir(superficie, pintura, 260, 110)
  return molde
}

export function criarCaules(tamanhoDaPeca: number) {
  const molde = new Molde(tamanhoDaPeca)
  const sortear = criarSorteio(33)

  posicionarFlores().forEach(({ centro }, indice) => {
    const base = new Vector3(centro.x * 0.1, -1.2, centro.z * 0.1)
    const meio = new Vector3(centro.x * 0.45, -0.3, centro.z * 0.45)

    for (let passo = 0; passo <= 70; passo++) {
      const t = passo / 70
      const ponto = base.clone().lerp(meio, t).lerp(meio.clone().lerp(centro, t), t)
      const normal = new Vector3(centro.x, 0.4, centro.z).normalize()
      const cor = misturar(FOLHA_ESCURA, FOLHA, t + sortear(-0.15, 0.15))
      molde.adicionar(ponto, normal, cor)
      molde.adicionar(ponto.clone().addScalar(tamanhoDaPeca * 0.7), normal, cor)
    }

    // Folhas compridas aparecem entre as flores.
    const angulo = indice * 2.4
    const folha = (u: number, v: number) => {
      const largura = Math.sin(Math.PI * v) * 0.11 * (u * 2 - 1)
      const raio = 0.12 + v * v * 1.18
      return new Vector3(
        Math.cos(angulo) * raio - Math.sin(angulo) * largura,
        -1 + v * 1.75,
        Math.sin(angulo) * raio + Math.cos(angulo) * largura,
      )
    }
    molde.cobrir(folha, (_, v) => ({ cor: misturar(FOLHA_ESCURA, FOLHA, v * 1.2) }), 6, 50)
  })

  // Pontinhos de luz soltos, como poeira de estrela presa em raminhos.
  for (let i = 0; i < 60; i++) {
    const angulo = sortear(0, VOLTA)
    const abertura = sortear(0.1, 1.35)
    const raio = sortear(1.3, 1.62)
    const ponto = new Vector3(
      Math.sin(abertura) * Math.cos(angulo) * raio,
      0.5 + Math.cos(abertura) * raio,
      Math.sin(abertura) * Math.sin(angulo) * raio,
    )
    molde.adicionar(ponto, new Vector3(0, 1, 0), LUAR, { brilho: 0.9 })
    for (let passo = 1; passo < 9; passo++) {
      const haste = ponto.clone().multiplyScalar(1 - passo * 0.045)
      molde.adicionar(haste, new Vector3(0, 1, 0), FOLHA)
    }
  }

  return molde
}

export function criarLaco(tamanhoDaPeca: number) {
  const molde = new Molde(tamanhoDaPeca)

  for (const lado of [-1, 1]) {
    const alca = (u: number, v: number) => {
      const angulo = v * VOLTA
      const abertura = (1 - Math.cos(angulo)) / 2
      return new Vector3(
        lado * abertura * 0.62,
        -1.24 + (u * 2 - 1) * (0.05 + abertura * 0.17) + abertura * 0.12,
        0.34 + Math.sin(angulo) * 0.13,
      )
    }
    molde.cobrir(alca, (_, v) => ({ cor: misturar(FORRO, CAPA, v < 0.5 ? 1 : 0.3) }), 12, 50)

    // As pontas do laço são duas capas abertas, que balançam no vento.
    const capa = (u: number, v: number) => {
      const lateral = u * 2 - 1
      return new Vector3(
        lado * (0.05 + v * 0.62) + lateral * (0.05 + v * 0.36),
        -1.26 - v * 1.12 + Math.abs(lateral) * v * 0.12,
        0.4 + Math.sin(lateral * 5 + v * 3) * 0.09 * v + v * 0.12,
      )
    }
    const pinturaDaCapa = (u: number, v: number) => {
      const dobra = (Math.sin((u * 2 - 1) * 5 + v * 3) + 1) / 2
      const naBarra = v > 0.95
      return {
        cor: naBarra ? OURO : misturar(FORRO, CAPA, dobra * 0.7 + 0.3),
        brilho: naBarra ? 0.35 : 0,
        balanco: v * v * 0.16,
        fase: v * 4 + lado,
      }
    }
    molde.cobrir(capa, pinturaDaCapa, 26, 44)
  }

  const no = (u: number, v: number) => {
    const angulo = u * VOLTA
    const altura = v * Math.PI
    return new Vector3(
      Math.sin(altura) * Math.cos(angulo) * 0.12,
      -1.24 + Math.cos(altura) * 0.13,
      0.42 + Math.sin(altura) * Math.sin(angulo) * 0.1,
    )
  }
  molde.cobrir(no, () => ({ cor: OURO, brilho: 0.25 }), 16, 12)

  return molde
}
