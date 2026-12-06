import type { Request, Response } from "express";
import { Type } from "../models/index.js";

export class TypeController {
  async getAllTypes(req: Request, res: Response) {
    try {
      const types = await Type.findAll();
      res.json(types);
    } catch (error) {
      console.error("Error fetching types:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  }

  async getTypeById(req: Request, res: Response) {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      return res.status(400).json({ error: "Invalid id" });
    }

    try {
      const type = await Type.findByPk(id);
      if (!type) {
        return res.status(404).json({ error: "Type not found" });
      }
      res.json(type);
    } catch (error) {
      console.error(`Error fetching type with id ${id}:`, error);
      res.status(500).json({ error: "Internal server error" });
    }
  }

  async createType(req: Request, res: Response) {
    const { name, description } = req.body;
    try {
      if (!name) {
        return res.status(400).json({ error: "Name is required" });
      }
      const newType = await Type.create({ name, description });
      res.status(201).json(newType);
    } catch (error) {
      console.error("Error creating type:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  }

  async updateType(req: Request, res: Response) {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      return res.status(400).json({ error: "Invalid id" });
    }

    const { name, description } = req.body;
    try {
      const type = await Type.findByPk(id);
      if (!type) {
        return res.status(404).json({ error: "Type not found" });
      }
      if (name !== undefined) type.set("name", name);
      if (description !== undefined) type.set("description", description);
      await type.save();
      res.json(type);
    } catch (error) {
      console.error(`Error updating type with id ${id}:`, error);
      res.status(500).json({ error: "Internal server error" });
    }
  }

  async deleteType(req: Request, res: Response) {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      return res.status(400).json({ error: "Invalid id" });
    }

    try {
      const type = await Type.findByPk(id);
      if (!type) {
        return res.status(404).json({ error: "Type not found" });
      }
      await type.destroy();
      res.status(204).send();
    } catch (error) {
      console.error(`Error deleting type with id ${id}:`, error);
      res.status(500).json({ error: "Internal server error" });
    }
  }
}