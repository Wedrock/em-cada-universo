import { assinatura, destinatario, type Universo } from '../conteudo'

interface ParteDaHistoriaProps {
  universo: Universo
  abertura: boolean
  final: boolean
}

export function ParteDaHistoria({ universo, abertura, final }: ParteDaHistoriaProps) {
  const Titulo = abertura ? 'h1' : 'h2'

  function handleVoltar() {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <section className={abertura || final ? 'parte destaque' : 'parte'}>
      <div className="texto">
        {destinatario && (abertura || final) && <p className="nome">Para {destinatario}</p>}
        <Titulo>{universo.nome}</Titulo>
        {universo.quemFala && (
          <p className="nome" style={{ color: universo.corDaFala }}>
            {universo.quemFala}
          </p>
        )}
        <p>{universo.frase}</p>
        {final && assinatura && <p className="nome">{assinatura}</p>}
        {final && <button onClick={handleVoltar}>Atravessar de novo</button>}
      </div>
    </section>
  )
}
