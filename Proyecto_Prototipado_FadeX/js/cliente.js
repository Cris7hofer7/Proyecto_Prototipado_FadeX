
// ==========================================
// FADEX - PANEL DEL CLIENTE
// ==========================================


// ==========================================
// 1. OBTENER CLIENTE ACTUAL
// ==========================================


function obtenerClienteActual() {

    const usuarioGuardado = localStorage.getItem("fadexUsuario");

    if (!usuarioGuardado) return null;

    const usuario = JSON.parse(usuarioGuardado);

    const clientes = obtenerDatos("fadexClientes");

    // Buscar al cliente por su correo.
    const cliente = clientes.find(
        item =>
            item.correo.toLowerCase() ===
            usuario.correo.toLowerCase()
    );

    // Si no está registrado, no crearlo automáticamente.
    return cliente || null;
}



// ==========================================
// 2. FUNCIÓN PRINCIPAL
// ==========================================

function obtenerContenidoCliente(pagina) {

    const cliente = obtenerClienteActual();

    if (!cliente) {
        return `
            <div class="dashboard-panel">
                <h3 class="panel-title">No se pudo identificar al cliente</h3>
                <p>Vuelve a iniciar sesión.</p>
            </div>
        `;
    }

    switch (pagina) {

        case "resumen":
            return mostrarResumenCliente(cliente);

        case "agendar":
            return mostrarAgendarCliente(cliente);

        case "reservas":
            return mostrarReservasCliente(cliente);

        case "analisis":
            return mostrarAnalisisCliente();

        case "historial":
            return mostrarHistorialCliente(cliente);

        case "fidelizacion":
            return mostrarFidelizacionCliente(cliente);

        case "perfil":
            return mostrarPerfilCliente(cliente);

        default:
            return `
                <div class="dashboard-panel">
                    <h3 class="panel-title">Módulo no encontrado</h3>
                </div>
            `;
    }
}


// ==========================================
// 3. OBTENER RESERVAS DEL CLIENTE
// ==========================================

function obtenerReservasCliente(cliente) {

    const reservas = obtenerDatos("fadexReservas");

    return reservas.filter(
        reserva => Number(reserva.clienteId) === Number(cliente.id)
    );
}


// ==========================================
// 4. DASHBOARD DEL CLIENTE
// ==========================================


