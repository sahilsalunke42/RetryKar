import * as z from "zod"

export const registerSchema = z.object({
    email: z.email().min(3).max(254),
    password: z.string().min(8).max(128),
    username: z.string().min(3).max(30),
    name: z.string().min(1).max(100)
})

export const loginSchema = z.object({
    email: z.email().min(3).max(254),
    password: z.string().min(8).max(128)
})

