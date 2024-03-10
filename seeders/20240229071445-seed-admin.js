'use strict';

const { encrypt_password } = require('../lib/utils');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const password=await encrypt_password("admin");
    await queryInterface.bulkInsert('users', [{
      id:1,
      uuid: "d290f1ee-6c54-4b01-90e6-d701748f0851",
      name: "Admin",
      email: "admin@admin.in",
      password: password.hash,
      status: "active",
      online: false,
      user_type: "admin",
      created_at: new Date(),
      updated_at: new Date(),
    }], {});
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('users', null, {});
  }
};