function mostrarResumenCliente(cliente) {

    const reservas = obtenerReservasCliente(cliente);

    const pendientes = reservas.filter(
        reserva => reserva.estado === "Pendiente"
    ).length;

    const confirmadas = reservas.filter(
        reserva => reserva.estado === "Confirmada"
    ).length;

    const completadas = reservas.filter(
        reserva => reserva.estado === "Completada"
    ).length;

    // Buscar la cita más próxima entre las que siguen activas.
    const reservasActivas = reservas
        .filter(reserva =>
            reserva.estado === "Pendiente" ||
            reserva.estado === "Confirmada"
        )
        .sort((a, b) => {
            const fechaA = new Date(`${a.fecha}T${a.hora || "00:00"}`);
            const fechaB = new Date(`${b.fecha}T${b.hora || "00:00"}`);
            return fechaA - fechaB;
        });

    const proximaReserva = reservasActivas[0];

    // Dar formato legible a la fecha.
    const formatearFecha = fecha => {
        if (!fecha) return "Por definir";

        const partes = fecha.split("-");
        if (partes.length !== 3) return fecha;

        return `${partes[2]}/${partes[1]}/${partes[0]}`;
    };

    return `
        <div class="cliente-dashboard">

            <!-- BIENVENIDA -->
            <section class="cliente-welcome">

                <div class="cliente-welcome-content">
                    <span class="cliente-eyebrow">
                        <i class="fa-solid fa-crown"></i>
                        BIENVENIDO A FADEX
                    </span>

                    <h1>¡Hola, ${cliente.nombre}!</h1>

                    <p>
                        Tu estilo, tu momento. Gestiona tus citas
                        y disfruta de una experiencia FadeX.
                    </p>

                    <button class="cliente-welcome-button"
                        onclick="navegarDashboard('agendar')">
                        <i class="fa-solid fa-calendar-plus"></i>
                        Reservar una cita
                    </button>
                </div>

                <div class="cliente-welcome-decoration">
                    <i class="fa-solid fa-scissors"></i>
                </div>

            </section>


            <!-- ESTADÍSTICAS -->
            <section class="cliente-stats">

                <article class="cliente-stat-card">
                    <div class="cliente-stat-icon gold">
                        <i class="fa-solid fa-calendar-days"></i>
                    </div>

                    <div>
                        <span>Total de reservas</span>
                        <strong>${reservas.length}</strong>
                        <small>Mis citas registradas</small>
                    </div>
                </article>


                <article class="cliente-stat-card">
                    <div class="cliente-stat-icon orange">
                        <i class="fa-solid fa-clock"></i>
                    </div>

                    <div>
                        <span>Pendientes</span>
                        <strong>${pendientes}</strong>
                        <small>Por atender</small>
                    </div>
                </article>


                <article class="cliente-stat-card">
                    <div class="cliente-stat-icon green">
                        <i class="fa-solid fa-circle-check"></i>
                    </div>

                    <div>
                        <span>Confirmadas</span>
                        <strong>${confirmadas}</strong>
                        <small>Citas confirmadas</small>
                    </div>
                </article>


                <article class="cliente-stat-card">
                    <div class="cliente-stat-icon blue">
                        <i class="fa-solid fa-scissors"></i>
                    </div>

                    <div>
                        <span>Cortes realizados</span>
                        <strong>${completadas}</strong>
                        <small>Servicios completados</small>
                    </div>
                </article>

            </section>


            <!-- PRÓXIMA CITA -->
            <section class="cliente-next-appointment">

                <div class="cliente-section-heading">
                    <div>
                        <span class="cliente-section-eyebrow">
                            TU AGENDA
                        </span>
                        <h2>Mi próxima cita</h2>
                    </div>

                    <i class="fa-regular fa-calendar-check"></i>
                </div>

                ${proximaReserva ? `

                    <div class="cliente-appointment-card">

                        <div class="cliente-appointment-date">
                            <i class="fa-regular fa-calendar"></i>
                            <div>
                                <small>Fecha de atención</small>
                                <strong>
                                    ${formatearFecha(proximaReserva.fecha)}
                                </strong>
                            </div>
                        </div>

                        <div class="cliente-appointment-divider"></div>

                        <div class="cliente-appointment-details">

                            <div>
                                <small>Servicio</small>
                                <strong>${proximaReserva.servicio}</strong>
                            </div>

                            <div>
                                <small>Barbero</small>
                                <strong>${proximaReserva.barbero}</strong>
                            </div>

                            <div>
                                <small>Hora</small>
                                <strong>${proximaReserva.hora}</strong>
                            </div>

                            <div>
                                <small>Precio</small>
                                <strong>
                                    S/ ${Number(proximaReserva.precio).toFixed(2)}
                                </strong>
                            </div>

                        </div>

                        <div class="cliente-appointment-status">
                            <span class="cliente-status-dot"></span>
                            ${proximaReserva.estado}
                        </div>

                    </div>

                    <button class="cliente-text-button"
                        onclick="navegarDashboard('reservas')">
                        Ver todas mis reservas
                        <i class="fa-solid fa-arrow-right"></i>
                    </button>

                ` : `

                    <div class="cliente-empty-appointment">

                        <div class="cliente-empty-icon">
                            <i class="fa-regular fa-calendar-xmark"></i>
                        </div>

                        <h3>Aún no tienes una próxima cita</h3>

                        <p>
                            Reserva tu próximo corte y deja tu estilo
                            en manos de nuestros profesionales.
                        </p>

                        <button class="cliente-welcome-button"
                            onclick="navegarDashboard('agendar')">
                            <i class="fa-solid fa-plus"></i>
                            Agendar mi primera cita
                        </button>

                    </div>

                `}

            </section>


            <!-- ACCESOS RÁPIDOS -->
            <section class="cliente-quick-access">

                <h2>Accesos rápidos</h2>

                <div class="cliente-quick-grid">

                    <button onclick="navegarDashboard('agendar')">
                        <i class="fa-solid fa-calendar-plus"></i>
                        <span>
                            <strong>Agendar cita</strong>
                            <small>Reserva tu próximo servicio</small>
                        </span>
                        <i class="fa-solid fa-chevron-right"></i>
                    </button>

                    <button onclick="navegarDashboard('reservas')">
                        <i class="fa-solid fa-calendar-check"></i>
                        <span>
                            <strong>Mis reservas</strong>
                            <small>Consulta el estado de tus citas</small>
                        </span>
                        <i class="fa-solid fa-chevron-right"></i>
                    </button>

                    <button onclick="navegarDashboard('fidelizacion')">
                        <i class="fa-solid fa-star"></i>
                        <span>
                            <strong>Mis puntos</strong>
                            <small>Consulta tus puntos FadeX</small>
                        </span>
                        <i class="fa-solid fa-chevron-right"></i>
                    </button>

                </div>

            </section>

        </div>
    `;
}


