import { BelongsTo, Column, CreatedAt, DataType, Model, Table, UpdatedAt } from "sequelize-typescript";
import { Type } from "./index.js";

@Table({
  tableName: "task",
  timestamps: true,
})
export class Task extends Model {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
    comment: "Primary key for the task table",
  })
  declare id: number;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    comment: "Title of the task",
  })
  declare title: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
    comment: "Description of the task",
  })
  declare description?: string;

  @Column({
    type: DataType.DATE,
    allowNull: true,
    comment: "Due date of the task",
  })
  declare dueDate?: Date;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: false,
    comment: "Completion status of the task",
  })
  declare isCompleted: boolean;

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

  @BelongsTo(() => Type, "type_id")
  declare type: Type;
}