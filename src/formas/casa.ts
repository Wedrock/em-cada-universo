import { Color, Vector3 } from 'three'
import { VOLTA, criarSorteio } from './matematica'
import { Molde, misturar } from './molde'

const SOLO = new Color('#7d78c9')
const SOLO_ESCURO = new Color('#2b2763')
const PAREDE = new Color('#e6dcff')
const TELHADO = new Color('#e0567a')
const LUZ = new Color('#ffc766')
const PORTA = new Color('#5a2b52')
const ESTRELA = new Color('#dfe6ff')

const CHAO = new Vector3(0, -9.2, -4)
const RAIO_DO_CHAO = 7.2

function alturaDoSolo(x: number, z: number) {
  const distancia = Math.hypot(x - CHAO.x, z - CHAO.z)
  return CHAO.y + Math.sqrt(Math.max(0, RAIO_DO_CHAO ** 2 - distancia ** 2))
}

function construirCasa(molde: Molde, x: number, z: number, passo: number) {
  const base = alturaDoSolo(x, z)
  const largura = 0.8
  const altura = 1.05

  for (let dx = -largura; dx <= largura; dx += passo) {
    for (let dy = -0.2; dy <= altura; dy += passo) {
      const naJanela = dx > 0.1 && dx < 0.6 && dy > 0.4 && dy < 0.85
      const naPorta = dx > -0.55 && dx < -0.15 && dy < 0.68
      const cor = naJanela ? LUZ : naPorta ? PORTA : PAREDE
      const brilho = naJanela ? 1.2 : 0
      molde.adicionar(new Vector3(x + dx, base + dy, z + 0.6), new Vector3(0, 0, 1), cor, { brilho })
      for (const lado of [-1, 1]) {
        const parede = new Vector3(x + lado * largura, base + dy, z + (dx / largura) * 0.6)
        molde.adicionar(parede, new Vector3(lado, 0, 0), PAREDE)
      }
    }
  }

  for (let subida = 0; subida <= 1; subida += passo / 1.1) {
    for (let dz = -0.75; dz <= 0.75; dz += passo) {
      for (const lado of [-1, 1]) {
        const telha = new Vector3(x + lado * (1 - subida) * 1.02, base + altura + subida * 0.8, z + dz)
        molde.adicionar(telha, new Vector3(lado, 1, 0.3).normalize(), TELHADO)
      }
    }
    for (let dx = -(1 - subida); dx <= 1 - subida; dx += passo) {
      const empena = new Vector3(x + dx, base + altura + subida * 0.8, z + 0.6)
      molde.adicionar(empena, new Vector3(0, 0, 1), PAREDE)
    }
  }

  for (let fumaca = 0; fumaca < 26; fumaca++) {
    const y = base + 2 + fumaca * 0.1
    const ponto = new Vector3(x + 0.5 + Math.sin(fumaca * 0.35) * 0.18, y, z)
    molde.adicionar(ponto, new Vector3(0, 1, 0), ESTRELA, { balanco: 0.08, fase: fumaca * 0.4 })
  }

  // O caminho aceso leva da porta até o buquê.
  for (let passoDoCaminho = 0; passoDoCaminho < 14; passoDoCaminho++) {
    const t = passoDoCaminho / 14
    const xDaPedra = (x - 0.35) * (1 - t) + Math.sin(t * 6) * 0.2
    const zDaPedra = z + 0.8 + t * 3.4
    const pedra = new Vector3(xDaPedra, alturaDoSolo(xDaPedra, zDaPedra) + passo, zDaPedra)
    molde.adicionar(pedra, new Vector3(0, 1, 0), LUZ, { brilho: 0.8 })
  }
}

// Universo 4: quase tudo é vazio, menos uma janela acesa.
export function criarCasa(tamanhoDaPeca: number) {
  const molde = new Molde(tamanhoDaPeca)
  const sortear = criarSorteio(404)

  construirCasa(molde, 1.75, -5, tamanhoDaPeca)

  for (let x = -7; x < 7; x += tamanhoDaPeca) {
    for (let z = -10; z < 2.5; z += tamanhoDaPeca) {
      if (Math.hypot(x - CHAO.x, z - CHAO.z) > 6.4) continue
      const ponto = new Vector3(x, alturaDoSolo(x, z), z)
      const normal = ponto.clone().sub(CHAO).normalize()
      const cratera = Math.sin(x * 1.7) * Math.cos(z * 1.5) > 0.6
      const cor = misturar(SOLO_ESCURO, SOLO, (cratera ? 0.15 : 0.6) + sortear(-0.1, 0.1))
      molde.adicionar(ponto, normal, cor)
    }
  }

  // Um cinturão de pedrinhas atravessa o céu.
  for (let i = 0; i < 900; i++) {
    const angulo = sortear(0, VOLTA)
    const raio = 8 + sortear(-0.9, 0.9)
    const ponto = new Vector3(
      Math.cos(angulo) * raio,
      1.6 + Math.cos(angulo) * 2.4 + sortear(-0.15, 0.15),
      -8 + Math.sin(angulo) * raio * 0.35,
    )
    const acesa = sortear() > 0.85
    const cor = misturar(SOLO, ESTRELA, sortear())
    molde.adicionar(ponto, new Vector3(0, 0.5, 1), cor, {
      brilho: acesa ? 0.9 : 0,
      balanco: 0.06,
      fase: angulo * 3,
    })
  }

  return molde
}
