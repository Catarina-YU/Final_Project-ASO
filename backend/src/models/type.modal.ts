import { Column, CreatedAt, DataType, HasMany, Model, Table, UpdatedAt } from "sequelize-typescript";
import { Task } from "./index.js";

@Table({
  tableName: "type",
  timestamps: true,
})
export class Type extends Model {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
    comment: "Primary key for the type table",
  })
  declare id: number;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    comment: "Name of the type",
  })
  declare name: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
    comment: "Description of the type",
  })
  declare description?: string;

  @CreatedAt
  @Column({
    type: DataType.DATE,
    allowNull: false,
    comment: "Timestamp when the type was created",
  })
  declare createdAt: Date;

  @UpdatedAt
  @Column({
    type: DataType.DATE,
    allowNull: false,
    comment: "Timestamp when the type was last updated",
  })
  declare updatedAt: Date;

  @HasMany(() => Task, "type_id")
  declare tasks: Task[];
}
