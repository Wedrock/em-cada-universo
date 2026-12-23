import { Color, Mesh, PlaneGeometry, ShaderMaterial } from 'three'

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 1.0, 1.0);
  }
`

const fragmentShader = /* glsl */ `
  uniform vec3 uCeu;
  uniform vec3 uHorizonte;
  uniform vec3 uLuz;
  uniform float uTempo;
  uniform float uProporcao;
  uniform float uCentro;
  varying vec2 vUv;

  float sortear(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float ruido(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(sortear(i), sortear(i + vec2(1.0, 0.0)), f.x),
      mix(sortear(i + vec2(0.0, 1.0)), sortear(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  void main() {
    vec2 p = vec2((vUv.x - 0.5) * uProporcao, vUv.y);
    vec3 cor = mix(uHorizonte, uCeu, smoothstep(0.3, 0.95, vUv.y));

    float nuvem = ruido(p * 3.0 + uTempo * 0.02) * 0.6 + ruido(p * 7.0 - uTempo * 0.03) * 0.4;
    cor += uHorizonte * (nuvem - 0.3) * 0.35;

    // Feixes de luz descem do canto, girando bem devagar.
    vec2 origem = vec2(-0.5 * uProporcao - 0.1, 1.25);
    float angulo = atan(p.y - origem.y, p.x - origem.x);
    float feixe = smoothstep(0.52, 0.9, ruido(vec2(angulo * 9.0 + uTempo * 0.05, 1.0)));
    cor += uLuz * feixe * 0.09 * (1.0 - smoothstep(0.2, 1.7, distance(p, origem)));

    vec2 centro = vec2((uCentro - 0.5) * uProporcao, 0.55);
    cor += uLuz * 0.1 * exp(-dot(p - centro, p - centro) * 7.0);

    vec2 grade = p * 60.0;
    float estrela = sortear(floor(grade));
    float ponto = 1.0 - smoothstep(0.0, 0.35, length(fract(grade) - 0.5));
    float pisca = 0.6 + 0.4 * sin(uTempo * 1.5 + estrela * 400.0);
    cor += step(0.982, estrela) * ponto * pisca * 0.7 * smoothstep(0.35, 0.8, vUv.y);

    gl_FragColor = vec4(clamp(cor, 0.0, 1.0), 1.0);
    #include <colorspace_fragment>
    gl_FragColor.rgb += (sortear(gl_FragCoord.xy) - 0.5) * 0.012;
  }
`

export function criarFundo() {
  const material = new ShaderMaterial({
    vertexShader,
    fragmentShader,
    depthWrite: false,
    depthTest: false,
    uniforms: {
      uCeu: { value: new Color() },
      uHorizonte: { value: new Color() },
      uLuz: { value: new Color() },
      uTempo: { value: 0 },
      uProporcao: { value: 1 },
      uCentro: { value: 0.5 },
    },
  })

  const fundo = new Mesh(new PlaneGeometry(2, 2), material)
  fundo.frustumCulled = false
  fundo.renderOrder = -10
  return fundo
}
