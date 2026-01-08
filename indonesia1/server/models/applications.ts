import { Model, DataTypes, Sequelize, Optional, Association } from "sequelize";
import { Gender, RiskStatus } from "../types/type";

// Interface untuk attributes
export interface ApplicationAttributes {
  id: number;
  application_no: string | null;
  name: string;
  birth_place: string;
  birth_date: Date;
  gender: Gender;
  address: string;
  post_code: string;
  total_score: number | null;
  risk_status: RiskStatus | null;
  createdAt?: Date;
  updatedAt?: Date;
}

// Interface untuk creation (id adalah auto increment)
export interface ApplicationCreationAttributes
  extends Optional<
    ApplicationAttributes,
    "id" | "application_no" | "total_score" | "risk_status"
  > {}

class Applications
  extends Model<ApplicationAttributes, ApplicationCreationAttributes>
  implements ApplicationAttributes
{
  public id!: number;
  public application_no!: string | null;
  public name!: string;
  public birth_place!: string;
  public birth_date!: Date;
  public gender!: Gender;
  public address!: string;
  public post_code!: string;
  public total_score!: number | null;
  public risk_status!: RiskStatus | null;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  // Associations
  public readonly applicationOptions?: any[];

  public static associations: {
    applicationOptions: Association<Applications, any>;
  };

  static associate(models: any) {
    // Applications has many ApplicationOptions
    Applications.hasMany(models.ApplicationOptions, {
      foreignKey: "application_id",
      as: "applicationOptions",
      onDelete: "CASCADE",
      onUpdate: "CASCADE",
    });
  }

  static initModel(sequelize: Sequelize): typeof Applications {
    Applications.init(
      {
        id: {
          type: DataTypes.INTEGER,
          autoIncrement: true,
          primaryKey: true,
          allowNull: false,
        },
        application_no: {
          type: DataTypes.STRING,
          allowNull: true,
          unique: true,
        },
        name: {
          type: DataTypes.STRING,
          allowNull: false,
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
          type: DataTypes.STRING,
          allowNull: false,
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
          type: DataTypes.DATE,
          allowNull: false,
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
          type: DataTypes.ENUM(...Object.values(Gender)),
          allowNull: false,
          validate: {
            notEmpty: {
              msg: "Gender cannot be empty",
            },
            notNull: {
              msg: "Gender is required",
            },
            isIn: {
              args: [Object.values(Gender)],
              msg: `Gender must be one of: ${Object.values(Gender).join(", ")}`,
            },
          },
        },
        address: {
          type: DataTypes.STRING,
          allowNull: false,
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
          type: DataTypes.STRING,
          allowNull: false,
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
          defaultValue: null,
        },
        risk_status: {
          type: DataTypes.ENUM(...Object.values(RiskStatus)),
          allowNull: true,
          defaultValue: null,
          validate: {
            isIn: {
              args: [Object.values(RiskStatus)],
              msg: `Risk status must be one of: ${Object.values(
                RiskStatus
              ).join(", ")}`,
            },
          },
        },
      },
      {
        sequelize,
        modelName: "Applications",
        tableName: "applications",
        timestamps: true,
      }
    );

    // Hook untuk generate application_no setelah create
    Applications.afterCreate(async (application: Applications) => {
      application.application_no = `APP-${application.id
        .toString()
        .padStart(6, "0")}`;
      await application.save();
    });

    return Applications;
  }
}

export default Applications;
