// ============================================================
// Front - Farmacia Del Pueblo (Clase 06, integradora)
// Todo lo aprendido, junto: combos desde la BD (C01), reglas
// de negocio visibles (C02), códigos de estado (C03), reportes
// que se recalculan solos (C04) y venta con detalle N:M (C05).
// ============================================================
const API_URL = "http://localhost:3000/api";

// Elementos del DOM
const formulario = document.querySelector("#formVenta");
const inputCliente = document.querySelector("#cliente");
const selectMedicamento = document.querySelector("#medicamento");
const inputCantidad = document.querySelector("#cantidad");
const mensaje = document.querySelector("#mensaje");
const listadoVentas = document.querySelector("#listadoVentas");
const kpiVentasHoy = document.querySelector("#kpiVentasHoy");
const kpiTotalHoy = document.querySelector("#kpiTotalHoy");
const kpiAReponer = document.querySelector("#kpiAReponer");
const cuerpoMedicamentos = document.querySelector("#tablaMedicamentos tbody");
const cuerpoVentasPorDia = document.querySelector("#tablaVentasPorDia tbody");
const cuerpoMasVendidos = document.querySelector("#tablaMasVendidos tbody");

const formatoPrecio = new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0
});

const formatoFecha = new Intl.DateTimeFormat("es-AR", {
    day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit"
});

// ------------------------------------------------------------
// KPIs del día
// ------------------------------------------------------------
async function cargarResumen() {
    try {
        const respuesta = await fetch(`${API_URL}/reportes/resumen`);

        if (!respuesta.ok) {
            throw new Error("Error al obtener el resumen");
        }

        const resumen = await respuesta.json();

        kpiVentasHoy.textContent = resumen.ventasHoy;
        kpiTotalHoy.textContent = formatoPrecio.format(resumen.totalHoy);
        kpiAReponer.textContent = resumen.medicamentosAReponer;

    } catch (error) {
        mostrarMensaje("No se pudo conectar con la API.", "error");
        console.error(error);
    }
}

// ------------------------------------------------------------
// Combo de medicamentos: muestra precio y stock disponibles
// ------------------------------------------------------------
async function cargarMedicamentos() {
    try {
        const respuesta = await fetch(`${API_URL}/medicamentos`);

        if (!respuesta.ok) {
            throw new Error("Error al obtener medicamentos");
        }

        const medicamentos = await respuesta.json();

        // 1) El combo del mostrador
        selectMedicamento.innerHTML = '<option value="">Seleccione un medicamento</option>';

        medicamentos.forEach(medicamento => {
            selectMedicamento.innerHTML += `
                <option value="${medicamento.idMedicamento}">
                    ${medicamento.nombre} — ${formatoPrecio.format(medicamento.precio)}
                    (stock: ${medicamento.stock})
                </option>
            `;
        });

        // 2) La tabla de stock
        cuerpoMedicamentos.innerHTML = "";

        medicamentos.forEach(medicamento => {
            const hayQueReponer = medicamento.aReponer === 1 || medicamento.aReponer === true;
            const requiereReceta = medicamento.requiereReceta === 1 || medicamento.requiereReceta === true;

            cuerpoMedicamentos.innerHTML += `
                <tr>
                    <td>${medicamento.nombre}
                        ${requiereReceta ? '<span class="chip receta">Receta</span>' : ""}
                        ${hayQueReponer ? '<span class="chip reponer">Reponer</span>' : ""}
                    </td>
                    <td>${medicamento.laboratorio}</td>
                    <td class="numero">${formatoPrecio.format(medicamento.precio)}</td>
                    <td class="numero ${hayQueReponer ? "rojo" : ""}">
                        ${medicamento.stock} (mín. ${medicamento.stockMinimo})
                    </td>
                </tr>
            `;
        });

    } catch (error) {
        selectMedicamento.innerHTML = '<option value="">No se pudo cargar</option>';
        mostrarMensaje("No se pudo conectar con la API.", "error");
        console.error(error);
    }
}

