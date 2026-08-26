// ============================================================
// Servidor principal de la API - Farmacia Del Pueblo
// Clase 06: Práctica integradora (pre-Parcial 3)
// ============================================================
const express = require("express");
const cors = require("cors");
const path = require("path");

require("dotenv").config({ path: path.join(__dirname, "../.env") });

const medicamentosRoutes = require("./routes/medicamentos.routes");
const ventasRoutes = require("./routes/ventas.routes");
const reportesRoutes = require("./routes/reportes.routes");

const app = express();

// Middlewares globales
app.use(cors());
app.use(express.json());

// Rutas de la API
app.use("/api/medicamentos", medicamentosRoutes);
app.use("/api/ventas", ventasRoutes);
app.use("/api/reportes", reportesRoutes);

// Ruta raíz: verificación rápida de que la API está viva
app.get("/", (req, res) => {
  res.send("API Farmacia Del Pueblo funcionando");
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
});
