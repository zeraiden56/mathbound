# Mathbound: Arena das Equações

Jogo educacional estático de matemática compatível com GitHub Pages e com o adapter `cecil-game-adapter@1` da plataforma CECIL.

## Como jogar

Abra `index.html`, clique em **Começar a jornada** e escreva uma função, como `y = 0.5x + 1`. O plano cartesiano completo vai de -10 a 10 nos dois eixos e desenha a trajetória em tempo real. As fases são infinitas, os alvos são aleatórios e qualquer função válida pode ser usada. Equações mais complexas recebem bônus por grau, termos, operadores e agrupamentos.

## Desenvolvimento

O código-fonte está em `game.ts`; `game.js` é o arquivo compilado consumido diretamente pelo navegador.

```bash
npx tsc
```

Nenhum backend ou dependência em tempo de execução é necessário. Para publicar, ative o GitHub Pages na raiz do repositório e atualize `coverImageUrl` em `cecil-game.json` com o usuário/repositório reais.

## Integração CECIL

O jogo aceita `cecil:init` e emite `cecil:ready`, `cecil:progress` e uma única ocorrência de `cecil:complete`. Fora de um iframe, ele continua funcionando normalmente. O melhor nível fica salvo em `localStorage`.
