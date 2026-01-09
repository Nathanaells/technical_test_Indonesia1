import { Model, DataTypes, Sequelize, Optional } from "sequelize";


export interface AdminAttributes {
  id: number;
  username: string;
  password: string;
  createdAt?: Date;
  updatedAt?: Date;
}


export interface AdminCreationAttributes
  extends Optional<AdminAttributes, "id"> {}

class Admin
  extends Model<AdminAttributes, AdminCreationAttributes>
  implements AdminAttributes
{
  declare id: number;
  declare username: string;
  declare password: string;

  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  //if Needed
  static associate(models: any) {

  }

  static initModel(sequelize: Sequelize): typeof Admin {
    Admin.init(
      {
        id: {
          type: DataTypes.INTEGER,
          autoIncrement: true,
          primaryKey: true,
          allowNull: false,
        },
        username: {
          type: DataTypes.STRING,
          allowNull: false,
          unique: true,
          validate: {
            notEmpty: {
              msg: "Username cannot be empty",
            },
            notNull: {
              msg: "Username is required",
            },
            len: {
              args: [3, 50],
              msg: "Username must be between 3 and 50 characters",
            },
          },
        },
        password: {
          type: DataTypes.STRING,
          allowNull: false,
          validate: {
            notEmpty: {
              msg: "Password cannot be empty",
            },
            notNull: {
              msg: "Password is required",
            },
            len: {
              args: [6, 255],
              msg: "Password must be at least 6 characters",
            },
          },
        },
      },
      {
        sequelize,
        modelName: "Admin",
        tableName: "admins",
        timestamps: true,
      }
    );

    return Admin;
  }
}

export default Admin;
