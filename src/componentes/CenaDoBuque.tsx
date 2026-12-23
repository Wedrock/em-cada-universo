import { useEffect, useRef, useState } from 'react'

import { criarCena } from '../cena/criarCena'
import { lerProgresso } from '../progresso'

export function CenaDoBuque() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [semSuporte, setSemSuporte] = useState(false)

  useEffect(() => {
    if (!canvasRef.current) return

    try {
      return criarCena(canvasRef.current, lerProgresso)
    } catch (erro) {
      console.error(erro)
      setSemSuporte(true)
    }
  }, [])

  return (
    <>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="Buquê de flores cósmicas montado por pecinhas enquanto quatro universos passam"
      />
      {semSuporte && (
        <p className="aviso">Este navegador não conseguiu abrir a cena em 3D. Tente em outro.</p>
      )}
    </>
  )
}
