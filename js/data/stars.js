// Estrelas conhecidas para comparação de tamanho. Valores aproximados:
// raios de supergigantes têm incerteza grande e mudam conforme novos estudos.
export const STARS = [
  { id: 'proxima', nome: 'Proxima Centauri', raio: 0.154, temp: 3042, dist: '4,24 anos-luz', tipo: 'Anã vermelha (M5.5V)',
    texto: 'A estrela mais próxima do Sol. Pequena e fria, invisível a olho nu, mas tem pelo menos um planeta na zona habitável.' },
  { id: 'sol', nome: 'Sol', raio: 1, temp: 5772, dist: '8,3 minutos-luz', tipo: 'Anã amarela (G2V)',
    texto: 'Nossa estrela. Uma estrela bem comum: há bilhões parecidas com ela só na Via Láctea.' },
  { id: 'alfacen', nome: 'Alfa Centauri A', raio: 1.22, temp: 5790, dist: '4,37 anos-luz', tipo: 'Anã amarela (G2V)',
    texto: 'Quase uma gêmea do Sol, parte do sistema estelar mais próximo. Visível do Brasil, ao lado do Cruzeiro do Sul.' },
  { id: 'sirius', nome: 'Sirius', raio: 1.71, temp: 9940, dist: '8,6 anos-luz', tipo: 'Estrela branca (A1V)',
    texto: 'A estrela mais brilhante do céu noturno. Tem uma companheira anã branca, Sirius B, do tamanho da Terra.' },
  { id: 'vega', nome: 'Vega', raio: 2.36, temp: 9600, dist: '25 anos-luz', tipo: 'Estrela branca (A0V)',
    texto: 'Gira tão rápido que é achatada nos polos. Daqui a 12 mil anos, será a estrela polar do norte.' },
  { id: 'arcturus', nome: 'Arcturus', raio: 25.4, temp: 4286, dist: '36,7 anos-luz', tipo: 'Gigante laranja (K1.5III)',
    texto: 'Uma estrela parecida com o Sol, mas já no fim da vida, inchada como gigante. Um retrato do futuro do Sol.' },
  { id: 'aldebaran', nome: 'Aldebarã', raio: 44, temp: 3900, dist: '65 anos-luz', tipo: 'Gigante laranja (K5III)',
    texto: 'O "olho" da constelação de Touro. A sonda Pioneer 10 está indo na direção dela e chega em uns 2 milhões de anos.' },
  { id: 'polaris', nome: 'Polaris', raio: 46, temp: 6000, dist: '~430 anos-luz', tipo: 'Supergigante amarela (F7Ib)',
    texto: 'A estrela polar do hemisfério norte, que fica quase parada no céu enquanto todas giram em volta dela.' },
  { id: 'rigel', nome: 'Rigel', raio: 79, temp: 12100, dist: '~860 anos-luz', tipo: 'Supergigante azul (B8Ia)',
    texto: 'O "pé" de Órion. Brilha cerca de 120 mil vezes mais que o Sol.' },
  { id: 'antares', nome: 'Antares', raio: 680, temp: 3660, dist: '~550 anos-luz', tipo: 'Supergigante vermelha (M1.5Iab)',
    texto: 'O coração do Escorpião, bem visível no céu de inverno do Brasil. No lugar do Sol, engoliria Marte.' },
  { id: 'betelgeuse', nome: 'Betelgeuse', raio: 764, temp: 3600, dist: '~550 anos-luz', tipo: 'Supergigante vermelha (M1-2Ia)',
    texto: 'O ombro de Órion. Vai explodir como supernova em algum momento dos próximos 100 mil anos e brilhar como a Lua cheia.' },
  { id: 'uyscuti', nome: 'UY Scuti', raio: 909, temp: 3365, dist: '~5.900 anos-luz', tipo: 'Supergigante vermelha (M4Ia)',
    texto: 'Uma das maiores estrelas conhecidas. Uma volta de avião em torno dela, a 900 km/h, levaria mais de 900 anos.' },
];

// Cor aproximada de corpo negro para uma temperatura (K).
export function starColor(t) {
  const k = t / 100;
  let r, g, b;
  if (k <= 66) { r = 255; g = 99.47 * Math.log(k) - 161.12; }
  else { r = 329.7 * Math.pow(k - 60, -0.1332); g = 288.12 * Math.pow(k - 60, -0.0755); }
  if (k >= 66) b = 255; else if (k <= 19) b = 0; else b = 138.52 * Math.log(k - 10) - 305.04;
  const c = (v) => Math.max(0, Math.min(255, Math.round(v)));
  return `rgb(${c(r)}, ${c(g)}, ${c(b)})`;
}
