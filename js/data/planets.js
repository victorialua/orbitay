// Dados dos planetas do Sistema Solar.
// Elementos orbitais: JPL "Approximate Positions of the Planets" (válidos 1800–2050).
// [a (UA), e, I (°), L (°), ϖ long. periélio (°), Ω long. nodo (°)] e taxas por século.

// Textos com versão por idioma: {pt, en, es}. Rótulos de dados usam chaves de i18n-strings.js.
const T = (pt, en, es) => ({ pt, en, es });

export const SUN = {
  id: 'sol',
  nome: T('Sol', 'Sun', 'Sol'),
  tipo: T('Estrela anã amarela (G2V)', 'Yellow dwarf star (G2V)', 'Estrella enana amarilla (G2V)'),
  descricao: T(
    'A estrela no centro do nosso sistema. Concentra 99,86% de toda a massa do Sistema Solar e funde cerca de 600 milhões de toneladas de hidrogênio por segundo.',
    'The star at the center of our system. It holds 99.86% of all the mass in the Solar System and fuses about 600 million tonnes of hydrogen every second.',
    'La estrella en el centro de nuestro sistema. Concentra el 99,86 % de toda la masa del Sistema Solar y fusiona unos 600 millones de toneladas de hidrógeno por segundo.'),
  dados: [
    ['d.diameter', T('1.392.700 km', '1,392,700 km', '1.392.700 km')],
    ['d.mass', T('333.000 Terras', '333,000 Earths', '333.000 Tierras')],
    ['d.tempSurface', '5.500 °C'],
    ['d.tempCore', T('15 milhões °C', '15 million °C', '15 millones °C')],
    ['d.age', T('4,6 bilhões de anos', '4.6 billion years', '4.600 millones de años')],
    ['d.rotation', T('25 dias', '25 days', '25 días')],
  ],
  curiosidade: T(
    'A luz que você vê agora saiu da superfície do Sol há cerca de 8 minutos e 20 segundos, mas a energia dela pode ter levado mais de 100 mil anos para sair do núcleo.',
    'The light you see now left the surface of the Sun about 8 minutes and 20 seconds ago, but its energy may have taken more than 100,000 years to escape the core.',
    'La luz que ves ahora salió de la superficie del Sol hace unos 8 minutos y 20 segundos, pero su energía pudo tardar más de 100 mil años en salir del núcleo.'),
  cor: '#ffb347',
};

const ROCKY = T('Planeta rochoso', 'Rocky planet', 'Planeta rocoso');
const GAS = T('Gigante gasoso', 'Gas giant', 'Gigante gaseoso');
const ICE = T('Gigante de gelo', 'Ice giant', 'Gigante helado');
const days = (n, nEn = n) => T(`${n} dias`, `${nEn} days`, `${n} días`);
const years = (n, nEn = n) => T(`${n} anos`, `${nEn} years`, `${n} años`);
const known = (n) => T(`${n} conhecidas`, `${n} known`, `${n} conocidas`);