// ==========================================
// 5. AGENDAR UNA CITA
// ==========================================

function mostrarAgendarCliente(cliente) {

    const servicios = obtenerDatos("fadexServicios").filter(
        servicio => !servicio.estado || servicio.estado === "Activo"
    );

    const barberos = obtenerDatos("fadexBarberos").filter(
        barbero => !barbero.estado || barbero.estado === "Activo"
    );

    const fechaActual = obtenerFechaLocal();

    return `
        <h2 class="dashboard-title">Agendar una cita</h2>

        <p class="dashboard-subtitle">
            Selecciona el servicio, barbero y horario que prefieras.
        </p>

        <div class="dashboard-panel">

            <h3 class="panel-title">Nueva reserva</h3>

            <form class="dashboard-form"
                onsubmit="registrarReservaCliente(event)">

                <div class="dashboard-form-group">

                    <label>Cliente</label>

                    <input
                        type="text"
                        value="${cliente.nombre}"
                        disabled>

                </div>


                <div class="dashboard-form-group">

                    <label for="servicio-reserva">Servicio</label>

                    <select
                        id="servicio-reserva"
                        name="servicio"
                        required>

                        <option value="">Selecciona un servicio</option>

                        ${servicios.map(servicio => `
                        <option value="${servicio.id}">
                            ${servicio.nombre} -
                            S/ ${Number(servicio.precio).toFixed(2)} -
                            ${Number(servicio.duracion || 30)} minutos
                        </option>
                    `).join("")}

                    </select>

                </div>


                <div class="dashboard-form-group">

                    <label for="barbero-reserva">Barbero</label>

                    <select
                        id="barbero-reserva"
                        name="barbero"
                        required>

                        <option value="">Selecciona un barbero</option>

                        ${barberos.map(barbero => `
                            <option value="${barbero.id}">
                                ${barbero.nombre} -
                                ${barbero.especialidad}
                            </option>
                        `).join("")}

                    </select>

                </div>


                <div class="dashboard-form-group">

                    <label for="fecha-reserva">Selecciona la fecha de tu cita</label>

                    <input
                        type="date"
                        id="fecha-reserva"
                        name="fecha"
                        min="${fechaActual}"
                        required
                        onclick="this.showPicker()">

                </div>


                <div class="dashboard-form-group">

                    <label for="hora-reserva">Hora</label>

                    <select
                        id="hora-reserva"
                        name="hora"
                        required>

                        <option value="">Selecciona una hora</option>

                        ${Array.from({ length: 55 }, (_, i) => {
        const minutosTotales = 9 * 60 + i * 10;
        const horas = Math.floor(minutosTotales / 60);
        const minutos = minutosTotales % 60;

        const hora = `${String(horas).padStart(2, "0")}:${String(minutos).padStart(2, "0")}`;

        return `<option value="${hora}">${hora}</option>`;
    }).join("")}

                    </select>

                </div>


                <button type="submit" class="dashboard-button">
                    Confirmar reserva
                </button>

            </form>

        </div>
    `;
}


// ==========================================
// 6. REGISTRAR RESERVA
// ==========================================

function registrarReservaCliente(event) {

    event.preventDefault();

    const cliente = obtenerClienteActual();

    if (!cliente) {
        alert("No se pudo identificar al cliente.");
        return;
    }

    const formulario = event.target;

    const servicioId = Number(
        formulario.querySelector("#servicio-reserva").value
    );

    const barberoId = Number(
        formulario.querySelector("#barbero-reserva").value
    );

    const fecha = formulario.querySelector("#fecha-reserva").value;

    const hora = formulario.querySelector("#hora-reserva").value;

    const servicios = obtenerDatos("fadexServicios");

    const barberos = obtenerDatos("fadexBarberos");

    const servicio = servicios.find(
        item =>
            Number(item.id) === servicioId &&
            (!item.estado || item.estado === "Activo")
    );

    const barbero = barberos.find(
        item =>
            Number(item.id) === barberoId &&
            (!item.estado || item.estado === "Activo")
    );

    if (!servicio || !barbero || !fecha || !hora) {
        alert("Completa todos los campos correctamente.");
        return;
    }

    if (fecha < obtenerFechaLocal()) {
        alert("No puedes reservar en una fecha pasada.");
        return;
    }

    const reservas = obtenerDatos("fadexReservas");

    // ==========================================
    // VERIFICAR DISPONIBILIDAD DEL BARBERO
    // ==========================================

    const duracionNueva = Number(servicio.duracion || 30);

    const horarioOcupado = reservas.some(reserva => {

        // Solo revisar reservas del mismo barbero y fecha.
        if (
            Number(reserva.barberoId) !== barberoId ||
            reserva.fecha !== fecha
        ) {
            return false;
        }

        // Las reservas canceladas o completadas no bloquean horarios.
        if (
            reserva.estado !== "Pendiente" &&
            reserva.estado !== "Confirmada"
        ) {
            return false;
        }

        // Compatibilidad con reservas antiguas que no tengan duración.
        const duracionExistente = Number(reserva.duracion || 30);

        return existeCruceHorario(
            hora,
            duracionNueva,
            reserva.hora,
            duracionExistente
        );
    });

    if (horarioOcupado) {
        alert(
            "Ese horario se cruza con otra reserva del barbero. Selecciona otro horario."
        );
        return;
    }

    const nuevaReserva = {
        id: Date.now(),

        // Fecha en que el cliente registró la reserva.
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
        duracion: Number(servicio.duracion || 30),

        estado: "Pendiente"
    };

    reservas.push(nuevaReserva);

    guardarDatos("fadexReservas", reservas);

    alert("¡Tu reserva fue registrada correctamente!");

    navegarDashboard("reservas");
}


