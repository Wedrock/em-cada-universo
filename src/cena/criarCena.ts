import {
  Color,
  Group,
  PerspectiveCamera,
  Scene,
  Vector3,
  WebGLRenderer,
  type Mesh,
  type ShaderMaterial,
} from 'three'
import { criarAmbar } from '../formas/ambar'
import { criarCaules, criarLaco, criarPapel } from '../formas/buque'
import { criarCasa } from '../formas/casa'
import { criarEspelhos } from '../formas/espelho'
import { criarFlores } from '../formas/flor'
import { criarPoeira } from '../formas/luzes'
import { criarLua } from '../formas/lua'
import { criarMare } from '../formas/mare'
import { limitar, suavizar } from '../formas/matematica'
import { criarMemorias } from '../formas/memorias'
import { criarCasal } from './criarCasal'
import { criarFenda } from './criarFenda'
import { criarFundo } from './criarFundo'
import { criarGuardioes } from './criarGuardioes'
import { criarPecas, type Pecas } from './criarPecas'
import { paletas } from './paletas'

const TAMANHO_DO_BUQUE = 0.042
const TAMANHO_DO_MUNDO = 0.13
const ULTIMA_PARTE = paletas.length - 1
// Papel, caules, flores e laço: em qual universo cada um se monta.
const MONTAGEM_DO_BUQUE = [1, 2, 3, 6]

function misturarPaletas(progresso: number, campo: 'ceu' | 'horizonte' | 'luz', alvo: Color) {
  const posicao = limitar(progresso, 0, paletas.length - 1)
  const atual = Math.floor(posicao)
  const proxima = Math.min(atual + 1, paletas.length - 1)
  const passagem = suavizar(0.3, 0.7, posicao - atual)
  alvo.set(paletas[atual][campo]).lerp(new Color(paletas[proxima][campo]), passagem)
}

