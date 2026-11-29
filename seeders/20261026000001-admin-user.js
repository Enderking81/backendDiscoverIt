'use strict';
require('dotenv').config({ quiet: true });
const bcrypt = require('bcryptjs');

// crea el usuario administrador con las credenciales del .env (nunca hardcodeadas)
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
    if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
      throw new Error('Definí ADMIN_EMAIL y ADMIN_PASSWORD en el .env para crear el administrador');
    }

    const q = (name) => queryInterface.quoteIdentifier(name);
    const [existing] = await queryInterface.sequelize.query(
      `SELECT id FROM ${q('Users')} WHERE email = ?`, { replacements: [ADMIN_EMAIL] }
    );
    if (existing.length) return;

    const now = new Date();
    await queryInterface.bulkInsert('Users', [{
      nickname: 'Admin',
      email: ADMIN_EMAIL,
      password: await bcrypt.hash(ADMIN_PASSWORD, 10),
      isAdmin: true,
      createdAt: now,
      updatedAt: now
    }]);
    const [[admin]] = await queryInterface.sequelize.query(
      `SELECT id FROM ${q('Users')} WHERE email = ?`, { replacements: [ADMIN_EMAIL] }
    );
    await queryInterface.bulkInsert('Profiles', [{ userId: admin.id, createdAt: now, updatedAt: now }]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('Users', { email: process.env.ADMIN_EMAIL });
  }
};
