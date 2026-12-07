
// ==========================================
// FADEX - PANEL DEL ADMINISTRADOR
// ==========================================


// ==========================================
// 1. FUNCIÓN PRINCIPAL
// ==========================================


function obtenerContenidoAdmin(pagina) {

    switch (pagina) {

        case "resumen":
            return mostrarResumenAdmin();

        case "reservas":
            return mostrarReservasAdmin();

        case "ventas":
            return mostrarVentasAdmin();

        case "pagos":
            return mostrarPagosAdmin();

        case "clientes":
            return mostrarClientesAdmin();

        case "barberos":
            return mostrarBarberosAdmin();

        case "usuarios":
            return mostrarUsuariosAdmin();

        case "catalogo":
            return mostrarCatalogoAdmin();

        case "fidelizacion":
            return mostrarFidelizacionAdmin();

        case "reportes":
            return mostrarReportesAdmin();

        case "configuracion":
            return mostrarConfiguracionAdmin();

        case "perfil":
            return mostrarPerfilAdmin();

        default:
            return `
                <div class="dashboard-panel">
                    <h3 class="panel-title">Módulo no encontrado</h3>
                    <p>Selecciona una opción del menú.</p>
                </div>
            `;
    }
}



// ==========================================
// 2. RESUMEN DEL ADMINISTRADOR
// ==========================================

function mostrarResumenAdmin() {

    const clientes = obtenerDatos("fadexClientes");
    const barberos = obtenerDatos("fadexBarberos");
    const reservas = obtenerDatos("fadexReservas");
    const ventas = obtenerDatos("fadexVentas");

    const ingresos = ventas.reduce(
        (total, venta) => total + Number(venta.total),
        0
    );

    const reservasPendientes = reservas.filter(
        reserva => reserva.estado === "Pendiente"
    ).length;

    return `
        <h2 class="dashboard-title">Resumen general</h2>
        <p class="dashboard-subtitle">
            Bienvenido al panel de administración de FadeX.
        </p>

        <div class="stats-grid">

            <div class="stat-card">
                <span class="stat-card-label">Clientes registrados</span>
                <h3 class="stat-card-value">${clientes.length}</h3>
                <p class="stat-card-description">Clientes de FadeX</p>
            </div>

            <div class="stat-card">
                <span class="stat-card-label">Barberos</span>
                <h3 class="stat-card-value">${barberos.length}</h3>
                <p class="stat-card-description">Personal registrado</p>
            </div>

            <div class="stat-card">
                <span class="stat-card-label">Reservas</span>
                <h3 class="stat-card-value">${reservas.length}</h3>
                <p class="stat-card-description">
                    ${reservasPendientes} pendientes
                </p>
            </div>

            <div class="stat-card">
                <span class="stat-card-label">Ingresos registrados</span>
                <h3 class="stat-card-value">S/ ${ingresos.toFixed(2)}</h3>
                <p class="stat-card-description">Ventas de demostración</p>
            </div>

        </div>

        <div class="dashboard-panel">
            <h3 class="panel-title">Últimas reservas</h3>
            ${crearTablaReservasAdmin(reservas.slice(-5).reverse())}
        </div>
    `;
}


// ==========================================
// 3. TABLA DE RESERVAS
// ==========================================

function crearTablaReservasAdmin(reservas) {

    if (reservas.length === 0) {
        return "<p>No hay reservas registradas.</p>";
    }

    return `
        <div class="table-container">
            <table class="dashboard-table">

                <thead>
                    <tr>
                        <th>Cliente</th>
                        <th>Barbero</th>
                        <th>Servicio</th>
                        <th>Fecha de reserva</th>
                        <th>Fecha de atención</th>
                        <th>Hora</th>
                        <th>Estado</th>
                    </tr>
                </thead>

                <tbody>
                    ${reservas.map(reserva => `
                        <tr>
                            <td>${reserva.cliente}</td>
                            <td>${reserva.barbero}</td>
                            <td>${reserva.servicio}</td>
                        <td>
                            ${reserva.fechaReserva
            ? formatearFechaCliente(reserva.fechaReserva)
            : "No registrada"}
                        </td>

                        <td>${formatearFechaCliente(reserva.fecha)}</td>

                        <td>${reserva.hora}</td>
                            <td>
                                <span class="status ${obtenerClaseEstado(reserva.estado)}">
                                    ${reserva.estado}
                                </span>
                            </td>
                        </tr>
                    `).join("")}
                </tbody>

            </table>
        </div>
    `;
}


// ==========================================
// 4. GESTIÓN DE RESERVAS
// ==========================================

