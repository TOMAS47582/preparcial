// ============================================================
// Rutas de medicamentos
// Recordatorio (Clase 03): las rutas fijas van antes que las variables.
// ============================================================
const express = require("express");
const router = express.Router();

const { obtenerMedicamentos, obtenerAReponer } = require("../controllers/medicamentos.controller");

// GET /api/medicamentos            -> usp_ListarMedicamentos
router.get("/", obtenerMedicamentos);

// GET /api/medicamentos/a-reponer  -> usp_MedicamentosAReponer
router.get("/a-reponer", obtenerAReponer);

module.exports = router;
