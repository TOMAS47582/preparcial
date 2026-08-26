// ============================================================
// Rutas de reportes (solo lectura)
// ============================================================
const express = require("express");
const router = express.Router();

const {
  obtenerResumen,
  obtenerVentasPorDia,
  obtenerMasVendidos
} = require("../controllers/reportes.controller");

// GET /api/reportes/resumen        -> usp_ResumenFarmacia (KPIs del día)
router.get("/resumen", obtenerResumen);

// GET /api/reportes/ventas-por-dia -> usp_VentasPorDia
router.get("/ventas-por-dia", obtenerVentasPorDia);

// GET /api/reportes/mas-vendidos   -> usp_MasVendidos (TOP 5)
router.get("/mas-vendidos", obtenerMasVendidos);

module.exports = router;
