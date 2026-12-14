import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";

import {
  createUser,
  findUserByEmail,
  findUserCredentialsByEmail
} from "../repositories/auth.repository.js";

const registerSchema = z.object({
  name: z.string()
    .trim()
    .min(2, "Nome deve ter pelo menos 2 caracteres")
    .max(100, "Nome muito longo"),

  email: z.string()
    .trim()
    .email("E-mail inválido")
    .max(255, "E-mail muito longo"),

  password: z.string()
    .min(8, "A senha deve ter pelo menos 8 caracteres")
    .refine(
      (value) => Buffer.byteLength(value, "utf8") <= 72,
      "A senha ultrapassa o limite permitido."
    )
}).strict();

const loginSchema = z.object({
  email: z.string()
    .trim()
    .email("E-mail inválido")
    .max(255, "E-mail muito longo"),

  password: z.string().min(1, "Senha obrigatória")
}).strict();

export class EmailAlreadyRegisteredError extends Error {
  constructor() {
    super("E-mail já cadastrado.");
    this.name = "EmailAlreadyRegisteredError";
  }
}

export class InvalidCredentialsError extends Error {
  constructor() {
    super("E-mail ou senha incorretos.");
    this.name = "InvalidCredentialsError";
  }
}

export async function registerUser(data: unknown) {
  const validatedData = registerSchema.parse(data);

  const email = validatedData.email.toLowerCase();

  const userAlreadyExists = await findUserByEmail(email);

  if (userAlreadyExists) {
    throw new EmailAlreadyRegisteredError();
  }

  const passwordHash = await bcrypt.hash(
    validatedData.password,
    12
  );

  try {
    const user = await createUser({
      name: validatedData.name,
      email,
      passwordHash
    });

    return user;
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "number" in error &&
      (error.number === 2627 || error.number === 2601)
    ) {
      throw new EmailAlreadyRegisteredError();
    }

    throw error;
  }
}

export async function loginUser(data: unknown) {
  const validatedData = loginSchema.parse(data);

  const email = validatedData.email.toLowerCase();

  const user = await findUserCredentialsByEmail(email);

  if (!user) {
    throw new InvalidCredentialsError();
  }

  const passwordMatches = await bcrypt.compare(
    validatedData.password,
    user.password_hash
  );

  if (!passwordMatches) {
    throw new InvalidCredentialsError();
  }

  const jwtSecret = process.env.JWT_SECRET;

  if (!jwtSecret) {
    throw new Error("JWT_SECRET não configurado.");
  }

  const token = jwt.sign(
    { sub: String(user.id) },
    jwtSecret,
    {
      expiresIn: "15m",
      issuer: "pulso",
      audience: "pulso"
    }
  );

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email
    }
  };
}
