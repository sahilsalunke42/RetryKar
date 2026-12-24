import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

interface JwtPayload {
  userId: string;
}

declare global {
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}


export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
    const user = req.headers.authorization;

    if(!user?.startsWith("Bearer ")) return res.status(401).json({
        message: "Auth required"
    });

    const token = user.slice(7);
    
    try {
        const payload = jwt.verify(
            token,
            process.env.JWT_SECRET!
        ) as JwtPayload;
         req.userId = payload.userId;
         next();
    } catch (error) {
        return res.status(401).json({ message: "Invalid or expired token" });
    }
}