export function criarCena(canvas: HTMLCanvasElement, lerProgresso: () => number) {
  const movimentoReduzido = matchMedia('(prefers-reduced-motion: reduce)').matches
  const renderizador = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  const cena = new Scene()
  const camera = new PerspectiveCamera(38, 1, 0.1, 60)

  const fundo = criarFundo()
  const fenda = criarFenda()
  const casal = criarCasal()
  const guardioes = criarGuardioes()
  const poeira = criarPecas(criarPoeira())
  fenda.position.z = -1.6

  const partesDoBuque = [
    criarPecas(criarPapel(TAMANHO_DO_BUQUE)),
    criarPecas(criarCaules(TAMANHO_DO_BUQUE)),
    criarPecas(criarFlores(TAMANHO_DO_BUQUE)),
    criarPecas(criarLaco(TAMANHO_DO_BUQUE), { direcao: new Vector3(0.5, 0.2, 1) }),
  ]
  const mundos = [criarMare, criarAmbar, criarLua, criarMemorias, criarEspelhos, criarCasa].map((criarMundo) =>
    criarPecas(criarMundo(TAMANHO_DO_MUNDO), { espalhar: 14, nevoa: 0.1 }),
  )
  const todasAsPecas: Pecas[] = [...partesDoBuque, ...mundos, ...guardioes.pecas, poeira]

  const buque = new Group()
  buque.add(...partesDoBuque)
  cena.add(fundo, fenda, casal.grupo, guardioes.grupo, poeira, buque, ...mundos)

  const ceu = new Color()
  const horizonte = new Color()
  const luz = new Color()
  let progresso = lerProgresso()
  let tempo = 0
  let ultimoInstante = performance.now()
  let distanciaDaCamera = 9
  let giroManual = 0
  let impulso = 0
  let arrastando = false
  let ultimoX = 0
  let quadro = 0
  let escalaFinal = 1

  function ajustarTamanho() {
    const largura = innerWidth
    const altura = innerHeight
    const emPe = largura / altura < 0.9

    renderizador.setPixelRatio(Math.min(devicePixelRatio, 1.75))
    renderizador.setSize(largura, altura, false)

    // No celular o buquê sobe; na tela larga ele abre espaço para o texto.
    const deslocamentoX = emPe ? 0 : -largura * 0.17
    const deslocamentoY = emPe ? altura * 0.1 : 0
    camera.aspect = largura / altura
    camera.setViewOffset(largura, altura, deslocamentoX, deslocamentoY, largura, altura)
    distanciaDaCamera = emPe ? Math.max(9.6, 4.9 / camera.aspect) : 8.4

    escalaFinal = emPe ? 0.74 : 1

    fundo.material.uniforms.uProporcao.value = camera.aspect
    fundo.material.uniforms.uCentro.value = emPe ? 0.5 : 0.67
  }

  function atualizarCores() {
    misturarPaletas(progresso, 'ceu', ceu)
    misturarPaletas(progresso, 'horizonte', horizonte)
    misturarPaletas(progresso, 'luz', luz)

    fundo.material.uniforms.uCeu.value.copy(ceu)
    fundo.material.uniforms.uHorizonte.value.copy(horizonte)
    fundo.material.uniforms.uLuz.value.copy(luz)
    poeira.material.uniforms.uTinta.value.copy(luz)
    todasAsPecas.forEach(({ material }) => {
      material.uniforms.uLuz.value.copy(luz)
      material.uniforms.uNevoa.value.copy(horizonte)
      material.uniforms.uTempo.value = tempo
    })
  }

  function montar(pecas: Pecas, montagem: number) {
    pecas.visible = montagem > 0.001
    pecas.material.uniforms.uMontagem.value = montagem
  }

  function animar(instante: number) {
    quadro = requestAnimationFrame(animar)
    const intervalo = Math.min((instante - ultimoInstante) / 1000, 0.05)
    ultimoInstante = instante
    tempo += movimentoReduzido ? 0 : intervalo
    progresso += (lerProgresso() - progresso) * (1 - Math.exp(-intervalo * 5))

    atualizarCores()
    partesDoBuque.forEach((parte, indice) => {
      montar(parte, limitar((progresso - MONTAGEM_DO_BUQUE[indice] + 0.5) / 0.55))
    })
    mundos.forEach((mundo, indice) => {
      const distancia = Math.abs(progresso - indice - 1)
      montar(mundo, 1 - suavizar(0.22, 0.6, distancia))
    })
    casal.atualizar(progresso, tempo)
    guardioes.atualizar(progresso, tempo, camera.aspect < 0.9)

    const final = suavizar(ULTIMA_PARTE - 0.6, ULTIMA_PARTE, progresso)
    const abertura = 1 - suavizar(0.2, 0.75, progresso)
    const entrada = movimentoReduzido ? 1 : suavizar(0.3, 2.6, tempo)
    fenda.visible = abertura + final > 0.001
    fenda.material.uniforms.uAbertura.value = abertura * entrada + final * 0.8
    fenda.material.uniforms.uTempo.value = tempo
    fenda.scale.setScalar(1 + final * 0.25)

    if (!arrastando) {
      giroManual += impulso
      impulso *= 0.94
    }
    buque.rotation.y = Math.sin(tempo * 0.35) * 0.55 + giroManual
    buque.scale.setScalar(0.66 + final * (escalaFinal - 0.66))
    buque.position.y = -0.75 + final * (escalaFinal < 1 ? 1.35 : 0.95)

    camera.position.set(Math.sin(tempo * 0.2) * 0.25, 0.25, distanciaDaCamera)
    camera.lookAt(0, 0, 0)
    renderizador.render(cena, camera)
  }

  function handleInicioDoArraste(evento: PointerEvent) {
    arrastando = true
    ultimoX = evento.clientX
  }

  function handleArraste(evento: PointerEvent) {
    if (!arrastando) return
    impulso = (evento.clientX - ultimoX) * 0.008
    giroManual += impulso
    ultimoX = evento.clientX
  }

  function handleFimDoArraste() {
    arrastando = false
  }

  ajustarTamanho()
  addEventListener('resize', ajustarTamanho)
  addEventListener('pointerdown', handleInicioDoArraste)
  addEventListener('pointermove', handleArraste)
  addEventListener('pointerup', handleFimDoArraste)
  addEventListener('pointercancel', handleFimDoArraste)
  quadro = requestAnimationFrame(animar)

  return function destruirCena() {
    cancelAnimationFrame(quadro)
    removeEventListener('resize', ajustarTamanho)
    removeEventListener('pointerdown', handleInicioDoArraste)
    removeEventListener('pointermove', handleArraste)
    removeEventListener('pointerup', handleFimDoArraste)
    removeEventListener('pointercancel', handleFimDoArraste)
    cena.traverse((objeto) => {
      const malha = objeto as Mesh<Pecas['geometry'], ShaderMaterial>
      malha.geometry?.dispose()
      malha.material?.dispose()
    })
    renderizador.dispose()
  }
}
