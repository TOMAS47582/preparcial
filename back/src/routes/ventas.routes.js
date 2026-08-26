// ============================================================
// Rutas de ventas
// ============================================================
const express = require("express");
const router = express.Router();

const { obtenerVentas, registrarVenta } = require("../controllers/ventas.controller");

// GET  /api/ventas  -> últimas ventas con su total (usp_ListarVentas)
router.get("/", obtenerVentas);

// POST /api/ventas  -> registra una venta { cliente, idMedicamento, cantidad }
router.post("/", registrarVenta);

module.exports = router;