export const PLANETS = [
  {
    id: 'mercurio', nome: T('Mercúrio', 'Mercury', 'Mercurio'), tipo: ROCKY,
    raio: 0.38, cor: '#9c9590',
    textura: { tipo: 'rochoso', cores: ['#5f5a56', '#8d8680', '#b5aea6'] },
    elem: [0.38709927, 0.20563593, 7.00497902, 252.2503235, 77.45779628, 48.33076593],
    taxa: [0.00000037, 0.00001906, -0.00594749, 149472.67411175, 0.16047689, -0.12534081],
    inclinacaoEixo: 0.03,
    descricao: T(
      'O menor planeta e o mais próximo do Sol. Não tem atmosfera de verdade para segurar calor, então vai de 430 °C de dia a −180 °C à noite.',
      'The smallest planet and the closest to the Sun. It has no real atmosphere to hold heat, so it swings from 430 °C by day to −180 °C at night.',
      'El planeta más pequeño y el más cercano al Sol. No tiene una atmósfera real que retenga el calor, así que pasa de 430 °C de día a −180 °C de noche.'),
    dados: [
      ['d.diameter', T('4.879 km', '4,879 km', '4.879 km')],
      ['d.distSun', T('57,9 milhões km', '57.9 million km', '57,9 millones km')],
      ['d.gravity', T('3,7 m/s²', '3.7 m/s²', '3,7 m/s²')],
      ['d.day', T('176 dias terrestres', '176 Earth days', '176 días terrestres')],
      ['d.year', days(88)],
      ['d.temp', '−180 / 430 °C'],
      ['d.moons', '0'],
    ],
    curiosidade: T(
      'Um dia em Mercúrio (de um nascer do Sol ao outro) dura mais que dois anos mercurianos.',
      'One day on Mercury (from one sunrise to the next) lasts longer than two Mercurian years.',
      'Un día en Mercurio (de un amanecer al siguiente) dura más que dos años mercurianos.'),
  },
  {
    id: 'venus', nome: T('Vênus', 'Venus', 'Venus'), tipo: ROCKY,
    raio: 0.95, cor: '#e3c47f',
    textura: { tipo: 'nuvens', cores: ['#c9a25a', '#e8cf95', '#f4e3b8'] },
    elem: [0.72333566, 0.00677672, 3.39467605, 181.9790995, 131.60246718, 76.67984255],
    taxa: [0.0000039, -0.00004107, -0.0007889, 58517.81538729, 0.00268329, -0.27769418],
    inclinacaoEixo: 177.4,
    descricao: T(
      'O planeta mais quente, mesmo não sendo o mais próximo do Sol. A atmosfera densa de CO₂ cria um efeito estufa extremo e chove ácido sulfúrico.',
      'The hottest planet, even though it is not the closest to the Sun. Its thick CO₂ atmosphere creates an extreme greenhouse effect, and it rains sulfuric acid.',
      'El planeta más caliente, aunque no es el más cercano al Sol. Su densa atmósfera de CO₂ crea un efecto invernadero extremo y llueve ácido sulfúrico.'),
    dados: [
      ['d.diameter', T('12.104 km', '12,104 km', '12.104 km')],
      ['d.distSun', T('108,2 milhões km', '108.2 million km', '108,2 millones km')],
      ['d.gravity', T('8,9 m/s²', '8.9 m/s²', '8,9 m/s²')],
      ['d.day', T('243 dias terrestres', '243 Earth days', '243 días terrestres')],
      ['d.year', days(225)],
      ['d.temp', '465 °C'],
      ['d.moons', '0'],
    ],
    curiosidade: T(
      'Vênus gira ao contrário: lá, o Sol nasce no oeste e se põe no leste.',
      'Venus spins backwards: there, the Sun rises in the west and sets in the east.',
      'Venus gira al revés: allí el Sol sale por el oeste y se pone por el este.'),
  },
  {
    id: 'terra', nome: T('Terra', 'Earth', 'Tierra'), tipo: ROCKY,
    raio: 1, cor: '#4f8fd6',
    textura: { tipo: 'terra', url: 'https://cdn.jsdelivr.net/gh/mrdoob/three.js@r169/examples/textures/planets/earth_atmos_2048.jpg', cores: ['#1d4e89', '#3f7f4f', '#d9d2b0'] },
    elem: [1.00000261, 0.01671123, -0.00001531, 100.46457166, 102.93768193, 0],
    taxa: [0.00000562, -0.00004392, -0.01294668, 35999.37244981, 0.32327364, 0],
    inclinacaoEixo: 23.44,
    descricao: T(
      'Nossa casa, e o único lugar conhecido com vida. 71% da superfície é coberta por água, e o campo magnético nos protege do vento solar.',
      'Our home, and the only place known to have life. 71% of its surface is covered by water, and its magnetic field shields us from the solar wind.',
      'Nuestro hogar y el único lugar conocido con vida. El 71 % de la superficie está cubierta de agua y el campo magnético nos protege del viento solar.'),
    dados: [
      ['d.diameter', T('12.742 km', '12,742 km', '12.742 km')],
      ['d.distSun', T('149,6 milhões km (1 UA)', '149.6 million km (1 AU)', '149,6 millones km (1 UA)')],
      ['d.gravity', T('9,8 m/s²', '9.8 m/s²', '9,8 m/s²')],
      ['d.day', '23 h 56 min'],
      ['d.year', days('365,25', '365.25')],
      ['d.tempAvg', '15 °C'],
      ['d.moons', '1'],
    ],
    curiosidade: T(
      'A Terra viaja em volta do Sol a cerca de 107 mil km/h, sem você sentir nada.',
      'Earth travels around the Sun at about 107,000 km/h, and you feel none of it.',
      'La Tierra viaja alrededor del Sol a unos 107 mil km/h, sin que lo notes.'),
  },
  {
    id: 'marte', nome: T('Marte', 'Mars', 'Marte'), tipo: ROCKY,
    raio: 0.53, cor: '#c1440e',
    textura: { tipo: 'rochoso', cores: ['#7a2e12', '#b5512a', '#d98b5f'], polos: true },
    elem: [1.52371034, 0.0933941, 1.84969142, -4.55343205, -23.94362959, 49.55953891],
    taxa: [0.00001847, 0.00007882, -0.00813131, 19140.30268499, 0.44441088, -0.29257343],
    inclinacaoEixo: 25.19,
    descricao: T(
      'O planeta vermelho, cor que vem do óxido de ferro no solo. Tem o maior vulcão do Sistema Solar e sinais de que já teve rios e lagos.',
      'The red planet, a color that comes from iron oxide in its soil. It has the largest volcano in the Solar System and signs that it once had rivers and lakes.',
      'El planeta rojo, color que viene del óxido de hierro del suelo. Tiene el volcán más grande del Sistema Solar y señales de que alguna vez tuvo ríos y lagos.'),
    dados: [
      ['d.diameter', T('6.779 km', '6,779 km', '6.779 km')],
      ['d.distSun', T('227,9 milhões km', '227.9 million km', '227,9 millones km')],
      ['d.gravity', T('3,7 m/s²', '3.7 m/s²', '3,7 m/s²')],
      ['d.day', '24 h 37 min'],
      ['d.year', days(687)],
      ['d.tempAvg', '−63 °C'],
      ['d.moons', T('2 (Fobos e Deimos)', '2 (Phobos and Deimos)', '2 (Fobos y Deimos)')],
    ],
    curiosidade: T(
      'O Monte Olimpo tem cerca de 22 km de altura, quase três vezes o Everest.',
      'Olympus Mons is about 22 km tall, almost three times the height of Everest.',
      'El Monte Olimpo mide unos 22 km de altura, casi tres veces el Everest.'),
  },
  {
    id: 'jupiter', nome: T('Júpiter', 'Jupiter', 'Júpiter'), tipo: GAS,
    raio: 11.2, cor: '#d8b48a',
    textura: { tipo: 'gasoso', cores: ['#a8794f', '#d9b98f', '#efe0c4', '#b9875a', '#8a5a3a'], mancha: true },
    elem: [5.202887, 0.04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909],
    taxa: [-0.00011607, -0.00013253, -0.00183714, 3034.74612775, 0.21252668, 0.20469106],
    inclinacaoEixo: 3.13,
    descricao: T(
      'O maior planeta: cabem mais de 1.300 Terras dentro dele. A Grande Mancha Vermelha é uma tempestade maior que a Terra, ativa há séculos.',
      'The largest planet: more than 1,300 Earths would fit inside it. The Great Red Spot is a storm bigger than Earth that has raged for centuries.',
      'El planeta más grande: caben más de 1.300 Tierras dentro de él. La Gran Mancha Roja es una tormenta más grande que la Tierra, activa desde hace siglos.'),
    dados: [
      ['d.diameter', T('139.820 km', '139,820 km', '139.820 km')],
      ['d.distSun', T('778,5 milhões km', '778.5 million km', '778,5 millones km')],
      ['d.gravity', T('24,8 m/s²', '24.8 m/s²', '24,8 m/s²')],
      ['d.day', '9 h 56 min'],
      ['d.year', years('11,9', '11.9')],
      ['d.tempClouds', '−110 °C'],
      ['d.moons', known(97)],
    ],
    curiosidade: T(
      'Júpiter tem o dia mais curto do Sistema Solar: menos de 10 horas.',
      'Jupiter has the shortest day in the Solar System: under 10 hours.',
      'Júpiter tiene el día más corto del Sistema Solar: menos de 10 horas.'),
  },
  {
    id: 'saturno', nome: T('Saturno', 'Saturn', 'Saturno'), tipo: GAS,
    raio: 9.45, cor: '#e3cf9c',
    textura: { tipo: 'gasoso', cores: ['#c9ad78', '#e6d3a3', '#f1e6c6', '#bfa06a'] },
    aneis: true,
    elem: [9.53667594, 0.05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448],
    taxa: [-0.0012506, -0.00050991, 0.00193609, 1222.49362201, -0.41897216, -0.28867794],
    inclinacaoEixo: 26.73,
    descricao: T(
      'Famoso pelos anéis de gelo e rocha, que se estendem por 280 mil km mas têm, em média, só uns 10 metros de espessura.',
      'Famous for its rings of ice and rock, which stretch for 280,000 km but are, on average, only about 10 meters thick.',
      'Famoso por sus anillos de hielo y roca, que se extienden por 280 mil km pero tienen, en promedio, solo unos 10 metros de espesor.'),
    dados: [
      ['d.diameter', T('116.460 km', '116,460 km', '116.460 km')],
      ['d.distSun', T('1,43 bilhão km', '1.43 billion km', '1.430 millones km')],
      ['d.gravity', T('10,4 m/s²', '10.4 m/s²', '10,4 m/s²')],
      ['d.day', '10 h 34 min'],
      ['d.year', years('29,4', '29.4')],
      ['d.temp', '−140 °C'],
      ['d.moons', known(274)],
    ],
    curiosidade: T(
      'Saturno é menos denso que a água: numa banheira gigante, ele boiaria.',
      'Saturn is less dense than water: in a giant bathtub, it would float.',
      'Saturno es menos denso que el agua: en una bañera gigante, flotaría.'),
  },
  {
    id: 'urano', nome: T('Urano', 'Uranus', 'Urano'), tipo: ICE,
    raio: 4.0, cor: '#9fd9e6',
    textura: { tipo: 'gasoso', cores: ['#8fcfdc', '#a7e0ea', '#b8e8ef'], suave: true },
    elem: [19.18916464, 0.04725744, 0.77263783, 313.23810451, 170.9542763, 74.01692503],
    taxa: [-0.00196176, -0.00004397, -0.00242939, 428.48202785, 0.40805281, 0.04240589],
    inclinacaoEixo: 97.77,
    descricao: T(
      'Gira "deitado", com o eixo inclinado quase 98°. Provavelmente levou uma colisão gigante no passado. A cor vem do metano na atmosfera.',
      'It spins "on its side", with its axis tilted almost 98°, probably after a giant collision long ago. Its color comes from methane in the atmosphere.',
      'Gira "acostado", con el eje inclinado casi 98°. Probablemente sufrió una colisión gigante en el pasado. Su color viene del metano de la atmósfera.'),
    dados: [
      ['d.diameter', T('50.724 km', '50,724 km', '50.724 km')],
      ['d.distSun', T('2,87 bilhões km', '2.87 billion km', '2.870 millones km')],
      ['d.gravity', T('8,7 m/s²', '8.7 m/s²', '8,7 m/s²')],
      ['d.day', '17 h 14 min'],
      ['d.year', years(84)],
      ['d.temp', '−195 °C'],
      ['d.moons', known(29)],
    ],
    curiosidade: T(
      'Cada polo de Urano passa cerca de 42 anos seguidos no sol e depois 42 anos no escuro.',
      'Each pole of Uranus spends about 42 years in sunlight and then 42 years in darkness.',
      'Cada polo de Urano pasa unos 42 años seguidos al sol y luego 42 años a oscuras.'),
  },
  {
    id: 'netuno', nome: T('Netuno', 'Neptune', 'Neptuno'), tipo: ICE,
    raio: 3.88, cor: '#3f63d8',
    textura: { tipo: 'gasoso', cores: ['#2b4fbf', '#3f68d9', '#5b84e8', '#2a43a0'] },
    elem: [30.06992276, 0.00859048, 1.77004347, -55.12002969, 44.96476227, 131.78422574],
    taxa: [0.00026291, 0.00005105, 0.00035372, 218.45945325, -0.32241464, -0.01262724],
    inclinacaoEixo: 28.32,
    descricao: T(
      'O planeta mais distante, descoberto primeiro pela matemática e só depois no telescópio, em 1846. Tem os ventos mais rápidos do Sistema Solar.',
      'The most distant planet, found first by mathematics and only then through a telescope, in 1846. It has the fastest winds in the Solar System.',
      'El planeta más lejano, descubierto primero por las matemáticas y solo después en el telescopio, en 1846. Tiene los vientos más rápidos del Sistema Solar.'),
    dados: [
      ['d.diameter', T('49.244 km', '49,244 km', '49.244 km')],
      ['d.distSun', T('4,5 bilhões km', '4.5 billion km', '4.500 millones km')],
      ['d.gravity', T('11,2 m/s²', '11.2 m/s²', '11,2 m/s²')],
      ['d.day', '16 h 6 min'],
      ['d.year', years('164,8', '164.8')],
      ['d.temp', '−200 °C'],
      ['d.moons', known(16)],
    ],
    curiosidade: T(
      'Os ventos de Netuno passam de 2.000 km/h, mais rápido que a velocidade do som na Terra.',
      "Neptune's winds top 2,000 km/h, faster than the speed of sound on Earth.",
      'Los vientos de Neptuno superan los 2.000 km/h, más rápido que la velocidad del sonido en la Tierra.'),
  },
];

