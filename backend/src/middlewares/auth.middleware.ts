import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

interface TokenPayload {
  sub: string;
  iss: string;
  aud: string;
}

export function authenticateToken(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const token = req.cookies?.pulso_session;

  if (!token) {
    res.status(401).json({
      message: "Autenticação necessária."
    });
    return;
  }

  const jwtSecret = process.env.JWT_SECRET;

  if (!jwtSecret) {
    console.error("JWT_SECRET não configurado.");

    res.status(500).json({
      message: "Erro interno de autenticação."
    });
    return;
  }

  try {
    const decoded = jwt.verify(token, jwtSecret, {
      issuer: "pulso",
      audience: "pulso"
    }) as TokenPayload;

    const userId = Number(decoded.sub);

    if (!Number.isSafeInteger(userId) || userId <= 0) {
      res.status(401).json({
        message: "Sessão inválida."
      });
      return;
    }

    req.user = {
      id: userId
    };

    next();
  } catch {
    res.status(401).json({
      message: "Sessão inválida ou expirada."
    });
  }
}
