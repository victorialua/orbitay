# Orbitay

Site interativo sobre o universo, com dados ao vivo.

- **Sistema Solar 3D**: planetas nas posições reais do dia (elementos orbitais do JPL/NASA), controle de tempo e painel com informações de cada planeta.
- **ISS ao vivo**: globo 3D com a posição da Estação Espacial Internacional atualizada a cada 3 s, trajetória, dia/noite real, país sobrevoado, tripulação e distância até você.
- **Foto astronômica do dia** (NASA APOD), com navegação por data.
- **Asteroides próximos** da semana (NASA NeoWs), com gráfico de distância.
- **Estrelas**: comparação de tamanho com o Sol, de Proxima Centauri a UY Scuti.

## Rodar localmente

Não tem build: é HTML + JavaScript (módulos ES) + Three.js via CDN.

```bash
python3 -m http.server 8000
# abra http://localhost:8000
```

(Abrir o `index.html` direto pelo arquivo não funciona: módulos ES precisam de um servidor.)

## Chave da NASA

Em `js/config.js`. A `DEMO_KEY` funciona, mas tem limite baixo e é compartilhada.
Gere uma chave grátis em https://api.nasa.gov e troque lá.

## Estrutura

```
index.html
css/style.css
js/
  main.js           ponto de entrada
  config.js         chave da NASA
  solar-system.js   cena 3D do Sistema Solar
  iss-data.js       dados ao vivo da ISS (sem 3D)
  iss-globe.js      globo 3D da ISS
  nasa.js           APOD e asteroides
  stars.js          comparação de estrelas
  starfield.js      céu animado do topo
  textures.js       texturas procedurais dos planetas
  data/planets.js   dados e órbitas dos planetas
  data/stars.js     dados das estrelas
```

## Fontes de dados

- [NASA Open APIs](https://api.nasa.gov): APOD e NeoWs
- [JPL: posições aproximadas dos planetas](https://ssd.jpl.nasa.gov/planets/approx_pos.html)
- [Where the ISS at?](https://wheretheiss.at/w/developer): posição da ISS
- [corquaid/international-space-station-APIs](https://github.com/corquaid/international-space-station-APIs): tripulação
