import { Model, DataTypes, Sequelize, Optional, Association } from "sequelize";

// Interface untuk attributes
export interface OptionAttributes {
  id: number;
  group_item_id: number;
  label: string;
  weight: number;
  createdAt?: Date;
  updatedAt?: Date;
}

// Interface untuk creation
export interface OptionCreationAttributes
  extends Optional<OptionAttributes, "id"> {}

class Options
  extends Model<OptionAttributes, OptionCreationAttributes>
  implements OptionAttributes
{
  declare id: number;
  declare group_item_id: number;
  declare label: string;
  declare weight: number;

  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  // Associations
  declare readonly groupItem?: any;
  declare readonly applicationOptions?: any[];

  public static associations: {
    groupItem: Association<Options, any>;
    applicationOptions: Association<Options, any>;
  };

  static associate(models: any) {
    // Options belongs to GroupItems
    Options.belongsTo(models.GroupItems, {
      foreignKey: "group_item_id",
      as: "groupItem",
      onDelete: "CASCADE",
      onUpdate: "CASCADE",
    });

    // Options has many ApplicationOptions (junction table)
    Options.hasMany(models.ApplicationOptions, {
      foreignKey: "option_id",
      as: "applicationOptions",
      onDelete: "CASCADE",
      onUpdate: "CASCADE",
    });
  }

  static initModel(sequelize: Sequelize): typeof Options {
    Options.init(
      {
        id: {
          type: DataTypes.INTEGER,
          autoIncrement: true,
          primaryKey: true,
          allowNull: false,
        },
        group_item_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          references: {
            model: "group_items",
            key: "id",
          },
          onUpdate: "CASCADE",
          onDelete: "CASCADE",
          validate: {
            notNull: {
              msg: "Group item ID is required",
            },
            isInt: {
              msg: "Group item ID must be an integer",
            },
          },
        },
        label: {
          type: DataTypes.STRING,
          allowNull: false,
          validate: {
            notEmpty: {
              msg: "Option label cannot be empty",
            },
            notNull: {
              msg: "Option label is required",
            },
          },
        },
        weight: {
          type: DataTypes.INTEGER,
          allowNull: false,
          validate: {
            notEmpty: {
              msg: "Weight cannot be empty",
            },
            notNull: {
              msg: "Weight is required",
            },
            isInt: {
              msg: "Weight must be an integer",
            },
            min: {
              args: [0],
              msg: "Weight must be at least 0",
            },
          },
        },
      },
      {
        sequelize,
        modelName: "Options",
        tableName: "options",
        timestamps: true,
      }
    );

    return Options;
  }
}

export default Options;
