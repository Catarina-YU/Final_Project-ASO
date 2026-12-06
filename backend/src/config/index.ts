import { Sequelize } from "sequelize-typescript";
import { Type, Task } from "../models/index.js";

const sequelize = new Sequelize({
  dialect: "postgres",
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  database: process.env.DB_NAME,
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  models: [Type, Task],
});

export default sequelize;