
import sql from "mssql";
import { readdir, readFile } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { connectDatabase } from "./connection.js";

const currentDirectory = dirname(fileURLToPath(import.meta.url));
const migrationsDirectory = join(currentDirectory, "migrations");

async function runMigrations() {
  const pool = await connectDatabase();

  try {
    const files = (await readdir(migrationsDirectory))
      .filter((file) => file.endsWith(".sql"))
      .sort();

    for (const file of files) {
      const alreadyApplied = await pool
        .request()
        .input("migrationName", sql.VarChar(255), file)
        .query(`
          SELECT id
          FROM dbo.schema_migrations
          WHERE migration_name = @migrationName
        `);

      if (alreadyApplied.recordset.length > 0) {
        console.log(`Já aplicada: ${file}`);
        continue;
      }

      console.log(`Executando: ${file}`);

      const filePath = join(migrationsDirectory, file);
      const content = await readFile(filePath, "utf-8");

      // GO separa lotes de comandos SQL no SQL Server.
      const batches = content
        .split(/^\s*GO\s*;?\s*$/gim)
        .filter((batch) => batch.trim().length > 0);

      const transaction = new sql.Transaction(pool);

      try {
        await transaction.begin();

        for (const batch of batches) {
          await new sql.Request(transaction).batch(batch);
        }

        await new sql.Request(transaction)
          .input("migrationName", sql.VarChar(255), file)
          .query(`
            INSERT INTO dbo.schema_migrations (migration_name)
            VALUES (@migrationName)
          `);

        await transaction.commit();

        console.log(`Concluída: ${file}`);
      } catch (error) {
        await transaction.rollback();
        throw error;
      }
    }

    console.log("Migrações finalizadas!");
  } catch (error) {
    console.error("Erro ao executar migrações:", error);
    process.exitCode = 1;
  } finally {
    await pool.close();
  }
}

runMigrations();
