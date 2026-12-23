import { CenaDoBuque } from './componentes/CenaDoBuque'
import { PainelDeCodigo } from './componentes/PainelDeCodigo'
import { ParteDaHistoria } from './componentes/ParteDaHistoria'
import { universos } from './conteudo'
import { useParteAtual } from './progresso'

export function App() {
  const parteAtual = useParteAtual(universos.length)
  const { arquivo, codigo } = universos[parteAtual]

  return (
    <>
      <CenaDoBuque />
      <main>
        {universos.map((universo, indice) => (
          <ParteDaHistoria
            key={universo.arquivo}
            universo={universo}
            abertura={indice === 0}
            final={indice === universos.length - 1}
          />
        ))}
      </main>
      <PainelDeCodigo key={arquivo} arquivo={arquivo} codigo={codigo} />
    </>
  )
}