function mostrarReservasAdmin() {

    const reservas = obtenerDatos("fadexReservas");

    return `
        <h2 class="dashboard-title">Gestión de reservas</h2>
        <p class="dashboard-subtitle">
            Consulta y administra las citas de la barbería.
        </p>

        <div class="dashboard-panel">

            <div class="dashboard-toolbar">
                <h3 class="panel-title">Reservas registradas</h3>

                <button class="dashboard-button"
                    onclick="agregarReservaDemo()">
                    + Nueva reserva
                </button>
            </div>

            ${crearTablaReservasAdmin(reservas)}

        </div>
    `;
}


function agregarReservaDemo() {

    const clientes = obtenerDatos("fadexClientes");

    const barberos = obtenerDatos("fadexBarberos").filter(
        barbero => !barbero.estado || barbero.estado === "Activo"
    );

    const servicios = obtenerDatos("fadexServicios").filter(
        servicio => !servicio.estado || servicio.estado === "Activo"
    );

    // Comprobar que existan los datos necesarios.
    if (
        clientes.length === 0 ||
        barberos.length === 0 ||
        servicios.length === 0
    ) {
        alert(
            "No hay suficientes clientes, barberos o servicios activos para crear una reserva."
        );
        return;
    }

    // Seleccionar los primeros registros disponibles.
    const cliente = clientes[0];
    const barbero = barberos[0];
    const servicio = servicios[0];

    // Utilizar la fecha local para evitar errores de zona horaria.
    const fecha = obtenerFechaLocal();

    // Mantener la hora de demostración.
    const hora = "16:00";

    const duracionNueva = Number(servicio.duracion || 30);

    const reservas = obtenerDatos("fadexReservas");

    // Comprobar si el barbero ya tiene una cita en ese horario.
    const horarioOcupado = reservas.some(reserva => {

        if (
            Number(reserva.barberoId) !== Number(barbero.id) ||
            reserva.fecha !== fecha
        ) {
            return false;
        }

        if (
            reserva.estado !== "Pendiente" &&
            reserva.estado !== "Confirmada"
        ) {
            return false;
        }

        return existeCruceHorario(
            hora,
            duracionNueva,
            reserva.hora,
            Number(reserva.duracion || 30)
        );
    });

    if (horarioOcupado) {
        alert(
            "El barbero seleccionado ya tiene una reserva que se cruza con las 16:00. No se pudo crear la reserva."
        );
        return;
    }

    // Crear la reserva con la misma estructura
    // utilizada en el panel del cliente.
    const nuevaReserva = {

        id: Date.now(),

        fechaReserva: obtenerFechaLocal(),

        clienteId: cliente.id,
        cliente: cliente.nombre,

        barberoId: barbero.id,
        barbero: barbero.nombre,

        servicioId: servicio.id,
        servicio: servicio.nombre,

        fecha: fecha,
        hora: hora,

        precio: Number(servicio.precio),
        duracion: duracionNueva,

        estado: "Pendiente"
    };

    reservas.push(nuevaReserva);

    guardarDatos("fadexReservas", reservas);

    alert("Reserva de demostración creada correctamente.");

    navegarDashboard("reservas");
}

// ==========================================
// 5. GESTIÓN DE VENTAS
// ==========================================

function mostrarVentasAdmin() {

    const ventas = obtenerDatos("fadexVentas");

    const total = ventas.reduce(
        (suma, venta) => suma + Number(venta.total),
        0
    );

    return `
        <h2 class="dashboard-title">Ventas</h2>
        <p class="dashboard-subtitle">
            Consulta las ventas registradas en FadeX.
        </p>

        <div class="stats-grid">

            <div class="stat-card">
                <span class="stat-card-label">Ventas registradas</span>
                <h3 class="stat-card-value">${ventas.length}</h3>
            </div>

            <div class="stat-card">
                <span class="stat-card-label">Total vendido</span>
                <h3 class="stat-card-value">S/ ${total.toFixed(2)}</h3>
            </div>

        </div>

        <div class="dashboard-panel">

            <h3 class="panel-title">Historial de ventas</h3>

            <div class="table-container">
                <table class="dashboard-table">

                    <thead>
                        <tr>
                            <th>Descripción</th>
                            <th>Cliente</th>
                            <th>Fecha</th>
                            <th>Método de pago</th>
                            <th>Total</th>
                        </tr>
                    </thead>

                    <tbody>
                        ${ventas.map(venta => `
                            <tr>
                                <td>${venta.descripcion}</td>
                                <td>${venta.cliente}</td>
                                <td>${venta.fecha}</td>
                                <td>${venta.metodoPago}</td>
                                <td>S/ ${Number(venta.total).toFixed(2)}</td>
                            </tr>
                        `).join("")}
                    </tbody>

                </table>
            </div>

        </div>
    `;
}


// ==========================================
// 6. GESTIÓN DE PAGOS
// ==========================================