// ==========================================
// 7. MIS RESERVAS
// ==========================================

function mostrarReservasCliente(cliente) {

    const reservas = obtenerReservasCliente(cliente);

    return `
        <h2 class="dashboard-title">Mis reservas</h2>

        <p class="dashboard-subtitle">
            Consulta las citas que has registrado.
        </p>

        <div class="dashboard-panel">

            <div class="dashboard-toolbar">

                <h3 class="panel-title">Historial de reservas</h3>

                <button class="dashboard-button"
                    onclick="navegarDashboard('agendar')">

                    + Nueva cita

                </button>

            </div>

            ${crearTablaReservasCliente(reservas)}

        </div>
    `;
}


// ==========================================
// 8. TABLA DE RESERVAS DEL CLIENTE
// ==========================================

function crearTablaReservasCliente(reservas) {

    if (reservas.length === 0) {
        return "<p>Todavía no tienes reservas registradas.</p>";
    }

    return `
        <div class="table-container">

            <table class="dashboard-table">

                <thead>
                    <tr>
                        <th>Servicio</th>
                        <th>Duración</th>
                        <th>Barbero</th>
                        <th>Fecha de reserva</th>
                        <th>Fecha de atención</th>
                        <th>Hora de atención</th>
                        <th>Precio</th>
                        <th>Estado</th>
                        <th>Acción</th>
                    </tr>
                </thead>

                <tbody>

                    ${reservas.map(reserva => `

                        <tr>

                            <td>${reserva.servicio}</td>

                            <td>${Number(reserva.duracion || 30)} minutos</td>

                            <td>${reserva.barbero}</td>

                            <td>
                                ${reserva.fechaReserva
            ? formatearFechaCliente(reserva.fechaReserva)
            : "No registrada"}
                            </td>

                            <td>${formatearFechaCliente(reserva.fecha)}</td>

                            <td>${reserva.hora}</td>

                            <td>S/ ${Number(reserva.precio).toFixed(2)}</td>

                            <td>
                                <span class="status ${obtenerClaseEstadoCliente(reserva.estado)}">
                                    ${reserva.estado}
                                </span>
                            </td>

                            <td>
                                ${reserva.estado === "Pendiente" ||
            reserva.estado === "Confirmada"
            ? `
                                        <button
                                            class="btn-secundario"
                                            onclick="cancelarReservaCliente(${reserva.id})">

                                            Cancelar

                                        </button>
                                    `
            : `<span class="texto-gris">Sin acciones</span>`
        }
                            </td>

                        </tr>

                    `).join("")}

                </tbody>

            </table>

        </div>
    `;
}


// ==========================================
// 9. CANCELAR RESERVA
// ==========================================

function cancelarReservaCliente(id) {

    const confirmar = confirm(
        "¿Estás seguro de que deseas cancelar esta reserva?"
    );

    if (!confirmar) return;

    const cliente = obtenerClienteActual();

    const reservas = obtenerDatos("fadexReservas");

    const reserva = reservas.find(
        item => Number(item.id) === Number(id)
    );

    if (!reserva) {
        alert("No se encontró la reserva.");
        return;
    }

    // Verificar que la reserva pertenezca al cliente.
    if (
        !cliente ||
        Number(reserva.clienteId) !== Number(cliente.id)
    ) {
        alert("No puedes cancelar esta reserva.");
        return;
    }

    if (
        reserva.estado !== "Pendiente" &&
        reserva.estado !== "Confirmada"
    ) {
        alert("Esta reserva ya no se puede cancelar.");
        return;
    }

    reserva.estado = "Cancelada";

    guardarDatos("fadexReservas", reservas);

    alert("La reserva fue cancelada.");

    navegarDashboard("reservas");
}



