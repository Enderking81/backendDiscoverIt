'use strict';
require('dotenv').config({ quiet: true });

// las credenciales vienen del .env para no hardcodear datos sensibles en el repositorio
// con DATABASE_URL (Neon, Render) se usa Postgres con SSL; si no, MySQL con las variables DB_*
function fromEnv() {
  if (process.env.DATABASE_URL) {
    let url;
    try {
      url = new URL(process.env.DATABASE_URL);
    } catch {
      throw new Error('DATABASE_URL no es una URL válida (formato: postgresql://usuario:clave@host/base)');
    }
    return {
      username: decodeURIComponent(url.username),
      password: decodeURIComponent(url.password),
      database: url.pathname.slice(1),
      host:     url.hostname,
      port:     Number(url.port) || 5432,
      dialect:  'postgres',
      dialectOptions: { ssl: { require: true } },
      logging:  false
    };
  }

  return {
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    host:     process.env.DB_HOST,
    port:     Number(process.env.DB_PORT) || 3306,
    dialect:  'mysql',
    logging:  false
  };
}

const database = fromEnv();

// sequelize-cli y models/index.js eligen el entorno según NODE_ENV
module.exports = {
  development: database,
  production:  database,
  // los tests corren contra SQLite en memoria: no necesitan MySQL y arrancan siempre de cero
  test: {
    dialect: 'sqlite',
    storage: ':memory:',
    logging: false
  }
};