function mostrarPagosAdmin() {

    const ventas = obtenerDatos("fadexVentas");

    return `
        <h2 class="dashboard-title">Pagos</h2>
        <p class="dashboard-subtitle">
            Consulta los pagos registrados.
        </p>

        <div class="dashboard-panel">

            <h3 class="panel-title">Historial de pagos</h3>

            <div class="table-container">
                <table class="dashboard-table">

                    <thead>
                        <tr>
                            <th>Cliente</th>
                            <th>Concepto</th>
                            <th>Método</th>
                            <th>Monto</th>
                            <th>Estado</th>
                        </tr>
                    </thead>

                    <tbody>
                        ${ventas.map(venta => `
                            <tr>
                                <td>${venta.cliente}</td>
                                <td>${venta.descripcion}</td>
                                <td>${venta.metodoPago}</td>
                                <td>S/ ${Number(venta.total).toFixed(2)}</td>
                                <td>
                                    <span class="status status-confirmed">
                                        Pagado
                                    </span>
                                </td>
                            </tr>
                        `).join("")}
                    </tbody>

                </table>
            </div>

        </div>
    `;
}


// ==========================================
// 7. GESTIÓN DE CLIENTES
// ==========================================

function mostrarClientesAdmin() {

    const clientes = obtenerDatos("fadexClientes");

    return `
        <h2 class="dashboard-title">Clientes</h2>
        <p class="dashboard-subtitle">
            Administra los clientes registrados.
        </p>

        <div class="dashboard-panel">

            <div class="dashboard-toolbar">
                <h3 class="panel-title">Lista de clientes</h3>

                <button class="dashboard-button"
                    onclick="agregarClienteDemo()">
                    + Nuevo cliente
                </button>
            </div>

            <div class="table-container">
                <table class="dashboard-table">

                    <thead>
                        <tr>
                            <th>Nombre</th>
                            <th>Correo</th>
                            <th>Teléfono</th>
                        </tr>
                    </thead>

                    <tbody>
                        ${clientes.map(cliente => `
                            <tr>
                                <td>${cliente.nombre}</td>
                                <td>${cliente.correo}</td>
                                <td>${cliente.telefono}</td>
                            </tr>
                        `).join("")}
                    </tbody>

                </table>
            </div>

        </div>
    `;
}


function agregarClienteDemo() {

    const nombre = prompt("Nombre del nuevo cliente:");

    if (!nombre || !nombre.trim()) return;

    const correo = prompt("Correo electrónico:");

    if (!correo || !correo.trim()) return;

    const telefono = prompt("Número de teléfono:");

    if (!telefono || !telefono.trim()) return;

    const clientes = obtenerDatos("fadexClientes");

    clientes.push({
        id: Date.now(),
        nombre: nombre.trim(),
        correo: correo.trim(),
        telefono: telefono.trim()
    });

    guardarDatos("fadexClientes", clientes);

    alert("Cliente registrado correctamente.");

    navegarDashboard("clientes");
}


// ==========================================
// 8. GESTIÓN DE BARBEROS
// ==========================================

function mostrarBarberosAdmin() {

    const barberos = obtenerDatos("fadexBarberos");

    return `
        <h2 class="dashboard-title">Barberos</h2>
        <p class="dashboard-subtitle">
            Administra el personal de FadeX.
        </p>

        <div class="dashboard-panel">

            <div class="dashboard-toolbar">
                <h3 class="panel-title">Personal registrado</h3>

                <button class="dashboard-button"
                    onclick="agregarBarberoDemo()">
                    + Nuevo barbero
                </button>
            </div>

            <div class="table-container">
                <table class="dashboard-table">

                    <thead>
                        <tr>
                            <th>Nombre</th>
                            <th>Correo</th>
                            <th>Especialidad</th>
                            <th>Teléfono</th>
                            <th>Estado</th>
                        </tr>
                    </thead>

                    <tbody>
                        ${barberos.map(barbero => `
                            <tr>
                                <td>${barbero.nombre}</td>
                                <td>${barbero.correo}</td>
                                <td>${barbero.especialidad}</td>
                                <td>${barbero.telefono}</td>
                                <td>
                                    <span class="status status-confirmed">
                                        ${barbero.estado}
                                    </span>
                                </td>
                            </tr>
                        `).join("")}
                    </tbody>

                </table>
            </div>

        </div>
    `;
}



