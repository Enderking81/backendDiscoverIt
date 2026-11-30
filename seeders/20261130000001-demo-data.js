'use strict';
const bcrypt = require('bcryptjs');

// usuarios de prueba para mostrar la app funcionando: perfil, categorías preferidas, recomendaciones y favoritos
// todos tienen la misma contraseña de demostración (no es la del administrador)
const DEMO_PASSWORD = 'Demo1234';

const DEMO_USERS = [
  { nickname: 'lucia',     bio: 'Me encanta recorrer museos y tomar un café los domingos.',      location: 'Rosario, Santa Fe', prefs: ['Museos', 'Cafeterías', 'Parques'] },
  { nickname: 'martin',    bio: 'Fanático de los bares con música en vivo.',                      location: 'Rosario, Santa Fe', prefs: ['Bares', 'Entretenimiento'] },
  { nickname: 'sofia',     bio: 'Siempre buscando el mejor lugar para comer en Rosario.',         location: 'Funes, Santa Fe',   prefs: ['Restaurantes', 'Cafeterías'] },
  { nickname: 'tomas',     bio: 'Mate, costanera y buena compañía.',                              location: 'Rosario, Santa Fe', prefs: ['Parques', 'Bares', 'Entretenimiento'] },
  { nickname: 'valentina', bio: 'Teatro, cine y exposiciones: no me pierdo ninguna.',             location: 'Rosario, Santa Fe', prefs: ['Museos', 'Entretenimiento'] },
  { nickname: 'joaquin',   bio: 'Parrilla los domingos y birra con amigos.',                      location: 'Granadero Baigorria, Santa Fe', prefs: ['Restaurantes', 'Bares'] },
  { nickname: 'camila',    bio: 'Paseos al aire libre y compras de diseño local.',                location: 'Rosario, Santa Fe', prefs: ['Parques', 'Cafeterías', 'Tiendas'] },
  { nickname: 'nicolas',   bio: 'Viajo seguido por trabajo y siempre pruebo algo nuevo.',         location: 'Rosario, Santa Fe', prefs: ['Hoteles', 'Restaurantes'] },
  { nickname: 'agustina',  bio: 'Historia, arte y cualquier plaza con sombra.',                   location: 'Rosario, Santa Fe', prefs: ['Museos', 'Parques', 'Tiendas'] },
  { nickname: 'facundo',   bio: 'Salidas de fin de semana: cena, bar y algo para ver.',           location: 'Rosario, Santa Fe', prefs: ['Bares', 'Restaurantes', 'Entretenimiento'] }
];

const OPINIONS = {
  5: [
    'Una joya de Rosario, súper recomendable.',
    'Excelente en todo sentido, volvería sin dudarlo.',
    'Me encantó, ideal para ir con amigos o en pareja.',
    'Muy buena atención y un ambiente hermoso.',
    'Lo mejor que visité este año, no se lo pierdan.'
  ],
  4: [
    'Muy buen lugar, cumple con lo que promete.',
    'Lindo ambiente y buena atención, volvería.',
    'Me gustó bastante, lo recomiendo.',
    'Buena experiencia en general, con algún detalle por mejorar.',
    'Para repetir en un fin de semana.'
  ],
  3: [
    'Está bien, sin ser nada extraordinario.',
    'Cumple, pero esperaba un poco más.',
    'Aceptable, depende mucho del día que vayas.',
    'Lindo lugar, aunque se llena y se pierde la tranquilidad.'
  ],
  2: [
    'Esperaba más, la atención fue lenta.',
    'No me convenció, hay mejores opciones en la zona.'
  ],
  1: [
    'No volvería, la experiencia fue floja.',
    'Muy por debajo de lo que esperaba.'
  ]
};

// frase extra según la categoría, solo para las recomendaciones buenas
const CATEGORY_NOTES = {
  Restaurantes:    ['La comida llegó rápido y bien servida.', 'Buenas porciones y buen precio.'],
  Museos:          ['La muestra estaba muy bien armada.', 'Ideal para ir con tiempo y recorrerlo tranquilo.'],
  Bares:           ['Buena música y tragos bien preparados.', 'Se llena temprano, conviene reservar.'],
  Parques:         ['Perfecto para una tarde de mate.', 'Mucho verde y lugares para sentarse.'],
  Hoteles:         ['Habitaciones cómodas y personal amable.', 'Muy buena ubicación para recorrer la ciudad.'],
  Cafeterías:      ['El café y las medialunas, impecables.', 'Un lugar tranquilo para trabajar o charlar.'],
  Tiendas:         ['Buena variedad y mucho para recorrer.', 'Lindo paseo de compras.'],
  Entretenimiento: ['La programación estaba muy buena.', 'Se disfruta mucho en vivo.']
};

