import type { Request, Response } from "express";
import { ZodError } from "zod";

import {
  registerUser,
  loginUser,
  EmailAlreadyRegisteredError,
  InvalidCredentialsError
} from "../services/auth.service.js";

import { getDatabase } from "../database/connection.js";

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

export async function login(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const result = await loginUser(req.body);

    res.cookie("pulso_session", result.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 15 * 60 * 1000
    });

    res.status(200).json({
      message: "Login realizado com sucesso.",
      user: result.user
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

    if (error instanceof InvalidCredentialsError) {
      res.status(401).json({
        message: error.message
      });

      return;
    }

    console.error("Erro ao realizar login:", error);

    res.status(500).json({
      message: "Não foi possível realizar o login."
    });
  }
}

export async function getCurrentUser(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const userId = req.user?.id;

    if (!userId) {
      res.status(401).json({
        message: "Autenticação necessária."
      });
      return;
    }

    const pool = getDatabase();

    const result = await pool
      .request()
      .input("userId", userId)
      .query(`
        SELECT
          id,
          name,
          email,
          created_at
        FROM users
        WHERE id = @userId
      `);

    const user = result.recordset[0];

    if (!user) {
      res.status(401).json({
        message: "Usuário não encontrado."
      });
      return;
    }

    res.status(200).json({
      user
    });
  } catch (error) {
    console.error("Erro ao consultar usuário autenticado:", error);

    res.status(500).json({
      message: "Não foi possível consultar o usuário."
    });
  }
}
