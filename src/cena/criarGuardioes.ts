import { Group } from 'three'
import { moldesDosGuardioes } from '../formas/guardioes'
import { suavizar } from '../formas/matematica'
import { criarPecas, type Pecas } from './criarPecas'

// Cada guardião aparece ao lado do buquê e solta seu efeito enquanto a frase aparece.
export function criarGuardioes() {
  const grupo = new Group()
  const guardioes = moldesDosGuardioes.map(({ criarCorpo, criarEfeito }) => ({
    corpo: criarPecas(criarCorpo(), { espalhar: 3 }),
    efeito: criarPecas(criarEfeito(), { espalhar: 4 }),
  }))
  guardioes.forEach(({ corpo, efeito }) => grupo.add(corpo, efeito))

  function moverEfeito(efeito: Pecas, indice: number, tempo: number) {
    const [bussola, coracoes, luas, fotos, espelho, constelacao] = [0, 1, 2, 3, 4, 5]
    if (indice === bussola) {
      efeito.position.set(0, 0, -1.4)
      efeito.rotation.z = Math.sin(tempo * 1.2) * 0.3
    }
    if (indice === coracoes) efeito.rotation.y = -tempo * 0.45
    if (indice === luas) efeito.rotation.y = tempo * 0.5
    if (indice === fotos) efeito.rotation.y = Math.sin(tempo * 0.4) * 0.5
    if (indice === espelho) {
      efeito.position.set(0, 0.95, -1.4)
      efeito.rotation.y = Math.sin(tempo * 0.7) * 0.12
    }
    if (indice === constelacao) {
      efeito.position.set(0, 0.2, -1.4)
      efeito.scale.setScalar(1 + 0.05 * Math.sin(tempo * 2.2))
    }
  }

  function atualizar(progresso: number, tempo: number, emPe: boolean) {
    guardioes.forEach(({ corpo, efeito }, indice) => {
      const distancia = Math.abs(progresso - indice - 1)
      const presenca = 1 - suavizar(0.22, 0.5, distancia)
      const fala = 1 - suavizar(0.12, 0.42, distancia)

      corpo.visible = presenca > 0.001
      corpo.material.uniforms.uMontagem.value = presenca
      corpo.scale.setScalar(emPe ? 0.78 : 1)
      corpo.position.set(emPe ? -0.95 : -1.32, (emPe ? 0.55 : 0.15) + Math.sin(tempo * 1.5) * 0.08, 0.9)
      corpo.rotation.y = 0.12 + Math.sin(tempo * 0.8) * 0.2
      corpo.rotation.z = Math.sin(tempo * 1.5 + 1) * 0.05

      efeito.visible = fala > 0.001
      efeito.material.uniforms.uMontagem.value = fala
      moverEfeito(efeito, indice, tempo)
    })
  }

  return { grupo, pecas: guardioes.flatMap(({ corpo, efeito }) => [corpo, efeito]), atualizar }
}
