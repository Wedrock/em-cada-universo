import { Color, Vector3 } from 'three'

interface OpcoesDaPeca {
  brilho?: number
  balanco?: number
  fase?: number
}

type Superficie = (u: number, v: number) => Vector3
type Pintura = (u: number, v: number) => { cor: Color } & OpcoesDaPeca

// Um molde guarda pecinhas encaixadas em uma grade, sem repetir lugar.
export class Molde {
  posicoes: number[] = []
  normais: number[] = []
  cores: number[] = []
  efeitos: number[] = []
  private ocupados = new Set<string>()

  constructor(readonly tamanho: number) {}

  get quantidade() {
    return this.posicoes.length / 3
  }

  adicionar(ponto: Vector3, normal: Vector3, cor: Color, opcoes: OpcoesDaPeca = {}) {
    const grade = [ponto.x, ponto.y, ponto.z].map((valor) => Math.round(valor / this.tamanho))
    const chave = grade.join()
    if (this.ocupados.has(chave)) return

    this.ocupados.add(chave)
    this.posicoes.push(...grade.map((valor) => valor * this.tamanho))
    this.normais.push(normal.x, normal.y, normal.z)
    this.cores.push(cor.r, cor.g, cor.b)
    this.efeitos.push(opcoes.brilho ?? 0, opcoes.balanco ?? 0, opcoes.fase ?? 0)
  }

  // Percorre uma superfície curva e coloca pecinhas sobre ela.
  cobrir(superficie: Superficie, pintura: Pintura, passosU: number, passosV: number) {
    for (let i = 0; i <= passosU; i++) {
      for (let j = 0; j <= passosV; j++) {
        const u = i / passosU
        const v = j / passosV
        const ponto = superficie(u, v)
        const ladoU = superficie(u + 0.01, v).sub(ponto)
        const ladoV = superficie(u, v + 0.01).sub(ponto)
        const normal = ladoU.cross(ladoV).normalize()
        // Nos polos a superfície não tem direção, e uma normal zerada quebra a luz.
        if (normal.lengthSq() < 0.5) normal.set(0, 0, 1)
        const { cor, ...opcoes } = pintura(u, v)
        this.adicionar(ponto, normal, cor, opcoes)
      }
    }
  }
}

export function misturar(primeira: Color, segunda: Color, quanto: number) {
  return primeira.clone().lerp(segunda, Math.min(1, Math.max(0, quanto)))
}
