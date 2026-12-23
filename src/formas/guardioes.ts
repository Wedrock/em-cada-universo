import { Color, Vector3 } from 'three'
import { VOLTA } from './matematica'
import { criarReflexo } from './espelho'
import { criarFotosAoRedor } from './memorias'
import { Molde, misturar } from './molde'

const TAMANHO = 0.04
const OLHO = new Color('#1a1024')

type Medida = [number, number, number]

function criarBola(molde: Molde, centro: Medida, raio: Medida, cor: Color, corDeBaixo = cor, brilho = 0.12) {
  const superficie = (u: number, v: number) =>
    new Vector3(
      centro[0] + Math.sin(v * Math.PI) * Math.cos(u * VOLTA) * raio[0],
      centro[1] + Math.cos(v * Math.PI) * raio[1],
      centro[2] + Math.sin(v * Math.PI) * Math.sin(u * VOLTA) * raio[2],
    )
  const passos = Math.ceil((Math.max(...raio) / TAMANHO) * 7)
  molde.cobrir(superficie, (_, v) => ({ cor: misturar(cor, corDeBaixo, v * 1.6 - 0.5), brilho }), passos, passos)
}

function criarOlho(molde: Molde, x: number, y: number, z: number) {
  criarBola(molde, [x, y, z], [0.035, 0.05, 0.035], OLHO, OLHO, 0)
}

// A baleia acompanha a bússola.
function criarBaleia() {
  const molde = new Molde(TAMANHO)
  const costas = new Color('#4fa3e8')
  const barriga = new Color('#e4fbff')

  criarOlho(molde, 0.34, 0.02, 0.27)
  criarBola(molde, [0.08, 0, 0], [0.5, 0.29, 0.3], costas, barriga)
  criarBola(molde, [-0.46, 0.1, 0], [0.24, 0.11, 0.11], costas, barriga)
  for (const lado of [-1, 1]) {
    criarBola(molde, [-0.7, 0.26, lado * 0.12], [0.09, 0.14, 0.13], costas)
    criarBola(molde, [0.06, -0.2, lado * 0.32], [0.15, 0.05, 0.13], costas)
  }
  for (let i = 0; i < 5; i++) {
    const abertura = (i - 2) * 0.09
    criarBola(molde, [0.12 + abertura, 0.42 + (2 - Math.abs(i - 2)) * 0.06, 0], [0.035, 0.05, 0.035], barriga)
  }
  return molde
}

// A garça voa entre os corações.
function criarGarca() {
  const molde = new Molde(TAMANHO)
  const pena = new Color('#fff3d9')
  const ponta = new Color('#f2913d')

  criarOlho(molde, 0.5, 0.42, 0.07)
  criarBola(molde, [0, 0, 0], [0.3, 0.14, 0.13], pena, ponta)
  for (let i = 0; i < 8; i++) {
    const t = i / 7
    criarBola(molde, [0.24 + Math.sin(t * 3) * 0.12 + t * 0.18, 0.05 + t * 0.34, 0], [0.055, 0.06, 0.055], pena)
  }
  criarBola(molde, [0.47, 0.41, 0], [0.09, 0.07, 0.07], pena)
  criarBola(molde, [0.65, 0.39, 0], [0.13, 0.025, 0.025], ponta)

  for (const lado of [-1, 1]) {
    const asa = (u: number, v: number) =>
      new Vector3(
        0.18 - u * (0.42 - v * 0.16) - v * 0.24,
        0.06 + Math.sin(v * 1.7) * 0.62,
        lado * (0.08 + v * 0.42),
      )
    molde.cobrir(asa, (u, v) => ({ cor: misturar(pena, ponta, u * 0.7 + v * 0.5 - 0.4), brilho: 0.15 }), 18, 30)
  }
  return molde
}

// O coelho mora na lua e cuida do sonho.
function criarCoelho() {
  const molde = new Molde(TAMANHO)
  const pelo = new Color('#fff4f4')
  const rosa = new Color('#ff9cc4')

  criarOlho(molde, 0.36, 0.26, 0.17)
  criarBola(molde, [0.48, 0.17, 0], [0.04, 0.03, 0.04], rosa)
  criarBola(molde, [-0.05, -0.12, 0], [0.32, 0.25, 0.22], pelo)
  criarBola(molde, [0.28, 0.2, 0], [0.21, 0.19, 0.18], pelo)
  criarBola(molde, [-0.38, -0.08, 0], [0.1, 0.1, 0.1], rosa)
  for (const lado of [-0.09, 0.09]) {
    criarBola(molde, [0.17, 0.56, lado], [0.06, 0.25, 0.05], pelo, rosa)
    criarBola(molde, [0.18, -0.34, lado], [0.12, 0.05, 0.06], pelo)
    criarBola(molde, [-0.2, -0.34, lado * 1.6], [0.18, 0.06, 0.07], pelo)
  }
  return molde
}