// ==========================================
// 10. ANÁLISIS FACIAL CON MEDIAPIPE
// ==========================================

let detectorFacialFadeX = null;
let imagenFacialSeleccionada = null;


// INTERFAZ DEL ANÁLISIS

function mostrarAnalisisCliente() {
    return `
        <div class="facial-container">

            <div class="facial-header">
                <span class="facial-eyebrow">
                    <i class="fa-solid fa-wand-magic-sparkles"></i>
                    FADEX STYLE ANALYZER
                </span>

                <h2>Análisis facial</h2>

                <p>
                    Descubre la estructura de tu rostro y encuentra
                    los cortes que mejor se adaptan a tus facciones.
                </p>
            </div>

            <div class="facial-upload-panel">

                <div class="facial-upload-icon">
                    <i class="fa-solid fa-camera"></i>
                </div>

                <h3>Sube una fotografía de tu rostro</h3>

                <p>
                    Utiliza una foto frontal, con buena iluminación,
                    sin filtros y con el rostro despejado.
                </p>

                <label for="imagen-analisis" class="facial-upload-button">
                    <i class="fa-solid fa-cloud-arrow-up"></i>
                    Seleccionar fotografía
                </label>

                <input
                    type="file"
                    id="imagen-analisis"
                    accept="image/jpeg,image/png,image/webp"
                    onchange="previsualizarImagenFacial(event)"
                    hidden
                >

                <div id="facial-preview-container" class="facial-preview-container">
                    <img id="facial-preview" alt="Fotografía seleccionada">

                    <button
                        type="button"
                        class="facial-analyze-button"
                        onclick="analizarImagenFacial()">
                        <i class="fa-solid fa-magnifying-glass"></i>
                        Analizar mi rostro
                    </button>
                </div>

                <div id="facial-loading" class="facial-loading">
                    <i class="fa-solid fa-spinner fa-spin"></i>
                    Analizando las proporciones de tu rostro...
                </div>

                <div id="facial-error" class="facial-error"></div>

            </div>

            <div id="resultado-analisis" class="facial-results"></div>

            <p class="facial-privacy">
                <i class="fa-solid fa-shield-halved"></i>
                Tu fotografía se procesa en el navegador y no se guarda
                en la cuenta de FadeX.
            </p>

        </div>
    `;
}


// PREVISUALIZAR FOTOGRAFÍA

function previsualizarImagenFacial(event) {

    const archivo = event.target.files[0];

    const preview = document.getElementById("facial-preview");
    const contenedor = document.getElementById("facial-preview-container");
    const resultado = document.getElementById("resultado-analisis");
    const error = document.getElementById("facial-error");

    resultado.innerHTML = "";
    error.textContent = "";

    if (!archivo) return;

    if (!archivo.type.startsWith("image/")) {
        error.textContent = "Selecciona un archivo de imagen válido.";
        return;
    }

    if (archivo.size > 8 * 1024 * 1024) {
        error.textContent = "La imagen no debe superar los 8 MB.";
        return;
    }

    imagenFacialSeleccionada = URL.createObjectURL(archivo);

    preview.onload = () => {
        contenedor.style.display = "flex";
    };

    preview.onerror = () => {
        error.textContent = "No se pudo cargar la fotografía.";
        contenedor.style.display = "none";
    };

    preview.src = imagenFacialSeleccionada;
}


// CARGAR MODELO DE INTELIGENCIA ARTIFICIAL

async function cargarDetectorFacial() {

    if (detectorFacialFadeX) {
        return detectorFacialFadeX;
    }

    const { FilesetResolver, FaceLandmarker } = await import(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.3.0/vision_bundle.mjs"
    );

    const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.3.0/wasm"
    );

    detectorFacialFadeX = await FaceLandmarker.createFromOptions(
        vision,
        {
            baseOptions: {
                modelAssetPath:
                    "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task"
            },

            runningMode: "IMAGE",
            numFaces: 1
        }
    );

    return detectorFacialFadeX;
}


// ANALIZAR FOTOGRAFÍA

