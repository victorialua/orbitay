# Orbitay

Site interativo sobre o universo, com dados ao vivo.

- **Sistema Solar 3D**: planetas nas posições reais do dia (elementos orbitais do JPL/NASA), controle de tempo e painel com informações de cada planeta.
- **ISS ao vivo**: globo 3D com a posição da Estação Espacial Internacional atualizada a cada 3 s, trajetória, dia/noite real, país sobrevoado, tripulação e distância até você.
- **Lançamentos**: próximos lançamentos da SpaceX e de todas as agências (Launch Library 2), com contagem regressiva, link da transmissão, frota da SpaceX e lançamentos recentes.
- **Galeria da NASA**: acervo da NASA Image and Video Library com temas, busca e visualização em tela cheia.
- **Asteroides próximos** da semana (NASA NeoWs), com gráfico de distância.
- **Estrelas**: comparação de tamanho com o Sol, de Proxima Centauri a UY Scuti.
- **Universo** (`universo.html`): viagem em zoom contínuo da Terra até a borda do universo observável (17 paradas) e catálogo de galáxias com fotos da NASA.
- **Três idiomas**: português, inglês e espanhol (`js/i18n.js` e `js/i18n-strings.js`).

## Rodar localmente

Não tem build: é HTML + JavaScript (módulos ES) + Three.js via CDN.

```bash
python3 -m http.server 8000
# abra http://localhost:8000
```

(Abrir o `index.html` direto pelo arquivo não funciona: módulos ES precisam de um servidor.)

## Chave da NASA

Usada só pelos asteroides, em `js/config.js`. A `DEMO_KEY` funciona, mas tem limite baixo e é compartilhada.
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
  launches.js       lançamentos (SpaceX e outras agências)
  gallery.js        galeria da NASA
  nasa.js           asteroides
  util.js           funções compartilhadas (cache, escape de HTML)
  i18n.js           tradução (idioma atual, t(), L())
  i18n-strings.js   todos os textos da interface em PT/EN/ES
  journey.js        viagem de escala (página Universo)
  galaxies.js       catálogo de galáxias
  universe-main.js  ponto de entrada da página Universo
  data/universe.js  paradas da viagem e dados das galáxias
  stars.js          comparação de estrelas
  starfield.js      céu animado do topo
  textures.js       texturas procedurais dos planetas
  data/planets.js   dados e órbitas dos planetas
  data/stars.js     dados das estrelas
```

## Fontes de dados

- [NASA Open APIs](https://api.nasa.gov): NeoWs (asteroides)
- [NASA Image and Video Library](https://images.nasa.gov): galeria
- [Launch Library 2](https://thespacedevs.com/llapi): lançamentos (15 consultas/hora sem chave; o site guarda cache de 30 min)
- [JPL: posições aproximadas dos planetas](https://ssd.jpl.nasa.gov/planets/approx_pos.html)
- [Where the ISS at?](https://wheretheiss.at/w/developer): posição da ISS
- [NASA Exoplanet Archive](https://exoplanetarchive.ipac.caltech.edu): contagem de exoplanetas
- [corquaid/international-space-station-APIs](https://github.com/corquaid/international-space-station-APIs): tripulação
