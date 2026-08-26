// ============================================================
// Controlador de reportes (Clase 04: la base calcula,
// el back transporta, el front presenta)
// ============================================================
const { getConnection } = require("../config/db");

// GET /api/reportes/resumen
async function obtenerResumen(req, res) {
  try {
    const pool = await getConnection();
    const resultado = await pool.request().execute("usp_ResumenFarmacia");
    res.json(resultado.recordset[0]);
  } catch (error) {
    res.status(500).json({ mensaje: "Error al obtener el resumen", error: error.message });
  }
}

// GET /api/reportes/ventas-por-dia
async function obtenerVentasPorDia(req, res) {
  try {
    const pool = await getConnection();
    const resultado = await pool.request().execute("usp_VentasPorDia");
    res.json(resultado.recordset);
  } catch (error) {
    res.status(500).json({ mensaje: "Error al obtener ventas por día", error: error.message });
  }
}

// GET /api/reportes/mas-vendidos
async function obtenerMasVendidos(req, res) {
  try {
    const pool = await getConnection();
    const resultado = await pool.request().execute("usp_MasVendidos");
    res.json(resultado.recordset);
  } catch (error) {
    res.status(500).json({ mensaje: "Error al obtener los más vendidos", error: error.message });
  }
}

module.exports = { obtenerResumen, obtenerVentasPorDia, obtenerMasVendidos };