async function analizarImagenFacial() {

    const imagen = document.getElementById("facial-preview");
    const loading = document.getElementById("facial-loading");
    const error = document.getElementById("facial-error");
    const resultado = document.getElementById("resultado-analisis");

    if (!imagenFacialSeleccionada || !imagen.complete) {
        error.textContent = "Primero selecciona una fotografía.";
        return;
    }

    loading.style.display = "block";
    error.textContent = "";
    resultado.innerHTML = "";

    try {

        const detector = await cargarDetectorFacial();

        const deteccion = detector.detect(imagen);

        if (!deteccion.faceLandmarks ||
            deteccion.faceLandmarks.length === 0) {

            error.textContent =
                "No se detectó ningún rostro. Intenta con una fotografía frontal y bien iluminada.";

            return;
        }

        if (deteccion.faceLandmarks.length > 1) {
            error.textContent =
                "La fotografía debe mostrar solamente un rostro.";
            return;
        }

        const puntos = deteccion.faceLandmarks[0];

        const analisis = calcularEstructuraFacial(puntos);

        mostrarResultadoFacial(analisis);

    } catch (err) {

        console.error("Error en análisis facial:", err);

        error.textContent =
            "No se pudo ejecutar el análisis. Comprueba tu conexión a Internet e inténtalo nuevamente.";

    } finally {

        loading.style.display = "none";
    }
}


// CALCULAR PROPORCIONES DEL ROSTRO


function calcularEstructuraFacial(puntos) {

    // Calcula la distancia entre dos puntos del rostro
    function distancia(a, b) {
        const dx = puntos[a].x - puntos[b].x;
        const dy = puntos[a].y - puntos[b].y;

        return Math.sqrt(dx * dx + dy * dy);
    }

    // Medidas principales del rostro
    const altura = distancia(10, 152);
    const anchoPómulos = distancia(234, 454);
    const anchoFrente = distancia(103, 332);
    const anchoMandibula = distancia(172, 397);

    // Evitamos divisiones incorrectas
    if (
        altura <= 0 ||
        anchoPómulos <= 0 ||
        anchoFrente <= 0 ||
        anchoMandibula <= 0
    ) {
        return "No determinado";
    }

    // Proporciones relativas
    const proporcionAltura = altura / anchoPómulos;
    const proporcionFrente = anchoFrente / anchoPómulos;
    const proporcionMandibula = anchoMandibula / anchoPómulos;

    // 1. DIAMANTE:
    // Los pómulos son notablemente más anchos
    // que la frente y la mandíbula.
    if (
        proporcionFrente < 0.82 &&
        proporcionMandibula < 0.82
    ) {
        return "Diamante";
    }

    // 2. CUADRADO:
    // Frente, pómulos y mandíbula tienen anchos similares.
    if (
        proporcionFrente >= 0.86 &&
        proporcionMandibula >= 0.86 &&
        proporcionAltura < 1.40
    ) {
        return "Cuadrado";
    }

    // 3. ALARGADO:
    // La altura supera considerablemente el ancho.
    if (proporcionAltura >= 1.48) {
        return "Alargado";
    }

    // 4. REDONDO:
    // Altura y ancho son similares y la mandíbula
    // no presenta una forma marcadamente cuadrada.
    if (
        proporcionAltura <= 1.25 &&
        proporcionMandibula < 0.90
    ) {
        return "Redondo";
    }

    // 5. OVALADO:
    // Rostro algo más largo que ancho,
    // con proporciones equilibradas.
    if (
        proporcionAltura > 1.25 &&
        proporcionAltura < 1.48 &&
        proporcionFrente >= 0.78 &&
        proporcionMandibula >= 0.78
    ) {
        return "Ovalado";
    }

    // Si no encaja claramente, usamos la forma más cercana.
    if (proporcionAltura >= 1.40) {
        return "Alargado";
    }

    if (proporcionMandibula >= 0.90) {
        return "Cuadrado";
    }

    return "Ovalado";
}



// RECOMENDACIONES DE CORTES

