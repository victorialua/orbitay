// Dados dos planetas do Sistema Solar.
// Elementos orbitais: JPL "Approximate Positions of the Planets" (válidos 1800–2050).
// [a (UA), e, I (°), L (°), ϖ long. periélio (°), Ω long. nodo (°)] e taxas por século.

export const SUN = {
  id: 'sol',
  nome: 'Sol',
  tipo: 'Estrela anã amarela (G2V)',
  descricao:
    'A estrela no centro do nosso sistema. Concentra 99,86% de toda a massa do Sistema Solar e funde cerca de 600 milhões de toneladas de hidrogênio por segundo.',
  dados: [
    ['Diâmetro', '1.392.700 km'],
    ['Massa', '333.000 Terras'],
    ['Temperatura da superfície', '5.500 °C'],
    ['Temperatura do núcleo', '15 milhões °C'],
    ['Idade', '4,6 bilhões de anos'],
    ['Rotação (equador)', '25 dias'],
  ],
  curiosidade:
    'A luz que você vê agora saiu da superfície do Sol há cerca de 8 minutos e 20 segundos, mas a energia dela pode ter levado mais de 100 mil anos para sair do núcleo.',
  cor: '#ffb347',
};

export const PLANETS = [
  {
    id: 'mercurio',
    nome: 'Mercúrio',
    tipo: 'Planeta rochoso',
    raio: 0.38,
    cor: '#9c9590',
    textura: { tipo: 'rochoso', cores: ['#5f5a56', '#8d8680', '#b5aea6'] },
    elem: [0.38709927, 0.20563593, 7.00497902, 252.2503235, 77.45779628, 48.33076593],
    taxa: [0.00000037, 0.00001906, -0.00594749, 149472.67411175, 0.16047689, -0.12534081],
    inclinacaoEixo: 0.03,
    descricao:
      'O menor planeta e o mais próximo do Sol. Não tem atmosfera de verdade para segurar calor, então vai de 430 °C de dia a −180 °C à noite.',
    dados: [
      ['Diâmetro', '4.879 km'],
      ['Distância do Sol', '57,9 milhões km'],
      ['Gravidade', '3,7 m/s²'],
      ['Duração do dia', '176 dias terrestres'],
      ['Duração do ano', '88 dias'],
      ['Temperatura', '−180 a 430 °C'],
      ['Luas', '0'],
    ],
    curiosidade: 'Um dia em Mercúrio (de um nascer do Sol ao outro) dura mais que dois anos mercurianos.',
  },
  {
    id: 'venus',
    nome: 'Vênus',
    tipo: 'Planeta rochoso',
    raio: 0.95,
    cor: '#e3c47f',
    textura: { tipo: 'nuvens', cores: ['#c9a25a', '#e8cf95', '#f4e3b8'] },
    elem: [0.72333566, 0.00677672, 3.39467605, 181.9790995, 131.60246718, 76.67984255],
    taxa: [0.0000039, -0.00004107, -0.0007889, 58517.81538729, 0.00268329, -0.27769418],
    inclinacaoEixo: 177.4,
    descricao:
      'O planeta mais quente, mesmo não sendo o mais próximo do Sol. A atmosfera densa de CO₂ cria um efeito estufa extremo e chove ácido sulfúrico.',
    dados: [
      ['Diâmetro', '12.104 km'],
      ['Distância do Sol', '108,2 milhões km'],
      ['Gravidade', '8,9 m/s²'],
      ['Duração do dia', '243 dias terrestres'],
      ['Duração do ano', '225 dias'],
      ['Temperatura', '465 °C'],
      ['Luas', '0'],
    ],
    curiosidade: 'Vênus gira ao contrário: lá, o Sol nasce no oeste e se põe no leste.',
  },
  {
    id: 'terra',
    nome: 'Terra',
    tipo: 'Planeta rochoso',
    raio: 1,
    cor: '#4f8fd6',
    textura: { tipo: 'terra', url: 'https://cdn.jsdelivr.net/gh/mrdoob/three.js@r169/examples/textures/planets/earth_atmos_2048.jpg', cores: ['#1d4e89', '#3f7f4f', '#d9d2b0'] },
    elem: [1.00000261, 0.01671123, -0.00001531, 100.46457166, 102.93768193, 0],
    taxa: [0.00000562, -0.00004392, -0.01294668, 35999.37244981, 0.32327364, 0],
    inclinacaoEixo: 23.44,
    descricao:
      'Nossa casa, e o único lugar conhecido com vida. 71% da superfície é coberta por água, e o campo magnético nos protege do vento solar.',
    dados: [
      ['Diâmetro', '12.742 km'],
      ['Distância do Sol', '149,6 milhões km (1 UA)'],
      ['Gravidade', '9,8 m/s²'],
      ['Duração do dia', '23 h 56 min'],
      ['Duração do ano', '365,25 dias'],
      ['Temperatura média', '15 °C'],
      ['Luas', '1'],
    ],
    curiosidade: 'A Terra viaja em volta do Sol a cerca de 107 mil km/h, sem você sentir nada.',
  },
  {
    id: 'marte',
    nome: 'Marte',
    tipo: 'Planeta rochoso',
    raio: 0.53,
    cor: '#c1440e',
    textura: { tipo: 'rochoso', cores: ['#7a2e12', '#b5512a', '#d98b5f'], polos: true },
    elem: [1.52371034, 0.0933941, 1.84969142, -4.55343205, -23.94362959, 49.55953891],
    taxa: [0.00001847, 0.00007882, -0.00813131, 19140.30268499, 0.44441088, -0.29257343],
    inclinacaoEixo: 25.19,
    descricao:
      'O planeta vermelho, cor que vem do óxido de ferro no solo. Tem o maior vulcão do Sistema Solar e sinais de que já teve rios e lagos.',
    dados: [
      ['Diâmetro', '6.779 km'],
      ['Distância do Sol', '227,9 milhões km'],
      ['Gravidade', '3,7 m/s²'],
      ['Duração do dia', '24 h 37 min'],
      ['Duração do ano', '687 dias'],
      ['Temperatura média', '−63 °C'],
      ['Luas', '2 (Fobos e Deimos)'],
    ],
    curiosidade: 'O Monte Olimpo tem cerca de 22 km de altura, quase três vezes o Everest.',
  },
  {
    id: 'jupiter',
    nome: 'Júpiter',
    tipo: 'Gigante gasoso',
    raio: 11.2,
    cor: '#d8b48a',
    textura: { tipo: 'gasoso', cores: ['#a8794f', '#d9b98f', '#efe0c4', '#b9875a', '#8a5a3a'], mancha: true },
    elem: [5.202887, 0.04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909],
    taxa: [-0.00011607, -0.00013253, -0.00183714, 3034.74612775, 0.21252668, 0.20469106],
    inclinacaoEixo: 3.13,
    descricao:
      'O maior planeta: cabem mais de 1.300 Terras dentro dele. A Grande Mancha Vermelha é uma tempestade maior que a Terra, ativa há séculos.',
    dados: [
      ['Diâmetro', '139.820 km'],
      ['Distância do Sol', '778,5 milhões km'],
      ['Gravidade', '24,8 m/s²'],
      ['Duração do dia', '9 h 56 min'],
      ['Duração do ano', '11,9 anos'],
      ['Temperatura (topo das nuvens)', '−110 °C'],
      ['Luas', '97 conhecidas'],
    ],
    curiosidade: 'Júpiter tem o dia mais curto do Sistema Solar: menos de 10 horas.',
  },
  {
    id: 'saturno',
    nome: 'Saturno',
    tipo: 'Gigante gasoso',
    raio: 9.45,
    cor: '#e3cf9c',
    textura: { tipo: 'gasoso', cores: ['#c9ad78', '#e6d3a3', '#f1e6c6', '#bfa06a'] },
    aneis: true,
    elem: [9.53667594, 0.05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448],
    taxa: [-0.0012506, -0.00050991, 0.00193609, 1222.49362201, -0.41897216, -0.28867794],
    inclinacaoEixo: 26.73,
    descricao:
      'Famoso pelos anéis de gelo e rocha, que se estendem por 280 mil km mas têm, em média, só uns 10 metros de espessura.',
    dados: [
      ['Diâmetro', '116.460 km'],
      ['Distância do Sol', '1,43 bilhão km'],
      ['Gravidade', '10,4 m/s²'],
      ['Duração do dia', '10 h 34 min'],
      ['Duração do ano', '29,4 anos'],
      ['Temperatura', '−140 °C'],
      ['Luas', '274 conhecidas'],
    ],
    curiosidade: 'Saturno é menos denso que a água: numa banheira gigante, ele boiaria.',
  },
  {
    id: 'urano',
    nome: 'Urano',
    tipo: 'Gigante de gelo',
    raio: 4.0,
    cor: '#9fd9e6',
    textura: { tipo: 'gasoso', cores: ['#8fcfdc', '#a7e0ea', '#b8e8ef'], suave: true },
    elem: [19.18916464, 0.04725744, 0.77263783, 313.23810451, 170.9542763, 74.01692503],
    taxa: [-0.00196176, -0.00004397, -0.00242939, 428.48202785, 0.40805281, 0.04240589],
    inclinacaoEixo: 97.77,
    descricao:
      'Gira "deitado", com o eixo inclinado quase 98°. Provavelmente levou uma colisão gigante no passado. A cor vem do metano na atmosfera.',
    dados: [
      ['Diâmetro', '50.724 km'],
      ['Distância do Sol', '2,87 bilhões km'],
      ['Gravidade', '8,7 m/s²'],
      ['Duração do dia', '17 h 14 min'],
      ['Duração do ano', '84 anos'],
      ['Temperatura', '−195 °C'],
      ['Luas', '29 conhecidas'],
    ],
    curiosidade: 'Cada polo de Urano passa cerca de 42 anos seguidos no sol e depois 42 anos no escuro.',
  },
  {
    id: 'netuno',
    nome: 'Netuno',
    tipo: 'Gigante de gelo',
    raio: 3.88,
    cor: '#3f63d8',
    textura: { tipo: 'gasoso', cores: ['#2b4fbf', '#3f68d9', '#5b84e8', '#2a43a0'] },
    elem: [30.06992276, 0.00859048, 1.77004347, -55.12002969, 44.96476227, 131.78422574],
    taxa: [0.00026291, 0.00005105, 0.00035372, 218.45945325, -0.32241464, -0.01262724],
    inclinacaoEixo: 28.32,
    descricao:
      'O planeta mais distante, descoberto primeiro pela matemática e só depois no telescópio, em 1846. Tem os ventos mais rápidos do Sistema Solar.',
    dados: [
      ['Diâmetro', '49.244 km'],
      ['Distância do Sol', '4,5 bilhões km'],
      ['Gravidade', '11,2 m/s²'],
      ['Duração do dia', '16 h 6 min'],
      ['Duração do ano', '164,8 anos'],
      ['Temperatura', '−200 °C'],
      ['Luas', '16 conhecidas'],
    ],
    curiosidade: 'Os ventos de Netuno passam de 2.000 km/h, mais rápido que a velocidade do som na Terra.',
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
