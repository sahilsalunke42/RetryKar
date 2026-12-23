import type { Request, Response, NextFunction } from "express";
import { registerService, loginService } from "../services/AuthServices";
import { Result } from "pg";

export const registerController = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const user = await registerService(req.body);
        return res.status(201).json({
            message: "Registration Successful",
            user
        });
    } catch (error) {
        return next(error);
    }
};


export const loginController = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const login = await loginService(req.body);
        return res.status(201).json({
            login
        });
    } catch (error) {
        return next(error);
    }
};