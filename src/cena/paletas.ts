interface Paleta {
  ceu: string
  horizonte: string
  luz: string
  casal: [string, string]
}

// Uma paleta por parte do site, na mesma ordem de conteudo.ts.
export const paletas: Paleta[] = [
  { ceu: '#030308', horizonte: '#0d0a1c', luz: '#cfc4ff', casal: ['#ffd9a0', '#bfe9ff'] },
  { ceu: '#02101f', horizonte: '#0a5468', luz: '#8fe9ff', casal: ['#c8fff2', '#ffb0e4'] },
  { ceu: '#5a2850', horizonte: '#f08a48', luz: '#ffd694', casal: ['#fff6d6', '#ffe08a'] },
  { ceu: '#12082a', horizonte: '#7d3568', luz: '#ffd3e4', casal: ['#fff1e4', '#ff9cc4'] },
  { ceu: '#0c1a30', horizonte: '#3f7a86', luz: '#ffe2b0', casal: ['#ffe9c4', '#ffb3c1'] },
  { ceu: '#0f2140', horizonte: '#4c8fb8', luz: '#ffe6d8', casal: ['#ff9a7a', '#fff1e4'] },
  { ceu: '#060614', horizonte: '#262058', luz: '#c4bcff', casal: ['#ff9db0', '#ffd27a'] },
  { ceu: '#08061a', horizonte: '#3a1646', luz: '#ffd9c0', casal: ['#fff2cf', '#d9f4ff'] },
]
