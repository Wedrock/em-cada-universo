import { AdditiveBlending, Mesh, PlaneGeometry, ShaderMaterial } from 'three'

const vertexShader = /* glsl */ `
  varying vec2 vPonto;
  void main() {
    vPonto = uv * 2.0 - 1.0;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const fragmentShader = /* glsl */ `
  uniform float uAbertura;
  uniform float uTempo;
  varying vec2 vPonto;

  float quebra(float y) {
    float dentes = abs(fract(y * 2.3) - 0.5) * 0.22 + abs(fract(y * 5.1 + 0.3) - 0.5) * 0.09;
    return dentes - 0.08;
  }

  vec3 corDoUniverso(float valor) {
    vec3 brasa = vec3(1.0, 0.12, 0.13);
    vec3 mare = vec3(0.05, 0.7, 0.7);
    vec3 ambar = vec3(1.0, 0.5, 0.08);
    vec3 casa = vec3(0.45, 0.25, 1.0);
    float fase = fract(valor) * 4.0;
    if (fase < 1.0) return mix(brasa, mare, fase);
    if (fase < 2.0) return mix(mare, ambar, fase - 1.0);
    if (fase < 3.0) return mix(ambar, casa, fase - 2.0);
    return mix(casa, brasa, fase - 3.0);
  }

  void main() {
    float altura = clamp(1.0 - abs(vPonto.y) / max(uAbertura * 0.95, 0.001), 0.0, 1.0);
    float distancia = abs(vPonto.x - quebra(vPonto.y));
    float largura = pow(altura, 1.3) * 0.2 * uAbertura + 0.001;

    float dentro = (1.0 - smoothstep(largura * 0.55, largura, distancia)) * step(0.001, altura);
    float borda = exp(-abs(distancia - largura) * 34.0) * smoothstep(0.0, 0.2, altura);
    float halo = exp(-max(distancia - largura, 0.0) * 7.0) * altura;

    vec3 cor = corDoUniverso(vPonto.y * 0.55 + distancia * 2.0 - uTempo * 0.06);
    vec3 final = cor * dentro * 0.6 + mix(cor, vec3(1.0), 0.35) * borda * 0.5 + cor * halo * 0.22;
    final *= 1.0 - smoothstep(0.7, 1.0, abs(vPonto.x));
    gl_FragColor = vec4(clamp(final * smoothstep(0.0, 0.1, uAbertura), 0.0, 0.9), 1.0);
    #include <colorspace_fragment>
  }
`

// A fenda é um raio de luz quebrado, com a cor dos quatro universos dentro.
export function criarFenda() {
  const material = new ShaderMaterial({
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: { uAbertura: { value: 0 }, uTempo: { value: 0 } },
  })

  return new Mesh(new PlaneGeometry(5, 6), material)
}
