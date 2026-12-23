import { Color, Quaternion, Vector3 } from 'three'
import { VOLTA, criarSorteio, suavizar } from './matematica'
import { Molde, misturar } from './molde'

export interface Flor {
  centro: Vector3
  direcao: Vector3
  tamanho: number
  cor: string
}

const CORES_DOS_UNIVERSOS = ['#ff3b4e', '#1fc8c4', '#ffab2e', '#b06bff']
const PONTA = new Color('#fff0e2')
const NOITE = new Color('#1b1040')
const MIOLO = new Color('#ffd98a')
const PARA_CIMA = new Vector3(0, 1, 0)

// Três anéis de flores formam a cúpula do buquê.
export function posicionarFlores() {
  const aneis = [
    { quantidade: 1, abertura: 0, tamanho: 0.52 },
    { quantidade: 5, abertura: 0.72, tamanho: 0.5 },
    { quantidade: 9, abertura: 1.3, tamanho: 0.46 },
  ]
  const flores: Flor[] = []

  aneis.forEach(({ quantidade, abertura, tamanho }, anel) => {
    for (let i = 0; i < quantidade; i++) {
      const angulo = (i / quantidade) * VOLTA + anel * 0.5
      const direcao = new Vector3(
        Math.sin(abertura) * Math.cos(angulo),
        Math.cos(abertura),
        Math.sin(abertura) * Math.sin(angulo),
      )
      const centro = direcao.clone().multiply(new Vector3(1.02, 0.98, 1.02))
      centro.y += 0.5
      flores.push({ centro, direcao, tamanho, cor: CORES_DOS_UNIVERSOS[flores.length % 4] })
    }
  })

  return flores
}

function desenharPetala(molde: Molde, flor: Flor, angulo: number, interna: boolean) {
  const giro = new Quaternion().setFromUnitVectors(PARA_CIMA, flor.direcao)
  const comprimento = flor.tamanho * (interna ? 0.72 : 1.08)
  const altura = flor.tamanho * (interna ? 0.62 : 0.34)
  const corDoUniverso = new Color(flor.cor)

  const superficie = (u: number, v: number) => {
    const lado = u * 2 - 1
    const largura = Math.sin(Math.PI * Math.pow(v, 0.75)) * flor.tamanho * 0.36
    const distancia = 0.04 + v * comprimento
    const curva = Math.sin(v * 2.3) * altura + lado * lado * 0.07
    const ponto = new Vector3(distancia, curva, lado * largura)
    return ponto.applyAxisAngle(PARA_CIMA, angulo).applyQuaternion(giro).add(flor.centro)
  }

  const pintura = (u: number, v: number) => {
    const lado = Math.abs(u * 2 - 1)
    const base = misturar(NOITE, corDoUniverso, suavizar(0, 0.42, v))
    const borda = suavizar(0.62, 1, v) * 0.55 + suavizar(0.65, 1, lado) * 0.4
    const nervura = lado < 0.14 ? 0.22 : 0
    return { cor: misturar(base, PONTA, borda + nervura), brilho: 0.08 }
  }

  molde.cobrir(superficie, pintura, 16, 24)
}

export function criarFlores(tamanhoDaPeca: number) {
  const molde = new Molde(tamanhoDaPeca)
  const sortear = criarSorteio(7)

  posicionarFlores().forEach((flor) => {
    // O miolo vem primeiro: cada flor guarda uma estrela dentro.
    for (let i = 0; i < 70; i++) {
      const raio = sortear(0, 0.1)
      const desvio = new Vector3(sortear(-1, 1), sortear(-1, 1), sortear(-1, 1)).setLength(raio)
      const ponto = flor.direcao.clone().multiplyScalar(0.12).add(flor.centro).add(desvio)
      molde.adicionar(ponto, flor.direcao, MIOLO, { brilho: 1.1 })
    }

    const torcao = sortear(0, VOLTA)
    for (let petala = 0; petala < 5; petala++) {
      const angulo = torcao + (petala / 5) * VOLTA
      desenharPetala(molde, flor, angulo, false)
      desenharPetala(molde, flor, angulo + VOLTA / 10, true)
    }
  })

  return molde
}