function agregarBarberoDemo() {

    // Solicitar los datos del nuevo barbero.
    const nombre = prompt("Nombre completo del barbero:");

    if (!nombre || !nombre.trim()) return;

    const correo = prompt("Correo electrónico del barbero:");

    if (!correo || !correo.trim()) return;

    const especialidad = prompt("Especialidad del barbero:");

    if (!especialidad || !especialidad.trim()) return;

    const telefono = prompt("Teléfono del barbero:");

    if (!telefono || !telefono.trim()) return;

    const contrasena = prompt("Contraseña inicial del barbero:");

    if (!contrasena || contrasena.length < 6) {
        alert("La contraseña debe tener al menos 6 caracteres.");
        return;
    }

    // Normalizar el correo.
    const correoNormalizado = correo.trim().toLowerCase();

    // Obtener los usuarios existentes.
    const barberos = obtenerDatos("fadexBarberos");
    const clientes = obtenerDatos("fadexClientes");

    // Evitar correos duplicados.
    const correoExiste = [...barberos, ...clientes].some(
        usuario =>
            usuario.correo &&
            usuario.correo.toLowerCase() === correoNormalizado
    );

    if (correoExiste) {
        alert("Ya existe un usuario registrado con ese correo.");
        return;
    }

    // Crear únicamente un barbero.
    const nuevoBarbero = {

        id: Date.now(),

        nombre: nombre.trim(),

        correo: correoNormalizado,

        especialidad: especialidad.trim(),

        telefono: telefono.trim(),

        contrasena: contrasena,

        estado: "Activo"
    };

    barberos.push(nuevoBarbero);

    // Guardar únicamente en la lista de barberos.
    guardarDatos("fadexBarberos", barberos);

    alert("¡Barbero registrado correctamente!");

    navegarDashboard("barberos");
}



// ==========================================
// 9. GESTIÓN DE USUARIOS
// ==========================================

function mostrarUsuariosAdmin() {

    const clientes = obtenerDatos("fadexClientes");
    const barberos = obtenerDatos("fadexBarberos");

    const usuarios = [
        ...clientes.map(cliente => ({
            nombre: cliente.nombre,
            correo: cliente.correo,
            rol: "Cliente"
        })),

        ...barberos.map(barbero => ({
            nombre: barbero.nombre,
            correo: barbero.correo,
            rol: "Barbero"
        }))
    ];

    return `
        <h2 class="dashboard-title">Usuarios</h2>
        <p class="dashboard-subtitle">
            Consulta los usuarios registrados en el prototipo.
        </p>

        <div class="dashboard-panel">

            <h3 class="panel-title">Usuarios del sistema</h3>

            <div class="table-container">
                <table class="dashboard-table">

                    <thead>
                        <tr>
                            <th>Nombre</th>
                            <th>Correo</th>
                            <th>Rol</th>
                        </tr>
                    </thead>

                    <tbody>
                        ${usuarios.map(usuario => `
                            <tr>
                                <td>${usuario.nombre}</td>
                                <td>${usuario.correo}</td>
                                <td>${usuario.rol}</td>
                            </tr>
                        `).join("")}
                    </tbody>

                </table>
            </div>

        </div>
    `;
}


// ==========================================
// 10. CATÁLOGO DE SERVICIOS Y PRODUCTOS
// ==========================================


function mostrarCatalogoAdmin() {

    const servicios = obtenerDatos("fadexServicios");
    const productos = obtenerDatos("fadexProductos");

    return `
        <div class="dashboard-toolbar">
            <div>
                <h3 class="panel-title">Servicios</h3>
                <p class="texto-gris">Administra los servicios y sus precios.</p>
            </div>

            <button class="btn-dorado" onclick="agregarServicioAdmin()">
                + Nuevo servicio
            </button>
        </div>

        <div class="table-container">
            <table class="dashboard-table">
                <thead>
                    <tr>
                        <th>Servicio</th>
                        <th>Precio</th>
                        <th>Duración</th>
                        <th>Acciones</th>
                    </tr>
                </thead>

                <tbody>
                    ${servicios.map(servicio => `
                        <tr>
                            <td>${servicio.nombre}</td>
                            <td>S/ ${servicio.precio}</td>
                            <td>${servicio.duracion} min</td>
                            <td>
                                <button class="btn-secundario"
                                    onclick="editarServicioAdmin(${servicio.id})">
                                    Editar
                                </button>

                                <button class="btn-secundario"
                                    onclick="eliminarServicioAdmin(${servicio.id})">
                                    Eliminar
                                </button>
                            </td>
                        </tr>
                    `).join("")}
                </tbody>
            </table>
        </div>

        <br>

        <div class="dashboard-toolbar">
            <div>
                <h3 class="panel-title">Productos</h3>
                <p class="texto-gris">Administra los productos y el inventario.</p>
            </div>

            <button class="btn-dorado" onclick="agregarProductoAdmin()">
                + Nuevo producto
            </button>
        </div>

        <div class="table-container">
            <table class="dashboard-table">
                <thead>
                    <tr>
                        <th>Producto</th>
                        <th>Precio</th>
                        <th>Stock</th>
                        <th>Acciones</th>
                    </tr>
                </thead>

                <tbody>
                    ${productos.map(producto => `
                        <tr>
                            <td>${producto.nombre}</td>
                            <td>S/ ${producto.precio}</td>
                            <td>${producto.stock}</td>
                            <td>
                                <button class="btn-secundario"
                                    onclick="editarProductoAdmin(${producto.id})">
                                    Editar
                                </button>

                                <button class="btn-secundario"
                                    onclick="eliminarProductoAdmin(${producto.id})">
                                    Eliminar
                                </button>
                            </td>
                        </tr>
                    `).join("")}
                </tbody>
            </table>
        </div>
    `;
}



