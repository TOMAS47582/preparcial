// ============================================================
// Controlador de ventas: la operación integradora.
// El SP hace todo (venta + detalle + stock) de forma atómica;
// acá solo se validan presencias y se traducen los errores.
// ============================================================
const { sql, getConnection } = require("../config/db");

function esErrorDeNegocio(error) {
  return typeof error.number === "number" && error.number >= 50000;
}

// GET /api/ventas
async function obtenerVentas(req, res) {
  try {
    const pool = await getConnection();
    const resultado = await pool.request().execute("usp_ListarVentas");
    res.json(resultado.recordset);
  } catch (error) {
    res.status(500).json({ mensaje: "Error al obtener ventas", error: error.message });
  }
}

// POST /api/ventas   Body: { cliente, idMedicamento, cantidad }
async function registrarVenta(req, res) {
  try {
    const { cliente, idMedicamento, cantidad } = req.body;

    if (!cliente || !idMedicamento || !cantidad) {
      return res.status(400).json({ mensaje: "Debe completar todos los datos" });
    }

    const pool = await getConnection();
    const resultado = await pool.request()
      .input("Cliente", sql.NVarChar(100), cliente)
      .input("IdMedicamento", sql.Int, idMedicamento)
      .input("Cantidad", sql.Int, cantidad)
      .execute("usp_RegistrarVenta");

    res.status(201).json({
      mensaje: "Venta registrada correctamente",
      idVenta: resultado.recordset[0].idVenta
    });
  } catch (error) {
    if (error.number === 50002) {
      return res.status(404).json({ mensaje: error.message });
    }
    if (esErrorDeNegocio(error)) {
      // 50001 stock insuficiente, 50003 falta cliente, 50004 cantidad inválida
      return res.status(400).json({ mensaje: error.message });
    }
    res.status(500).json({ mensaje: "Error al registrar la venta", error: error.message });
  }
}

module.exports = { obtenerVentas, registrarVenta };
