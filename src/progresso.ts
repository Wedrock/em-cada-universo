import { useEffect, useState } from 'react'

// Cada parte ocupa 1.7 tela. O texto fica parado nos primeiros 0.7.
const TELAS_POR_PARTE = 1.7
const CENTRO_DA_PARTE = 0.35

export function lerProgresso() {
  const telas = window.scrollY / window.innerHeight
  return (telas - CENTRO_DA_PARTE) / TELAS_POR_PARTE
}

export function useParteAtual(quantidade: number) {
  const [parteAtual, setParteAtual] = useState(0)

  useEffect(() => {
    function handleRolagem() {
      const parte = Math.round(lerProgresso())
      setParteAtual(Math.min(quantidade - 1, Math.max(0, parte)))
    }

    handleRolagem()
    window.addEventListener('scroll', handleRolagem, { passive: true })
    return () => window.removeEventListener('scroll', handleRolagem)
  }, [quantidade])

  return parteAtual
}
