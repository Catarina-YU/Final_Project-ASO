import type { Request, Response } from "express";
import { Task } from "../models/index.js";

export class TaskController {
  async getAllTasks(req: Request, res: Response) {
    try {
      const tasks = await Task.findAll();
      res.json(tasks);
    } catch (error) {
      console.error("Error fetching tasks:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  }

  async getTaskById(req: Request, res: Response) {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      return res.status(400).json({ error: "Invalid id" });
    }

    try {
      const task = await Task.findByPk(id);
      if (!task) {
        return res.status(404).json({ error: "Task not found" });
      }
      res.json(task);
    } catch (error) {
      console.error(`Error fetching task with id ${id}:`, error);
      res.status(500).json({ error: "Internal server error" });
    }
  }

  async createTask(req: Request, res: Response) {
    const { title, description, dueDate, type_id } = req.body;
    try {
      const newTask = await Task.create({ title, description, dueDate, type_id });
      res.status(201).json(newTask);
    } catch (error) {
      console.error("Error creating task:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  }

  async completeTask(req: Request, res: Response) {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      return res.status(400).json({ error: "Invalid id" });
    }

    try {
      const task = await Task.findByPk(id);
      if (!task) {
        return res.status(404).json({ error: "Task not found" });
      }
      task.set("isCompleted", true);
      await task.save();
      res.json(task);
    } catch (error) {
      console.error(`Error completing task with id ${id}:`, error);
      res.status(500).json({ error: "Internal server error" });
    }
  }

  async uncompleteTask(req: Request, res: Response) {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      return res.status(400).json({ error: "Invalid id" });
    }

    try {
      const task = await Task.findByPk(id);
      if (!task) {
        return res.status(404).json({ error: "Task not found" });
      }
      task.set("isCompleted", false);
      await task.save();
      res.json(task);
    } catch (error) {
      console.error(`Error uncompleting task with id ${id}:`, error);
      res.status(500).json({ error: "Internal server error" });
    }
  }

  async updateTask(req: Request, res: Response) {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      return res.status(400).json({ error: "Invalid id" });
    }

    const { title, description, dueDate, type_id } = req.body;
    try {
      const task = await Task.findByPk(id);
      if (!task) {
        return res.status(404).json({ error: "Task not found" });
      }
      if (title !== undefined) task.set("title", title);
      if (description !== undefined) task.set("description", description);
      if (dueDate !== undefined) task.set("dueDate", dueDate);
      if (type_id !== undefined) task.set("type_id", type_id);
      await task.save();
      res.json(task);
    } catch (error) {
      console.error(`Error updating task with id ${id}:`, error);
      res.status(500).json({ error: "Internal server error" });
    }
  }

  async deleteTask(req: Request, res: Response) {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      return res.status(400).json({ error: "Invalid id" });
    }

    try {
      const task = await Task.findByPk(id);
      if (!task) {
        return res.status(404).json({ error: "Task not found" });
      }
      await task.destroy();
      res.status(204).send();
    } catch (error) {
      console.error(`Error deleting task with id ${id}:`, error);
      res.status(500).json({ error: "Internal server error" });
    }
  }
}