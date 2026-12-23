import { Group } from 'three'
import { limitar, suavizar } from '../formas/matematica'
import { criarCorpoDaLuz } from '../formas/luzes'
import { criarPecas } from './criarPecas'
import { paletas } from './paletas'

// Nas memórias e no espelho as luzes sobem para não cobrir a cena.
const UNIVERSOS_ALTOS = [4, 5]

// Duas luzes começam longe, se encontram no meio de cada universo e dançam juntas.
export function criarCasal() {
  const grupo = new Group()
  const corpos = paletas.map(({ casal }, universo) =>
    casal.map((cor) => criarPecas(criarCorpoDaLuz(universo, cor), { espalhar: 1.5 })),
  )
  corpos.flat().forEach((corpo) => grupo.add(corpo))

  function atualizar(progresso: number, tempo: number) {
    corpos.forEach((par, universo) => {
      const distanciaDoMeio = Math.abs(progresso - universo)
      const presenca = 1 - suavizar(0.3, 0.55, distanciaDoMeio)
      const saudade = suavizar(0.04, 0.5, distanciaDoMeio)
      const noFinal = universo === paletas.length - 1
      const naAbertura = universo === 0
      const raio = (noFinal ? 1.6 : naAbertura ? 1.15 : 0.42) + saudade * 1.5
      const angulo = tempo * (noFinal ? 0.5 : 0.9) * (1 - saudade * 0.5)

      par.forEach((corpo, indice) => {
        const lado = angulo + indice * Math.PI
        const altura = noFinal ? 0.7 : naAbertura ? 0 : UNIVERSOS_ALTOS.includes(universo) ? 2.2 : 1.75
        corpo.visible = presenca > 0
        corpo.position.set(
          Math.cos(lado) * raio,
          altura + Math.sin(tempo * 1.3 + indice * 2) * 0.12,
          0.4 + Math.sin(lado) * raio * (noFinal ? 1 : 0.2),
        )
        corpo.rotation.y = Math.sin(tempo + indice) * 0.5
        corpo.scale.setScalar(1.1)
        corpo.material.uniforms.uMontagem.value = limitar(presenca)
        corpo.material.uniforms.uTempo.value = tempo
      })
    })
  }

  return { grupo, atualizar }
}
