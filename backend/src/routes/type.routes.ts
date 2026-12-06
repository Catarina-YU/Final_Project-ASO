import { Router } from "express";
import { TypeController } from "../controllers/index.js";

const typeRouter = Router();
const typeController = new TypeController();

typeRouter.get("/list", typeController.getAllTypes.bind(typeController));
typeRouter.get("/:id/get", typeController.getTypeById.bind(typeController));
typeRouter.post("/create", typeController.createType.bind(typeController));
typeRouter.patch("/:id/update", typeController.updateType.bind(typeController));
typeRouter.delete("/:id/destroy", typeController.deleteType.bind(typeController));

export default typeRouter;