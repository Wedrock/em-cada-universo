# Em cada universo

Um buquê de flores cósmicas em 3D, feito de pecinhas, que se monta enquanto a pessoa rola a tela e atravessa quatro universos: Brasa, Maré, Âmbar e Casa. O código que aparece sendo digitado é o do próprio site.

Em cada universo mora um guardião original, com um efeito próprio: a raposa Cinza, a baleia Bruma, a garça Aurora e a coruja Vigília.

Feito com React, TypeScript e Three.js.

## Rodar

```bash
npm install
npm run dev
```

`npm run build` gera um único arquivo, `dist/index.html`, pronto para hospedar.

## Personalizar

- **Nome, frases e mensagem final:** `src/conteudo.ts`
- **Cores de cada universo:** `src/cena/paletas.ts`
- **Formato das flores, do buquê e dos mundos:** `src/formas/`
- **Animação e câmera:** `src/cena/`
