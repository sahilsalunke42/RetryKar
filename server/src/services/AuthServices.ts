import { db } from "../prisma/db";
import jwt from "jsonwebtoken"
import  bcrypt from "bcrypt"


interface RegisterInput{
    email: string
    password: string
    username?: string
    name: string
};

interface LoginInput{
    email: string
    password: string
};

export const registerService = async (input: RegisterInput) => {
    const {email, password, username, name } = input;

    const existingUser = await db.orm.public.User.whereUnique({
        email
    }).first();

    if (existingUser) {
        throw new Error("Email already registered");
    };

    const passwordHash = await bcrypt.hash(password, 12);

    const newUser = await db.orm.public.User.create({
        email,
        passwordHash,
        username,
        name
    });  

    return {
        id: newUser.id,
        email: newUser.email,
        username: newUser.username,
        name: newUser.name
    };
};

export const loginService = async (input: LoginInput) => {
    const {email, password} = input;

    const user = await db.orm.public.User.whereUnique({
        email
    }).first();

    if(!user)throw new Error("email or password do not match");

    const matchPassword = await bcrypt.compare(password, user.passwordHash);

    if (!matchPassword) throw new Error("Invalid password!")
    
    const token = jwt.sign({userId: user.id},
        process.env.JWT_SECRET!
    );

    return {
        token,
        user : {
            id: user.id,
            email: user.email,
            username: user.username,
            name: user.name
        }
    };
};
