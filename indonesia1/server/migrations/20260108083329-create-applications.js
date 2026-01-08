"use strict";
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.query(`
      CREATE TYPE "enum_applications_gender"
      AS ENUM ('LAKI_LAKI', 'PEREMPUAN');
    `);

    await queryInterface.sequelize.query(`
      CREATE TYPE "enum_applications_risk_status"
      AS ENUM ('LOW', 'MEDIUM', 'HIGH');
    `);

    await queryInterface.createTable("applications", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      application_no: {
        allowNull: true,
        type: Sequelize.STRING,
        unique: true,
      },
      name: {
        allowNull: false,
        type: Sequelize.STRING,
      },
      birth_place: {
        allowNull: false,
        type: Sequelize.STRING,
      },
      birth_date: {
        allowNull: false,
        type: Sequelize.DATE,
      },
      gender: {
        allowNull: false,
        type: "enum_applications_gender",
      },
      address: {
        allowNull: false,
        type: Sequelize.STRING,
      },
      post_code: {
        allowNull: false,
        type: Sequelize.STRING,
      },
      total_score: {
        allowNull: true,
        type: Sequelize.DOUBLE,
      },
      risk_status: {
        allowNull: true,
        type: "enum_applications_risk_status",
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("applications");
    await queryInterface.sequelize.query(`
      DROP TYPE "enum_applications_gender";
    `);
    await queryInterface.sequelize.query(`
      DROP TYPE "enum_applications_risk_status";
    `);
  },
};
