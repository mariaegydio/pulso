import type { Request, Response } from "express";
import { ZodError } from "zod";

import {
  registerUser,
  EmailAlreadyRegisteredError
} from "../services/auth.service.js";

export async function register(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const user = await registerUser(req.body);

    res.status(201).json({
      message: "Conta criada com sucesso.",
      user
    });

    return;
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(400).json({
        message: "Dados inválidos.",
        errors: error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message
        }))
      });

      return;
    }

    if (error instanceof EmailAlreadyRegisteredError) {
      res.status(409).json({
        message: error.message
      });

      return;
    }

    console.error("Erro ao cadastrar usuário:", error);

    res.status(500).json({
      message: "Não foi possível criar sua conta."
    });
  }
}