// ------------------------------------------------------------
// Últimas ventas
// ------------------------------------------------------------
async function cargarVentas() {
    try {
        const respuesta = await fetch(`${API_URL}/ventas`);
        const ventas = await respuesta.json();

        listadoVentas.innerHTML = "";

        if (ventas.length === 0) {
            listadoVentas.innerHTML = '<p class="sin-resultados">Sin ventas registradas.</p>';
            return;
        }

        ventas.forEach(venta => {
            listadoVentas.innerHTML += `
                <div class="venta">
                    <span>${formatoFecha.format(new Date(venta.fechaHora))} — ${venta.cliente}
                          (${venta.unidades} u.)</span>
                    <span class="monto">${formatoPrecio.format(venta.total)}</span>
                </div>
            `;
        });

    } catch (error) {
        console.error(error);
    }
}

// ------------------------------------------------------------
// Reportes
// ------------------------------------------------------------
async function cargarVentasPorDia() {
    try {
        const respuesta = await fetch(`${API_URL}/reportes/ventas-por-dia`);
        const filas = await respuesta.json();

        cuerpoVentasPorDia.innerHTML = "";
        filas.forEach(fila => {
            cuerpoVentasPorDia.innerHTML += `
                <tr>
                    <td>${fila.dia.split("T")[0]}</td>
                    <td class="numero">${fila.ventas}</td>
                    <td class="numero">${fila.unidades}</td>
                    <td class="numero">${formatoPrecio.format(fila.total)}</td>
                </tr>
            `;
        });

    } catch (error) {
        console.error(error);
    }
}

async function cargarMasVendidos() {
    try {
        const respuesta = await fetch(`${API_URL}/reportes/mas-vendidos`);
        const filas = await respuesta.json();

        cuerpoMasVendidos.innerHTML = "";
        filas.forEach(fila => {
            cuerpoMasVendidos.innerHTML += `
                <tr>
                    <td>${fila.medicamento}</td>
                    <td class="numero">${fila.unidadesVendidas}</td>
                    <td class="numero">${formatoPrecio.format(fila.totalVendido)}</td>
                </tr>
            `;
        });

    } catch (error) {
        console.error(error);
    }
}

// ------------------------------------------------------------
// POST: registrar la venta. Si la base la rechaza (stock,
// datos inválidos), el mensaje del THROW se muestra tal cual.
// ------------------------------------------------------------
async function registrarVenta(evento) {
    evento.preventDefault();

    const nuevaVenta = {
        cliente: inputCliente.value.trim(),
        idMedicamento: Number(selectMedicamento.value),
        cantidad: Number(inputCantidad.value)
    };

    if (nuevaVenta.cliente === "" || !nuevaVenta.idMedicamento || !nuevaVenta.cantidad) {
        mostrarMensaje("Debe completar todos los datos.", "error");
        return;
    }

    try {
        const respuesta = await fetch(`${API_URL}/ventas`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(nuevaVenta)
        });

        const data = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(data.mensaje);
        }

        mostrarMensaje("Venta registrada correctamente.", "ok");
        formulario.reset();
        inputCantidad.value = 1;
        cargarTodo();

    } catch (error) {
        mostrarMensaje(`Error: ${error.message}`, "error");
        console.error(error);
    }
}

// ------------------------------------------------------------
// Utilidades
// ------------------------------------------------------------
function mostrarMensaje(texto, tipo) {
    mensaje.textContent = texto;
    mensaje.className = `mensaje ${tipo}`;
}

function cargarTodo() {
    cargarResumen();
    cargarMedicamentos();
    cargarVentas();
    cargarVentasPorDia();
    cargarMasVendidos();
}

// Eventos e inicialización
formulario.addEventListener("submit", registrarVenta);
cargarTodo();