// ==========================================
// 11. FIDELIZACIÓN
// ==========================================

function mostrarFidelizacionAdmin() {

    const clientes = obtenerDatos("fadexClientes");

    return `
        <h2 class="dashboard-title">Fidelización</h2>
        <p class="dashboard-subtitle">
            Consulta los clientes registrados en el programa.
        </p>

        <div class="dashboard-panel">

            <h3 class="panel-title">Programa de clientes frecuentes</h3>

            <p>
                En esta sección se podrán administrar puntos,
                recompensas y beneficios para los clientes.
            </p>

            <div class="stats-grid">

                <div class="stat-card">
                    <span class="stat-card-label">Clientes participantes</span>
                    <h3 class="stat-card-value">${clientes.length}</h3>
                </div>

                <div class="stat-card">
                    <span class="stat-card-label">Programa</span>
                    <h3 class="stat-card-value">Activo</h3>
                </div>

            </div>

        </div>
    `;
}


// ==========================================
// 12. REPORTES
// ==========================================

function mostrarReportesAdmin() {

    const ventas = obtenerDatos("fadexVentas");
    const reservas = obtenerDatos("fadexReservas");

    const ingresos = ventas.reduce(
        (total, venta) => total + Number(venta.total),
        0
    );

    const completadas = reservas.filter(
        reserva => reserva.estado === "Completada"
    ).length;

    const pendientes = reservas.filter(
        reserva => reserva.estado === "Pendiente"
    ).length;

    return `
        <h2 class="dashboard-title">Reportes</h2>
        <p class="dashboard-subtitle">
            Estadísticas generales del negocio.
        </p>

        <div class="stats-grid">

            <div class="stat-card">
                <span class="stat-card-label">Ingresos</span>
                <h3 class="stat-card-value">S/ ${ingresos.toFixed(2)}</h3>
            </div>

            <div class="stat-card">
                <span class="stat-card-label">Reservas completadas</span>
                <h3 class="stat-card-value">${completadas}</h3>
            </div>

            <div class="stat-card">
                <span class="stat-card-label">Reservas pendientes</span>
                <h3 class="stat-card-value">${pendientes}</h3>
            </div>

        </div>

        <div class="dashboard-panel">
            <h3 class="panel-title">Información del reporte</h3>

            <p>
                Los resultados se calculan a partir de los datos
                almacenados en el navegador.
            </p>

            <button class="dashboard-button"
                onclick="window.print()">
                Imprimir reporte
            </button>
        </div>
    `;
}


// ==========================================
// 13. CONFIGURACIÓN
// ==========================================

function mostrarConfiguracionAdmin() {

    return `
        <h2 class="dashboard-title">Configuración</h2>
        <p class="dashboard-subtitle">
            Opciones generales del prototipo.
        </p>

        <div class="dashboard-panel">

            <h3 class="panel-title">Información del negocio</h3>

            <div class="dashboard-form">

                <div class="dashboard-form-group">
                    <label>Nombre del negocio</label>
                    <input type="text" value="FadeX" disabled>
                </div>

                <div class="dashboard-form-group">
                    <label>Tipo de negocio</label>
                    <input type="text" value="Barbería" disabled>
                </div>

                <div class="dashboard-form-group">
                    <label>Moneda</label>
                    <input type="text" value="Soles peruanos (S/)" disabled>
                </div>

            </div>

        </div>

        <div class="dashboard-panel">

            <h3 class="panel-title">Datos de demostración</h3>

            <p>
                Puedes restablecer los registros originales
                para volver a realizar pruebas.
            </p>

            <button class="dashboard-button"
                onclick="confirmarRestablecimiento()">
                Restablecer datos
            </button>

        </div>
    `;
}


// ==========================================
// 14. FUNCIONES AUXILIARES
// ==========================================

function obtenerClaseEstado(estado) {

    switch (estado) {

        case "Confirmada":
        case "Completada":
            return "status-confirmed";

        case "Pendiente":
            return "status-pending";

        case "Cancelada":
            return "status-cancelled";

        default:
            return "";
    }
}


