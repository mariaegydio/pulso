import express from "express";

const app = express();

const PORT = 3000;

app.get("/", (req, res) => {
  res.json({
    message: "Bem-vinda ao PULSO!",
    status: "Servidor funcionando"
  });
});

app.listen(PORT, () => {
  console.log(`PULSO rodando em http://localhost:${PORT}`);
});
