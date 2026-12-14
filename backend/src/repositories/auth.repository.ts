import sql from "mssql";
import { getDatabase } from "../database/connection.js";

interface CreateUserData {
  name: string;
  email: string;
  passwordHash: string;
}

interface CreatedUser {
  id: number;
  name: string;
  email: string;
  created_at: Date;
}

interface UserCredentials {
  id: number;
  name: string;
  email: string;
  password_hash: string;
}

export async function findUserByEmail(
  email: string
): Promise<boolean> {
  const pool = getDatabase();

  const result = await pool
    .request()
    .input("email", sql.VarChar(255), email)
    .query(`
      SELECT id
      FROM users
      WHERE email = @email
    `);

  return result.recordset.length > 0;
}

export async function createUser(
  userData: CreateUserData
): Promise<CreatedUser> {
  const pool = getDatabase();

  const result = await pool
    .request()
    .input("name", sql.VarChar(100), userData.name)
    .input("email", sql.VarChar(255), userData.email)
    .input(
      "passwordHash",
      sql.VarChar(255),
      userData.passwordHash
    )
    .query(`
      INSERT INTO users (name, email, password_hash)
      OUTPUT
        INSERTED.id,
        INSERTED.name,
        INSERTED.email,
        INSERTED.created_at
      VALUES (
        @name,
        @email,
        @passwordHash
      )
    `);

  return result.recordset[0] as CreatedUser;
}

export async function findUserCredentialsByEmail(
  email: string
): Promise<UserCredentials | null> {
  const pool = getDatabase();

  const result = await pool
    .request()
    .input("email", sql.VarChar(255), email)
    .query(`
      SELECT
        id,
        name,
        email,
        password_hash
      FROM users
      WHERE email = @email
    `);

  const user = result.recordset[0] as UserCredentials | undefined;

  return user ?? null;
}