// A capivara passeia pelo campo das memórias.
function criarCapivara() {
  const molde = new Molde(TAMANHO)
  const pelo = new Color('#b9784a')
  const escuro = new Color('#7a4a30')

  criarOlho(molde, 0.36, 0.27, 0.16)
  criarBola(molde, [-0.08, 0, 0], [0.42, 0.26, 0.23], pelo)
  criarBola(molde, [0.36, 0.2, 0], [0.2, 0.16, 0.16], pelo)
  criarBola(molde, [0.52, 0.14, 0], [0.11, 0.13, 0.13], pelo, escuro)
  for (const lado of [-0.12, 0.12]) {
    criarBola(molde, [0.22, 0.38, lado], [0.05, 0.05, 0.03], escuro)
    criarBola(molde, [0.18, -0.29, lado], [0.06, 0.12, 0.06], escuro)
    criarBola(molde, [-0.3, -0.29, lado], [0.06, 0.12, 0.06], escuro)
  }
  // Uma florzinha na cabeça, porque é dia especial.
  criarBola(molde, [0.32, 0.41, 0], [0.09, 0.05, 0.09], new Color('#ff8fb8'), new Color('#ffd98a'))
  return molde
}

// A borboleta pousa perto do espelho.
function criarBorboleta() {
  const molde = new Molde(TAMANHO)
  const asa = new Color('#ff9a7a')
  const borda = new Color('#7a4bd0')

  criarBola(molde, [0, 0, 0.05], [0.05, 0.27, 0.05], OLHO, OLHO, 0)
  for (const lado of [-1, 1]) {
    criarBola(molde, [lado * 0.28, 0.17, 0], [0.26, 0.23, 0.04], borda, borda)
    criarBola(molde, [lado * 0.27, 0.17, 0.05], [0.17, 0.15, 0.03], asa, asa, 0.25)
    criarBola(molde, [lado * 0.2, -0.17, 0], [0.18, 0.17, 0.04], borda, borda)
    criarBola(molde, [lado * 0.19, -0.16, 0.05], [0.1, 0.1, 0.03], asa, asa, 0.25)
    criarBola(molde, [lado * 0.09, 0.35, 0.05], [0.03, 0.09, 0.03], OLHO, OLHO, 0)
  }
  return molde
}

// A coruja guarda uma estrela acesa no peito.
function criarCoruja() {
  const molde = new Molde(TAMANHO)
  const pena = new Color('#8f7be8')
  const peito = new Color('#f0e8ff')
  const luz = new Color('#ffd27a')

  for (const lado of [-1, 1]) {
    criarOlho(molde, lado * 0.12, 0.27, 0.29)
    criarBola(molde, [lado * 0.12, 0.27, 0.2], [0.11, 0.11, 0.07], luz, luz, 0.45)
    criarBola(molde, [lado * 0.2, 0.5, 0], [0.05, 0.1, 0.05], pena)
    criarBola(molde, [lado * 0.32, -0.1, 0], [0.09, 0.27, 0.17], pena, new Color('#4a3aa0'))
  }
  criarBola(molde, [0, 0.18, 0.28], [0.04, 0.06, 0.05], new Color('#f2913d'))
  criarBola(molde, [0, -0.08, 0.23], [0.09, 0.09, 0.05], luz, luz, 0.6)
  criarBola(molde, [0, -0.1, 0], [0.29, 0.35, 0.24], pena, peito)
  criarBola(molde, [0, 0.27, 0], [0.27, 0.23, 0.22], pena)
  return molde
}

