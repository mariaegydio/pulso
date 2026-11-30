import type { Request, Response } from "express";

export function checkHealth(req: Request, res: Response) {
  return res.status(200).json({
    status: "OK",
    message: "API PULSO funcionando"
  });
}