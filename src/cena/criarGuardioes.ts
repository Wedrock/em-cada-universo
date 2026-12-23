import { Group } from 'three'
import { moldesDosGuardioes } from '../formas/guardioes'
import { suavizar } from '../formas/matematica'
import { criarPecas, type Pecas } from './criarPecas'

// Cada guardião aparece ao lado do buquê e solta seu efeito enquanto fala.
export function criarGuardioes() {
  const grupo = new Group()
  const guardioes = moldesDosGuardioes.map(({ criarCorpo, criarEfeito }) => ({
    corpo: criarPecas(criarCorpo(), { espalhar: 3 }),
    efeito: criarPecas(criarEfeito(), { espalhar: 4 }),
  }))
  guardioes.forEach(({ corpo, efeito }) => grupo.add(corpo, efeito))

  function moverEfeito(efeito: Pecas, indice: number, tempo: number) {
    const [espiral, ondas, folhas, constelacao] = [0, 1, 2, 3]
    if (indice === espiral) efeito.rotation.y = tempo * 1.1
    if (indice === ondas) efeito.scale.setScalar(0.85 + 0.2 * Math.sin(tempo * 1.6))
    if (indice === folhas) efeito.rotation.set(0.15, -tempo * 0.6, 0.12)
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