function confirmarRestablecimiento() {

    const confirmar = confirm(
        "¿Seguro que deseas restablecer los datos de demostración? " +
        "Se perderán los cambios realizados en clientes, reservas, " +
        "barberos, productos y ventas."
    );

    if (confirmar) {

        restablecerDatosDemo();

        navegarDashboard("resumen");
    }
}

// ==========================================
// GESTIÓN DE SERVICIOS
// ==========================================

function agregarServicioAdmin() {

    const nombre = prompt("Nombre del nuevo servicio:");

    if (!nombre || nombre.trim() === "") {
        return;
    }

    const precio = Number(prompt("Precio del servicio:"));

    if (!Number.isFinite(precio) || precio <= 0) {
        alert("Ingresa un precio válido.");
        return;
    }

    const duracion = Number(prompt("Duración en minutos:"));

    if (!Number.isInteger(duracion) || duracion <= 0) {
        alert("Ingresa una duración válida.");
        return;
    }

    const servicios = obtenerDatos("fadexServicios");

    const nuevoServicio = {
        id: Date.now(),
        nombre: nombre.trim(),
        precio: precio,
        duracion: duracion
    };

    servicios.push(nuevoServicio);

    guardarDatos("fadexServicios", servicios);

    alert("Servicio agregado correctamente.");

    navegarDashboard("catalogo");
}


function editarServicioAdmin(id) {

    const servicios = obtenerDatos("fadexServicios");

    const servicio = servicios.find(s => s.id === id);

    if (!servicio) {
        alert("No se encontró el servicio.");
        return;
    }

    const nuevoNombre = prompt("Nuevo nombre:", servicio.nombre);

    if (!nuevoNombre || nuevoNombre.trim() === "") {
        return;
    }

    const nuevoPrecio = Number(
        prompt("Nuevo precio:", servicio.precio)
    );

    if (!Number.isFinite(nuevoPrecio) || nuevoPrecio <= 0) {
        alert("Precio inválido.");
        return;
    }

    const nuevaDuracion = Number(
        prompt("Nueva duración en minutos:", servicio.duracion)
    );

    if (!Number.isInteger(nuevaDuracion) || nuevaDuracion <= 0) {
        alert("Duración inválida.");
        return;
    }

    servicio.nombre = nuevoNombre.trim();
    servicio.precio = nuevoPrecio;
    servicio.duracion = nuevaDuracion;

    guardarDatos("fadexServicios", servicios);

    alert("Servicio actualizado correctamente.");

    navegarDashboard("catalogo");
}


function eliminarServicioAdmin(id) {

    const confirmar = confirm(
        "¿Estás seguro de eliminar este servicio?"
    );

    if (!confirmar) {
        return;
    }

    const servicios = obtenerDatos("fadexServicios");

    const serviciosActualizados = servicios.filter(
        servicio => servicio.id !== id
    );

    guardarDatos("fadexServicios", serviciosActualizados);

    alert("Servicio eliminado.");

    navegarDashboard("catalogo");
}

// ==========================================
// GESTIÓN DE PRODUCTOS
// ==========================================

function agregarProductoAdmin() {

    const nombre = prompt("Nombre del nuevo producto:");

    if (!nombre || nombre.trim() === "") {
        return;
    }

    const precio = Number(prompt("Precio del producto:"));

    if (!Number.isFinite(precio) || precio <= 0) {
        alert("Ingresa un precio válido.");
        return;
    }

    const stock = Number(prompt("Cantidad inicial de stock:"));

    if (!Number.isInteger(stock) || stock < 0) {
        alert("Ingresa una cantidad válida.");
        return;
    }

    const productos = obtenerDatos("fadexProductos");

    const nuevoProducto = {
        id: Date.now(),
        nombre: nombre.trim(),
        precio: precio,
        stock: stock,
        estado: "Disponible"
    };

    productos.push(nuevoProducto);

    guardarDatos("fadexProductos", productos);

    alert("Producto agregado correctamente.");

    navegarDashboard("catalogo");
}


function editarProductoAdmin(id) {

    const productos = obtenerDatos("fadexProductos");

    const producto = productos.find(p => p.id === id);

    if (!producto) {
        alert("No se encontró el producto.");
        return;
    }

    const nuevoNombre = prompt("Nuevo nombre:", producto.nombre);

    if (!nuevoNombre || nuevoNombre.trim() === "") {
        return;
    }

    const nuevoPrecio = Number(
        prompt("Nuevo precio:", producto.precio)
    );

    if (!Number.isFinite(nuevoPrecio) || nuevoPrecio <= 0) {
        alert("Precio inválido.");
        return;
    }

    const nuevoStock = Number(
        prompt("Nuevo stock:", producto.stock)
    );

    if (!Number.isInteger(nuevoStock) || nuevoStock < 0) {
        alert("Stock inválido.");
        return;
    }

    producto.nombre = nuevoNombre.trim();
    producto.precio = nuevoPrecio;
    producto.stock = nuevoStock;

    guardarDatos("fadexProductos", productos);

    alert("Producto actualizado correctamente.");

    navegarDashboard("catalogo");
}


