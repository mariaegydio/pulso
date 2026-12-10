import bcrypt from "bcryptjs";
import { z } from "zod";

import {
  createUser,
  findUserByEmail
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

export class EmailAlreadyRegisteredError extends Error {
  constructor() {
    super("E-mail já cadastrado.");
    this.name = "EmailAlreadyRegisteredError";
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

