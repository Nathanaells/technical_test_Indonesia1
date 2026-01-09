import { Sequelize, DataTypes } from "sequelize";

interface DB {
  [key: string]: any;
  sequelize: Sequelize;
  Sequelize: typeof Sequelize;
  Applications: any;
  Groups: any;
  GroupItems: any;
  Options: any;
  ApplicationOptions: any;
  Admin: any;
}

const db: DB = {} as DB;

// Database configuration for Next.js
// Use environment variables or hardcode for development
const env = process.env.NODE_ENV || "development";

const config = {
  development: {
    username: process.env.DB_USERNAME || "postgres",
    password: process.env.DB_PASSWORD || "postgres",
    database: process.env.DB_NAME || "credit_score_db",
    host: process.env.DB_HOST || "127.0.0.1",
    dialect: "postgres" as const,
    logging: false, // Disable SQL logging in development
  },
  production: {
    username: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    host: process.env.DB_HOST,
    dialect: "postgres" as const,
    logging: false,
  },
};

const currentConfig = config[env as keyof typeof config] || config.development;

let sequelize: Sequelize;

if (process.env.DATABASE_URL) {
  // Use DATABASE_URL if available (for production/Vercel/Railway)
  sequelize = new Sequelize(process.env.DATABASE_URL, {
    dialect: "postgres",
    logging: false,
  });
} else {
  sequelize = new Sequelize(
    currentConfig.database!,
    currentConfig.username!,
    currentConfig.password!,
    currentConfig
  );
}

// Import semua model TypeScript
import Applications from "./applications";
import Groups from "./groups";
import GroupItems from "./group_items";
import Options from "./options";
import ApplicationOptions from "./application_options";
import Admin from "./admin";

const models = {
  Applications: Applications.initModel(sequelize),
  Groups: Groups.initModel(sequelize),
  GroupItems: GroupItems.initModel(sequelize),
  Options: Options.initModel(sequelize),
  ApplicationOptions: ApplicationOptions.initModel(sequelize),
  Admin: Admin.initModel(sequelize),
};

Object.values(models).forEach((model: any) => {
  if (model.associate) {
    model.associate(models);
  }
});

db.Applications = models.Applications;
db.Groups = models.Groups;
db.GroupItems = models.GroupItems;
db.Options = models.Options;
db.ApplicationOptions = models.ApplicationOptions;
db.Admin = models.Admin;

db.sequelize = sequelize;
db.Sequelize = Sequelize;

export default db;
