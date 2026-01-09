import { Model, DataTypes, Sequelize, Optional, Association } from "sequelize";

export interface GroupAttributes {
  id: number;
  name: string;
  weight: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface GroupCreationAttributes
  extends Optional<GroupAttributes, "id"> {}

class Groups
  extends Model<GroupAttributes, GroupCreationAttributes>
  implements GroupAttributes
{
  declare id: number;
  declare name: string;
  declare weight: number;

  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  // Associations
  declare readonly groupItems?: any[];

  public static associations: {
    groupItems: Association<Groups, any>;
  };

  static associate(models: any) {
    Groups.hasMany(models.GroupItems, {
      foreignKey: "group_id",
      as: "groupItems",
      onDelete: "CASCADE",
      onUpdate: "CASCADE",
    });
  }

  static initModel(sequelize: Sequelize): typeof Groups {
    Groups.init(
      {
        id: {
          type: DataTypes.INTEGER,
          autoIncrement: true,
          primaryKey: true,
          allowNull: false,
        },
        name: {
          type: DataTypes.STRING,
          allowNull: false,
          validate: {
            notEmpty: {
              msg: "Group name cannot be empty",
            },
            notNull: {
              msg: "Group name is required",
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
        modelName: "Groups",
        tableName: "groups",
        timestamps: true,
      }
    );

    return Groups;
  }
}

export default Groups;
