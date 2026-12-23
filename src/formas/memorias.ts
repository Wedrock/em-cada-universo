import { Color, Vector3 } from 'three'
import { criarSorteio } from './matematica'
import { Molde, misturar } from './molde'

const GRAMA = new Color('#3f9a7a')
const GRAMA_ESCURA = new Color('#143f4c')
const MADEIRA = new Color('#8a5a44')
const FIO = new Color('#ffe9c4')
const PAPEL = new Color('#fffaf0')
const FLORZINHA = new Color('#ffd98a')
const FRENTE = new Vector3(0, 0, 1)

const DESENHOS = [
  ['.x.x.', 'xxxxx', 'xxxxx', '.xxx.', '..x..'],
  ['..x..', '.xxx.', 'xxxxx', '.xxx.', '..x..'],
  ['.....', '.x.x.', '.....', 'x...x', '.xxx.'],
]
const CORES_DAS_FOTOS = [
  ['#ffb3c1', '#e8435f'],
  ['#8fd6f2', '#ffc93c'],
  ['#ffd2a0', '#7a4bb0'],
]

// Uma foto tem moldura branca e um desenho: coração, estrela ou sorriso.
function criarFoto(molde: Molde, centro: Vector3, modelo: number, fase: number) {
  const passo = molde.tamanho
  const desenho = DESENHOS[modelo % 3]
  const [fundo, figura] = CORES_DAS_FOTOS[modelo % 3].map((cor) => new Color(cor))

  for (let coluna = -4; coluna <= 4; coluna++) {
    for (let linha = -5; linha <= 4; linha++) {
      const naImagem = Math.abs(coluna) < 4 && linha > -3 && linha < 4
      const pintado = desenho[3 - linha]?.[coluna + 2] === 'x'
      const cor = pintado ? figura : naImagem ? fundo : PAPEL
      const ponto = centro.clone().add(new Vector3(coluna * passo, linha * passo, 0))
      molde.adicionar(ponto, FRENTE, cor, { brilho: 0.25, balanco: 0.05, fase })
    }
  }
}

function alturaDoMorro(x: number, z: number) {
  return -2.75 + Math.sin(x * 0.45 + 1) * 0.3 + Math.cos(z * 0.5) * 0.25
}

// O universo das memórias: um campo com um varal cheio de fotos.
export function criarMemorias(tamanhoDaPeca: number) {
  const molde = new Molde(tamanhoDaPeca)
  const sortear = criarSorteio(505)

  for (let x = -13; x < 13; x += tamanhoDaPeca) {
    for (let z = -15; z < 3; z += tamanhoDaPeca) {
      const florida = sortear() > 0.985
      const cor = florida ? FLORZINHA : misturar(GRAMA_ESCURA, GRAMA, sortear(0.2, 0.8))
      const altura = alturaDoMorro(x, z) + (florida ? tamanhoDaPeca : 0)
      molde.adicionar(new Vector3(x, altura, z), new Vector3(0, 1, 0.3), cor, { brilho: florida ? 0.4 : 0 })
    }
  }

  const varais = [
    { y: 1.75, z: -4.2, fotos: 7 },
  ]
  varais.forEach(({ y, z, fotos }, varal) => {
    const metade = fotos * 0.85
    const alturaDoFio = (x: number) => y + (x / metade) ** 2 * 0.7

    for (let x = -metade; x <= metade; x += tamanhoDaPeca) {
      molde.adicionar(new Vector3(x, alturaDoFio(x), z), FRENTE, FIO, { brilho: 0.3 })
    }
    for (const lado of [-metade, metade]) {
      for (let altura = -2.9; altura < y + 0.9; altura += tamanhoDaPeca) {
        molde.adicionar(new Vector3(lado, altura, z), FRENTE, MADEIRA)
        molde.adicionar(new Vector3(lado + tamanhoDaPeca, altura, z), FRENTE, MADEIRA)
      }
    }
    for (let i = 0; i < fotos; i++) {
      const x = (i + 0.5 - fotos / 2) * 1.62
      criarFoto(molde, new Vector3(x, alturaDoFio(x) - 0.65, z + 0.13), i + varal, i)
    }
  })

  return molde
}

// Vaga-lumes sobem em volta do buquê, como lembranças acendendo.
export function criarVagaLumes() {
  const molde = new Molde(0.045)
  const cores = ['#fff3c4', '#ffd062', '#ffb3c1'].map((cor) => new Color(cor))
  for (let i = 0; i < 170; i++) {
    const angulo = i * 2.4
    const altura = (i * 0.377) % 1
    const raio = 1.1 + altura * 0.7 + ((i * 0.618) % 1) * 0.3
    const ponto = new Vector3(Math.cos(angulo) * raio, altura * 3.4 - 1.9, Math.sin(angulo) * raio)
    molde.adicionar(ponto, FRENTE, cores[i % 3], { brilho: 0.7, balanco: 0.18, fase: i })
  }
  return molde
}
