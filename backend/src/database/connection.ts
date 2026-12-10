import sql from "mssql";
import dotenv from "dotenv";

dotenv.config();

const config: sql.config = {
  user: process.env.DB_USER!,
  password: process.env.DB_PASSWORD!,
  server: process.env.DB_SERVER!,
  database: process.env.DB_DATABASE!,
  port: Number(process.env.DB_PORT),
  options: {
    encrypt: false,
    trustServerCertificate: true
  }
};

export async function connectDatabase(): Promise<sql.ConnectionPool> {
  try {
    const pool = await sql.connect(config);

    console.log("Banco de dados PULSO conectado!");

    return pool;
  } catch (error) {
    console.error("Erro ao conectar ao SQL Server:", error);
    throw error;
  }
}