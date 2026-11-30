# Celestial Canvas

Protótipo web para traçar Órion e desenhar criações próprias sobre um mapa celeste simulado.

Com Node.js 22 ou superior, execute `node server.js` e abra [localhost:3000](http://localhost:3000) no navegador. Abra `index.html` diretamente para usar o mapa e a validação local sem iniciar o servidor.

- **Traçar Órion** verifica cada ligação contra o contorno de referência do aplicativo. Use a dica para revelar uma ligação que falta.
- **Desenho livre** aceita toque ou mouse. As criações nomeadas ficam no navegador e guardam cada ponto em ascensão reta e declinação aproximadas, em graus.
- **Mover céu** permite conferir se o desenho continua ancorado ao mapa.

Esta versão usa um mapa simulado e um catálogo pequeno. Em um navegador com acesso à câmera, use **Ligar câmera do céu** para usar a câmera traseira e desenhar com o indicador sobre a imagem. Faça uma pinça para iniciar o traço e abra os dedos para terminar. O detector roda no navegador. Para preparar o uso offline, abra o site com internet, ligue a câmera e teste a pinça. Depois ative o modo avião, reabra o mesmo endereço no mesmo navegador e confirme que a câmera, o gesto e o download funcionam. O cache depende do navegador e precisa ser preparado novamente se for apagado. Quando os sensores de movimento estão disponíveis, os traços da câmera acompanham a direção aproximada em que foram feitos durante a sessão. Os traços da câmera são temporários. Para guardar a criação, dê um nome à constelação e use **Baixar foto**. A imagem PNG reúne a câmera, os traços e o nome e é gerada no navegador. A identificação e o alinhamento fino por estrelas estão pendentes.

## API de validação

```bash
curl http://localhost:3000/api/constellations/orion/validate \
  -H 'Content-Type: application/json' \
  -d '{"edges":[["Mintaka","Alnilam"],["Saiph","Bellatrix"]]}'
```

A resposta contém as listas `correct`, `extra` e `missing`, além de `total`. A ordem das estrelas dentro de cada ligação é indiferente. A API ignora pares repetidos e retorna HTTP 400 para pares inválidos.
