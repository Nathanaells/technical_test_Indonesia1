import { Model, DataTypes, Sequelize, Optional, Association } from "sequelize";

export interface GroupItemAttributes {
  id: number;
  group_id: number;
  name: string;
  weight: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface GroupItemCreationAttributes
  extends Optional<GroupItemAttributes, "id"> {}

class GroupItems
  extends Model<GroupItemAttributes, GroupItemCreationAttributes>
  implements GroupItemAttributes
{
  declare id: number;
  declare group_id: number;
  declare name: string;
  declare weight: number;

  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  declare readonly group?: any;
  declare readonly options?: any[];

  public static associations: {
    group: Association<GroupItems, any>;
    options: Association<GroupItems, any>;
  };

  static associate(models: any) {
    // GroupItems belongs to Groups
    GroupItems.belongsTo(models.Groups, {
      foreignKey: "group_id",
      as: "group",
      onDelete: "CASCADE",
      onUpdate: "CASCADE",
    });

    GroupItems.hasMany(models.Options, {
      foreignKey: "group_item_id",
      as: "options",
      onDelete: "CASCADE",
      onUpdate: "CASCADE",
    });
  }

  static initModel(sequelize: Sequelize): typeof GroupItems {
    GroupItems.init(
      {
        id: {
          type: DataTypes.INTEGER,
          autoIncrement: true,
          primaryKey: true,
          allowNull: false,
        },
        group_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          references: {
            model: "groups",
            key: "id",
          },
          onUpdate: "CASCADE",
          onDelete: "CASCADE",
          validate: {
            notNull: {
              msg: "Group ID is required",
            },
            isInt: {
              msg: "Group ID must be an integer",
            },
          },
        },
        name: {
          type: DataTypes.STRING,
          allowNull: false,
          validate: {
            notEmpty: {
              msg: "Group item name cannot be empty",
            },
            notNull: {
              msg: "Group item name is required",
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
        modelName: "GroupItems",
        tableName: "group_items",
        timestamps: true,
      }
    );

    return GroupItems;
  }
}

export default GroupItems;
