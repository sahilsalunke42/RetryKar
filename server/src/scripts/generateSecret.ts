import { randomBytes } from "node:crypto";


export const generateSecret = () => {
    try {
        const secret = randomBytes(32).toString("hex");

        return secret;
    } catch {
        throw new Error("secret generation failed");
    };  
};