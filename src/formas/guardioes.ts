import { Color, Vector3 } from 'three'
import { VOLTA } from './matematica'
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

// Cinza, a raposa: a cauda é uma chama acesa.
function criarRaposa() {
  const molde = new Molde(TAMANHO)
  const pelo = new Color('#ff7a3c')
  const claro = new Color('#ffe3c2')
  const chama = new Color('#ffd257')

  criarOlho(molde, 0.4, 0.3, 0.17)
  criarBola(molde, [0, -0.08, 0], [0.32, 0.19, 0.17], pelo, claro)
  criarBola(molde, [0.34, 0.24, 0], [0.19, 0.17, 0.17], pelo, claro)
  criarBola(molde, [0.54, 0.19, 0], [0.1, 0.06, 0.07], claro)
  for (const lado of [-0.1, 0.1]) {
    criarBola(molde, [0.27, 0.46, lado], [0.05, 0.13, 0.04], pelo)
    criarBola(molde, [0.2, -0.34, lado], [0.05, 0.15, 0.05], OLHO)
    criarBola(molde, [-0.2, -0.34, lado], [0.05, 0.15, 0.05], OLHO)
  }
  for (let i = 0; i < 7; i++) {
    const t = i / 6
    const raio = 0.07 + Math.sin(t * Math.PI) * 0.12
    const centro: Medida = [-0.32 - Math.sin(t * 2.2) * 0.26, t * 0.62 - 0.05, 0]
    criarBola(molde, centro, [raio, raio, raio], misturar(pelo, chama, t), chama, 0.1 + t * 0.35)
  }
  return molde
}

// Bruma, a baleia: canta em círculos de luz.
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

// Aurora, a garça: cada batida de asa solta folhas douradas.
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

// Vigília, a coruja: guarda uma estrela acesa no peito.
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
function criarEspiral() {
  const molde = new Molde(0.05)
  const claro = new Color('#ffe08a')
  const quente = new Color('#ff4a2e')
  for (let i = 0; i < 900; i++) {
    const t = i / 900
    const angulo = t * VOLTA * 3 + (i % 2) * Math.PI
    const raio = 1.15 + Math.sin(i * 1.7) * 0.08
    const ponto = new Vector3(Math.cos(angulo) * raio, t * 3.1 - 1.9 + Math.sin(i * 2.3) * 0.08, Math.sin(angulo) * raio)
    molde.adicionar(ponto, ponto.clone().normalize(), misturar(claro, quente, t), { brilho: 0.45, balanco: 0.06, fase: i })
  }
  return molde
}

function criarOndasDeCanto() {
  const molde = new Molde(0.05)
  const cores = ['#d9fff8', '#5effe0', '#7cb8ff']
  cores.forEach((cor, anel) => {
    const raio = 1 + anel * 0.38
    for (let i = 0; i < 260; i++) {
      const angulo = (i / 260) * VOLTA
      const ponto = new Vector3(Math.cos(angulo) * raio, anel * 0.5 - 1, Math.sin(angulo) * raio)
      molde.adicionar(ponto, new Vector3(0, 1, 0), new Color(cor), { brilho: 0.4, balanco: 0.09, fase: angulo * 6 })
    }
  })
  return molde
}

function criarFolhasAoVento() {
  const molde = new Molde(0.05)
  const cores = ['#fff0b8', '#ffc93c', '#ff8652']
  for (let i = 0; i < 90; i++) {
    const angulo = i * 2.4
    const raio = 1.15 + ((i * 0.618) % 1) * 0.55
    const centro = new Vector3(Math.cos(angulo) * raio, ((i * 0.377) % 1) * 3 - 1.7, Math.sin(angulo) * raio)
    for (let parte = -2; parte <= 2; parte++) {
      const ponto = centro.clone().add(new Vector3(parte * 0.05, Math.abs(parte) * 0.05, 0))
      molde.adicionar(ponto, new Vector3(0, 0.6, 1), new Color(cores[i % 3]), { brilho: 0.25, balanco: 0.14, fase: i })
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
  { criarCorpo: criarRaposa, criarEfeito: criarEspiral },
  { criarCorpo: criarBaleia, criarEfeito: criarOndasDeCanto },
  { criarCorpo: criarGarca, criarEfeito: criarFolhasAoVento },
  { criarCorpo: criarCoruja, criarEfeito: criarConstelacao },
]
