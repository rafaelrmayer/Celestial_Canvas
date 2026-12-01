# Celestial Canvas

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https%3A%2F%2Fgithub.com%2Frafaelrmayer%2FCelestial_Canvas)

Protótipo web para traçar Órion e desenhar criações próprias sobre um mapa celeste simulado.

Com Node.js 22 ou superior, execute `node server.js` e abra [localhost:3000](http://localhost:3000) no navegador. Abra `index.html` diretamente para usar o mapa e a validação local sem iniciar o servidor.

- **Traçar Órion** verifica cada ligação contra o contorno de referência do aplicativo. Use a dica para revelar uma ligação que falta.
- **Desenho livre** aceita toque ou mouse. As criações nomeadas ficam no navegador e guardam cada ponto em ascensão reta e declinação aproximadas, em graus.
- **Mover céu** permite conferir se o desenho continua ancorado ao mapa.

Esta versão usa um mapa simulado e um catálogo pequeno. Em um navegador com acesso à câmera, use **Ligar câmera do céu** para usar a câmera traseira e desenhar com o indicador sobre a imagem. Faça uma pinça para iniciar o traço e abra os dedos para terminar. O detector roda no navegador. Para preparar o uso offline, abra o site com internet, ligue a câmera e teste a pinça. Depois ative o modo avião, reabra o mesmo endereço no mesmo navegador e confirme que a câmera, o gesto e o download funcionam. O cache depende do navegador e precisa ser preparado novamente se for apagado. Quando os sensores de movimento estão disponíveis, os traços da câmera acompanham a direção aproximada em que foram feitos durante a sessão. Os traços da câmera são temporários. Use **Tirar foto** abaixo do visor para baixar um PNG da câmera ou do mapa. A moldura tem prévia no visor e o título é opcional. A foto é gerada no navegador. A identificação e o alinhamento fino por estrelas estão pendentes.

## API de validação

```bash
curl http://localhost:3000/api/constellations/orion/validate \
  -H 'Content-Type: application/json' \
  -d '{"edges":[["Mintaka","Alnilam"],["Saiph","Bellatrix"]]}'
```

A resposta contém as listas `correct`, `extra` e `missing`, além de `total`. A ordem das estrelas dentro de cada ligação é indiferente. A API ignora pares repetidos e retorna HTTP 400 para pares inválidos.

## Catálogo e NASA

O catálogo inclui estrelas de magnitude aparente até 4,5. Os dados vêm do [HYG v4.1, David Nash / Astronexus](https://github.com/astronexus/HYG-Database/tree/main/hyg/CURRENT), sob [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). O recorte exclui o Sol, converte ascensão reta de horas para graus e arredonda as coordenadas J2000.

A localização é usada no próprio navegador para calcular azimute e altura aproximados. As coordenadas ficam salvas no navegador até o usuário limpá-las. A lista informa a posição em relação ao horizonte geométrico e independe de clima, iluminação e obstáculos.

A seção NASA consulta a [NASA Image and Video Library](https://api.nasa.gov/) quando há internet. Para posições de planetas, a página oferece acesso ao [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/app.html).

### Encontre sua estrela

Informe sua localização no catálogo e escolha **Encontrar** em uma estrela acima do horizonte. Ligue a câmera traseira, localize a estrela pela direção e altura, acione **Marcar na câmera** e toque na estrela na imagem. O marcador acompanha aproximadamente a direção em que foi colocado enquanto a câmera e os sensores estiverem ativos. A identificação é feita pelo usuário.

### Nomes sobre a câmera

Com localização e direção do aparelho, a câmera sobrepõe estrelas brilhantes acima do horizonte usando o catálogo local. As posições são aproximadas e podem ser ajustadas marcando manualmente uma estrela conhecida. O cálculo funciona com o catálogo em cache, sem identificar pontos luminosos no vídeo. É possível ocultar os nomes pelo botão no visor.

O botão **Constelações** mostra ou oculta os contornos simplificados de Órion, Cruzeiro do Sul e Escorpião. As linhas usam o catálogo local e aparecem nas regiões do céu que entram no visor. A opção de nomes das estrelas é independente.

O visor começa com estrelas de magnitude até 3,5. **Mais estrelas** amplia a projeção até magnitude 4,5. Os nomes das mais brilhantes têm prioridade quando os rótulos disputam espaço.
