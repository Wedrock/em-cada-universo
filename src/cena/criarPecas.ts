import {
  BoxGeometry,
  Color,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  ShaderMaterial,
  Vector3,
} from 'three'
import type { Molde } from '../formas/molde'

const vertexShader = /* glsl */ `
  attribute vec3 aDestino;
  attribute vec3 aNormal;
  attribute vec3 aCor;
  attribute vec3 aEfeito;
  attribute vec4 aSorteio;

  uniform float uMontagem;
  uniform float uTempo;
  uniform float uTamanho;
  uniform float uEspalhar;
  uniform vec3 uDirecao;

  varying vec3 vCor;
  varying vec3 vNormalDaForma;
  varying vec3 vNormalDaPeca;
  varying float vBrilho;
  varying float vDistancia;

  mat3 girar(float angulo) {
    float s = sin(angulo);
    float c = cos(angulo);
    return mat3(c, s, 0.0, -s, c, 0.0, 0.0, 0.0, 1.0) * mat3(1.0, 0.0, 0.0, 0.0, c, s, 0.0, -s, c);
  }

  void main() {
    // Cada peça sai em um momento diferente, das mais baixas para as mais altas.
    float atraso = aSorteio.w * 0.6;
    float t = clamp((uMontagem * 1.6 - atraso), 0.0, 1.0);
    float chegada = 1.0 - pow(1.0 - t, 3.0);
    float falta = 1.0 - chegada;

    vec3 destino = aDestino + uDirecao * aEfeito.y * sin(uTempo * 1.4 + aEfeito.z);
    vec3 origem = destino * 0.4 + (aSorteio.xyz - 0.5) * uEspalhar;
    vec3 ponto = mix(origem, destino, chegada);

    float giro = falta * 2.4;
    ponto.xz = mat2(cos(giro), sin(giro), -sin(giro), cos(giro)) * ponto.xz;

    float escala = uTamanho * 0.95 * smoothstep(0.0, 0.3, t);
    mat3 rotacao = girar(falta * (aSorteio.x * 14.0 + 2.0));
    vec4 noMundo = modelMatrix * vec4(ponto + rotacao * position * escala, 1.0);
    vec4 naCamera = viewMatrix * noMundo;

    vCor = aCor;
    vNormalDaForma = normalize(mat3(modelMatrix) * aNormal);
    vNormalDaPeca = normalize(mat3(modelMatrix) * (rotacao * normal));
    vBrilho = aEfeito.x * (0.85 + 0.15 * sin(uTempo * 2.0 + aSorteio.y * 6.28)) + falta * 0.5;
    vDistancia = -naCamera.z;

    gl_Position = projectionMatrix * naCamera;
  }
`

const fragmentShader = /* glsl */ `
  uniform vec3 uLuz;
  uniform vec3 uNevoa;
  uniform vec3 uTinta;
  uniform float uForcaDaNevoa;

  varying vec3 vCor;
  varying vec3 vNormalDaForma;
  varying vec3 vNormalDaPeca;
  varying float vBrilho;
  varying float vDistancia;

  void main() {
    vec3 direcaoDaLuz = normalize(vec3(-0.55, 0.75, 0.6));
    vec3 forma = vNormalDaForma.z < 0.0 ? -vNormalDaForma : vNormalDaForma;

    float luzDaForma = max(dot(forma, direcaoDaLuz), 0.0);
    float luzDaPeca = max(dot(vNormalDaPeca, direcaoDaLuz), 0.0);
    float claridade = 0.16 + luzDaForma * 0.75 + luzDaPeca * 0.35;

    vec3 cor = vCor * uTinta;
    vec3 final = cor * claridade * mix(vec3(1.0), uLuz, 0.45) + cor * vBrilho;
    float nevoa = 1.0 - exp(-pow(max(vDistancia - 7.0, 0.0) * uForcaDaNevoa, 1.4));
    gl_FragColor = vec4(clamp(mix(final, uNevoa, nevoa), 0.0, 1.0), 1.0);
    #include <colorspace_fragment>
  }
`

interface OpcoesDasPecas {
  espalhar?: number
  direcao?: Vector3
  nevoa?: number
}

export type Pecas = Mesh<InstancedBufferGeometry, ShaderMaterial>

// Todas as pecinhas de um molde viram um único desenho na placa de vídeo.
export function criarPecas(molde: Molde, opcoes: OpcoesDasPecas = {}): Pecas {
  const cubo = new BoxGeometry(1, 1, 1)
  const geometria = new InstancedBufferGeometry()
  geometria.index = cubo.index
  geometria.attributes.position = cubo.attributes.position
  geometria.attributes.normal = cubo.attributes.normal
  geometria.instanceCount = molde.quantidade

  const alturas = molde.posicoes.filter((_, indice) => indice % 3 === 1)
  const menorAltura = alturas.reduce((menor, altura) => Math.min(menor, altura), Infinity)
  const maiorAltura = alturas.reduce((maior, altura) => Math.max(maior, altura), -Infinity)
  const sorteio = alturas.flatMap((altura) => {
    const relativa = (altura - menorAltura) / (maiorAltura - menorAltura || 1)
    return [Math.random(), Math.random(), Math.random(), relativa * 0.7 + Math.random() * 0.3]
  })

  const criarAtributo = (valores: number[], tamanho: number) =>
    new InstancedBufferAttribute(new Float32Array(valores), tamanho)

  geometria.setAttribute('aDestino', criarAtributo(molde.posicoes, 3))
  geometria.setAttribute('aNormal', criarAtributo(molde.normais, 3))
  geometria.setAttribute('aCor', criarAtributo(molde.cores, 3))
  geometria.setAttribute('aEfeito', criarAtributo(molde.efeitos, 3))
  geometria.setAttribute('aSorteio', criarAtributo(sorteio, 4))

  const material = new ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: {
      uMontagem: { value: 1 },
      uTempo: { value: 0 },
      uTamanho: { value: molde.tamanho },
      uEspalhar: { value: opcoes.espalhar ?? 6 },
      uDirecao: { value: opcoes.direcao ?? new Vector3(0, 1, 0) },
      uForcaDaNevoa: { value: opcoes.nevoa ?? 0 },
      uLuz: { value: new Color() },
      uNevoa: { value: new Color() },
      uTinta: { value: new Color('#ffffff') },
    },
  })

  const pecas = new Mesh(geometria, material)
  // As posições reais só existem no shader, então o corte automático erraria.
  pecas.frustumCulled = false
  return pecas
}
