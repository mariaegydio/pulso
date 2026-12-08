
import app from "./app.js";
import { connectDatabase } from "./database/connection.js";

const PORT = 3000;

async function startServer() {
  try {
    await connectDatabase();

    app.listen(PORT, () => {
      console.log(`PULSO rodando em http://localhost:${PORT}`);
    });
  } catch {
    console.error("Não foi possível iniciar o servidor.");
  }
}

startServer();