function eliminarProductoAdmin(id) {

    const confirmar = confirm(
        "¿Estás seguro de eliminar este producto?"
    );

    if (!confirmar) {
        return;
    }

    const productos = obtenerDatos("fadexProductos");

    const productosActualizados = productos.filter(
        producto => producto.id !== id
    );

    guardarDatos("fadexProductos", productosActualizados);

    alert("Producto eliminado.");

    navegarDashboard("catalogo");
}

// ==========================================
// 15. PERFIL DEL ADMINISTRADOR
// ==========================================

// Variable temporal para conservar la foto seleccionada.
let fotoAdminTemporal = null;


// Mostrar la pantalla del perfil.

function mostrarPerfilAdmin() {

    const perfil = obtenerPerfilAdmin();

    fotoAdminTemporal = null;

    const foto = perfil.foto || "";

    return `
        <h2 class="dashboard-title">Mi perfil</h2>

        <p class="dashboard-subtitle">
            Administra tu información personal y los datos de acceso.
        </p>

        <div class="dashboard-panel">

            <form onsubmit="guardarCambiosPerfilAdmin(event)">

                <div style="
                    display: flex;
                    align-items: center;
                    gap: 20px;
                    margin-bottom: 30px;
                    flex-wrap: wrap;
                ">

                    <div style="
                        width: 100px;
                        height: 100px;
                        border-radius: 50%;
                        overflow: hidden;
                        background: #252525;
                        border: 2px solid var(--color-dorado);
                        display: flex;
                        align-items: center;
                        justify-content: center;
                    ">

                        <img
                            id="foto-perfil-admin"
                            src="${foto}"
                            alt="Foto de perfil"
                            style="
                                width: 100%;
                                height: 100%;
                                object-fit: cover;
                                display: ${foto ? "block" : "none"};
                            "
                        >

                        <i
                            id="icono-foto-admin"
                            class="fa-solid fa-user"
                            style="
                                font-size: 40px;
                                color: var(--color-dorado);
                                display: ${foto ? "none" : "block"};
                            ">
                        </i>

                    </div>

                    <div>
                        <h3 class="panel-title">
                            Foto de perfil
                        </h3>

                        <p class="texto-gris">
                            Selecciona una imagen para tu cuenta.
                        </p>

                        <input
                            type="file"
                            id="archivo-foto-admin"
                            accept="image/*"
                            onchange="previsualizarFotoAdmin(event)"
                        >
                    </div>

                </div>

                <h3 class="panel-title">
                    Información personal
                </h3>

                <div class="dashboard-form">

                    <div class="dashboard-form-group">
                        <label for="perfil-nombre">
                            Nombre completo
                        </label>

                        <input
                            type="text"
                            id="perfil-nombre"
                            value="${perfil.nombre}"
                            required
                            maxlength="80"
                        >
                    </div>

                    <div class="dashboard-form-group">
                        <label for="perfil-correo">
                            Correo electrónico
                        </label>

                        <input
                            type="email"
                            id="perfil-correo"
                            value="${perfil.correo}"
                            required
                            maxlength="100"
                        >
                    </div>

                    <div class="dashboard-form-group">
                        <label for="perfil-rol">
                            Tipo de cuenta
                        </label>

                        <input
                            type="text"
                            id="perfil-rol"
                            value="Administrador"
                            disabled
                        >
                    </div>

                </div>

                <hr style="
                    border: 0;
                    border-top: 1px solid #333;
                    margin: 30px 0;
                ">

                <h3 class="panel-title">
                    Cambiar contraseña
                </h3>

                <p class="texto-gris">
                    Si no deseas cambiarla, deja estos campos vacíos.
                </p>

                <div class="dashboard-form">

                    <div class="dashboard-form-group">
                        <label for="perfil-contrasena-actual">
                            Contraseña actual
                        </label>

                        <input
                            type="password"
                            id="perfil-contrasena-actual"
                            autocomplete="current-password"
                        >
                    </div>

                    <div class="dashboard-form-group">
                        <label for="perfil-contrasena-nueva">
                            Nueva contraseña
                        </label>

                        <input
                            type="password"
                            id="perfil-contrasena-nueva"
                            minlength="6"
                            autocomplete="new-password"
                        >
                    </div>

                    <div class="dashboard-form-group">
                        <label for="perfil-contrasena-confirmar">
                            Confirmar nueva contraseña
                        </label>

                        <input
                            type="password"
                            id="perfil-contrasena-confirmar"
                            minlength="6"
                            autocomplete="new-password"
                        >
                    </div>

                </div>

                <div
                    id="mensaje-perfil-admin"
                    class="registro-message"
                    style="margin-top: 20px;"
                ></div>

                <div style="
                    display: flex;
                    justify-content: flex-end;
                    margin-top: 25px;
                ">

                    <button
                        type="submit"
                        class="btn-dorado"
                    >
                        <i class="fa-solid fa-floppy-disk"></i>
                        Guardar cambios
                    </button>

                </div>

            </form>

        </div>
    `;
}


