// Cada parte ocupa 1.7 tela. O texto fica parado nos primeiros 0.7.
const TELAS_POR_PARTE = 1.7
const CENTRO_DA_PARTE = 0.35

export function lerProgresso() {
  const telas = window.scrollY / window.innerHeight
  return (telas - CENTRO_DA_PARTE) / TELAS_POR_PARTE
}
