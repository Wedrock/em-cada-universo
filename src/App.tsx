import { CenaDoBuque } from './componentes/CenaDoBuque'
import { ParteDaHistoria } from './componentes/ParteDaHistoria'
import { universos } from './conteudo'

export function App() {
  return (
    <>
      <CenaDoBuque />
      <main>
        {universos.map((universo, indice) => (
          <ParteDaHistoria
            key={universo.nome}
            universo={universo}
            abertura={indice === 0}
            final={indice === universos.length - 1}
          />
        ))}
      </main>
    </>
  )
}