function obtenerCortesPorRostro(tipo) {

    const cortes = {

        Ovalado: [
            {
                nombre: "Low Fade",
                descripcion: "Degradado bajo que mantiene un aspecto limpio y equilibrado."
            },
            {
                nombre: "Textured Crop",
                descripcion: "Corte corto con textura en la parte superior."
            },
            {
                nombre: "Quiff",
                descripcion: "Volumen frontal para un estilo moderno."
            },
            {
                nombre: "Side Part",
                descripcion: "Peinado clásico con raya lateral."
            },
            {
                nombre: "French Crop",
                descripcion: "Laterales cortos y flequillo texturizado."
            }
        ],

        Redondo: [
            {
                nombre: "High Fade",
                descripcion: "Laterales muy cortos que aportan una apariencia más estilizada."
            },
            {
                nombre: "Pompadour",
                descripcion: "Volumen superior que alarga visualmente el rostro."
            },
            {
                nombre: "Quiff",
                descripcion: "Volumen hacia arriba para equilibrar las facciones."
            },
            {
                nombre: "Faux Hawk",
                descripcion: "Volumen central con laterales degradados."
            },
            {
                nombre: "Side Part",
                descripcion: "Raya lateral que aporta estructura visual."
            }
        ],

        Cuadrado: [
            {
                nombre: "Crew Cut",
                descripcion: "Corte corto que resalta una estructura facial marcada."
            },
            {
                nombre: "Low Fade",
                descripcion: "Degradado bajo con acabado equilibrado."
            },
            {
                nombre: "Buzz Cut",
                descripcion: "Estilo muy corto y uniforme."
            },
            {
                nombre: "Ivy League",
                descripcion: "Corte elegante con volumen moderado."
            },
            {
                nombre: "Textured Crop",
                descripcion: "Textura superior para un acabado moderno."
            }
        ],

        Alargado: [
            {
                nombre: "French Crop",
                descripcion: "Flequillo frontal que ayuda a equilibrar la longitud."
            },
            {
                nombre: "Caesar Cut",
                descripcion: "Corte corto con flequillo recto."
            },
            {
                nombre: "Side Part",
                descripcion: "Peinado lateral con volumen moderado."
            },
            {
                nombre: "Crew Cut",
                descripcion: "Corte corto que evita demasiado volumen superior."
            },
            {
                nombre: "Medium Textured",
                descripcion: "Textura moderada sin elevar demasiado la parte superior."
            }
        ],

        Diamante: [
            {
                nombre: "Fringe",
                descripcion: "Flequillo que suaviza visualmente las proporciones."
            },
            {
                nombre: "Textured Crop",
                descripcion: "Textura superior con acabado natural."
            },
            {
                nombre: "Bro Flow",
                descripcion: "Cabello medio con movimiento y volumen."
            },
            {
                nombre: "Side Swept",
                descripcion: "Peinado lateral que equilibra las facciones."
            },
            {
                nombre: "Low Taper",
                descripcion: "Degradado suave alrededor de las patillas y nuca."
            }
        ]
    };

    return cortes[tipo] || cortes.Ovalado;
}


// MOSTRAR RESULTADOS


function mostrarResultadoFacial(tipoRostro) {

    const resultado = document.getElementById("resultado-analisis");

    // Obtenemos los cinco cortes según el tipo de rostro
    const cortes = obtenerCortesPorRostro(tipoRostro);

    if (!Array.isArray(cortes) || cortes.length === 0) {
        resultado.innerHTML = `
            <p class="facial-error">
                No se encontraron recomendaciones para este tipo de rostro.
            </p>
        `;
        return;
    }

    resultado.innerHTML = `
        <section class="facial-result-card">

            <div class="facial-result-heading">
                <span>RESULTADO DEL ANÁLISIS</span>
                <i class="fa-solid fa-circle-check"></i>
            </div>

            <h3>Tu rostro es aproximadamente</h3>

            <div class="facial-face-type">
                <i class="fa-solid fa-user"></i>
                <strong>${tipoRostro}</strong>
            </div>

            <p class="facial-result-description">
                La estructura se estimó utilizando las proporciones
                entre la longitud del rostro, las mejillas, la frente
                y la mandíbula.
            </p>

            <div class="facial-recommendation-heading">
                <div>
                    <span>FADEX RECOMMENDS</span>
                    <h3>5 cortes para tu rostro</h3>
                </div>

                <i class="fa-solid fa-scissors"></i>
            </div>

            <div class="facial-haircut-list">

                ${cortes.map((corte, indice) => `
                    <article class="facial-haircut-item">

                        <div class="facial-haircut-number">
                            0${indice + 1}
                        </div>

                        <div>
                            <h4>${corte.nombre}</h4>
                            <p>${corte.descripcion}</p>
                        </div>

                    </article>
                `).join("")}

            </div>

            <p class="facial-disclaimer">
                Este resultado es orientativo. La iluminación,
                el ángulo y el peinado pueden influir en la estimación.
                Consulta con tu barbero para elegir el corte definitivo.
            </p>

        </section>
    `;
}


// ==========================================
// 11. HISTORIAL DE CORTES
// ==========================================

function mostrarHistorialCliente(cliente) {

    const reservas = obtenerReservasCliente(cliente);

    const historial = reservas.filter(
        reserva => reserva.estado === "Completada"
    );

    return `
        <h2 class="dashboard-title">Mi historial</h2>

        <p class="dashboard-subtitle">
            Consulta los servicios que has recibido en FadeX.
        </p>

        <div class="dashboard-panel">

            <h3 class="panel-title">Servicios completados</h3>

            ${crearTablaHistorialCliente(historial)}

        </div>
    `;
}


