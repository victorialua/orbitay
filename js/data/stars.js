// Estrelas conhecidas para comparação de tamanho. Valores aproximados:
// raios de supergigantes têm incerteza grande e mudam conforme novos estudos.
const T = (pt, en, es) => ({ pt, en, es });
const ly = (pt, en = pt) => T(`${pt} anos-luz`, `${en} light-years`, `${pt} años luz`);

export const STARS = [
  { id: 'proxima', nome: T('Proxima Centauri', 'Proxima Centauri', 'Próxima Centauri'), raio: 0.154, temp: 3042, dist: ly('4,24', '4.24'),
    tipo: T('Anã vermelha (M5.5V)', 'Red dwarf (M5.5V)', 'Enana roja (M5.5V)'),
    texto: T('A estrela mais próxima do Sol. Pequena e fria, invisível a olho nu, mas tem pelo menos um planeta na zona habitável.',
      'The closest star to the Sun. Small and cool, invisible to the naked eye, but it has at least one planet in its habitable zone.',
      'La estrella más cercana al Sol. Pequeña y fría, invisible a simple vista, pero tiene al menos un planeta en la zona habitable.') },
  { id: 'sol', nome: T('Sol', 'Sun', 'Sol'), raio: 1, temp: 5772, dist: T('8,3 minutos-luz', '8.3 light-minutes', '8,3 minutos luz'),
    tipo: T('Anã amarela (G2V)', 'Yellow dwarf (G2V)', 'Enana amarilla (G2V)'),
    texto: T('Nossa estrela. Uma estrela bem comum: há bilhões parecidas com ela só na Via Láctea.',
      'Our star. A very ordinary one: there are billions like it in the Milky Way alone.',
      'Nuestra estrella. Una estrella muy común: hay miles de millones parecidas solo en la Vía Láctea.') },
  { id: 'alfacen', nome: T('Alfa Centauri A', 'Alpha Centauri A', 'Alfa Centauri A'), raio: 1.22, temp: 5790, dist: ly('4,37', '4.37'),
    tipo: T('Anã amarela (G2V)', 'Yellow dwarf (G2V)', 'Enana amarilla (G2V)'),
    texto: T('Quase uma gêmea do Sol, parte do sistema estelar mais próximo. Visível do Brasil, ao lado do Cruzeiro do Sul.',
      "Almost a twin of the Sun, part of the nearest star system. Visible from the Southern Hemisphere, next to the Southern Cross.",
      'Casi una gemela del Sol, parte del sistema estelar más cercano. Visible desde el hemisferio sur, junto a la Cruz del Sur.') },
  { id: 'sirius', nome: T('Sirius', 'Sirius', 'Sirio'), raio: 1.71, temp: 9940, dist: ly('8,6', '8.6'),
    tipo: T('Estrela branca (A1V)', 'White star (A1V)', 'Estrella blanca (A1V)'),
    texto: T('A estrela mais brilhante do céu noturno. Tem uma companheira anã branca, Sirius B, do tamanho da Terra.',
      'The brightest star in the night sky. It has a white dwarf companion, Sirius B, about the size of Earth.',
      'La estrella más brillante del cielo nocturno. Tiene una compañera enana blanca, Sirio B, del tamaño de la Tierra.') },
  { id: 'vega', nome: T('Vega', 'Vega', 'Vega'), raio: 2.36, temp: 9600, dist: ly(25),
    tipo: T('Estrela branca (A0V)', 'White star (A0V)', 'Estrella blanca (A0V)'),
    texto: T('Gira tão rápido que é achatada nos polos. Daqui a 12 mil anos, será a estrela polar do norte.',
      'It spins so fast that it is flattened at the poles. In about 12,000 years it will be the northern pole star.',
      'Gira tan rápido que está achatada en los polos. Dentro de 12 mil años será la estrella polar del norte.') },
  { id: 'arcturus', nome: T('Arcturus', 'Arcturus', 'Arturo'), raio: 25.4, temp: 4286, dist: ly('36,7', '36.7'),
    tipo: T('Gigante laranja (K1.5III)', 'Orange giant (K1.5III)', 'Gigante naranja (K1.5III)'),
    texto: T('Uma estrela parecida com o Sol, mas já no fim da vida, inchada como gigante. Um retrato do futuro do Sol.',
      'A Sun-like star near the end of its life, swollen into a giant. A portrait of the Sun\'s future.',
      'Una estrella parecida al Sol, pero ya al final de su vida, hinchada como gigante. Un retrato del futuro del Sol.') },
  { id: 'aldebaran', nome: T('Aldebarã', 'Aldebaran', 'Aldebarán'), raio: 44, temp: 3900, dist: ly(65),
    tipo: T('Gigante laranja (K5III)', 'Orange giant (K5III)', 'Gigante naranja (K5III)'),
    texto: T('O "olho" da constelação de Touro. A sonda Pioneer 10 está indo na direção dela e chega em uns 2 milhões de anos.',
      'The "eye" of Taurus. The Pioneer 10 probe is heading its way and will get there in about 2 million years.',
      'El "ojo" de la constelación de Tauro. La sonda Pioneer 10 va hacia ella y llegará en unos 2 millones de años.') },
  { id: 'polaris', nome: T('Polaris', 'Polaris', 'Polaris'), raio: 46, temp: 6000, dist: ly('~430'),
    tipo: T('Supergigante amarela (F7Ib)', 'Yellow supergiant (F7Ib)', 'Supergigante amarilla (F7Ib)'),
    texto: T('A estrela polar do hemisfério norte, que fica quase parada no céu enquanto todas giram em volta dela.',
      'The northern pole star, which stays almost still in the sky while all the others turn around it.',
      'La estrella polar del hemisferio norte, que queda casi quieta en el cielo mientras todas giran a su alrededor.') },
  { id: 'rigel', nome: T('Rigel', 'Rigel', 'Rigel'), raio: 79, temp: 12100, dist: ly('~860'),
    tipo: T('Supergigante azul (B8Ia)', 'Blue supergiant (B8Ia)', 'Supergigante azul (B8Ia)'),
    texto: T('O "pé" de Órion. Brilha cerca de 120 mil vezes mais que o Sol.',
      "Orion's \"foot\". It shines about 120,000 times brighter than the Sun.",
      'El "pie" de Orión. Brilla unas 120 mil veces más que el Sol.') },
  { id: 'antares', nome: T('Antares', 'Antares', 'Antares'), raio: 680, temp: 3660, dist: ly('~550'),
    tipo: T('Supergigante vermelha (M1.5Iab)', 'Red supergiant (M1.5Iab)', 'Supergigante roja (M1.5Iab)'),
    texto: T('O coração do Escorpião, bem visível no céu de inverno do Brasil. No lugar do Sol, engoliria Marte.',
      'The heart of Scorpius. Placed where the Sun is, it would swallow Mars.',
      'El corazón del Escorpión. En el lugar del Sol, se tragaría Marte.') },
  { id: 'betelgeuse', nome: T('Betelgeuse', 'Betelgeuse', 'Betelgeuse'), raio: 764, temp: 3600, dist: ly('~550'),
    tipo: T('Supergigante vermelha (M1-2Ia)', 'Red supergiant (M1-2Ia)', 'Supergigante roja (M1-2Ia)'),
    texto: T('O ombro de Órion. Vai explodir como supernova em algum momento dos próximos 100 mil anos e brilhar como a Lua cheia.',
      "Orion's shoulder. It will explode as a supernova sometime in the next 100,000 years and shine as bright as the full Moon.",
      'El hombro de Orión. Explotará como supernova en algún momento de los próximos 100 mil años y brillará como la Luna llena.') },
  { id: 'uyscuti', nome: T('UY Scuti', 'UY Scuti', 'UY Scuti'), raio: 909, temp: 3365, dist: ly('~5.900', '~5,900'),
    tipo: T('Supergigante vermelha (M4Ia)', 'Red supergiant (M4Ia)', 'Supergigante roja (M4Ia)'),
    texto: T('Uma das maiores estrelas conhecidas. Uma volta de avião em torno dela, a 900 km/h, levaria mais de 900 anos.',
      'One of the largest known stars. Flying once around it by plane at 900 km/h would take more than 900 years.',
      'Una de las estrellas más grandes conocidas. Dar una vuelta en avión a su alrededor, a 900 km/h, llevaría más de 900 años.') },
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
