import { Model, DataTypes, Sequelize, Optional, Association } from "sequelize";

export interface ApplicationOptionAttributes {
  id: number;
  application_id: number;
  option_id: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ApplicationOptionCreationAttributes
  extends Optional<ApplicationOptionAttributes, "id"> {}

class ApplicationOptions
  extends Model<
    ApplicationOptionAttributes,
    ApplicationOptionCreationAttributes
  >
  implements ApplicationOptionAttributes
{
  public id!: number;
  public application_id!: number;
  public option_id!: number;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  public readonly application?: any;
  public readonly option?: any;

  public static associations: {
    application: Association<ApplicationOptions, any>;
    option: Association<ApplicationOptions, any>;
  };

  static associate(models: any) {
    ApplicationOptions.belongsTo(models.Applications, {
      foreignKey: "application_id",
      as: "application",
      onDelete: "CASCADE",
      onUpdate: "CASCADE",
    });

    // ApplicationOptions belongs to Options
    ApplicationOptions.belongsTo(models.Options, {
      foreignKey: "option_id",
      as: "option",
      onDelete: "CASCADE",
      onUpdate: "CASCADE",
    });
  }

  static initModel(sequelize: Sequelize): typeof ApplicationOptions {
    ApplicationOptions.init(
      {
        id: {
          type: DataTypes.INTEGER,
          autoIncrement: true,
          primaryKey: true,
          allowNull: false,
        },
        application_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          references: {
            model: "applications",
            key: "id",
          },
          onUpdate: "CASCADE",
          onDelete: "CASCADE",
          validate: {
            notNull: {
              msg: "Application ID is required",
            },
            isInt: {
              msg: "Application ID must be an integer",
            },
          },
        },
        option_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          references: {
            model: "options",
            key: "id",
          },
          onUpdate: "CASCADE",
          onDelete: "CASCADE",
          validate: {
            notNull: {
              msg: "Option ID is required",
            },
            isInt: {
              msg: "Option ID must be an integer",
            },
          },
        },
      },
      {
        sequelize,
        modelName: "ApplicationOptions",
        tableName: "application_options",
        timestamps: true,
      }
    );

    return ApplicationOptions;
  }
}

export default ApplicationOptions;
