import { Router } from "express";
import { registerController, loginController } from "../controllers/AuthController";
import { validateBody } from "../middleware/validate";
import { loginSchema, registerSchema } from "../scripts/schema";

const router = Router();

router.post("/register", validateBody(registerSchema), registerController);
router.post("/login", validateBody(loginSchema),loginController);


export default router;