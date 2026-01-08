
"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    const transaction = await queryInterface.sequelize.transaction();

    try {
      const groups = await queryInterface.bulkInsert(
        "groups",
        [
          {
            name: "Financial Assessment",
            weight: 50,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            name: "Personal Background",
            weight: 30,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            name: "Risk Factors",
            weight: 20,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        ],
        { transaction, returning: true }
      );

      // 2. Seed Group Items
      const groupItems = await queryInterface.bulkInsert(
        "group_items",
        [
          // Financial Assessment Items
          {
            group_id: 1,
            name: "Monthly Income",
            weight: 40,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            group_id: 1,
            name: "Employment Status",
            weight: 35,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            group_id: 1,
            name: "Credit History",
            weight: 25,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          // Personal Background Items
          {
            group_id: 2,
            name: "Education Level",
            weight: 50,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            group_id: 2,
            name: "Marital Status",
            weight: 50,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          // Risk Factors Items
          {
            group_id: 3,
            name: "Health Condition",
            weight: 60,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            group_id: 3,
            name: "Residential Status",
            weight: 40,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        ],
        { transaction, returning: true }
      );

      // 3. Seed Options
      await queryInterface.bulkInsert(
        "options",
        [
          // Monthly Income Options (group_item_id: 1)
          {
            group_item_id: 1,
            label: "< 3 million IDR",
            weight: 20,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            group_item_id: 1,
            label: "3-5 million IDR",
            weight: 40,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            group_item_id: 1,
            label: "5-10 million IDR",
            weight: 60,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            group_item_id: 1,
            label: "> 10 million IDR",
            weight: 80,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          // Employment Status Options (group_item_id: 2)
          {
            group_item_id: 2,
            label: "Unemployed",
            weight: 10,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            group_item_id: 2,
            label: "Contract Employee",
            weight: 40,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            group_item_id: 2,
            label: "Permanent Employee",
            weight: 70,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            group_item_id: 2,
            label: "Business Owner",
            weight: 60,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          // Credit History Options (group_item_id: 3)
          {
            group_item_id: 3,
            label: "Bad Credit",
            weight: 20,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            group_item_id: 3,
            label: "Fair Credit",
            weight: 50,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            group_item_id: 3,
            label: "Good Credit",
            weight: 80,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          // Education Level Options (group_item_id: 4)
          {
            group_item_id: 4,
            label: "High School",
            weight: 30,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            group_item_id: 4,
            label: "Diploma",
            weight: 50,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            group_item_id: 4,
            label: "Bachelor Degree",
            weight: 70,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            group_item_id: 4,
            label: "Master/PhD",
            weight: 90,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          // Marital Status Options (group_item_id: 5)
          {
            group_item_id: 5,
            label: "Single",
            weight: 40,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            group_item_id: 5,
            label: "Married",
            weight: 70,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            group_item_id: 5,
            label: "Divorced",
            weight: 50,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          // Health Condition Options (group_item_id: 6)
          {
            group_item_id: 6,
            label: "Poor Health",
            weight: 20,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            group_item_id: 6,
            label: "Fair Health",
            weight: 50,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            group_item_id: 6,
            label: "Good Health",
            weight: 80,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          // Residential Status Options (group_item_id: 7)
          {
            group_item_id: 7,
            label: "Renting",
            weight: 30,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            group_item_id: 7,
            label: "Living with Family",
            weight: 50,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            group_item_id: 7,
            label: "Own House",
            weight: 80,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        ],
        { transaction }
      );

      await transaction.commit();
      console.log("✅ Seeding completed successfully!");
    } catch (error) {
      await transaction.rollback();
      console.error("❌ Seeding failed:", error);
      throw error;
    }
  },

  async down(queryInterface, Sequelize) {
    const transaction = await queryInterface.sequelize.transaction();

    try {
      await queryInterface.bulkDelete("options", null, { transaction });
      await queryInterface.bulkDelete("group_items", null, { transaction });
      await queryInterface.bulkDelete("groups", null, { transaction });

      await transaction.commit();
      console.log("✅ Seeder rollback completed!");
    } catch (error) {
      await transaction.rollback();
      console.error("❌ Seeder rollback failed:", error);
      throw error;
    }
  },
};