// Os efeitos ficam em volta do buquê e se mexem em criarGuardioes.ts.
function criarBussola() {
  const molde = new Molde(0.05)
  const claro = new Color('#d9fff8')
  const mar = new Color('#5effe0')
  const norte = new Color('#ff8fb8')
  const frente = new Vector3(0, 0, 1)

  for (let i = 0; i < 300; i++) {
    const angulo = (i / 300) * VOLTA
    for (const raio of [1.5, 1.72]) {
      molde.adicionar(new Vector3(Math.cos(angulo) * raio, Math.sin(angulo) * raio, 0), frente, mar, { brilho: 0.35 })
    }
  }
  // Oito pontas; a rosa é a que aponta o caminho.
  for (let ponta = 0; ponta < 8; ponta++) {
    const angulo = (ponta / 8) * VOLTA + VOLTA / 4
    const comprimento = ponta % 2 ? 1 : 1.95
    for (let distancia = 0.3; distancia < comprimento; distancia += 0.04) {
      const largura = 0.17 * (1 - distancia / comprimento)
      for (let lado = -largura; lado <= largura; lado += 0.04) {
        const x = Math.cos(angulo) * distancia - Math.sin(angulo) * lado
        const y = Math.sin(angulo) * distancia + Math.cos(angulo) * lado
        molde.adicionar(new Vector3(x, y, 0), frente, ponta === 0 ? norte : claro, { brilho: 0.3 })
      }
    }
  }
  return molde
}

function criarCoracoes() {
  const molde = new Molde(0.045)
  const cores = ['#ff5a6e', '#ffd0dc', '#ffc93c']
  const desenho = ['.x.x.', 'xxxxx', 'xxxxx', '.xxx.', '..x..']
  for (let i = 0; i < 110; i++) {
    const angulo = i * 2.4
    const raio = 1.2 + ((i * 0.618) % 1) * 0.8
    const centro = new Vector3(Math.cos(angulo) * raio, ((i * 0.377) % 1) * 3.6 - 1.9, Math.sin(angulo) * raio)
    desenho.forEach((linha, descida) => {
      for (let coluna = 0; coluna < linha.length; coluna++) {
        if (linha[coluna] === '.') continue
        const ponto = centro.clone().add(new Vector3((coluna - 2) * 0.045, -descida * 0.045, 0))
        molde.adicionar(ponto, new Vector3(0, 0, 1), new Color(cores[i % 3]), { brilho: 0.25, balanco: 0.14, fase: i })
      }
    })
  }
  return molde
}

function criarLuasDoSonho() {
  const molde = new Molde(0.05)
  const prata = new Color('#fff1e4')
  const rosa = new Color('#ffb0d0')
  for (let i = 0; i < 12; i++) {
    const angulo = (i / 12) * VOLTA
    const centro = new Vector3(Math.cos(angulo) * 1.5, Math.sin(angulo * 2) * 0.5 - 0.1, Math.sin(angulo) * 1.5)
    for (let x = -0.2; x <= 0.2; x += 0.05) {
      for (let y = -0.2; y <= 0.2; y += 0.05) {
        const naLuaNova = Math.hypot(x, y) < 0.2 && Math.hypot(x - 0.09, y - 0.04) > 0.15
        if (!naLuaNova) continue
        molde.adicionar(centro.clone().add(new Vector3(x, y, 0)), new Vector3(0, 0, 1), i % 2 ? prata : rosa, {
          brilho: 0.4,
          balanco: 0.08,
          fase: i,
        })
      }
    }
  }
  return molde
}

function criarConstelacao() {
  const molde = new Molde(0.05)
  const luz = new Color('#fff0c4')
  const linha = new Color('#a79bff')
  for (let i = 0; i < 220; i++) {
    const angulo = (i / 220) * VOLTA
    const x = 16 * Math.sin(angulo) ** 3
    const y = 13 * Math.cos(angulo) - 5 * Math.cos(2 * angulo) - 2 * Math.cos(3 * angulo) - Math.cos(4 * angulo)
    const ponto = new Vector3(x * 0.1, y * 0.105, 0)
    const estrela = i % 20 === 0
    molde.adicionar(ponto, new Vector3(0, 0, 1), estrela ? luz : linha, { brilho: 0.4 })
    if (!estrela) continue
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      molde.adicionar(ponto.clone().add(new Vector3(dx * 0.05, dy * 0.05, 0)), new Vector3(0, 0, 1), luz, { brilho: 0.6 })
    }
  }
  return molde
}

export const moldesDosGuardioes = [
  { criarCorpo: criarBaleia, criarEfeito: criarBussola },
  { criarCorpo: criarGarca, criarEfeito: criarCoracoes },
  { criarCorpo: criarCoelho, criarEfeito: criarLuasDoSonho },
  { criarCorpo: criarCapivara, criarEfeito: criarFotosAoRedor },
  { criarCorpo: criarBorboleta, criarEfeito: criarReflexo },
  { criarCorpo: criarCoruja, criarEfeito: criarConstelacao },
]
