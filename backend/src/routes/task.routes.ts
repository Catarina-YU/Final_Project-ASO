import { Router } from "express";
import { TaskController } from "../controllers/index.js";

const taskRouter = Router();
const taskController = new TaskController();

taskRouter.get("/list", taskController.getAllTasks.bind(taskController));
taskRouter.get("/:id/get", taskController.getTaskById.bind(taskController));
taskRouter.post("/create", taskController.createTask.bind(taskController));
taskRouter.patch("/:id/complete", taskController.completeTask.bind(taskController));
taskRouter.patch("/:id/uncomplete", taskController.uncompleteTask.bind(taskController));
taskRouter.patch("/:id/update", taskController.updateTask.bind(taskController));
taskRouter.delete("/:id/destroy", taskController.deleteTask.bind(taskController));

export default taskRouter;