// número pseudoaleatorio entre 0 y 1 que depende solo de los datos: el seeder siempre genera lo mismo
function noise(a, b, salt = 0) {
  let h = (Math.imul(a + 1, 374761393) + Math.imul(b + 1, 668265263) + Math.imul(salt + 1, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

const pick = (list, n) => list[Math.floor(n * list.length)];

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const q = (name) => queryInterface.quoteIdentifier(name);
    const sequelize = queryInterface.sequelize;
    const now = new Date();

    const [places] = await sequelize.query(
      `SELECT p.id, c.name AS category FROM ${q('Place_Products')} p JOIN ${q('Categories')} c ON c.id = p.${q('categoryId')} ORDER BY p.id`
    );
    const [categories] = await sequelize.query(`SELECT id, name FROM ${q('Categories')}`);
    const categoryId = Object.fromEntries(categories.map((c) => [c.name, c.id]));
    if (!places.length) return;

    const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

    for (const [index, demo] of DEMO_USERS.entries()) {
      const email = `${demo.nickname}@demo.com`;
      const [existing] = await sequelize.query(`SELECT id FROM ${q('Users')} WHERE email = ?`, { replacements: [email] });
      if (existing.length) continue; // el usuario ya existe: no se duplica nada

      await queryInterface.bulkInsert('Users', [{
        nickname: demo.nickname, email, password: passwordHash, isAdmin: false, createdAt: now, updatedAt: now
      }]);
      const [[user]] = await sequelize.query(`SELECT id FROM ${q('Users')} WHERE email = ?`, { replacements: [email] });

      await queryInterface.bulkInsert('Profiles', [{
        userId: user.id, bio: demo.bio, location: demo.location, createdAt: now, updatedAt: now
      }]);

      await queryInterface.bulkInsert('UserCategories', demo.prefs
        .filter((name) => categoryId[name])
        .map((name) => ({ userId: user.id, categoryId: categoryId[name], createdAt: now, updatedAt: now })));

      const recommendations = [];
      const favorites = [];
      for (const place of places) {
        const preferred = demo.prefs.includes(place.category);
        // recomienda sobre todo lo que le gusta y algo de lo demás
        if (noise(index, place.id, 1) > (preferred ? 0.55 : 0.12)) continue;

        // el puntaje tiende a ser alto, más aún en sus categorías preferidas
        const roll = noise(index, place.id, 2) + (preferred ? 0.12 : 0);
        const points = roll > 0.78 ? 5 : roll > 0.45 ? 4 : roll > 0.22 ? 3 : roll > 0.08 ? 2 : 1;

        let description = null;
        if (noise(index, place.id, 3) > 0.15) {
          description = pick(OPINIONS[points], noise(index, place.id, 4));
          if (points >= 4 && noise(index, place.id, 5) > 0.4) {
            description += ` ${pick(CATEGORY_NOTES[place.category] || [''], noise(index, place.id, 6))}`.trimEnd();
          }
        }

        // se reparten en los últimos dos meses para que el historial no se vea todo el mismo día
        const createdAt = new Date(now.getTime() - Math.floor(noise(index, place.id, 7) * 60 * 24 * 3600 * 1000));
        recommendations.push({ idUser: user.id, idPlaceProduct: place.id, points, description, createdAt, updatedAt: createdAt });

        if (points === 5 && noise(index, place.id, 8) > 0.45) {
          favorites.push({ userId: user.id, placeProductId: place.id, createdAt, updatedAt: createdAt });
        }
      }
      if (recommendations.length) await queryInterface.bulkInsert('Recommendations', recommendations);
      if (favorites.length) await queryInterface.bulkInsert('UserLikes', favorites);
    }

    // el rating de cada lugar se recalcula con todas las recomendaciones (las del seeder y las reales)
    await sequelize.query(`
      UPDATE ${q('Place_Products')}
      SET average_rating = (
        SELECT ROUND(AVG(r.points), 1) FROM ${q('Recommendations')} r
        WHERE r.${q('idPlaceProduct')} = ${q('Place_Products')}.id
      )
    `);
  },

  async down(queryInterface) {
    // borra los usuarios de demostración; su perfil, preferencias, recomendaciones y favoritos se van en cascada
    const emails = DEMO_USERS.map((u) => `${u.nickname}@demo.com`);
    await queryInterface.bulkDelete('Users', { email: emails });
    const q = (name) => queryInterface.quoteIdentifier(name);
    await queryInterface.sequelize.query(`
      UPDATE ${q('Place_Products')}
      SET average_rating = (
        SELECT ROUND(AVG(r.points), 1) FROM ${q('Recommendations')} r
        WHERE r.${q('idPlaceProduct')} = ${q('Place_Products')}.id
      )
    `);
  }
};

module.exports.DEMO_PASSWORD = DEMO_PASSWORD;
