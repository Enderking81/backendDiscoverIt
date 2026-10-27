'use strict';
require('dotenv').config({ quiet: true });

// las credenciales vienen del .env para no hardcodear datos sensibles en el repositorio
const mysql = {
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  host:     process.env.DB_HOST,
  port:     Number(process.env.DB_PORT) || 3306,
  dialect:  'mysql',
  logging:  false
};

// sequelize-cli y models/index.js eligen el entorno según NODE_ENV
module.exports = {
  development: mysql,
  production:  mysql,
  // los tests corren contra SQLite en memoria: no necesitan MySQL y arrancan siempre de cero
  test: {
    dialect: 'sqlite',
    storage: ':memory:',
    logging: false
  }
};
