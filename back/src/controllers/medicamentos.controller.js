// ============================================================
// Controlador de medicamentos
// ============================================================
const { getConnection } = require("../config/db");

// GET /api/medicamentos
async function obtenerMedicamentos(req, res) {
  try {
    const pool = await getConnection();
    const resultado = await pool.request().execute("usp_ListarMedicamentos");
    res.json(resultado.recordset);
  } catch (error) {
    res.status(500).json({ mensaje: "Error al obtener medicamentos", error: error.message });
  }
}

// GET /api/medicamentos/a-reponer
async function obtenerAReponer(req, res) {
  try {
    const pool = await getConnection();
    const resultado = await pool.request().execute("usp_MedicamentosAReponer");
    res.json(resultado.recordset);
  } catch (error) {
    res.status(500).json({ mensaje: "Error al obtener medicamentos a reponer", error: error.message });
  }
}

module.exports = { obtenerMedicamentos, obtenerAReponer };
