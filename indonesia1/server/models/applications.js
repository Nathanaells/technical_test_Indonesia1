"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class applications extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  applications.init(
    {
      application_no: {
        allowNull: false,
        type: DataTypes.STRING,
        unique: true,
        validate: {
          notEmpty: {
            msg: "Application number cannot be empty",
          },
          notNull: {
            msg: "Application number is required",
          },
        },
      },
      name: {
        allowNull: false,
        type: DataTypes.STRING,
        validate: {
          notEmpty: {
            msg: "Name cannot be empty",
          },
          notNull: {
            msg: "Name is required",
          },
        },
      },

      birth_place: {
        allowNull: false,
        type: DataTypes.STRING,
        validate: {
          notEmpty: {
            msg: "Birth place cannot be empty",
          },
          notNull: {
            msg: "Birth place is required",
          },
        },
      },
      birth_date: {
        allowNull: false,
        type: DataTypes.DATE,
        validate: {
          notEmpty: {
            msg: "Birth date cannot be empty",
          },
          notNull: {
            msg: "Birth date is required",
          },
        },
      },
      gender: {
        allowNull: false,
        type: DataTypes.STRING,
        validate: {
          notEmpty: {
            msg: "Gender cannot be empty",
          },
          notNull: {
            msg: "Gender is required",
          },
        },
      },
      address: {
        allowNull: false,
        type: DataTypes.STRING,
        validate: {
          notEmpty: {
            msg: "Address cannot be empty",
          },
          notNull: {
            msg: "Address is required",
          },
        },
      },
      post_code: {
        allowNull: false,
        type: DataTypes.STRING,
        validate: {
          notEmpty: {
            msg: "Post code cannot be empty",
          },
          notNull: {
            msg: "Post code is required",
          },
        },
      },
      total_score: {
        type: DataTypes.DOUBLE,
        allowNull: true,
      },
      risk_status: {
        type: DataTypes.STRING,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: "applications",
    }
  );
  return applications;
};