const RAD = Math.PI / 180;

// Posição heliocêntrica (UA) no plano da eclíptica, para uma data JS.
// Retorna {x, y, z} com z = "para cima" da eclíptica.
export function heliocentric(planet, date) {
  const T = (date.getTime() / 86400000 + 2440587.5 - 2451545.0) / 36525;
  const [a, e, I, L, wbar, node] = planet.elem.map((v, i) => v + planet.taxa[i] * T);
  const w = wbar - node;
  let M = ((L - wbar) % 360 + 540) % 360 - 180; // −180..180
  M *= RAD;
  let E = M + e * Math.sin(M);
  for (let i = 0; i < 8; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  const xp = a * (Math.cos(E) - e);
  const yp = a * Math.sqrt(1 - e * e) * Math.sin(E);
  return rotateOrbit(xp, yp, w * RAD, node * RAD, I * RAD);
}

// Pontos da órbita completa (UA), para desenhar a elipse.
export function orbitPoints(planet, date, n = 256) {
  const T = (date.getTime() / 86400000 + 2440587.5 - 2451545.0) / 36525;
  const [a, e, I, , wbar, node] = planet.elem.map((v, i) => v + planet.taxa[i] * T);
  const w = wbar - node;
  const pts = [];
  for (let k = 0; k <= n; k++) {
    const E = (k / n) * Math.PI * 2;
    const xp = a * (Math.cos(E) - e);
    const yp = a * Math.sqrt(1 - e * e) * Math.sin(E);
    pts.push(rotateOrbit(xp, yp, w * RAD, node * RAD, I * RAD));
  }
  return pts;
}

function rotateOrbit(xp, yp, w, O, I) {
  const cw = Math.cos(w), sw = Math.sin(w), cO = Math.cos(O), sO = Math.sin(O), cI = Math.cos(I), sI = Math.sin(I);
  return {
    x: (cw * cO - sw * sO * cI) * xp + (-sw * cO - cw * sO * cI) * yp,
    y: (cw * sO + sw * cO * cI) * xp + (-sw * sO + cw * cO * cI) * yp,
    z: sw * sI * xp + cw * sI * yp,
  };
}
