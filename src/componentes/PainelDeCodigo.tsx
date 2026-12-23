import { useEffect, useState } from 'react'

interface PainelDeCodigoProps {
  arquivo: string
  codigo: string
}

const LINHAS_VISIVEIS = 12
const PARTES_DO_CODIGO = /(\/\/.*|'[^']*'|\b(?:const|function|return|for|if|import|from|export|new|let|of|continue)\b|\b\d+(?:\.\d+)?\b)/

function descobrirTipo(trecho: string) {
  if (trecho.startsWith('//')) return 'comentario'
  if (trecho.startsWith("'")) return 'texto-do-codigo'
  if (/^\d/.test(trecho)) return 'numero'
  return 'palavra'
}

export function PainelDeCodigo({ arquivo, codigo }: PainelDeCodigoProps) {
  const [digitados, setDigitados] = useState(0)

  // Os imports ficam de fora para o painel já começar pelo desenho.
  const inicio = Math.max(0, codigo.indexOf('export function'))
  const linhas = codigo.slice(inicio, inicio + digitados).split('\n')
  const primeiraLinha = Math.max(0, linhas.length - LINHAS_VISIVEIS)
  const numeroInicial = codigo.slice(0, inicio).split('\n').length

  useEffect(() => {
    const total = codigo.length - inicio

    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDigitados(Math.min(500, total))
      return
    }

    const relogio = setInterval(() => {
      setDigitados((quantidade) => Math.min(quantidade + 2, total))
    }, 45)
    return () => clearInterval(relogio)
  }, [codigo, inicio])

  return (
    <aside className="painel" aria-hidden="true">
      <p>{arquivo}</p>
      <pre>
        {linhas.slice(primeiraLinha).map((linha, indice) => (
          <code key={primeiraLinha + indice}>
            <i>{numeroInicial + primeiraLinha + indice}</i>
            <span>
              {linha.split(PARTES_DO_CODIGO).map((trecho, posicao) =>
                posicao % 2 ? (
                  <b key={posicao} className={descobrirTipo(trecho)}>
                    {trecho}
                  </b>
                ) : (
                  trecho
                ),
              )}
            </span>
          </code>
        ))}
      </pre>
    </aside>
  )
}