function crearTablaHistorialCliente(historial) {

    if (historial.length === 0) {
        return "<p>Aún no tienes servicios completados.</p>";
    }

    return `
        <div class="table-container">

            <table class="dashboard-table">

                <thead>
                    <tr>
                        <th>Servicio</th>
                        <th>Barbero</th>
                        <th>Fecha</th>
                        <th>Precio</th>
                    </tr>
                </thead>

                <tbody>

                    ${historial.map(reserva => `

                        <tr>
                            <td>${reserva.servicio}</td>
                            <td>${reserva.barbero}</td>
                            <td>${reserva.fecha}</td>
                            <td>S/ ${Number(reserva.precio).toFixed(2)}</td>
                        </tr>

                    `).join("")}

                </tbody>

            </table>

        </div>
    `;
}


// ==========================================
// 12. FIDELIZACIÓN
// ==========================================

function mostrarFidelizacionCliente(cliente) {

    const reservas = obtenerReservasCliente(cliente);

    const completadas = reservas.filter(
        reserva => reserva.estado === "Completada"
    ).length;

    // Cada servicio completado otorga 10 puntos.
    const puntos = completadas * 10;

    return `
        <h2 class="dashboard-title">Mi fidelización</h2>

        <p class="dashboard-subtitle">
            Acumula puntos por cada servicio completado.
        </p>

        <div class="dashboard-panel">

            <h3 class="panel-title">Mis puntos FadeX</h3>

            <div class="stats-grid">

                <div class="stat-card">

                    <span class="stat-card-label">Puntos acumulados</span>

                    <h3 class="stat-card-value">${puntos}</h3>

                    <p class="stat-card-description">
                        10 puntos por cada servicio completado.
                    </p>

                </div>

                <div class="stat-card">

                    <span class="stat-card-label">Servicios realizados</span>

                    <h3 class="stat-card-value">${completadas}</h3>

                </div>

            </div>

            <p>
                Sigue visitando FadeX para acumular puntos
                y acceder a futuras recompensas.
            </p>

        </div>
    `;
}


// ==========================================
// 13. MI PERFIL
// ==========================================

function mostrarPerfilCliente(cliente) {

    return `
        <h2 class="dashboard-title">Mi perfil</h2>

        <p class="dashboard-subtitle">
            Consulta tu información personal.
        </p>

        <div class="dashboard-panel">

            <div class="dashboard-form">

                <div class="dashboard-form-group">

                    <label>Nombre completo</label>

                    <input
                        type="text"
                        value="${cliente.nombre}"
                        disabled>

                </div>

                <div class="dashboard-form-group">

                    <label>Correo electrónico</label>

                    <input
                        type="email"
                        value="${cliente.correo}"
                        disabled>

                </div>

                <div class="dashboard-form-group">

                    <label>Teléfono</label>

                    <input
                        type="text"
                        value="${cliente.telefono}"
                        disabled>

                </div>

            </div>

        </div>
    `;
}


// ==========================================
// 14. FUNCIONES AUXILIARES
// ==========================================

function obtenerClaseEstadoCliente(estado) {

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

// ==========================================
// DETECTAR CRUCE ENTRE DOS RESERVAS
// ==========================================

function existeCruceHorario(horaInicio1, duracion1, horaInicio2, duracion2) {

    // Convertir las horas HH:MM a minutos.
    function convertirAMinutos(hora) {
        const [horas, minutos] = hora.split(":").map(Number);
        return horas * 60 + minutos;
    }

    const inicio1 = convertirAMinutos(horaInicio1);
    const fin1 = inicio1 + duracion1;

    const inicio2 = convertirAMinutos(horaInicio2);
    const fin2 = inicio2 + duracion2;

    // Comprobar si los horarios se superponen.
    return inicio1 < fin2 && inicio2 < fin1;
}

// Obtener fecha local en formato YYYY-MM-DD.
// Evita problemas con la conversión de zonas horarias.

function obtenerFechaLocal() {

    const fecha = new Date();

    const anio = fecha.getFullYear();

    const mes = String(fecha.getMonth() + 1).padStart(2, "0");

    const dia = String(fecha.getDate()).padStart(2, "0");

    return `${anio}-${mes}-${dia}`;
}
function formatearFechaCliente(fecha) {

    if (!fecha) return "No disponible";

    const [anio, mes, dia] = fecha.split("-");

    return `${dia}/${mes}/${anio}`;
}