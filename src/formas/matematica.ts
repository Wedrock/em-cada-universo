export const VOLTA = Math.PI * 2

export function limitar(valor: number, minimo = 0, maximo = 1) {
  return Math.min(maximo, Math.max(minimo, valor))
}

export function suavizar(inicio: number, fim: number, valor: number) {
  const progresso = limitar((valor - inicio) / (fim - inicio))
  return progresso * progresso * (3 - 2 * progresso)
}

// Sorteio com semente: o buquê nasce igual em toda visita.
export function criarSorteio(semente: number) {
  let estado = semente

  return (minimo = 0, maximo = 1) => {
    estado = (estado + 0x6d2b79f5) | 0
    let mistura = Math.imul(estado ^ (estado >>> 15), 1 | estado)
    mistura = (mistura + Math.imul(mistura ^ (mistura >>> 7), 61 | mistura)) ^ mistura
    const sorteado = ((mistura ^ (mistura >>> 14)) >>> 0) / 4294967296
    return minimo + sorteado * (maximo - minimo)
  }
}