// Previsualizar la fotografía seleccionada.

function previsualizarFotoAdmin(event) {

    const archivo = event.target.files[0];

    if (!archivo) return;

    if (!archivo.type.startsWith("image/")) {
        alert("Selecciona un archivo de imagen válido.");
        event.target.value = "";
        return;
    }

    // Evitar imágenes demasiado grandes.
    if (archivo.size > 1024 * 1024) {
        alert("La imagen no debe superar 1 MB.");
        event.target.value = "";
        return;
    }

    const lector = new FileReader();

    lector.onload = function () {

        fotoAdminTemporal = lector.result;

        const imagen = document.getElementById("foto-perfil-admin");
        const icono = document.getElementById("icono-foto-admin");

        imagen.src = fotoAdminTemporal;
        imagen.style.display = "block";
        icono.style.display = "none";

    };

    lector.readAsDataURL(archivo);
}


// Guardar los cambios del perfil.

function guardarCambiosPerfilAdmin(event) {

    event.preventDefault();

    const mensaje = document.getElementById("mensaje-perfil-admin");

    const perfil = obtenerPerfilAdmin();

    const nombre = document.getElementById("perfil-nombre").value.trim();

    const correo = document.getElementById("perfil-correo").value.trim().toLowerCase();

    const contrasenaActual = document.getElementById("perfil-contrasena-actual").value;

    const contrasenaNueva = document.getElementById("perfil-contrasena-nueva").value;

    const confirmarContrasena = document.getElementById("perfil-contrasena-confirmar").value;


    // Validar nombre y correo.

    if (!nombre || !correo) {

        mensaje.textContent = "Completa tu nombre y correo electrónico.";
        mensaje.className = "registro-message error";

        return;
    }


    // Comprobar que el correo no pertenezca a otro usuario.

    const clientes = obtenerDatos("fadexClientes");
    const barberos = obtenerDatos("fadexBarberos");

    const correoExiste = [...clientes, ...barberos].some(
        usuario =>
            usuario.correo &&
            usuario.correo.toLowerCase() === correo
    );

    if (
        correoExiste ||
        (
            correo !== perfil.correo.toLowerCase() &&
            correo === ADMIN_FADEX.correo.toLowerCase()
        )
    ) {

        mensaje.textContent = "Este correo ya está registrado por otro usuario.";
        mensaje.className = "registro-message error";

        return;
    }


    // Conservar la contraseña actual si no se solicita cambiarla.

    let nuevaContrasenaGuardada = perfil.contrasena;

    if (contrasenaActual || contrasenaNueva || confirmarContrasena) {

        if (contrasenaActual !== perfil.contrasena) {

            mensaje.textContent = "La contraseña actual es incorrecta.";
            mensaje.className = "registro-message error";

            return;
        }

        if (contrasenaNueva.length < 6) {

            mensaje.textContent = "La nueva contraseña debe tener al menos 6 caracteres.";
            mensaje.className = "registro-message error";

            return;
        }

        if (contrasenaNueva !== confirmarContrasena) {

            mensaje.textContent = "Las nuevas contraseñas no coinciden.";
            mensaje.className = "registro-message error";

            return;
        }

        nuevaContrasenaGuardada = contrasenaNueva;
    }


    // Construir el nuevo perfil.

    const perfilActualizado = {

        nombre: nombre,

        correo: correo,

        contrasena: nuevaContrasenaGuardada,

        rol: "admin",

        foto: fotoAdminTemporal || perfil.foto || ""

    };


    // Guardar el perfil.

    guardarPerfilAdmin(perfilActualizado);


    // Actualizar la sesión activa.

    const usuarioActualizado = {
        nombre: perfilActualizado.nombre,
        correo: perfilActualizado.correo,
        rol: "admin"
    };

    localStorage.setItem(
        "fadexUsuario",
        JSON.stringify(usuarioActualizado)
    );

    localStorage.setItem("fadexRole", "admin");


    mensaje.textContent = "¡Tu perfil se actualizó correctamente!";
    mensaje.className = "registro-message success";


    // Limpiar los campos de contraseña.

    document.getElementById("perfil-contrasena-actual").value = "";
    document.getElementById("perfil-contrasena-nueva").value = "";
    document.getElementById("perfil-contrasena-confirmar").value = "";

    fotoAdminTemporal = null;

}
