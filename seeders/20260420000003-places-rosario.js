'use strict';
// lugares reales de Rosario, Santa Fe, con coordenadas tomadas de OpenStreetMap y Wikipedia
// datos de mapa © colaboradores de OpenStreetMap (ODbL); las fotos son de Wikimedia Commons con sus licencias
// el rating arranca vacío: se calcula a partir de las recomendaciones de los usuarios

// lugares que ya no se muestran (no se pudo verificar su ubicación): si existen en la base, se borran
const RETIRED_PLACES = ["Café de la Ópera"];

const PLACES = [
  {
    "name": "Monumento a la Bandera",
    "category": "Museos",
    "description": "Imponente monumento nacional sobre la costanera del río Paraná, en el sitio donde Manuel Belgrano izó la bandera argentina por primera vez. Vista panorámica inigualable.",
    "location": "Santa Fe 581 (Parque Nacional a la Bandera), Rosario",
    "latitude": -32.947593,
    "longitude": -60.630816,
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/Monumento_Hist%C3%B3rico_Nacional_a_la_Bandera_001.jpg?width=900"
  },
  {
    "name": "Costanera Central Rosario",
    "category": "Parques",
    "description": "El paseo ribereño más largo de Argentina. Playas urbanas sobre el Paraná, senderos para correr, food trucks y espectaculares atardeceres frente al río.",
    "location": "Costanera central, a la altura de calle Santa Fe, Rosario",
    "latitude": -32.946967,
    "longitude": -60.631285,
    "image": "https://images.unsplash.com/photo-1501854140801-50d01698950b?w=1600&q=90"
  },
  {
    "name": "Bar El Cairo",
    "category": "Bares",
    "description": "El bar de Ernesto \"Che\" Guevara y Roberto Fontanarrosa. Ambiente porteño clásico, billar histórico y los mejores vermuts de Rosario desde 1943.",
    "location": "Sarmiento y Santa Fe, Rosario",
    "latitude": -32.944989,
    "longitude": -60.637966,
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/Bar_El_Cairo%2C_Rosario_2018.jpg?width=900"
  },
  {
    "name": "Mercado del Patio",
    "category": "Restaurantes",
    "description": "Mercado gourmet en el histórico Pasaje Juramento. Productores locales, quesos artesanales, vinos de autor y la mejor empanada rosarina.",
    "location": "Cafferata 729, Rosario",
    "latitude": -32.939901,
    "longitude": -60.66957,
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/Mercado_del_Patio_en_Rosario_2018.jpg?width=900"
  },
  {
    "name": "Parque Independencia",
    "category": "Parques",
    "description": "El pulmón verde de Rosario: 120 hectáreas con el Museo Histórico Provincial, el estadio Gigante de Arroyito, una laguna y rosaledas centenarias.",
    "location": "Bv. Oroño y Av. Pellegrini, Rosario",
    "latitude": -32.959155,
    "longitude": -60.66001,
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/Parque_Independencia%2C_Rosario_01.jpg?width=900"
  },
  {
    "name": "Museo Castagnino",
    "category": "Museos",
    "description": "El principal museo de bellas artes de la ciudad. Colección permanente con obras de Berni, Quinquela Martín y artistas europeos del siglo XIX en un palacio neoclásico.",
    "location": "Av. Carlos Pellegrini 2202, Rosario",
    "latitude": -32.953874,
    "longitude": -60.656591,
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/MuseoCastagnino.jpg?width=900"
  },
  {
    "name": "Puerto Norte — Distrito Portuario",
    "category": "Tiendas",
    "description": "El barrio más moderno de Rosario, sobre las antiguas instalaciones portuarias. Torres de vidrio, restaurantes de autor y vistas al Paraná desde las terrazas.",
    "location": "Puerto Norte, Rosario",
    "latitude": -32.928042,
    "longitude": -60.660825,
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/J30_869_Rosario.jpg?width=900"
  },
  {
    "name": "La Estancia Parrilla",
    "category": "Restaurantes",
    "description": "El asado rosarino en su máxima expresión. Cortes premium de Angus a las brasas, chimichurri de la casa y bodega con más de 200 etiquetas argentinas.",
    "location": "Av. Carlos Pellegrini, Paseo Pellegrini, Rosario",
    "latitude": -32.956019,
    "longitude": -60.646558,
    "image": "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1600&q=90"
  },
  {
    "name": "Hotel Pullman Rosario",
    "category": "Hoteles",
    "description": "El hotel de lujo más emblemático del centro. Piscina en el piso 11 con vista al Paraná, spa de clase mundial y el restaurante Brasa & Co.",
    "location": "Av. Battle y Ordóñez, Rosario",
    "latitude": -33.009928,
    "longitude": -60.662464,
    "image": "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1600&q=90"
  },
  {
    "name": "Teatro El Círculo",
    "category": "Entretenimiento",
    "description": "El teatro lírico más importante del interior de Argentina. Inaugurado en 1904, su arquitectura italianizante y su acústica excepcional lo hacen único en Sudamérica.",
    "location": "Laprida 1223, Rosario",
    "latitude": -32.952582,
    "longitude": -60.635069,
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/Teatro_El_C%C3%ADrculo_1.jpg?width=900"
  },
  {
    "name": "Complejo Astronómico Municipal",
    "category": "Museos",
    "description": "El segundo observatorio más importante de Argentina. Noches de astronomía con el telescopio Zeiss, planetario digital y vistas del skyline rosarino desde la cúpula.",
    "location": "Diario La Capital 1602 (Parque Urquiza), Rosario",
    "latitude": -32.959294,
    "longitude": -60.623358,
    "image": "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=1600&q=90"
  },
  {
    "name": "Museo de Arte Contemporáneo de Rosario (MACRo)",
    "category": "Museos",
    "description": "Museo de arte contemporáneo instalado en un antiguo silo junto al río Paraná, en el cruce con Bv. Oroño. Depende del Museo Castagnino.",
    "location": "Av. de la Costa Estanislao López 2250, Rosario",
    "latitude": -32.930182,
    "longitude": -60.650642,
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/Fachada_macro.jpg?width=900"
  },
  {
    "name": "Museo Histórico Provincial Dr. Julio Marc",
    "category": "Museos",
    "description": "Museo con muestras de arte colonial hispanoamericano, numismática, objetos precolombinos, armas antiguas e historia nacional y local.",
    "location": "Av. del Museo 1858, Rosario",
    "latitude": -32.956669,
    "longitude": -60.659848,
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/Museo_Historico_Provincial_Dr._Julio_Marc.jpg?width=900"
  },
  {
    "name": "Museo de la Ciudad Wladimir Mikielievich",
    "category": "Museos",
    "description": "Museo municipal creado en 1981, ubicado en una esquina del Parque de la Independencia.",
    "location": "Bv. Oroño 2361, Rosario",
    "latitude": -32.962192,
    "longitude": -60.657066,
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/Museo_de_la_Ciudad_Wladimir_%282%29.jpg?width=900"
  },
  {
    "name": "Museo de Arte Decorativo Firma y Odilo Estévez",
    "category": "Museos",
    "description": "Antigua residencia de la familia Estévez, donada a la Municipalidad con su mobiliario y colecciones de arte, y convertida en museo.",
    "location": "San Lorenzo 753, Rosario",
    "latitude": -32.946498,
    "longitude": -60.632977,
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/Museo_Municipal_de_Arte_Decorativo_Firma_y_Odilo_Est%C3%A9vez.jpg?width=900"
  },
  {
    "name": "Museo de la Memoria",
    "category": "Museos",
    "description": "Museo municipal que trata sobre la violencia política y el terrorismo de Estado en Argentina en las décadas de 1970 y 1980.",
    "location": "Córdoba 2019, Rosario",
    "latitude": -32.944278,
    "longitude": -60.65101,
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/Museo_de_la_Memoria_de_Rosario_01.JPG?width=900"
  },
  {
    "name": "Museo del Paraná y las Islas",
    "category": "Museos",
    "description": "Museo sobre el río Paraná y sus islas, en la zona de la costa central de Rosario. Según OpenStreetMap abre sábados, domingos y feriados por la tarde.",
    "location": "Raúl Domínguez 300, Rosario",
    "latitude": -32.949556,
    "longitude": -60.626199,
    "image": null
  },
  {
    "name": "Museo Provincial de Ciencias Naturales Dr. Ángel Gallardo",
    "category": "Museos",
    "description": "Museo de historia natural especializado en biología, fundado en 1945 por Pascual Maciá. Depende del Ministerio de Cultura de Santa Fe.",
    "location": "San Lorenzo 1951, Rosario",
    "latitude": -32.942238,
    "longitude": -60.649299,
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/Museo_%C3%81ngel_Gallardo.jpg?width=900"
  },
  {
    "name": "Parque Urquiza",
    "category": "Parques",
    "description": "Parque urbano público de Rosario donde están el Complejo Astronómico Municipal y el Anfiteatro Municipal Humberto de Nito.",
    "location": "Av. Belgrano y Diario La Capital, Rosario",
    "latitude": -32.957242,
    "longitude": -60.62354,
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/Urquiza_Park_%28Rosario%29.jpg?width=900"
  },
  {
    "name": "Parque de España",
    "category": "Parques",
    "description": "Complejo urbanístico en la ribera del Paraná, cerca del centro histórico, que incluye el parque, un centro cultural de la AECID y un colegio.",
    "location": "Sobre la ribera del Paraná, Rosario",
    "latitude": -32.93991,
    "longitude": -60.635165,
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/Espa%C3%B1a_Park_Rosario.jpg?width=900"
  },
  {
    "name": "Parque Alem",
    "category": "Parques",
    "description": "Parque público al norte de la ciudad, cerca del río Paraná, desde donde se pueden ver las islas. Su inauguración data de 1939.",
    "location": "Zona norte, junto al río Paraná, Rosario",
    "latitude": -32.909624,
    "longitude": -60.678127,
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/Parque_Alem_2.jpg?width=900"
  },
  {
    "name": "Parque Scalabrini Ortiz",
    "category": "Parques",
    "description": "Parque público de la zona norte de Rosario, registrado como espacio verde en OpenStreetMap.",
    "location": "Zona norte, Rosario",
    "latitude": -32.930048,
    "longitude": -60.667677,
    "image": null
  },
  {
    "name": "Parque Sunchales",
    "category": "Parques",
    "description": "Parque de la ribera, en la zona de Puerto Norte, junto a la Av. de la Costa Estanislao López.",
    "location": "Av. de la Costa Estanislao López, Puerto Norte, Rosario",
    "latitude": -32.928835,
    "longitude": -60.653363,
    "image": null
  },
  {
    "name": "Parque de las Colectividades",
    "category": "Parques",
    "description": "Parque público ubicado en la zona ribereña del centro de Rosario, sobre la costanera.",
    "location": "Zona costera de Rosario Centro, Rosario",
    "latitude": -32.932293,
    "longitude": -60.64675,
    "image": null
  },
  {
    "name": "Parque Hipólito Yrigoyen",
    "category": "Parques",
    "description": "Parque público de la zona sur de Rosario, con un polideportivo municipal en su interior.",
    "location": "Zona sur, Bv. 27 de Febrero, Rosario",
    "latitude": -32.970488,
    "longitude": -60.634626,
    "image": null
  },
  {
    "name": "Jardín Botánico de Rosario",
    "category": "Parques",
    "description": "Jardín botánico ubicado en el área del Parque de la Independencia.",
    "location": "Parque de la Independencia, Rosario",
    "latitude": -32.961877,
    "longitude": -60.657015,
    "image": null
  },
  {
    "name": "La Sede",
    "category": "Bares",
    "description": "Bar ubicado sobre la calle San Lorenzo, en pleno centro de Rosario.",
    "location": "San Lorenzo, Rosario Centro, Rosario",
    "latitude": -32.943577,
    "longitude": -60.640226,
    "image": null
  },
  {
    "name": "Antares Rosario",
    "category": "Bares",
    "description": "Cervecería (pub) sobre la Av. Carlos Pellegrini. Según OpenStreetMap atiende de 18:00 a 02:00.",
    "location": "Av. Carlos Pellegrini 1149, Rosario",
    "latitude": -32.957386,
    "longitude": -60.641555,
    "image": null
  },
  {
    "name": "El Gran Chopp",
    "category": "Bares",
    "description": "Cervecería céntrica sobre la calle San Lorenzo, con sitio web propio.",
    "location": "San Lorenzo, Rosario Centro, Rosario",
    "latitude": -32.946192,
    "longitude": -60.633263,
    "image": null
  },
  {
    "name": "Charles Cervecería",
    "category": "Bares",
    "description": "Cervecería (pub) ubicada sobre la calle San Juan, en la zona del Parque.",
    "location": "San Juan, Rosario",
    "latitude": -32.948507,
    "longitude": -60.649414,
    "image": null
  },
  {
    "name": "Bastet Cervecería",
    "category": "Bares",
    "description": "Cervecería (pub) ubicada sobre la calle Manuel Dorrego, en la zona de bares y restaurantes cercana al Parque.",
    "location": "Manuel Dorrego, Rosario",
    "latitude": -32.947647,
    "longitude": -60.649778,
    "image": null
  },
  {
    "name": "Cervecería Fluvial",
    "category": "Bares",
    "description": "Cervecería ubicada sobre la calle Gregorio Perdriel, cerca de la costanera. Según OpenStreetMap ofrece pizzas y pescado con papas.",
    "location": "Gregorio Perdriel, Rosario",
    "latitude": -32.949418,
    "longitude": -60.626348,
    "image": null
  },
  {
    "name": "Esplendor Savoy Rosario",
    "category": "Hoteles",
    "description": "Hotel boutique ubicado en la esquina de las calles San Lorenzo y San Martín, en el centro de Rosario.",
    "location": "San Lorenzo 1022, Rosario",
    "latitude": -32.944396,
    "longitude": -60.636368,
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/Hotel_Savoy_Rosario_%28postal_FR%29.jpg?width=900"
  },
  {
    "name": "Hotel Plaza Real",
    "category": "Hoteles",
    "description": "Hotel ubicado sobre la calle Santa Fe, en la zona céntrica de Rosario.",
    "location": "Santa Fe 1632, Rosario",
    "latitude": -32.943589,
    "longitude": -60.645233,
    "image": null
  },
  {
    "name": "Holiday Inn Rosario",
    "category": "Hoteles",
    "description": "Hotel de la cadena Holiday Inn ubicado en Manuel Dorrego 450.",
    "location": "Manuel Dorrego 450, Rosario",
    "latitude": -32.940439,
    "longitude": -60.648407,
    "image": null
  },
  {
    "name": "Solans Presidente",
    "category": "Hoteles",
    "description": "Hotel ubicado sobre la calle Corrientes, en el centro de Rosario.",
    "location": "Corrientes, Rosario Centro, Rosario",
    "latitude": -32.947178,
    "longitude": -60.642496,
    "image": null
  },
  {
    "name": "Hotel Libertador",
    "category": "Hoteles",
    "description": "Hotel ubicado en Corrientes 752, en el centro de Rosario.",
    "location": "Corrientes 752, Rosario",
    "latitude": -32.944986,
    "longitude": -60.642418,
    "image": null
  },
  {
    "name": "Hotel Embajador",
    "category": "Hoteles",
    "description": "Hotel ubicado sobre la calle Quintanilla, en la zona del Mercado del Patio.",
    "location": "Quintanilla, Rosario",
    "latitude": -32.938957,
    "longitude": -60.67137,
    "image": null
  },
  {
    "name": "Hotel Plaza",
    "category": "Hoteles",
    "description": "Hotel ubicado en el centro de Rosario, sobre la calle Barón de Mauá.",
    "location": "Barón de Mauá 1026, Rosario",
    "latitude": -32.94943,
    "longitude": -60.638299,
    "image": null
  },
  {
    "name": "Havanna Peatonal Córdoba",
    "category": "Cafeterías",
    "description": "Local de la cadena Havanna, conocida por sus alfajores, sobre la peatonal Córdoba.",
    "location": "Peatonal Córdoba, Rosario",
    "latitude": -32.945256,
    "longitude": -60.645222,
    "image": null
  },
  {
    "name": "Starbucks Peatonal Córdoba",
    "category": "Cafeterías",
    "description": "Sucursal de Starbucks en Córdoba 1643, sobre el Paseo del Siglo.",
    "location": "Córdoba 1643, Rosario",
    "latitude": -32.94519,
    "longitude": -60.645834,
    "image": null
  },
  {
    "name": "El Real - Mercado del Patio",
    "category": "Cafeterías",
    "description": "Cafetería dentro del Mercado del Patio. Según OpenStreetMap abre de martes a domingo de 9:00 a 22:00.",
    "location": "Ronda del Mercado, Mercado del Patio, Rosario",
    "latitude": -32.93995,
    "longitude": -60.669292,
    "image": null
  },
  {
    "name": "Moka - Casa de café",
    "category": "Cafeterías",
    "description": "Cafetería de especialidad ubicada en Santiago 994. Según OpenStreetMap atiende de lunes a viernes y los sábados por la mañana.",
    "location": "Santiago 994, Rosario",
    "latitude": -32.945611,
    "longitude": -60.656766,
    "image": null
  },
  {
    "name": "Altro Café",
    "category": "Cafeterías",
    "description": "Cafetería ubicada sobre la calle San Martín, en pleno centro de Rosario.",
    "location": "José de San Martín, Rosario Centro, Rosario",
    "latitude": -32.943468,
    "longitude": -60.635804,
    "image": null
  },
  {
    "name": "Alto Rosario Shopping",
    "category": "Tiendas",
    "description": "Centro comercial ubicado en Junín 501. Según OpenStreetMap abre todos los días de 10:00 a 22:00.",
    "location": "Junín 501, Rosario",
    "latitude": -32.927498,
    "longitude": -60.668394,
    "image": null
  },
  {
    "name": "Portal Rosario Shopping",
    "category": "Tiendas",
    "description": "Centro comercial ubicado en Av. Nansen 323, en la zona norte de la ciudad.",
    "location": "Av. Nansen 323, Rosario",
    "latitude": -32.910469,
    "longitude": -60.683307,
    "image": null
  },
  {
    "name": "Paseo del Siglo",
    "category": "Tiendas",
    "description": "Tramo de ocho cuadras de la calle Córdoba, en el microcentro histórico, con edificios patrimoniales y comercios.",
    "location": "Calle Córdoba, desde Bv. Oroño hasta Corrientes, Rosario",
    "latitude": -32.9449,
    "longitude": -60.647139,
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/Facultad_de_Derecho_Rosario_1.jpg?width=900"
  },
  {
    "name": "Galería del Paso",
    "category": "Tiendas",
    "description": "Galería comercial sobre la peatonal San Martín, en el centro de Rosario.",
    "location": "Peatonal San Martín, Rosario",
    "latitude": -32.947149,
    "longitude": -60.637707,
    "image": null
  },
  {
    "name": "Galería Libertad",
    "category": "Tiendas",
    "description": "Galería comercial ubicada en Bartolomé Mitre 857, en el centro de Rosario.",
    "location": "Bartolomé Mitre 857, Rosario",
    "latitude": -32.946906,
    "longitude": -60.639015,
    "image": null
  },
  {
    "name": "Peatonal Córdoba",
    "category": "Tiendas",
    "description": "Calle peatonal del centro de Rosario con locales comerciales, cafés y galerías.",
    "location": "Peatonal Córdoba, Rosario",
    "latitude": -32.946193,
    "longitude": -60.639476,
    "image": null
  },
  {
    "name": "Mercado de Pulgas del Bajo",
    "category": "Tiendas",
    "description": "Mercado de pulgas ubicado sobre la Av. Belgrano, en la zona del bajo, cerca del río.",
    "location": "Av. Manuel Belgrano, Rosario",
    "latitude": -32.94622,
    "longitude": -60.630772,
    "image": null
  },
  {
    "name": "Teatro Broadway",
    "category": "Entretenimiento",
    "description": "Teatro y cine del centro de Rosario, abierto desde 1927 y ligado a la vida cultural de la ciudad.",
    "location": "San Lorenzo 1223, Rosario",
    "latitude": -32.943958,
    "longitude": -60.639565,
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/Teatro_Broadway.jpg?width=900"
  },
  {
    "name": "Teatro La Comedia",
    "category": "Entretenimiento",
    "description": "Teatro ubicado en Bartolomé Mitre 958, en el centro de Rosario.",
    "location": "Bartolomé Mitre 958, Rosario",
    "latitude": -32.948058,
    "longitude": -60.640207,
    "image": null
  },
  {
    "name": "Nuevo Monumental",
    "category": "Entretenimiento",
    "description": "Complejo de cines en pleno centro, en la intersección de las calles San Martín y San Luis.",
    "location": "Peatonal San Martín 993, Rosario",
    "latitude": -32.949105,
    "longitude": -60.636923,
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/Cine_Monumental%2C_Rosario.jpg?width=900"
  },
  {
    "name": "Showcase Rosario",
    "category": "Entretenimiento",
    "description": "Complejo de cines de la cadena Showcase, ubicado sobre Av. Central Argentino, cerca de Alto Rosario.",
    "location": "Av. Central Argentino, Rosario",
    "latitude": -32.928036,
    "longitude": -60.667853,
    "image": null
  },
  {
    "name": "Cinemark Portal Rosario",
    "category": "Entretenimiento",
    "description": "Cine de la cadena Cinemark dentro del Portal Rosario Shopping.",
    "location": "Av. Nansen 323, Rosario",
    "latitude": -32.910821,
    "longitude": -60.682956,
    "image": null
  },
  {
    "name": "Estadio Gigante de Arroyito",
    "category": "Entretenimiento",
    "description": "Estadio de Rosario Central, ubicado en la Av. Génova 640, en el barrio Lisandro de la Torre.",
    "location": "Av. Génova 640, Rosario",
    "latitude": -32.914029,
    "longitude": -60.674472,
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/2009_Argentina-Brasil_en_el_Gigante.jpg?width=900"
  },
  {
    "name": "Estadio Marcelo Bielsa",
    "category": "Entretenimiento",
    "description": "Estadio de Newell's Old Boys, conocido como el Coloso del Parque, dentro del Parque de la Independencia. Tiene capacidad para unos 39.000 espectadores.",
    "location": "Av. Daniel Infante, Parque de la Independencia, Rosario",
    "latitude": -32.956067,
    "longitude": -60.661413,
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/ColosoDelParque2026.jpg?width=900"
  },
  {
    "name": "Acuario del Río Paraná",
    "category": "Entretenimiento",
    "description": "Acuario público y centro científico y educativo ubicado en Rosario. Según OpenStreetMap abre de miércoles a domingo de 12:00 a 18:00.",
    "location": "Av. de los Trabajadores, zona norte, Rosario",
    "latitude": -32.911223,
    "longitude": -60.67507,
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/Acuario_del_R%C3%ADo_Paran%C3%A1%2C_Rosario_2019.jpg?width=900"
  },
  {
    "name": "Anfiteatro Municipal Humberto de Nito",
    "category": "Entretenimiento",
    "description": "Anfiteatro en el Parque Urquiza, réplica de un teatro griego con capacidad para 3.000 espectadores.",
    "location": "Parque Urquiza, Av. Belgrano, Rosario",
    "latitude": -32.957948,
    "longitude": -60.622405,
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/Anfiteatro_Municipal_Humberto_de_Nito_%282010%29.JPG?width=900"
  },
  {
    "name": "City Center Rosario",
    "category": "Entretenimiento",
    "description": "Centro de entretenimiento con casino y hotel, ubicado en el sur de la ciudad.",
    "location": "Av. Battle y Ordóñez, Rosario",
    "latitude": -33.011208,
    "longitude": -60.662484,
    "image": "https://commons.wikimedia.org/wiki/Special:FilePath/City_Center_Rosario_desde_Autopista_Panamericana.JPG?width=900"
  },
  {
    "name": "Parrilla La Huella",
    "category": "Restaurantes",
    "description": "Parrilla ubicada sobre la Av. Carlos Pellegrini, en el Paseo Pellegrini.",
    "location": "Av. Carlos Pellegrini, Paseo Pellegrini, Rosario",
    "latitude": -32.957024,
    "longitude": -60.643935,
    "image": null
  },
  {
    "name": "Los Inmortales",
    "category": "Restaurantes",
    "description": "Restaurante de pizzas ubicado sobre la calle 9 de Julio.",
    "location": "9 de Julio, Rosario",
    "latitude": -32.95104,
    "longitude": -60.656429,
    "image": null
  },
  {
    "name": "Maururu",
    "category": "Restaurantes",
    "description": "Restaurante ubicado sobre la calle Alvear, en la zona de Alberto Olmedo.",
    "location": "Alvear, Rosario",
    "latitude": -32.942282,
    "longitude": -60.654539,
    "image": null
  },
  {
    "name": "Ankara",
    "category": "Restaurantes",
    "description": "Restaurante ubicado sobre la calle Santiago, en la zona de Alberto Olmedo.",
    "location": "Santiago, Rosario",
    "latitude": -32.941986,
    "longitude": -60.655811,
    "image": null
  },
  {
    "name": "Rock&Feller's Oroño",
    "category": "Restaurantes",
    "description": "Restaurante temático musical con hamburguesas y comida americana, en Bv. Oroño 106.",
    "location": "Bv. Nicasio Oroño 106, Rosario",
    "latitude": -32.935694,
    "longitude": -60.651612,
    "image": null
  }
];

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const q = (name) => queryInterface.quoteIdentifier(name);
    const sequelize = queryInterface.sequelize;
    const now = new Date();

    const [categories] = await sequelize.query(`SELECT id, name FROM ${q('Categories')}`);
    const categoryId = Object.fromEntries(categories.map((c) => [c.name, c.id]));
    const [existing] = await sequelize.query(`SELECT name FROM ${q('Place_Products')}`);
    const existingNames = new Set(existing.map((p) => p.name));

    await queryInterface.bulkDelete('Place_Products', { name: RETIRED_PLACES });

    const missing = [];
    for (const place of PLACES) {
      const { category, ...data } = place;
      if (!categoryId[category]) throw new Error(`Falta la categoría "${category}": corré antes el seeder de categorías`);

      if (existingNames.has(place.name)) {
        // el seeder se puede correr varias veces: en los lugares que ya existen solo se corrigen ubicación y foto,
        // así no se pisan descripciones ni nada que haya cambiado el administrador
        const fix = { location: data.location, latitude: data.latitude, longitude: data.longitude, updatedAt: now };
        if (data.image) fix.image = data.image;
        await queryInterface.bulkUpdate('Place_Products', fix, { name: place.name });
      } else {
        missing.push({ ...data, categoryId: categoryId[category], createdAt: now, updatedAt: now });
      }
    }
    if (missing.length) await queryInterface.bulkInsert('Place_Products', missing);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('Place_Products', { name: PLACES.map((p) => p.name) });
  }
};

module.exports.PLACES = PLACES;
