import { Router } from "express";
import TypeRouter from "./type.routes.js";
import TaskRouter from "./task.routes.js";

const router = Router();

router.use("/type", TypeRouter);
router.use("/task", TaskRouter);

export default router;